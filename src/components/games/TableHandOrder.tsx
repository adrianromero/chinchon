// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createMemo, createSignal, type Accessor } from "solid-js";
import Button from "../Button";
import { suits, type Card } from "../cards/spanishDeck";

export function createHandOrder<T extends Card>(
    hand: Accessor<readonly T[]>,
    animate: (update: () => void) => void,
) {
    const [byRank, setByRank] = createSignal(false);
    const cards = createMemo(() => {
        const sortByRank = byRank();

        return [...hand()].sort((a, b) => {
            const deckOrder = a.deck - b.deck;
            if (a.joker || b.joker)
                return (a.joker ?? 0) - (b.joker ?? 0) || deckOrder;

            const suitOrder = suits.indexOf(a.suit) - suits.indexOf(b.suit);
            const rankOrder = a.rank - b.rank;
            return sortByRank
                ? rankOrder || suitOrder || deckOrder
                : suitOrder || rankOrder || deckOrder;
        });
    });

    return {
        cards,
        byRank,
        toggle: () => animate(() => setByRank(value => !value)),
    };
}

export function HandOrderButton(props: {
    order: { byRank: Accessor<boolean>; toggle: () => void };
}) {
    return (
        <Button variant="secondary" compact onClick={props.order.toggle}>
            {props.order.byRank() ? "Ordenar por palo" : "Ordenar por número"}
        </Button>
    );
}
