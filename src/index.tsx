/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

/* @refresh reload */
import { render } from "solid-js/web";

import GameChinchon from "./GameChinchon";
import "./index.css";

window.addEventListener("contextmenu", e => e.preventDefault());
document.addEventListener("touchstart", () => {}, { passive: true });

const root = document.getElementById("root");

if (import.meta.env.DEV && !(root instanceof HTMLElement)) {
    throw new Error(
        "Root element not found. Did you forget to add it to your index.html? Or maybe the id attribute got misspelled?",
    );
}

render(() => <GameChinchon />, root!);
