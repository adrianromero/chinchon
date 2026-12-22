// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import Pause from "lucide-solid/icons/pause";
import CircleQuestionMark from "lucide-solid/icons/circle-question-mark";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn } from "storybook/test";
import Button, { ButtonLink } from "../src/components/Button";
import PlayingCard from "../src/components/cards/PlayingCard";
import Player from "../src/components/Player";

const meta = {
    title: "Componentes/Botones",
    component: Button,
    parameters: {
        controls: { include: ["variant", "compact", "disabled", "children"] },
    },
    args: { children: "Aceptar", onClick: fn() },
    argTypes: {
        variant: {
            control: "select",
            options: [
                "primary",
                "secondary",
                "icon",
                "prominent",
                "profile",
                "card",
            ],
        },
        disabled: { control: "boolean" },
        compact: { control: "boolean" },
    },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primario: Story = {
    play: async ({ args, canvas, userEvent, step }) => {
        await step("Activar con el teclado", async () => {
            await userEvent.tab();
            await expect(
                canvas.getByRole("button", { name: "Aceptar" }),
            ).toHaveFocus();
            await userEvent.keyboard("{Enter}");
            await expect(args.onClick).toHaveBeenCalledOnce();
        });
    },
};
export const Secundario: Story = {
    args: { variant: "secondary", children: "Cancelar" },
};
export const Destacado: Story = {
    args: { variant: "prominent", children: "Crear un juego nuevo" },
};
export const Compacto: Story = {
    args: {
        variant: "secondary",
        compact: true,
        children: "Ordenar por número",
    },
};
export const Deshabilitado: Story = { args: { disabled: true } };
export const ConIcono: Story = {
    args: {
        variant: "icon",
        "aria-label": "Pausa",
        children: <Pause aria-hidden="true" />,
    },
};
export const Perfil: Story = {
    args: {
        variant: "profile",
        children: (
            <Player name="Lola" avatar={2} class="chinchonplayer-button" />
        ),
    },
};
export const Enlace: Story = {
    render: () => (
        <ButtonLink
            variant="icon"
            href={import.meta.env.BASE_URL + "guia.html"}
            aria-label="Guía de Chinchón y más"
        >
            <CircleQuestionMark aria-hidden="true" />
        </ButtonLink>
    ),
};
export const Carta: Story = {
    render: () => (
        <Button
            variant="card"
            style={{ width: "90px" }}
            aria-label="As de oros"
            onClick={fn()}
        >
            <PlayingCard suit="oros" rank={1} />
        </Button>
    ),
};
