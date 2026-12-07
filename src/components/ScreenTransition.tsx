// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { ParentProps } from "solid-js";
import "./ScreenTransition.css";

export function changeScreen(update: () => void) {
    if (
        !document.startViewTransition ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
        update();
        return;
    }
    document.startViewTransition(update);
}

export default function ScreenTransition(props: ParentProps) {
    return <div class="screen-transition">{props.children}</div>;
}
