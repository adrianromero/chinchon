// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { isRecord, parseAccount } from "../../../commons/validation";
import { isCard, cardKey, suits, type Card } from "../../cards/spanishDeck";
import {
    changesSuit,
    deckSize,
    variants,
    type Action,
    type Variant,
    type View,
    type Suit,
} from "./model";

const uint = (n: unknown): n is number =>
    typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
const isSuit = (s: unknown): s is Suit => suits.some(suit => suit === s);
const isVariant = (v: unknown): v is Variant =>
    typeof v === "string" && Object.hasOwn(variants, v);

export function isAction(value: unknown): value is Action {
    if (!isRecord(value) || !uint(value.revision)) return false;
    const size = Object.keys(value).length;
    if (value.type !== "play")
        return (
            size === 2 && (value.type === "draw" || value.type === "newGame")
        );
    if (!isCard(value.card)) return false;
    return changesSuit(value.card)
        ? size === 4 && isSuit(value.suit)
        : size === 3;
}

export function parseView(value: unknown): View | null {
    if (
        !isRecord(value) ||
        value.kind !== "ultima" ||
        !isVariant(value.variant)
    )
        return null;
    const rules = variants[value.variant];
    const size = deckSize(value.variant);
    const valid = (c: unknown): c is Card =>
        isCard(c) &&
        c.deck < rules.decks &&
        (c.joker ? !!rules.jokers : rules.ranks.some(r => r === c.rank));
    const {
        players,
        hand,
        top,
        suit,
        stockCount,
        winner,
        current,
        self,
        host,
        remainingHands,
        penalty,
        direction,
    } = value;
    if (
        !uint(value.revision) ||
        !valid(top) ||
        !isSuit(suit) ||
        (!changesSuit(top) && top.suit !== suit) ||
        !uint(stockCount) ||
        typeof penalty !== "boolean" ||
        (penalty && (top.rank !== 2 || winner !== null)) ||
        (direction !== 1 && direction !== -1) ||
        !Array.isArray(players) ||
        players.length < 2 ||
        players.length > 5 ||
        !players.every(
            p =>
                isRecord(p) &&
                Object.keys(p).length === 3 &&
                typeof p.id === "string" &&
                p.id &&
                parseAccount(p.account) &&
                uint(p.count) &&
                (p.count === 0) === (p.id === winner),
        )
    )
        return null;
    const ids = new Set(players.map(p => p.id));
    const validHand = (cards: unknown, count: number): cards is Card[] =>
        Array.isArray(cards) && cards.length === count && cards.every(valid);
    if (
        ids.size !== players.length ||
        host !== players[0].id ||
        !ids.has(current) ||
        !ids.has(self) ||
        (winner !== null && winner !== current) ||
        players.reduce((sum, p) => sum + p.count, stockCount) >= size ||
        !validHand(hand, players.find(p => p.id === self).count)
    )
        return null;
    const unique = (cards: Card[]) =>
        new Set(cards.map(cardKey)).size === cards.length;
    if (!unique([top, ...hand])) return null;
    if (winner === null) {
        if (remainingHands !== undefined) return null;
    } else {
        if (
            !Array.isArray(remainingHands) ||
            remainingHands.length !== players.length ||
            !remainingHands.every((cards, i) =>
                validHand(cards, players[i].count),
            ) ||
            !unique([top, ...remainingHands.flat()])
        )
            return null;
        const own = new Set(hand.map(cardKey));
        if (
            !remainingHands[players.findIndex(p => p.id === self)].every(
                (card: Card) => own.has(cardKey(card)),
            )
        )
            return null;
    }
    return value as View;
}
