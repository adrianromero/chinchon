// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, createMemo, createSignal, Show } from "solid-js";
import type { StoryObj } from "storybook-solidjs-vite";
import { expect, waitFor, within } from "storybook/test";
import Button from "../src/components/Button";
import { cardName } from "../src/components/cards/PlayingCard";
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
    | "placeHigh"
    | "other"
    | "pass"
    | "lastCard"
    | "lastCardRemote"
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
            case "placeHigh":
                if (card && hand.length > 1) {
                    const run = match.series[card.suit];
                    const extendsSeries =
                        stage === "place"
                            ? card.rank < run[0]
                            : card.rank > run[run.length - 1];
                    if (run.length && extendsSeries)
                        return { engine, match, player };
                }
                break;
            case "other":
                if (twoOpenSuits && card && hand.length > 1) {
                    return {
                        engine,
                        match,
                        player: players[(match.current + 1) % count],
                    };
                }
                break;
            case "pass":
                if (!card && !match.winner) return { engine, match, player };
                break;
            case "lastCard":
            case "lastCardRemote":
                if (card && hand.length === 1) {
                    return {
                        engine,
                        match,
                        player:
                            stage === "lastCard"
                                ? player
                                : players[(match.current + 1) % count],
                    };
                }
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
    const [replay, setReplay] = createSignal(0);
    const [reconnecting, setReconnecting] = createSignal(false);
    const [disconnected, setDisconnected] = createSignal(false);
    const reset = () => {
        setMatch(scene().match);
        setReconnecting(props.stage === "reconnect");
        setDisconnected(props.stage === "ended");
        setReplay(value => value + 1);
    };
    createEffect(reset);
    const dispatch = (conn: string, payload: unknown) =>
        setMatch(previous =>
            scene().engine.next(previous, {
                conn,
                id: "storybook",
                payload,
            }),
        );
    const remoteCard = () => {
        const state = match();
        if (state.winner) return;
        const seat = state.seats[state.current];
        if (seat.id !== scene().player.conn)
            return playableCards(
                seat.hand,
                state.series,
                props.kind,
                state.firstReply,
            )[0];
    };
    function playRemote() {
        const card = remoteCard();
        if (card)
            dispatch(match().seats[match().current].id, {
                type: "play",
                card,
                revision: match().revision,
            });
    }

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
                    dispatch(scene().player.conn, payload),
                stopConn: () => setDisconnected(true),
            }}
        >
            <Show when={props.stage !== "ended"}>
                <div class="table-story-controls">
                    <Button onClick={reset}>Reiniciar escena</Button>
                    <Show
                        when={
                            props.stage === "other" ||
                            props.stage === "lastCardRemote"
                        }
                    >
                        <Button disabled={!remoteCard()} onClick={playRemote}>
                            Simular carta remota
                        </Button>
                    </Show>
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
            <Show when={replay()} keyed>
                {_replay => <SeriesTable navigateBack={props.navigateBack} />}
            </Show>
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

function prefersMotion(canvas: HTMLElement) {
    return !canvas.ownerDocument.defaultView?.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;
}

async function playWithFlight(
    canvas: HTMLElement,
    profile: "between-cards" | "from-avatar",
    play: () => Promise<void>,
) {
    const flights: string[] = [];
    const observer = new MutationObserver(records => {
        for (const record of records) {
            for (const node of record.addedNodes) {
                if (node instanceof HTMLElement && node.dataset.flight)
                    flights.push(node.dataset.flight);
            }
        }
    });
    observer.observe(canvas, { childList: true, subtree: true });
    try {
        await play();
        if (prefersMotion(canvas))
            await waitFor(() => expect(flights).toEqual([profile]));
        else await expect(flights).toHaveLength(0);
    } finally {
        observer.disconnect();
    }
}

