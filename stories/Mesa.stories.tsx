// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createSignal, Match as Screen, Show, Switch } from "solid-js";
import { Dynamic } from "solid-js/web";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn, waitFor, within } from "storybook/test";
import Button from "../src/components/Button";
import RoomLobby from "../src/components/RoomLobby";
import ScreenTransition, {
    changeScreen,
} from "../src/components/ScreenTransition";
import type { Variant } from "../src/components/games/chinchon/model";
import { games, type GameId } from "../src/components/games/gameCatalog";
import {
    CommGame,
    CommPlayer,
    HOST_PLAYER,
    type GameMessageType,
    type PlayerMessageType,
} from "../src/gamecomm/CommContextHooks";

const accounts = [
    { name: "Lola", avatar: 2 },
    { name: "Trotacartas", avatar: 18 },
    { name: "Pipirucho", avatar: 21 },
    { name: "Cascaplumas", avatar: 9 },
];

const lobbyPlayers = accounts.map((account, index) => ({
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

const meta = {
    title: "Pantallas/Mesa de juego",
    component: LobbyTable,
    parameters: { layout: "fullscreen" },
    argTypes: {
        gameId: {
            control: "select",
            options: ["chinchon", "cinquillo", "seises"],
        },
    },
    args: { gameId: "chinchon", variant: () => "classic", navigateBack: fn() },
} satisfies Meta<typeof LobbyTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const PausarYContinuar: Story = {
    render: args => (
        <Show when={args.gameId} keyed>
            {gameId => <LobbyTable {...args} gameId={gameId} />}
        </Show>
    ),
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

        await userEvent.selectOptions(
            canvas.getByRole("combobox", { name: "Juego" }),
            "chinchon-quick",
        );
        await userEvent.click(canvas.getByRole("button", { name: "Comenzar" }));
        await expect(
            await canvas.findByRole("heading", {
                name: /^Chinchón Rápido$/,
            }),
        ).toBeVisible();
        await expect(await canvas.findByText("Ronda 1")).toBeVisible();
        await leaveTable();
        await expect(
            canvas.getByRole("combobox", { name: "Juego" }),
        ).toHaveValue("chinchon-quick");

        for (const id of ["cinquillo", "seises"] as const) {
            const gameSelect = await canvas.findByRole("combobox", {
                name: "Juego",
            });
            await userEvent.selectOptions(gameSelect, id);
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
        await userEvent.selectOptions(
            canvas.getByRole("combobox", { name: "Juego" }),
            "chinchon-classic",
        );
    },
};
