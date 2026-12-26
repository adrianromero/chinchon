// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { sameCard } from "../../cards/spanishDeck";
import { handAnchor, avatarAnchor, type TableTransition } from "../tableMotion";
import type { View } from "./model";

export function ultimaTransition(
    before: View | null,
    next: View,
): TableTransition {
    if (!before || before.winner)
        return { deal: next.revision === 0 || !!before?.winner };
    const local = before.current === next.self;
    const avatar = avatarAnchor(before.current);
    if (!sameCard(before.top, next.top))
        return {
            travel: {
                from: local ? handAnchor(next.top) : avatar,
                to: "discard",
                card: next.top,
                profile: local ? "between-cards" : "from-avatar",
                shift: local ? ["hand"] : [],
                beforeResult: !!next.winner,
            },
        };
    const count = next.players.find(p => p.id === before.current)?.count;
    if (
        !count ||
        count <= before.players.find(p => p.id === before.current)!.count
    )
        return {};
    const card = local ? next.hand.at(-1)! : null;
    return {
        travel: {
            from: "stock",
            to: card ? handAnchor(card) : avatar,
            card,
            profile: local ? "to-hand" : "to-avatar",
            flip: local,
            angle: -4,
            shift: local ? ["hand"] : [],
        },
    };
}
