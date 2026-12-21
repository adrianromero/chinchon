// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import Settings from "lucide-solid/icons/settings";
import CircleQuestionMark from "lucide-solid/icons/circle-question-mark";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { fn } from "storybook/test";
import Button, { ButtonLink } from "../src/components/Button";
import Player from "../src/components/Player";
import Toolbar from "../src/components/Toolbar";

const meta = {
    title: "Componentes/Barra de herramientas",
    component: Toolbar,
    parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ConPerfil: Story = {
    args: {
        start: (
            <Button variant="profile" onClick={fn()}>
                <Player name="Lola" avatar={2} class="chinchonplayer-button" />
            </Button>
        ),
        children: (
            <>
                <Button
                    variant="icon"
                    aria-label="Conexión MQTT"
                    onClick={fn()}
                >
                    <Settings aria-hidden="true" />
                </Button>
                <ButtonLink
                    variant="icon"
                    aria-label="Guía de Chinchón y más"
                    href={import.meta.env.BASE_URL + "guia.html"}
                >
                    <CircleQuestionMark aria-hidden="true" />
                </ButtonLink>
            </>
        ),
    },
};
export const Confirmacion: Story = {
    args: {
        logo: true,
        children: (
            <>
                <Button variant="secondary" onClick={fn()}>
                    Cancelar
                </Button>
                <Button onClick={fn()}>Aceptar</Button>
            </>
        ),
    },
};
