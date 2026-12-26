// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, createMemo, createSignal, Show } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn, waitFor } from "storybook/test";
import Button from "../src/components/Button";
import ChinchonTable from "../src/components/games/ChinchonTable";
import { game, type Match } from "../src/components/games/chinchon/engine";
import { deck } from "../src/components/games/chinchon/hands";
import {
    sameCard,
    type Action,
    type Card,
} from "../src/components/games/chinchon/model";
import { isAction } from "../src/components/games/chinchon/protocol";
import { CommPlayer, HOST_PLAYER } from "../src/gamecomm/CommContextHooks";
import "./mesa.css";

type Stage =
    | "draw"
    | "stockLow"
    | "discard"
    | "other"
    | "results"
    | "finished"
    | "reconnect"
    | "ended"
    | "quick"
    | "quickEnd"
    | "fullElimination"
    | "fullSpectator";

const accounts = [
    { name: "Lola", avatar: 2 },
    { name: "Trotacartas", avatar: 18 },
    { name: "Pipirucho", avatar: 21 },
    { name: "Cascaplumas", avatar: 9 },
    { name: "Mirlitón", avatar: 32 },
];
const closingHand: Card[] = [
    { deck: 0, suit: "oros", rank: 5 },
    { deck: 0, suit: "oros", rank: 6 },
    { deck: 0, suit: "oros", rank: 7 },
    { deck: 0, suit: "copas", rank: 10 },
    { deck: 0, suit: "copas", rank: 11 },
    { deck: 0, suit: "copas", rank: 12 },
    { deck: 0, suit: "bastos", rank: 2 },
    { deck: 0, suit: "bastos", rank: 3 },
];
const host = {
    conn: HOST_PLAYER,
    label: accounts[0].name,
    metadata: accounts[0],
};

function applyAction(match: Match, action: Action, conn = HOST_PLAYER) {
    return game.next(match, {
        id: "storybook",
        conn,
        payload: action,
    });
}

function exampleMatch(stage: Stage, playerCount = accounts.length): Match {
    const variant =
        stage === "quick" || stage === "quickEnd"
            ? "quick"
            : stage === "fullElimination" || stage === "fullSpectator"
              ? "full"
              : "classic";
    const cards = deck(variant);
    const mixed = cards.map(
        (_, index) => cards[(index * 13 + 19) % cards.length],
    );
    const featureCards: Card[] =
        variant === "full"
            ? [
                  { deck: 0, joker: 1 },
                  { deck: 0, suit: "copas", rank: 8 },
                  { deck: 0, suit: "copas", rank: 9 },
              ]
            : variant === "quick"
              ? [
                    { deck: 0, joker: 1 },
                    { deck: 0, joker: 2 },
                ]
              : [];
    const variantCards = [
        ...featureCards,
        ...mixed.filter(
            card => !featureCards.some(feature => sameCard(feature, card)),
        ),
    ];
    const dealt =
        stage === "discard"
            ? [
                  ...closingHand.slice(0, 7),
                  ...mixed.filter(
                      card => !closingHand.some(c => sameCard(c, card)),
                  ),
                  closingHand[7],
              ]
            : variantCards;
    const atLimit =
        stage === "results" ||
        stage === "finished" ||
        stage === "quickEnd" ||
        stage === "fullElimination" ||
        stage === "fullSpectator";
    const dealtCount = playerCount * 7;
    const initial: Match = {
        variant,
        starter: 0,
        seats: accounts.slice(0, playerCount).map((account, index) => ({
            id: index === 0 ? HOST_PLAYER : "invited-" + index,
            account,
            hand: dealt.slice(index * 7, index * 7 + 7),
            score:
                index === 0 && variant === "full"
                    ? 99
                    : index === 1 && stage === "finished"
                      ? 99
                      : index === 1 && stage === "quickEnd"
                        ? 49
                        : 0,
            eliminated: false,
        })),
        stock: dealt.slice(dealtCount + 1),
        pile: [dealt[dealtCount]],
        current: stage === "other" ? 1 : 0,
        round: 1,
        turn: atLimit ? 80 : 1,
        revision: 0,
        phase: "draw",
        forbidden: null,
        result: null,
        winners: [],
    };

    if (stage === "stockLow") {
        initial.pile.unshift(
            ...initial.stock.splice(0, initial.stock.length - 1),
        );
    }

    if (stage !== "discard" && !atLimit) {
        return initial;
    }

    const drawn = applyAction(initial, {
        type: "draw",
        from: "stock",
        revision: initial.revision,
    });
    if (stage === "discard") return drawn;

    const result = applyAction(drawn, {
        type: "discard",
        card: drawn.seats[0].hand.at(-1)!,
        close: false,
        revision: drawn.revision,
    });
    return stage === "fullSpectator"
        ? applyAction(result, { type: "nextRound", revision: result.revision })
        : result;
}

