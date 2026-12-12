// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createSignal } from "solid-js";
import type { Variant } from "../src/components/games/chinchon/model";
import type { GameId } from "../src/components/games/gameCatalog";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn } from "storybook/test";
import RoomLobby from "../src/components/RoomLobby";

const player = { id: "host", account: { name: "Lola", avatar: 2 } };
const guest = { id: "guest", account: { name: "Trotacartas", avatar: 18 } };
const hostSettings = {
    gameId: "chinchon",
    onGame: fn(),
    variant: "classic",
    onVariant: fn(),
} as const;

const meta = {
    title: "Pantallas/Sala de juego",
    component: RoomLobby,
    parameters: { layout: "fullscreen" },
    args: {
        room: "LUNAROJA",
        account: guest.account,
        status: "CONNECTING",
        error: "",
        onBack: fn(),
    },
    render: args => {
        const [gameId, setGameId] = createSignal<GameId>(
            args.host?.gameId ?? "chinchon",
        );
        const [variant, setVariant] = createSignal<Variant>(
            args.host?.variant ?? "classic",
        );
        return (
            <RoomLobby
                {...args}
                host={
                    args.host && {
                        ...args.host,
                        gameId: gameId(),
                        onGame: setGameId,
                        variant: variant(),
                        onVariant: setVariant,
                    }
                }
            />
        );
    },
} satisfies Meta<typeof RoomLobby>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Conectando: Story = {};
export const EsperandoAlAnfitrion: Story = {
    args: { status: "CONNECTED" },
    play: async ({ canvas }) => {
        await expect(canvas.queryByRole("combobox")).toBeNull();
        await expect(
            canvas.queryByRole("button", { name: "Comenzar" }),
        ).toBeNull();
    },
};
export const SalaLlena: Story = {
    args: { status: "DISCONNECTED", error: "room-full" },
};
export const TiempoAgotado: Story = {
    args: { status: "DISCONNECTED", error: "connection-timeout" },
};
export const EsperandoJugadores: Story = {
    args: {
        status: "CONNECTED",
        account: player.account,
        host: {
            ...hostSettings,
            players: [player],
            networkNotice: "",
            onStart: fn(),
        },
    },
    play: checkHostWaiting,
};
export const ListaParaEmpezar: Story = {
    args: {
        status: "CONNECTED",
        account: player.account,
        host: {
            ...hostSettings,
            players: [player, guest],
            networkNotice: "",
            onStart: fn(),
        },
    },
    play: async ({ args, canvas, userEvent }) => {
        const start = canvas.getByRole("button", { name: "Comenzar" });
        const game = canvas.getByRole("combobox", { name: "Juego" });
        await expect(start).toBeEnabled();
        await expect(game).toHaveValue("chinchon");
        const variant = canvas.getByRole("combobox", { name: "Modalidad" });
        await expect(variant).toHaveValue("classic");
        await userEvent.selectOptions(variant, "quick");
        await expect(variant).toHaveValue("quick");
        await userEvent.selectOptions(variant, "full");
        await expect(variant).toHaveValue("full");
        for (const id of ["cinquillo", "seises"]) {
            await userEvent.selectOptions(game, id);
            await expect(game).toHaveValue(id);
            await expect(
                canvas.queryByRole("combobox", { name: "Modalidad" }),
            ).toBeNull();
            await expect(start).toBeDisabled();
        }
        await userEvent.selectOptions(game, "chinchon");
        const restoredVariant = canvas.getByRole("combobox", {
            name: "Modalidad",
        });
        await expect(restoredVariant).toHaveValue("full");
        await userEvent.selectOptions(restoredVariant, "classic");
        await expect(start).toBeEnabled();
        await userEvent.click(start);
        await expect(args.host?.onStart).toHaveBeenCalledOnce();
    },
};
export const Reconectando: Story = {
    args: {
        status: "CONNECTED",
        account: player.account,
        host: {
            ...hostSettings,
            players: [player, guest],
            networkNotice: "Reconectando con el broker…",
            onStart: fn(),
        },
    },
    play: checkHostWaiting,
};

async function checkHostWaiting({
    canvas,
}: Parameters<NonNullable<Story["play"]>>[0]) {
    await expect(canvas.getByRole("combobox", { name: "Juego" })).toHaveValue(
        "chinchon",
    );
    await expect(
        canvas.getByRole("combobox", { name: "Modalidad" }),
    ).toHaveValue("classic");
    await expect(
        canvas.getByRole("button", { name: "Comenzar" }),
    ).toBeDisabled();
}
