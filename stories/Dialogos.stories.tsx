// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { onMount } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, waitFor } from "storybook/test";
import Button from "../src/components/Button";
import CommonDialog from "../src/components/CommonDialog";

function DialogExample(props: {
    title: string;
    dismissible: boolean;
    initiallyOpen: boolean;
}) {
    let dialog!: HTMLDialogElement;
    onMount(() => {
        if (props.initiallyOpen) dialog.showModal();
    });

    return (
        <>
            <Button onClick={() => dialog.showModal()}>Abrir diálogo</Button>
            <CommonDialog
                title={props.title}
                dismissible={props.dismissible}
                onRef={element => (dialog = element)}
            >
                <Button
                    variant="secondary"
                    autofocus
                    onClick={() => dialog.close()}
                >
                    {props.dismissible ? "Continuar" : "Salir"}
                </Button>
            </CommonDialog>
        </>
    );
}

const meta = {
    id: "componentes-dialogos",
    title: "Componentes/Diálogos",
    component: DialogExample,
    args: { title: "Opciones", dismissible: true, initiallyOpen: true },
} satisfies Meta<typeof DialogExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Opciones: Story = {};
export const AbrirYCerrar: Story = { args: { initiallyOpen: false } };
export const FinDePartida: Story = {
    args: { title: "Se ha terminado el juego", dismissible: false },
};
export const CierreConTeclado: Story = {
    play: async ({ canvas, userEvent }) => {
        await waitFor(() =>
            expect(
                canvas.getByRole("dialog", { name: "Opciones" }),
            ).toBeVisible(),
        );
        await expect(
            canvas.getByRole("button", { name: "Continuar" }),
        ).toHaveFocus();
        await userEvent.keyboard("{Enter}");
        await waitFor(() => expect(canvas.queryByRole("dialog")).toBeNull());
    },
};
