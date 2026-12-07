// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn } from "storybook/test";
import { MqttSettingsForm } from "../src/ChinchonMqttSettings";

const broker = "wss://broker.example.test/mqtt";
const meta = {
    id: "pantallas-conexion-mqtt",
    title: "Pantallas/Conexión MQTT",
    component: MqttSettingsForm,
    parameters: { layout: "fullscreen" },
    args: {
        initial: { broker, username: "", password: "" },
        onAccept: fn(),
        onCancel: fn(),
    },
} satisfies Meta<typeof MqttSettingsForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Configuracion: Story = {};
export const DireccionInvalida: Story = {
    args: {
        initial: {
            broker: "mqtt://broker.example.test",
            username: "",
            password: "",
        },
    },
};
export const Guardar: Story = {
    args: { onAccept: fn() },
    play: async ({ args, canvas, userEvent }) => {
        const address = canvas.getByRole("textbox", {
            name: "Dirección del broker",
        });
        const accept = canvas.getByRole("button", { name: "Aceptar" });
        await userEvent.clear(address);
        await expect(accept).toBeDisabled();
        await userEvent.type(address, broker);
        await userEvent.click(accept);
        await expect(args.onAccept).toHaveBeenCalledWith({
            broker,
            username: "",
            password: "",
        });
    },
};
export const Cancelar: Story = {
    args: { onCancel: fn(), onAccept: fn() },
    play: async ({ args, canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }));
        await expect(args.onCancel).toHaveBeenCalledOnce();
        await expect(args.onAccept).not.toHaveBeenCalled();
    },
};
