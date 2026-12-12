// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, createMemo, createSignal, Show } from "solid-js";
import type { StoryObj } from "storybook-solidjs-vite";
import { expect, waitFor, within } from "storybook/test";
import Button from "../src/components/Button";
import { suitedDeck, suits } from "../src/components/cards/spanishDeck";
import SeriesTable from "../src/components/games/SeriesTable";
import { cinquillo, seises } from "../src/components/games/cinquillo/engine";
import {
    deckRanks,
    playableCards,
    seriesGames,
    type SeriesGame,
} from "../src/components/games/cinquillo/model";
import { CommPlayer } from "../src/gamecomm/CommContextHooks";
import "./mesa.css";

type Stage =
    | "opening"
    | "firstReply"
    | "place"
    | "other"
    | "pass"
    | "lastCard"
    | "finished"
    | "reconnect"
    | "ended";

const engines = { cinquillo, seises };
const accounts = [
    { name: "Lola", avatar: 2 },
    { name: "Trotacartas", avatar: 18 },
    { name: "Pipirucho", avatar: 21 },
    { name: "Cascaplumas", avatar: 9 },
    { name: "Mirlitón", avatar: 32 },
];

// Reparto fijo para poder reproducir las mismas jugadas con el motor.
const dealOrder = [
    3, 16, 14, 0, 27, 20, 39, 2, 18, 31, 32, 35, 26, 10, 24, 5, 25, 7, 34, 11,
    37, 6, 8, 29, 36, 17, 19, 15, 22, 4, 23, 1, 12, 38, 30, 13, 28, 33, 21, 9,
];

function example(kind: SeriesGame, count: number, stage: Stage) {
    const engine = engines[kind];
    const deck = suitedDeck(deckRanks);
    const openingRank = seriesGames[kind].openingRank;
    const players = accounts.slice(0, count).map(account => ({
        conn: account.name,
        label: account.name,
        metadata: account,
    }));
    const seats = players.map(({ conn, metadata }, index) => ({
        id: conn,
        account: metadata,
        hand: dealOrder
            .filter((_, position) => position % count === index)
            .map(card => deck[card]),
    }));
    let match: ReturnType<typeof engine.init> = {
        seats,
        current: seats.findIndex(seat =>
            seat.hand.some(
                card => card.rank === openingRank && card.suit === "oros",
            ),
        ),
        revision: 0,
        series: { oros: [], copas: [], espadas: [], bastos: [] },
        winner: null,
    };

    for (let turn = 0; turn <= deck.length * count; turn++) {
        const player = players[match.current];
        const { hand } = match.seats[match.current];
        const card = match.winner
            ? undefined
            : playableCards(hand, match.series, kind, match.firstReply)[0];
        const twoOpenSuits =
            suits.filter(suit => match.series[suit].length).length >= 2;

        switch (stage) {
            case "opening":
            case "reconnect":
            case "ended":
                return { engine, match, player };
            case "firstReply":
                if (match.firstReply) return { engine, match, player };
                break;
            case "place":
            case "other":
                if (twoOpenSuits && card && hand.length > 1) {
                    const localPlayer =
                        stage === "other"
                            ? players[(match.current + 1) % count]
                            : player;
                    return { engine, match, player: localPlayer };
                }
                break;
            case "pass":
                if (!card && !match.winner) return { engine, match, player };
                break;
            case "lastCard":
                if (card && hand.length === 1) return { engine, match, player };
                break;
            case "finished":
                if (match.winner) return { engine, match, player: players[0] };
                break;
        }

        if (match.winner) break;
        match = engine.next(match, {
            id: "storybook",
            conn: player.conn,
            payload: card
                ? { type: "play", card, revision: match.revision }
                : { type: "pass", revision: match.revision },
        });
    }

    throw new Error(`El reparto de ${kind} no alcanza la escena ${stage}`);
}

export function SeriesExample(props: {
    kind: SeriesGame;
    playerCount: 4 | 5;
    stage: Stage;
    navigateBack: () => void;
}) {
    const scene = createMemo(() =>
        example(props.kind, props.playerCount, props.stage),
    );
    const [match, setMatch] = createSignal(scene().match);
    const [reconnecting, setReconnecting] = createSignal(false);
    const [disconnected, setDisconnected] = createSignal(false);
    const reset = () => {
        setMatch(scene().match);
        setReconnecting(props.stage === "reconnect");
        setDisconnected(props.stage === "ended");
    };
    createEffect(reset);

    return (
        <CommPlayer.Provider
            value={{
                conn: () => (disconnected() ? "" : scene().player.conn),
                networkNotice: () =>
                    reconnecting() ? "Reconectando con el broker…" : "",
                playerMessage: () => ({
                    id: String(match().revision),
                    payload: disconnected()
                        ? null
                        : scene().engine.message(match(), scene().player),
                }),
                playerDispatch: payload =>
                    setMatch(previous =>
                        scene().engine.next(previous, {
                            conn: scene().player.conn,
                            id: "storybook",
                            payload,
                        }),
                    ),
                stopConn: () => setDisconnected(true),
            }}
        >
            <Show when={props.stage !== "ended"}>
                <div class="table-story-controls">
                    <Button onClick={reset}>Reiniciar escena</Button>
                    <Show when={props.stage === "reconnect"}>
                        <Button
                            onClick={() => setReconnecting(value => !value)}
                        >
                            {reconnecting()
                                ? "Recuperar conexión"
                                : "Simular reconexión"}
                        </Button>
                    </Show>
                </div>
            </Show>
            <SeriesTable navigateBack={props.navigateBack} />
        </CommPlayer.Provider>
    );
}