function TableExample(props: {
    stage: Stage;
    playerCount?: 2 | 5;
    replay?: boolean;
    remote?: boolean;
    networkControl?: boolean;
    losingView?: boolean;
    onBack: () => void;
    onAction: (action: Action) => void;
}) {
    const [match, setMatch] = createSignal(
        exampleMatch(props.stage, props.playerCount),
    );
    const [visible, setVisible] = createSignal(true);
    const [scene, setScene] = createSignal(1);
    const [reconnecting, setReconnecting] = createSignal(
        props.stage === "reconnect",
    );
    const [connected, setConnected] = createSignal(props.stage !== "ended");
    const reset = () => {
        setMatch(exampleMatch(props.stage, props.playerCount));
        setConnected(props.stage !== "ended");
        setVisible(true);
        setReconnecting(props.stage === "reconnect");
        setScene(scene => scene + 1);
    };
    createEffect(reset);
    const player = createMemo(() => {
        const state = match();
        const loser = props.losingView
            ? state.seats.find(seat => !state.winners.includes(seat.id))
            : undefined;
        return loser
            ? {
                  conn: loser.id,
                  label: loser.account.name,
                  metadata: loser.account,
              }
            : host;
    });
    const message = createMemo(() => ({
        id: "storybook",
        payload: connected() ? game.message(match(), player()) : null,
    }));
    const networkNotice = () =>
        reconnecting() ? "Reconectando con el broker…" : "";

    const remoteAction = (action: Action) =>
        setMatch(state =>
            applyAction(state, action, state.seats[state.current].id),
        );
    const remoteTurn = () => match().seats[match().current].id !== HOST_PLAYER;
    const remoteDraw = (from: "stock" | "discard") =>
        remoteAction({ type: "draw", from, revision: match().revision });
    const remoteDiscard = () => {
        const card = match().seats[match().current].hand.find(
            card => !match().forbidden || !sameCard(card, match().forbidden!),
        );
        if (card)
            remoteAction({
                type: "discard",
                card,
                close: false,
                revision: match().revision,
            });
    };

    return (
        <Show
            when={visible()}
            fallback={<Button onClick={reset}>Volver a la mesa</Button>}
        >
            <CommPlayer.Provider
                value={{
                    conn: () => (connected() ? player().conn : ""),
                    networkNotice,
                    playerMessage: message,
                    playerDispatch: value => {
                        if (!isAction(value) || networkNotice()) return;
                        props.onAction(value);
                        setMatch(state =>
                            applyAction(state, value, player().conn),
                        );
                    },
                    stopConn: () => setConnected(false),
                }}
            >
                <Show when={props.replay}>
                    <div class="table-story-controls">
                        <Button onClick={reset}>Reiniciar escena</Button>
                        <Show when={props.networkControl}>
                            <Button
                                onClick={() => setReconnecting(value => !value)}
                            >
                                {reconnecting()
                                    ? "Recuperar conexión"
                                    : "Simular reconexión"}
                            </Button>
                        </Show>
                        <Show when={props.remote}>
                            <Button
                                disabled={
                                    !remoteTurn() || match().phase !== "draw"
                                }
                                onClick={() => remoteDraw("stock")}
                            >
                                Simular robo remoto del mazo
                            </Button>
                            <Button
                                disabled={
                                    !remoteTurn() ||
                                    match().phase !== "draw" ||
                                    !match().pile.length
                                }
                                onClick={() => remoteDraw("discard")}
                            >
                                Simular robo remoto del descarte
                            </Button>
                            <Button
                                disabled={
                                    !remoteTurn() || match().phase !== "discard"
                                }
                                onClick={remoteDiscard}
                            >
                                Simular descarte remoto
                            </Button>
                        </Show>
                    </div>
                </Show>
                <Show when={scene()} keyed>
                    {_scene => (
                        <ChinchonTable
                            navigateBack={() => {
                                props.onBack();
                                setVisible(false);
                            }}
                        />
                    )}
                </Show>
                <Show
                    when={
                        props.stage === "draw" &&
                        !props.replay &&
                        match().revision > 0
                    }
                >
                    <div class="table-story-controls">
                        <Button onClick={reset}>Reiniciar escena</Button>
                    </div>
                </Show>
            </CommPlayer.Provider>
        </Show>
    );
}

