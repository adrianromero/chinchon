// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createSignal } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fireEvent, fn } from "storybook/test";
import ChinchonAccount from "../src/ChinchonAccount";
import { AccountContext } from "../src/components/gamenames/Account";

function ProfileExample(props: { initialAlias: string; onBack: () => void }) {
    const account = createSignal({ name: props.initialAlias, avatar: 2 });
    return (
        <AccountContext.Provider value={account}>
            <ChinchonAccount navigateBack={props.onBack} />
        </AccountContext.Provider>
    );
}

const meta = {
    title: "Pantallas/Perfil",
    component: ProfileExample,
    parameters: { layout: "fullscreen" },
    args: { initialAlias: "Lola", onBack: fn() },
} satisfies Meta<typeof ProfileExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EditarPerfil: Story = {
    play: async ({ args, canvas, userEvent, step }) => {
        await step("Validar el alias y guardar el nuevo avatar", async () => {
            const alias = canvas.getByRole("textbox", { name: "Alias" });
            const accept = canvas.getByRole("button", { name: "Aceptar" });
            await userEvent.clear(alias);
            await expect(accept).toBeDisabled();
            await userEvent.type(alias, "Trotacartas");
            await userEvent.click(
                canvas.getByRole("button", { name: "Avatar siguiente" }),
            );
            await userEvent.click(accept);
            await expect(args.onBack).toHaveBeenCalledOnce();
        });
        await step("Restaurar el perfil inicial", async () => {
            const alias = canvas.getByRole("textbox", { name: "Alias" });
            await fireEvent.input(alias, {
                target: { value: args.initialAlias },
            });
            await userEvent.click(
                canvas.getByRole("button", { name: "Avatar anterior" }),
            );
            await userEvent.click(
                canvas.getByRole("button", { name: "Aceptar" }),
            );
        });
    },
};
