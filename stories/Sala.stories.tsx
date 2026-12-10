// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn } from "storybook/test";
import RoomLobby from "../src/components/RoomLobby";

const player = { id: "host", account: { name: "Lola", avatar: 2 } };
const guest = { id: "guest", account: { name: "Trotacartas", avatar: 18 } };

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
} satisfies Meta<typeof RoomLobby>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Conectando: Story = {};
export const EsperandoAlAnfitrion: Story = { args: { status: "CONNECTED" } };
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
        host: { players: [player], networkNotice: "", onStart: fn() },
    },
};
export const ListaParaEmpezar: Story = {
    args: {
        status: "CONNECTED",
        account: player.account,
        host: { players: [player, guest], networkNotice: "", onStart: fn() },
    },
    play: async ({ args, canvas, userEvent }) => {
        const start = canvas.getByRole("button", { name: "Comenzar" });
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
            players: [player, guest],
            networkNotice: "Reconectando con el broker…",
            onStart: fn(),
        },
    },
};
