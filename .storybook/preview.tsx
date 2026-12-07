// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Preview } from "storybook-solidjs-vite";
import ScreenLayout from "../src/components/ScreenLayout";
import "../src/index.css";

const preview: Preview = {
    decorators: [
        (Story, context) =>
            context.parameters.screenLayout === false ? (
                <Story />
            ) : (
                <ScreenLayout>
                    <Story />
                </ScreenLayout>
            ),
    ],
};

export default preview;