function extendSeries(stage: "place" | "placeHigh") {
    return {
        args: { stage },
        play: async ({ canvas, canvasElement, userEvent }) => {
            const card = playableCard(canvas);
            const anchor = card.dataset.motionAnchor!.replace(
                "hand:",
                "series:",
            );
            await playWithFlight(canvasElement, "between-cards", () =>
                userEvent.click(card),
            );
            const target = () =>
                canvasElement.querySelector(`[data-motion-anchor="${anchor}"]`);
            const extremes =
                target()!.parentElement!.querySelectorAll(".cinquillo-extreme");
            await expect(target()).toBe(extremes[stage === "place" ? 0 : 1]);
            await waitFor(() =>
                expect(target()).not.toHaveClass("table-card-in-flight"),
            );
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    } satisfies Story;
}

export const scenes = {
    opening: {
        play: async ({ args, canvas, canvasElement, userEvent }) => {
            const opening = `${seriesGames[args.kind].openingRank} de oros`;
            await expect(
                canvas.getAllByRole("button", { name: handCard }),
            ).toHaveLength(40 / args.playerCount);
            await expect(
                canvasElement.querySelector(".table-hand-dealing"),
            ).toBeInTheDocument();
            await playWithFlight(canvasElement, "between-cards", () =>
                userEvent.click(canvas.getByRole("button", { name: opening })),
            );
            await waitFor(() =>
                expect(
                    canvas.getByRole("img", { name: opening }),
                ).toBeVisible(),
            );
            await waitFor(() =>
                expect(canvas.getByText(/^Turno de /)).toBeVisible(),
            );
            const readOrder = () =>
                [
                    ...canvasElement.querySelectorAll(
                        ".table-hand-cards .table-card",
                    ),
                ].map(card => card.getAttribute("aria-label"));
            const bySuit = readOrder();
            await userEvent.click(
                canvas.getByRole("button", { name: "Ordenar por número" }),
            );
            await expect(readOrder()).not.toEqual(bySuit);
            await userEvent.click(
                canvas.getByRole("button", { name: "Ordenar por palo" }),
            );
            await expect(readOrder()).toEqual(bySuit);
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
    place: extendSeries("place"),
    placeHigh: extendSeries("placeHigh"),
    other: {
        args: { stage: "other" },
        play: async ({ canvas, canvasElement, userEvent }) => {
            await waitFor(() =>
                expect(canvas.getByText(/^Turno de /)).toBeVisible(),
            );
            for (const card of canvas.getAllByRole("button", {
                name: handCard,
            })) {
                await expect(card).toBeDisabled();
            }
            await playWithFlight(canvasElement, "from-avatar", () =>
                userEvent.click(
                    canvas.getByRole("button", {
                        name: "Simular carta remota",
                    }),
                ),
            );
            await waitFor(() =>
                expect(
                    canvasElement.querySelector(".table-card-flight"),
                ).toBeNull(),
            );
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    },
    pass: {
        args: { stage: "pass" },
        play: async ({ canvas, canvasElement, userEvent }) => {
            await userEvent.click(
                canvas.getByRole("button", { name: "Pasar" }),
            );
            await waitFor(() =>
                expect(canvas.getByText(/^Turno de .* pasa$/)).toBeVisible(),
            );
            await expect(
                canvasElement.querySelector(".table-card-flight"),
            ).toBeNull();
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    },
    lastCard: {
        args: { stage: "lastCard" },
        play: async ({ canvas, canvasElement, userEvent }) => {
            await expect(
                canvas.getAllByRole("button", { name: handCard }),
            ).toHaveLength(1);
            await userEvent.click(playableCard(canvas));
            if (prefersMotion(canvasElement)) {
                await expect(
                    canvas.queryByRole("heading", { name: victory }),
                ).toBeNull();
                await expect(
                    canvas.queryByRole("region", { name: "Cartas restantes" }),
                ).toBeNull();
            }
            await waitFor(() =>
                expect(
                    canvas.getByRole("heading", { name: victory }),
                ).toBeVisible(),
            );
            await expect(
                canvasElement.ownerDocument.querySelector(
                    '[data-overlay="victory-fireworks"]',
                ),
            ).toBeInTheDocument();
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    },
    lastCardRemote: {
        args: { stage: "lastCardRemote" },
        play: async ({ canvas, canvasElement, userEvent }) => {
            await playWithFlight(canvasElement, "from-avatar", () =>
                userEvent.click(
                    canvas.getByRole("button", {
                        name: "Simular carta remota",
                    }),
                ),
            );
            if (prefersMotion(canvasElement))
                await expect(
                    canvas.queryByRole("heading", { name: victory }),
                ).toBeNull();
            await waitFor(() =>
                expect(
                    canvas.getByRole("heading", { name: victory }),
                ).toBeVisible(),
            );
            await expect(
                canvasElement.ownerDocument.querySelector(
                    '[data-overlay="defeat-stamps"]',
                ),
            ).toBeInTheDocument();
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
        },
    },
    finished: {
        args: { stage: "finished" },
        play: async ({ args, canvas, canvasElement, userEvent }) => {
            await waitFor(() =>
                expect(
                    canvas.getByRole("heading", { name: victory }),
                ).toBeVisible(),
            );
            const hands = canvas.getByRole("region", {
                name: "Cartas restantes",
            });
            const result = within(hands);
            const board = canvas.getByRole("list", {
                name: "Cartas en la mesa",
            });
            const heading = canvas.getByRole("heading", {
                name: "Cartas restantes",
            });
            await expect(heading.previousElementSibling).toBe(board);
            await expect(hands.previousElementSibling).toBe(heading);
            await expect(
                canvas.queryByRole("region", { name: "Tapete" }),
            ).toBeNull();
            await expect(hands).toHaveAttribute("tabindex", "0");
            await expect(
                result.getAllByRole("heading", { level: 4 }),
            ).toHaveLength(args.playerCount);
            await expect(result.getByText("Sin cartas")).toBeVisible();
            const handHeights = Array.from(
                hands.querySelectorAll(".table-hand-result"),
                hand => hand.getBoundingClientRect().height,
            );
            await expect(new Set(handHeights).size).toBe(1);
            const { match } = example(args.kind, args.playerCount, "finished");
            const expectedCards = match.seats.flatMap(seat => seat.hand);
            await expect(
                result
                    .getAllByRole("img")
                    .map(card => card.getAttribute("aria-label")),
            ).toEqual(
                expectedCards.map(card => cardName(card.suit, card.rank)),
            );
            await userEvent.click(
                canvas.getByRole("button", { name: "Iniciar nuevo juego" }),
            );
            if (prefersMotion(canvasElement))
                await expect(
                    canvas.queryByRole("heading", { name: victory }),
                ).toBeNull();
            await expect(
                canvas.getAllByRole("button", { name: handCard }),
            ).toHaveLength(40 / args.playerCount);
            await expect(
                canvas.queryByRole("region", { name: "Cartas restantes" }),
            ).toBeNull();
            await expect(
                canvasElement.querySelector(".table-hand-dealing"),
            ).toBeInTheDocument();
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
