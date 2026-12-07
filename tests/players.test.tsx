// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createSignal } from "solid-js";
import { render } from "solid-js/web";
import { expect, it } from "vitest";
import Players, { type ComponentPlayer } from "../src/components/Players";

it("actualiza perfil e imagen con el mismo ID sin reemplazar la fila y retira jugadores ausentes", () => {
    const root = document.createElement("div");
    document.body.append(root);
    const [players, setPlayers] = createSignal<ComponentPlayer[]>([
        {
            id: "same",
            account: { name: "Ana", avatar: 0 },
            image: "/pensando.png",
        },
    ]);
    const dispose = render(() => <Players players={players()} />, root);
    try {
        const name = root.querySelector(".chinchonplayer-name");
        setPlayers([
            {
                id: "same",
                account: { name: "Luis", avatar: 2 },
                image: "/listo.png",
            },
        ]);
        expect(root.textContent).toContain("Luis");
        expect(root.textContent).not.toContain("Ana");
        expect(root.querySelector(".chinchonplayer-name")).toBe(name);
        expect(
            root
                .querySelector<HTMLImageElement>(".chinchonplayers-image")
                ?.getAttribute("src"),
        ).toBe("/listo.png");
        expect(
            root
                .querySelector<HTMLImageElement>(".chinchonplayer-icon")
                ?.getAttribute("src"),
        ).toContain("avatar-003.png");
        setPlayers([{ id: "same", account: { name: "Luis", avatar: 2 } }]);
        expect(root.querySelector(".chinchonplayers-image")).toBeNull();
        setPlayers([]);
        expect(root.querySelector(".chinchonplayer-name")).toBeNull();
    } finally {
        dispose();
        root.remove();
    }
});
