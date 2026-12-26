// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { defineMain } from "storybook-solidjs-vite/node";

export default defineMain({
    stories: ["../stories/**/*.stories.tsx"],
    storySorts: [
        {
            order: [
                "Componentes",
                "Baraja",
                "Pantallas",
                ["Chinchón", "Cinquillo", "Los Seises", "Última", "*"],
            ],
        },
    ],
    addons: ["@storybook/addon-vitest"],
    framework: {
        name: "storybook-solidjs-vite",
        options: {
            builder: { viteConfigPath: ".storybook/vite.config.ts" },
        },
    },
    staticDirs: [{ from: "../LICENSE", to: "/LICENSE" }],
});
