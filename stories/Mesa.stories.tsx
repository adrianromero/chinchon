// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import {
    createEffect,
    createMemo,
    createSignal,
    Match as Screen,
    Show,
    Switch,
} from "solid-js";
import { Dynamic } from "solid-js/web";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn, waitFor, within } from "storybook/test";
import RoomLobby from "../src/components/RoomLobby";
import ScreenTransition, {
    changeScreen,
} from "../src/components/ScreenTransition";
import Button from "../src/components/Button";
import ChinchonTable from "../src/components/games/ChinchonTable";
import { game, type Match } from "../src/components/games/chinchon/engine";
import { deck } from "../src/components/games/chinchon/hands";
import {
    sameCard,
    type Action,
    type Card,
    type Variant,
} from "../src/components/games/chinchon/model";
import { isAction } from "../src/components/games/chinchon/protocol";
import { games, type GameId } from "../src/components/games/gameCatalog";
import {
    CommGame,
    CommPlayer,
    HOST_PLAYER,
    type GameMessageType,
    type PlayerMessageType,
} from "../src/gamecomm/CommContextHooks";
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
    { suit: "oros", rank: 5 },
    { suit: "oros", rank: 6 },
    { suit: "oros", rank: 7 },
    { suit: "copas", rank: 10 },
    { suit: "copas", rank: 11 },
    { suit: "copas", rank: 12 },
    { suit: "bastos", rank: 2 },
    { suit: "bastos", rank: 3 },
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
                  { joker: 1 },
                  { suit: "copas", rank: 8 },
                  { suit: "copas", rank: 9 },
              ]
            : variant === "quick"
              ? [{ joker: 1 }, { joker: 2 }]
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
    const message = createMemo(() => ({
        id: "storybook",
        payload: connected() ? game.message(match(), host) : null,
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
                    conn: () => (connected() ? HOST_PLAYER : ""),
                    networkNotice,
                    playerMessage: message,
                    playerDispatch: value => {
                        if (!isAction(value) || networkNotice()) return;
                        props.onAction(value);
                        setMatch(state => applyAction(state, value));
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
            </CommPlayer.Provider>
        </Show>
    );
}

const meta = {
    title: "Pantallas/Mesa de juego",
    component: TableExample,
    parameters: { layout: "fullscreen" },
    args: { stage: "draw", onBack: fn(), onAction: fn() },
} satisfies Meta<typeof TableExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Robar: Story = {};
export const JugadasPropias: Story = { args: { replay: true } };
export const OrdenarLaMano: Story = {
    args: { stage: "discard", replay: true },
};
export const Descartar: Story = { args: { stage: "discard" } };
export const CambioDeTurno: Story = {
    args: { stage: "discard", replay: true },
};
export const TurnoDeOtroJugador: Story = { args: { stage: "other" } };
export const JugadasRemotas: Story = {
    args: { stage: "other", replay: true, remote: true },
};
export const ReponerElMazo: Story = {
    args: { stage: "stockLow", replay: true },
};
export const Reparto: Story = { args: { replay: true } };
export const CerrarYRecontar: Story = {
    args: { stage: "discard", replay: true },
};
export const CerrarYRecontarDosJugadores: Story = {
    name: "Cerrar y recontar · 2 jugadores",
    args: { ...CerrarYRecontar.args, playerCount: 2 },
};
export const Recuento: Story = {
    args: { stage: "results", replay: true },
    play: async ({ canvas }) => {
        const toolbar = canvas
            .getByRole("button", { name: "Opciones de partida" })
            .closest("header")!
            .getBoundingClientRect();
        const table = canvas.getByRole("main").getBoundingClientRect();
        await expect(toolbar.left).toBeCloseTo(table.left, 1);
        await expect(toolbar.right).toBeCloseTo(table.right, 1);
    },
};
export const RapidaConComodines: Story = {
    name: "Rápida con comodines",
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
export const FinalDeRapida: Story = {
    name: "Final de Rápida",
    args: { stage: "quickEnd" },
    play: async ({ canvas }) => {
        await waitFor(() =>
            expect(
                canvas.getByRole("heading", { name: /Victoria/ }),
            ).toBeVisible(),
        );
    },
};
export const Eliminacion48Cartas: Story = {
    name: "48 cartas · Eliminación",
    args: { stage: "fullElimination" },
    play: async ({ canvas }) => {
        await expect(canvas.getByText("Fuera de juego")).toBeVisible();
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
export const Espectador48Cartas: Story = {
    name: "48 cartas · Espectador",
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
    play: Recuento.play,
};
export const NuevaPartida: Story = {
    args: { stage: "finished", onAction: fn() },
    play: async ({ args, canvas, userEvent }) => {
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
    },
};
export const Reconectando: Story = {
    args: { stage: "reconnect", replay: true, networkControl: true },
};
export const PartidaInterrumpida: Story = { args: { stage: "ended" } };
export const RobarYDescartar: Story = {
    args: { onAction: fn() },
    play: async ({ args, canvas, userEvent }) => {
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
    },
};
export const RobarDelDescarte: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            canvas.getByRole("button", { name: "Robar del descarte" }),
        );
        const drawn = canvas.getByRole("button", {
            description: "Carta robada del descarte",
        });
        await expect(drawn).toHaveClass("table-card-forbidden");
        await expect(drawn).toBeDisabled();
        await expect(getComputedStyle(drawn).outlineStyle).toBe("dashed");
    },
};
export const SiguienteRonda: Story = {
    args: { stage: "results", onAction: fn() },
    play: async ({ args, canvas, userEvent }) => {
        await userEvent.click(
            canvas.getByRole("button", { name: "Siguiente ronda" }),
        );
        await expect(args.onAction).toHaveBeenCalledWith(
            expect.objectContaining({ type: "nextRound" }),
        );
        await expect(canvas.getByText("Ronda 2")).toBeVisible();
    },
};
export const PausarYContinuar: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(
            canvas.getByRole("button", { name: "Opciones de partida" }),
        );
        const dialog = await canvas.findByRole("dialog", { name: "Opciones" });
        await expect(dialog.querySelector("button")).toHaveFocus();
        await userEvent.click(
            canvas.getByRole("button", { name: "Continuar" }),
        );
        await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    },
};

