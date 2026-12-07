// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { defineConfig } from "vitest/config";
import solid from "vite-plugin-solid";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

export default defineConfig({
    plugins: [solid()],
    test: {
        projects: [
            {
                extends: true,
                test: {
                    name: "unit",
                    environment: "jsdom",
                    include: ["tests/**/*.test.{ts,tsx}"],
                    restoreMocks: true,
                },
            },
            {
                extends: true,
                plugins: [
                    storybookTest({ storybookScript: "npm run storybook" }),
                ],
                test: {
                    name: "storybook",
                    browser: {
                        enabled: true,
                        headless: true,
                        provider: playwright(
                            process.env.STORYBOOK_CHROME === "1"
                                ? { launchOptions: { channel: "chrome" } }
                                : {},
                        ),
                        instances: [{ browser: "chromium" }],
                    },
                },
            },
        ],
    },
});
