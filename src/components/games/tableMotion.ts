// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Card, TableView } from "./chinchon/model";

type Draw = { type: "draw"; from: "stock" | "discard"; card: Card | null };
type Discard = { type: "discard"; card: Card; refillsStock: boolean };
export type TableMove = (Draw | Discard) & { player: string; local: boolean };

export function tableMove(
    before: TableView | null,
    after: TableView | null,
): TableMove | undefined {
    if (
        !before ||
        !after ||
        before.self !== after.self ||
        after.revision !== before.revision + 1 ||
        before.round !== after.round
    )
        return;

    const player = before.current;
    const local = player === after.self;
    if (
        before.phase === "draw" &&
        after.phase === "discard" &&
        after.current === player
    ) {
        const from = after.stockCount < before.stockCount ? "stock" : "discard";
        return {
            type: "draw",
            from,
            player,
            local,
            card:
                from === "discard"
                    ? before.top
                    : local
                      ? (after.hand.at(-1) ?? null)
                      : null,
        };
    }
    if (before.phase === "discard" && after.phase !== "discard" && after.top) {
        return {
            type: "discard",
            player,
            local,
            card: after.top,
            refillsStock: before.stockCount === 0 && after.stockCount > 0,
        };
    }
}

export function wantsTableMotion() {
    return !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function measureAnchor(element: HTMLElement | null | undefined) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: element.offsetWidth,
    };
}

export type Anchor = NonNullable<ReturnType<typeof measureAnchor>>;

export const cardKey = (card: Card) =>
    card.joker ? `joker-${card.joker}` : `${card.suit}-${card.rank}`;

const handElements = (table: HTMLElement) =>
    Array.from(
        table.querySelectorAll<HTMLElement>(".table-card[data-card-key]"),
    );

export function measureHand(table: HTMLElement) {
    return new Map(
        handElements(table).map(card => [
            card.dataset.cardKey,
            card.getBoundingClientRect(),
        ]),
    );
}

export function moveHand(
    table: HTMLElement,
    before: ReturnType<typeof measureHand>,
) {
    const cards = handElements(table);
    for (const card of cards) card.classList.remove("table-card-shifting");

    const shifts = cards.map(card => {
        const previous = before.get(card.dataset.cardKey);
        const current = card.getBoundingClientRect();
        return {
            card,
            x: previous ? previous.left - current.left : 0,
            y: previous ? previous.top - current.top : 0,
        };
    });
    for (const { card, x, y } of shifts) {
        if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) continue;
        card.style.setProperty("--card-shift-x", x + "px");
        card.style.setProperty("--card-shift-y", y + "px");
        card.classList.add("table-card-shifting");
    }
}
