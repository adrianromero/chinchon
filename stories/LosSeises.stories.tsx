// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { fn } from "storybook/test";
import { scenes, SeriesExample } from "./seriesExample";

const meta = {
    title: "Pantallas/Los Seises",
    component: SeriesExample,
    parameters: { layout: "fullscreen" },
    args: {
        kind: "seises",
        playerCount: 5,
        stage: "opening",
        navigateBack: fn(),
    },
} satisfies Meta<typeof SeriesExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Reparto: Story = { args: { stage: "opening" } };
export const Abrir: Story = scenes.opening;
export const AbrirConCuatro: Story = {
    ...scenes.opening,
    args: { playerCount: 4 },
};
export const PrimeraRespuesta: Story = scenes.firstReply;
export const ColocarCarta: Story = scenes.place;
export const ProlongarPorArriba: Story = scenes.placeHigh;
export const TurnoDeOtroJugador: Story = {
    ...scenes.other,
    name: "Jugada remota",
};
export const Pasar: Story = scenes.pass;
export const UltimaCarta: Story = { ...scenes.lastCard, name: "Última carta" };
export const UltimaCartaRemota: Story = {
    ...scenes.lastCardRemote,
    name: "Última carta remota",
};
export const ResultadoFinal: Story = scenes.finished;
export const Reconectando: Story = scenes.reconnect;
export const PartidaInterrumpida: Story = scenes.ended;
