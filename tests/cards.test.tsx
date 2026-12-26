// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createSignal } from "solid-js";
import { render } from "solid-js/web";
import { expect, it } from "vitest";
import PlayingCard from "../src/components/cards/PlayingCard";
import {
    ranks,
    suits,
    type Card,
} from "../src/components/games/chinchon/model";

it("mantiene las ilustraciones, el índice y la cantidad de motivos al cambiar el descarte", () => {
    const target = document.createElement("div");
    const [card, setCard] = createSignal<Card>({
        deck: 0,
        suit: "oros",
        rank: 1,
    });
    const dispose = render(() => <PlayingCard {...card()} />, target);
    try {
        for (const suit of suits) {
            for (const rank of [...ranks, 8, 9] as const) {
                setCard({ deck: 0 as const, suit, rank });
                expect(target.querySelectorAll("text")).toHaveLength(1);
                expect(target.querySelector("text")?.textContent).toBe(
                    String(rank),
                );
                const suitIndex = target.querySelector(
                    'svg[aria-hidden="true"]',
                );
                expect(suitIndex?.querySelector("path")).not.toBeNull();
                expect(suitIndex?.previousElementSibling).toBe(
                    target.querySelector("text"),
                );
                expect(
                    target.querySelectorAll(
                        ".playing-card-pips image:not(.playing-card-separator)",
                    ),
                ).toHaveLength(rank >= 2 && rank <= 9 ? rank : 0);
                expect(
                    target.querySelectorAll(".playing-card-separator"),
                ).toHaveLength(
                    rank === 2 && (suit === "oros" || suit === "copas") ? 1 : 0,
                );
                if (rank === 1 || rank >= 10)
                    expect(
                        target.querySelector("image")?.getAttribute("href"),
                    ).toMatch(new RegExp(`/cartas/${suit}-${rank}\\.webp$`));
                expect(
                    target.querySelector("svg")?.getAttribute("aria-label"),
                ).toContain(suit);
            }
        }
    } finally {
        dispose();
    }
});

it("mantiene el reverso oculto al alternarlo con una cara", () => {
    const target = document.createElement("div");
    const [back, setBack] = createSignal(true);
    const dispose = render(
        () => (
            <PlayingCard
                {...(back()
                    ? { faceDown: true as const }
                    : { deck: 0, suit: "bastos" as const, rank: 12 as const })}
            />
        ),
        target,
    );
    try {
        expect(target.querySelector("svg")?.getAttribute("aria-label")).toBe(
            "Carta boca abajo",
        );
        expect(target.querySelector(".playing-card-back")).not.toBeNull();
        expect(target.querySelector("image")).toBeNull();
        setBack(false);
        expect(target.querySelector("svg")?.getAttribute("aria-label")).toBe(
            "Rey de bastos",
        );
        expect(target.querySelector(".playing-card-back")).toBeNull();
        setBack(true);
        expect(target.querySelector(".playing-card-back")).not.toBeNull();
        expect(target.querySelector("image")).toBeNull();
        expect(target.querySelector("text")).toBeNull();
    } finally {
        dispose();
    }
});

it("muestra la ilustración del comodín sin número ni palo", () => {
    const target = document.createElement("div");
    const [joker, setJoker] = createSignal<1 | 2 | 3>(1);
    const dispose = render(() => <PlayingCard joker={joker()} />, target);
    try {
        expect(
            target.querySelector('svg[role="img"]')?.getAttribute("aria-label"),
        ).toBe("Comodín");
        expect(target.querySelector(".playing-card-frame")).not.toBeNull();
        expect(target.querySelector("text")).toBeNull();
        expect(
            target.querySelector('svg[aria-hidden="true"] circle'),
        ).not.toBeNull();
        for (const variant of [1, 2, 3] as const) {
            setJoker(variant);
            expect(target.querySelector("image")?.getAttribute("href")).toMatch(
                new RegExp(`/cartas/comodin-${variant}\\.webp$`),
            );
        }
    } finally {
        dispose();
    }
});

it("alterna colores y orientaciones en las dos filas del seis de bastos", () => {
    const target = document.createElement("div");
    const dispose = render(
        () => <PlayingCard suit="bastos" rank={6} />,
        target,
    );
    try {
        const marks = [...target.querySelectorAll(".playing-card-pips image")];
        expect(
            marks.map(mark => mark.getAttribute("href")?.split("/").at(-1)),
        ).toEqual(
            ["verde", "rojo", "verde", "rojo", "verde", "rojo"].map(
                tone => `basto-${tone}.webp`,
            ),
        );
        expect(
            marks.map(
                mark =>
                    mark
                        .getAttribute("transform")
                        ?.match(/rotate\((\d+)\)/)?.[1],
            ),
        ).toEqual(["0", "180", "0", "180", "0", "180"]);
    } finally {
        dispose();
    }
});
