// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { suits } from "../../cards/spanishDeck";
import {
    avatarAnchor,
    cardKey,
    handAnchor,
    type TableTransition,
} from "../tableMotion";
import type { Card, View } from "./model";

export const seriesAnchor = (card: Card) => `series:${cardKey(card)}`;

export function seriesTransition(
    before: View | null,
    next: View,
): TableTransition & { passed?: string } {
    if (!before || before.winner)
        return { deal: !next.winner && !next.series.oros.length };

    const player = before.current;
    const added = suits.flatMap(suit =>
        next.series[suit]
            .filter(rank => !before.series[suit].includes(rank))
            .map(rank => ({ deck: 0 as const, suit, rank })),
    );
    const removed = suits.some(suit =>
        before.series[suit].some(rank => !next.series[suit].includes(rank)),
    );
    if (removed) return {};
    if (!added.length) return next.current !== player ? { passed: player } : {};
    if (added.length !== 1) return {};

    const [card] = added;
    const local = player === next.self;
    return {
        travel: {
            from: local ? handAnchor(card) : avatarAnchor(player),
            to: seriesAnchor(card),
            card,
            profile: local ? "between-cards" : "from-avatar",
            shift: local ? ["hand", "series"] : ["series"],
            beforeResult: !!next.winner,
        },
    };
}
