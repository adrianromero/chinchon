// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Meta, StoryObj } from "storybook-solidjs-vite";
import TextField from "../src/components/TextField";

const meta = {
    title: "Componentes/Campos",
    component: TextField,
    args: { label: "Alias", value: "Lola", disabled: false },
    argTypes: { disabled: { control: "boolean" } },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Alias: Story = {};
export const CodigoDeSala: Story = {
    args: {
        label: "Juego",
        value: "LUNAROJA",
        variant: "room",
    },
};
export const DireccionMqtt: Story = {
    args: {
        label: "Dirección del broker",
        value: "wss://broker.example.test/mqtt",
        variant: "connection",
        type: "url",
    },
};
export const ContrasenaMqtt: Story = {
    args: {
        label: "Contraseña (opcional)",
        value: "ejemplo",
        variant: "connection",
        type: "password",
    },
};
