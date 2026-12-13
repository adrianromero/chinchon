// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Meta, StoryObj } from "storybook-solidjs-vite";
import AnimatedOverlay, {
    type OverlayAnimation,
} from "../src/components/overlays/AnimatedOverlay";
import { defeatStamps } from "../src/components/overlays/defeatStamps";
import { victoryFireworks } from "../src/components/overlays/victoryFireworks";
import {
    acesFan,
    fallingCards,
    goldRain,
    rainstorm,
} from "../src/components/overlays/alternateAnimations";

function OverlayExample(props: { animation: OverlayAnimation }) {
    return (
        <div style={{ "min-height": "100dvh", background: "var(--bg-light)" }}>
            <AnimatedOverlay animation={props.animation} />
        </div>
    );
}

const meta = {
    title: "Componentes/Overlays",
    component: OverlayExample,
    parameters: {
        layout: "fullscreen",
        screenLayout: false,
        controls: { disable: true },
    },
} satisfies Meta<typeof OverlayExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FuegosDeVictoria: Story = {
    name: "Victoria · Fuegos artificiales",
    args: { animation: victoryFireworks },
};
export const LluviaDeOros: Story = {
    name: "Victoria · Lluvia de oros",
    args: { animation: goldRain },
};
export const AbanicoDeAses: Story = {
    name: "Victoria · Abanico de ases",
    args: { animation: acesFan },
};
export const SellosDeDerrota: Story = {
    name: "Derrota · Sellos",
    args: { animation: defeatStamps },
};
export const CastilloDeNaipes: Story = {
    name: "Derrota · Castillo de naipes",
    args: { animation: fallingCards },
};
export const Chaparron: Story = {
    name: "Derrota · Chaparrón",
    args: { animation: rainstorm },
};