const lobbyPlayers = accounts.slice(0, 4).map((account, index) => ({
    conn: index === 0 ? HOST_PLAYER : String(index),
    label: account.name,
    metadata: account,
}));

function LobbyTable(props: {
    gameId: GameId;
    variant: () => Variant;
    navigateBack: () => void;
}) {
    const [conn, setConn] = createSignal(HOST_PLAYER);
    const [gameMessage, setGameMessage] = createSignal<GameMessageType>({
        id: "0",
        conn: "META",
        payload: "CONNECTED-READY",
    });
    const [playerMessage, setPlayerMessage] = createSignal<PlayerMessageType>({
        id: "",
        payload: null,
    });
    let messageId = 0;
    const game = () => games[props.gameId];

    return (
        <CommGame.Provider
            value={{
                gamePlayers: () => lobbyPlayers,
                gameMessage,
                gameDispatch: (id, payload) => {
                    if (id === HOST_PLAYER)
                        setPlayerMessage({ id: gameMessage().id, payload });
                },
            }}
        >
            <CommPlayer.Provider
                value={{
                    conn,
                    networkNotice: () => "",
                    playerMessage,
                    playerDispatch: payload =>
                        setGameMessage({
                            id: String(++messageId),
                            conn: HOST_PLAYER,
                            payload,
                        }),
                    stopConn: () => setConn(""),
                }}
            >
                <Dynamic component={game().Engine} variant={props.variant} />
                <Dynamic
                    component={game().Table}
                    navigateBack={props.navigateBack}
                />
            </CommPlayer.Provider>
        </CommGame.Provider>
    );
}

