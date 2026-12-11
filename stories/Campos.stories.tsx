// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, createSignal } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn } from "storybook/test";
import TextField from "../src/components/TextField";
import VariantSelect from "../src/components/VariantSelect";
import { variants } from "../src/components/games/chinchon/model";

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

export const SelectorDeModalidad: StoryObj<typeof VariantSelect> = {
    args: { value: "classic", onChange: fn() },
    argTypes: {
        value: { control: "select", options: Object.keys(variants) },
    },
    parameters: { controls: { include: ["value", "disabled"] } },
    render: args => {
        const [variant, setVariant] = createSignal(args.value);
        createEffect(() => setVariant(args.value));

        return (
            <VariantSelect
                disabled={args.disabled}
                value={variant()}
                onChange={value => {
                    setVariant(value);
                    args.onChange(value);
                }}
            />
        );
    },
    play: async ({ args, canvas, userEvent }) => {
        const select = canvas.getByRole("combobox", { name: "Modalidad" });
        if (args.disabled) {
            await expect(select).toBeDisabled();
            return;
        }
        await expect(select).toBeEnabled();
        await userEvent.selectOptions(select, "quick");
        await expect(args.onChange).toHaveBeenLastCalledWith("quick");
        await userEvent.selectOptions(select, "full");
        await expect(args.onChange).toHaveBeenLastCalledWith("full");
        await userEvent.selectOptions(select, args.value);
        await expect(args.onChange).toHaveBeenLastCalledWith(args.value);
    },
};