const meta = {
    title: "Pantallas/Chinchón",
    component: TableExample,
    parameters: { layout: "fullscreen" },
    args: { stage: "draw", onBack: fn(), onAction: fn() },
} satisfies Meta<typeof TableExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Robar: Story = {
    args: { replay: false },
    play: async ({ args, canvas, userEvent, step }) => {
        async function resetDraw() {
            await userEvent.click(
                canvas.getByRole("button", { name: "Reiniciar escena" }),
            );
            await expect(
                canvas.getByRole("button", { name: "Robar del mazo" }),
            ).toBeEnabled();
        }
        await step("Robar del mazo y descartar", async () => {
            await userEvent.click(
                canvas.getByRole("button", { name: "Robar del mazo" }),
            );
            await expect(canvas.getByText(/Elige un descarte/)).toBeVisible();
            const drawn = canvas.getByRole("button", {
                description: "Carta nueva del mazo",
            });
            await expect(drawn).toHaveClass("table-card-new");
            await expect(drawn).toBeEnabled();
            await expect(getComputedStyle(drawn).outlineStyle).toBe("dashed");
            await userEvent.click(drawn);
            await userEvent.click(
                canvas.getByRole("button", { name: "Descartar" }),
            );
            await expect(args.onAction).toHaveBeenLastCalledWith(
                expect.objectContaining({ type: "discard" }),
            );
            await expect(canvas.getByText("Turno 2/80")).toBeVisible();
            await expect(
                canvas.queryByRole("button", {
                    description: "Carta nueva del mazo",
                }),
            ).toBeNull();
        });
        await resetDraw();
        await step("Robar del descarte y bloquear la carta", async () => {
            await userEvent.click(
                canvas.getByRole("button", { name: "Robar del descarte" }),
            );
            const drawn = canvas.getByRole("button", {
                description: "Carta robada del descarte",
            });
            await expect(drawn).toHaveClass("table-card-forbidden");
            await expect(drawn).toBeDisabled();
            await expect(getComputedStyle(drawn).outlineStyle).toBe("dashed");
        });
        await resetDraw();
    },
};
export const DescartarYCerrar: Story = {
    args: { stage: "discard", replay: true },
};
export const JugadasRemotas: Story = {
    args: { stage: "other", replay: true, remote: true },
};
export const ReponerElMazo: Story = {
    args: { stage: "stockLow", replay: true },
};
export const CerrarYRecontarDosJugadores: Story = {
    name: "Cerrar y recontar · 2 jugadores",
    args: { ...DescartarYCerrar.args, playerCount: 2 },
};
async function checkAlignment({
    canvas,
}: Parameters<NonNullable<Story["play"]>>[0]) {
    const toolbar = canvas
        .getByRole("button", { name: "Opciones de partida" })
        .closest("header")!
        .getBoundingClientRect();
    const table = canvas.getByRole("main").getBoundingClientRect();
    await expect(toolbar.left).toBeCloseTo(table.left, 1);
    await expect(toolbar.right).toBeCloseTo(table.right, 1);
}
export const Recuento: Story = {
    args: { stage: "results", replay: true },
    play: async context => {
        const { args, canvas, userEvent, step } = context;
        await checkAlignment(context);
        await step("Avanzar a la siguiente ronda", async () => {
            await userEvent.click(
                canvas.getByRole("button", { name: "Siguiente ronda" }),
            );
            await expect(args.onAction).toHaveBeenCalledWith(
                expect.objectContaining({ type: "nextRound" }),
            );
            await expect(canvas.getByText("Ronda 2")).toBeVisible();
        });
        await userEvent.click(
            canvas.getByRole("button", { name: "Reiniciar escena" }),
        );
    },
};
export const ChinchonRapidoConComodines: Story = {
    name: "Chinchón Rápido con comodines",
    args: { stage: "quick" },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole("button", { name: "Comodín 1" }),
        ).toBeVisible();
        await expect(
            canvas.getByRole("button", { name: "Comodín 2" }),
        ).toBeVisible();
    },
};
export const FinalDeChinchonRapido: Story = {
    name: "Final de Chinchón Rápido",
    args: { stage: "quickEnd" },
    play: async ({ canvas }) => {
        await waitFor(() =>
            expect(
                canvas.getByRole("heading", { name: /Victoria/ }),
            ).toBeVisible(),
        );
    },
};
export const EliminacionChinchon48Cartas: Story = {
    name: "Chinchón 48 Cartas · Eliminación",
    args: { stage: "fullElimination" },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole("listitem", { description: "Fuera de juego" }),
        ).toBeVisible();
        await waitFor(() =>
            expect(
                canvas.getByRole("img", { name: "8 de copas" }),
            ).toBeVisible(),
        );
        await expect(
            canvas.getByRole("img", { name: "9 de copas" }),
        ).toBeVisible();
        await expect(
            canvas.getByRole("button", { name: "Siguiente ronda" }),
        ).toBeEnabled();
    },
};
export const EspectadorChinchon48Cartas: Story = {
    name: "Chinchón 48 Cartas · Espectador",
    args: { stage: "fullSpectator" },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByText(/Puedes seguir viendo la partida/),
        ).toBeVisible();
        await expect(
            canvas.getByRole("button", { name: "Robar del mazo" }),
        ).toBeDisabled();
    },
};
export const ResultadoFinal: Story = {
    args: { stage: "finished", replay: true },
    play: async context => {
        const { args, canvas, userEvent, step } = context;
        await checkAlignment(context);
        await expect(
            context.canvasElement.ownerDocument.querySelector(
                '[data-overlay="victory-fireworks"]',
            ),
        ).toBeInTheDocument();
        await step("Iniciar una nueva partida", async () => {
            await waitFor(() =>
                expect(
                    canvas.getByRole("heading", { name: /Victoria/ }),
                ).toBeVisible(),
            );
            await userEvent.click(
                canvas.getByRole("button", { name: "Iniciar nuevo juego" }),
            );
            await expect(args.onAction).toHaveBeenLastCalledWith(
                expect.objectContaining({ type: "newGame" }),
            );
            await expect(canvas.getByText("Ronda 1")).toBeVisible();
            await expect(
                canvas.getByRole("button", { name: "Robar del mazo" }),
            ).toBeEnabled();
        });
        await userEvent.click(
            canvas.getByRole("button", { name: "Reiniciar escena" }),
        );
    },
};
export const ResultadoFinalDerrota: Story = {
    name: "Resultado final · Derrota",
    args: { ...ResultadoFinal.args, losingView: true },
    play: async ({ canvas, canvasElement }) => {
        await waitFor(() =>
            expect(
                canvas.getByRole("heading", { name: /Victoria/ }),
            ).toBeVisible(),
        );
        await expect(
            canvasElement.ownerDocument.querySelector(
                '[data-overlay="defeat-stamps"]',
            ),
        ).toBeInTheDocument();
    },
};
export const Reconectando: Story = {
    args: { stage: "reconnect", replay: true, networkControl: true },
};
export const PartidaInterrumpida: Story = { args: { stage: "ended" } };
