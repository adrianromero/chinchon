// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { ParentProps } from "solid-js";
import "./ScreenLayout.css";

export default function ScreenLayout(props: ParentProps) {
    return (
        <div class="stack-container">
            <main class="stack-layer">{props.children}</main>
        </div>
    );
}
