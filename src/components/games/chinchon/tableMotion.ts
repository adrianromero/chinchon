// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { avatarAnchor, handAnchor, type TableTransition } from "../tableMotion";
import type { Card, TableView } from "./model";

type Draw = { type: "draw"; from: "stock" | "discard"; card: Card | null };
type Discard = { type: "discard"; card: Card; refillsStock: boolean };
type TableMove = (Draw | Discard) & { player: string; local: boolean };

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

export function chinchonTransition(
    before: TableView | null,
    next: TableView,
): TableTransition & { refillsStock?: boolean } {
    const move = tableMove(before, next);
    const deal =
        next.phase === "draw" &&
        next.turn === 1 &&
        (before
            ? next.round === before.round + 1 ||
              (before.phase === "finished" && next.round === 1)
            : next.revision === 0);
    if (!move) return { deal };

    const avatar = avatarAnchor(move.player);
    if (move.type === "discard") {
        return {
            refillsStock: move.refillsStock,
            travel: {
                from: move.local ? handAnchor(move.card) : avatar,
                to: "discard",
                card: move.card,
                profile: move.local ? "between-cards" : "from-avatar",
                shift: move.local ? ["hand"] : [],
                beforeResult: !!next.result,
            },
        };
    }

    return {
        travel: {
            from: move.from,
            to: move.local && move.card ? handAnchor(move.card) : avatar,
            card: move.card,
            profile: move.local ? "to-hand" : "to-avatar",
            angle: move.from === "stock" ? -4 : 0,
            flip: move.from === "stock" && move.local,
            shift: move.local ? ["hand"] : [],
        },
    };
}
