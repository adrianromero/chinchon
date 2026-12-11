// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, createSignal } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn } from "storybook/test";
import VariantSelect from "../src/components/VariantSelect";
import { variants } from "../src/components/games/chinchon/model";

const meta = {
    title: "Componentes/Selector de modalidad",
    component: VariantSelect,
    args: { value: "classic", onChange: fn() },
    argTypes: {
        value: { control: "select", options: Object.keys(variants) },
    },
    render: args => {
        const [variant, setVariant] = createSignal(args.value);
        createEffect(() => setVariant(args.value));

        return (
            <VariantSelect
                {...args}
                value={variant()}
                onChange={value => {
                    setVariant(value);
                    args.onChange(value);
                }}
            />
        );
    },
} satisfies Meta<typeof VariantSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Disponible: Story = {
    play: async ({ args, canvas, userEvent }) => {
        const select = canvas.getByRole("combobox", { name: "Modalidad" });
        await expect(select).toHaveValue("classic");
        await userEvent.selectOptions(select, "quick");
        await expect(args.onChange).toHaveBeenLastCalledWith("quick");
        await userEvent.selectOptions(select, "full");
        await expect(args.onChange).toHaveBeenLastCalledWith("full");
        await userEvent.selectOptions(select, "classic");
        await expect(args.onChange).toHaveBeenLastCalledWith("classic");
    },
};

export const Deshabilitado: Story = {
    args: { value: "quick", disabled: true },
    play: async ({ canvas }) => {
        const select = canvas.getByRole("combobox", { name: "Modalidad" });
        await expect(select).toHaveValue("quick");
        await expect(select).toBeDisabled();
    },
};
