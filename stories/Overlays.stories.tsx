// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Meta, StoryObj } from "storybook-solidjs-vite";
import AnimatedOverlay, {
    type OverlayAnimation,
} from "../src/components/overlays/AnimatedOverlay";
import { defeatStamps } from "../src/components/overlays/defeatStamps";
import { victoryFireworks } from "../src/components/overlays/victoryFireworks";

function OverlayExample(props: { animation: OverlayAnimation }) {
    return (
        <div
            style={{
                "min-height": "100dvh",
                padding: "1rem",
                "box-sizing": "border-box",
                background: "var(--bg-light)",
            }}
        >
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
    name: "Fuegos de victoria",
    args: { animation: victoryFireworks },
};
export const SellosDeDerrota: Story = {
    name: "Sellos de derrota",
    args: { animation: defeatStamps },
};
