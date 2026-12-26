// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import {
    fullRanks,
    ranks,
    buildDeck,
    suits,
    type Card,
    type SuitedCard,
} from "../../cards/spanishDeck";
import type { Account } from "../../gamenames/Account";

export const variants = {
    classic: {
        optionId: "ultima-classic",
        titleSuffix: "Clásico",
        ranks,
        jokers: 0,
        decks: 1,
    },
    jokers: {
        optionId: "ultima-jokers",
        titleSuffix: "Con Comodines",
        ranks: fullRanks,
        jokers: 2,
        decks: 1,
    },
    double: {
        optionId: "ultima-double",
        titleSuffix: "Doble Baraja",
        ranks,
        jokers: 2,
        decks: 2,
    },
} as const;
export type Variant = keyof typeof variants;
export type Suit = SuitedCard["suit"];
export type Action = { revision: number } & (
    { type: "play"; card: Card; suit?: Suit } | { type: "draw" | "newGame" }
);
export type View = {
    kind: "ultima";
    variant: Variant;
    revision: number;
    self: string;
    host: string;
    current: string;
    players: { id: string; account: Account; count: number }[];
    hand: Card[];
    top: Card;
    suit: Suit;
    direction: 1 | -1;
    stockCount: number;
    penalty: boolean;
    winner: string | null;
    remainingHands?: Card[][];
};
export function deckSize(variant: Variant) {
    const rules = variants[variant];
    return (rules.ranks.length * suits.length + rules.jokers) * rules.decks;
}

export const deck = (variant: Variant) => buildDeck(variants[variant]);

export const changesSuit = (card: Card) => !!card.joker || card.rank === 10;
export function canPlay(card: Card, top: Card, suit: Suit) {
    return !!card.joker || card.suit === suit || card.rank === top.rank;
}