function LobbyToTable() {
    type Page = "lobby" | "table" | "outside";
    const [page, setPage] = createSignal<Page>("lobby");
    const [gameId, setGameId] = createSignal<GameId>("chinchon");
    const [variant, setVariant] = createSignal<Variant>("classic");
    const navigate = (next: Page) => changeScreen(() => setPage(next));

    return (
        <ScreenTransition>
            <Switch>
                <Screen when={page() === "lobby"}>
                    <RoomLobby
                        room="LUNAROJA"
                        account={accounts[0]}
                        status="CONNECTED"
                        error=""
                        host={{
                            players: lobbyPlayers.map(player => ({
                                id: player.conn,
                                account: player.metadata,
                            })),
                            networkNotice: "",
                            onStart: () => navigate("table"),
                            gameId: gameId(),
                            onGame: setGameId,
                            variant: variant(),
                            onVariant: setVariant,
                        }}
                        onBack={() => navigate("outside")}
                    />
                </Screen>
                <Screen when={page() === "table"}>
                    <LobbyTable
                        gameId={gameId()}
                        variant={variant}
                        navigateBack={() => navigate("lobby")}
                    />
                </Screen>
                <Screen when={page() === "outside"}>
                    <Button onClick={() => navigate("lobby")}>
                        Volver a la sala
                    </Button>
                </Screen>
            </Switch>
        </ScreenTransition>
    );
}

export const DeLaSalaALaMesa: Story = {
    render: () => <LobbyToTable />,
    play: async ({ canvas, userEvent }) => {
        async function waitForTransition() {
            if (CSS.supports("selector(:active-view-transition)")) {
                await waitFor(() =>
                    expect(
                        document.documentElement.matches(
                            ":active-view-transition",
                        ),
                    ).toBe(false),
                );
            }
        }

        async function leaveTable() {
            await waitForTransition();
            await userEvent.click(
                await canvas.findByRole("button", {
                    name: "Opciones de partida",
                }),
            );
            const dialog = await canvas.findByRole("dialog", {
                name: "Opciones",
            });
            await userEvent.click(
                within(dialog).getByRole("button", { name: "Salir" }),
            );
            await canvas.findByRole("combobox", { name: "Juego" });
            await waitForTransition();
        }

        const variant = canvas.getByRole("combobox", { name: "Modalidad" });
        await userEvent.selectOptions(variant, "quick");
        await userEvent.click(canvas.getByRole("button", { name: "Comenzar" }));
        await expect(
            await canvas.findByText("Rápida", { selector: "span" }),
        ).toBeVisible();
        await expect(await canvas.findByText("Ronda 1")).toBeVisible();
        await leaveTable();

        for (const id of ["cinquillo", "seises"] as const) {
            const gameSelect = await canvas.findByRole("combobox", {
                name: "Juego",
            });
            await userEvent.selectOptions(gameSelect, id);
            await expect(
                canvas.queryByRole("combobox", { name: "Modalidad" }),
            ).toBeNull();
            await userEvent.click(
                canvas.getByRole("button", { name: "Comenzar" }),
            );
            await expect(
                await canvas.findByRole("img", { name: games[id].label }),
            ).toBeVisible();
            await expect(
                await canvas.findByRole("list", { name: "Series por palo" }),
            ).toBeVisible();
            await leaveTable();
            await expect(
                await canvas.findByRole("combobox", { name: "Juego" }),
            ).toHaveValue(id);
        }
        const restoredGame = await canvas.findByRole("combobox", {
            name: "Juego",
        });
        await userEvent.selectOptions(restoredGame, "chinchon");
        await expect(
            canvas.getByRole("combobox", { name: "Modalidad" }),
        ).toHaveValue("quick");
        await userEvent.selectOptions(
            canvas.getByRole("combobox", { name: "Modalidad" }),
            "classic",
        );
    },
};