type Story = StoryObj<typeof SeriesExample>;
const handCard = / de (oros|copas|espadas|bastos)$/;
const victory = /^Victoria de /;

function playableCard(
    canvas: Parameters<NonNullable<Story["play"]>>[0]["canvas"],
) {
    const card = canvas
        .getAllByRole("button", { name: handCard })
        .find(
            element =>
                element instanceof HTMLButtonElement && !element.disabled,
        );
    if (!card) throw new Error("Se esperaba una carta habilitada");
    return card;
}

export const scenes = {
    opening: {
        play: async ({ args, canvas, userEvent }) => {
            const opening = `${seriesGames[args.kind].openingRank} de oros`;
            await expect(
                canvas.getAllByRole("button", { name: handCard }),
            ).toHaveLength(40 / args.playerCount);
            await userEvent.click(
                canvas.getByRole("button", { name: opening }),
            );
            await expect(
                canvas.getByRole("img", { name: opening }),
            ).toBeVisible();
            await waitFor(() =>
                expect(canvas.getByText(/^Turno de /)).toBeVisible(),
            );
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    },
    firstReply: {
        args: { stage: "firstReply" },
        play: async ({ canvas }) => {
            await expect(
                canvas.getByRole("button", { name: "7 de oros" }),
            ).toBeEnabled();
            for (const card of canvas.getAllByRole("button", {
                name: /6 de (copas|espadas|bastos)/,
            })) {
                await expect(card).toBeDisabled();
            }
        },
    },
    place: {
        args: { stage: "place" },
        play: async ({ canvas, userEvent }) => {
            await userEvent.click(playableCard(canvas));
            await waitFor(() =>
                expect(canvas.getByText(/^Turno de /)).toBeVisible(),
            );
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    },
    other: {
        args: { stage: "other" },
        play: async ({ canvas }) => {
            await waitFor(() =>
                expect(canvas.getByText(/^Turno de /)).toBeVisible(),
            );
            for (const card of canvas.getAllByRole("button", {
                name: handCard,
            })) {
                await expect(card).toBeDisabled();
            }
        },
    },
    pass: {
        args: { stage: "pass" },
        play: async ({ canvas, userEvent }) => {
            await userEvent.click(
                canvas.getByRole("button", { name: "Pasar" }),
            );
            await waitFor(() =>
                expect(canvas.getByText(/^Turno de /)).toBeVisible(),
            );
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    },
    lastCard: {
        args: { stage: "lastCard" },
        play: async ({ canvas, userEvent }) => {
            await expect(
                canvas.getAllByRole("button", { name: handCard }),
            ).toHaveLength(1);
            await userEvent.click(playableCard(canvas));
            await expect(
                canvas.getByRole("heading", { name: victory }),
            ).toBeVisible();
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    },
    finished: {
        args: { stage: "finished" },
        play: async ({ args, canvas, userEvent }) => {
            await expect(
                canvas.getByRole("heading", { name: victory }),
            ).toBeVisible();
            await userEvent.click(
                canvas.getByRole("button", { name: "Iniciar nuevo juego" }),
            );
            await expect(
                canvas.queryByRole("heading", { name: victory }),
            ).toBeNull();
            await expect(
                canvas.getAllByRole("button", { name: handCard }),
            ).toHaveLength(40 / args.playerCount);
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    },
    reconnect: {
        args: { stage: "reconnect" },
        play: async ({ canvas, userEvent }) => {
            const notice = "Reconectando con el broker…";
            await waitFor(() => expect(canvas.getByText(notice)).toBeVisible());
            await userEvent.click(
                canvas.getByRole("button", { name: "Recuperar conexión" }),
            );
            await waitFor(() => expect(canvas.queryByText(notice)).toBeNull());
            await userEvent.click(
                canvas.getByRole("button", { name: "Simular reconexión" }),
            );
        },
    },
    ended: {
        args: { stage: "ended" },
        play: async ({ canvas }) => {
            const dialog = await canvas.findByRole("dialog", {
                name: "Se ha terminado el juego",
            });
            await waitFor(() =>
                expect(
                    within(dialog).getByRole("button", { name: "Salir" }),
                ).toBeVisible(),
            );
        },
    },
} satisfies Record<string, Pick<Story, "args" | "play">>;
