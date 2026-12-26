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
import {
    games,
    gameOptions,
    type GameOption,
} from "../src/components/games/gameCatalog";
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

function LobbyTable(props: { option: GameOption; navigateBack: () => void }) {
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
    const game = () => games[props.option.gameId];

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
                <Dynamic component={props.option.Engine} />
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
    const [option, setOption] = createSignal(gameOptions[0]);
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
                            option: option(),
                            onGame: setOption,
                        }}
                        onBack={() => navigate("outside")}
                    />
                </Screen>
                <Screen when={page() === "table"}>
                    <LobbyTable
                        option={option()}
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

function Mesa(props: { selection: string; navigateBack: () => void }) {
    return (
        <Show when={gameOptions.find(o => o.value === props.selection)} keyed>
            {option => (
                <LobbyTable option={option} navigateBack={props.navigateBack} />
            )}
        </Show>
    );
}

const meta = {
    title: "Pantallas/Mesa de juego",
    component: Mesa,
    parameters: { layout: "fullscreen" },
    argTypes: {
        selection: {
            name: "Juego",
            control: {
                type: "select",
                labels: Object.fromEntries(
                    gameOptions.map(o => [o.value, o.label]),
                ),
            },
            options: gameOptions.map(o => o.value),
        },
    },
    args: { selection: gameOptions[0].value, navigateBack: fn() },
} satisfies Meta<typeof Mesa>;

export default meta;
type Story = StoryObj<typeof meta>;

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
        for (const option of gameOptions.filter(o => o.gameId === "ultima")) {
            await userEvent.selectOptions(
                canvas.getByRole("combobox", { name: "Juego" }),
                option.value,
            );
            await userEvent.click(
                canvas.getByRole("button", { name: "Comenzar" }),
            );
            await expect(
                await canvas.findByRole("heading", { name: option.label }),
            ).toBeVisible();
            await expect(await canvas.findByText("Tu mano")).toBeVisible();
            await leaveTable();
        }
        await userEvent.selectOptions(
            canvas.getByRole("combobox", { name: "Juego" }),
            "chinchon-classic",
        );
    },
};
