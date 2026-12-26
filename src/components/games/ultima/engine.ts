// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { parseAccount } from "../../../commons/validation";
import { sameCard, shuffled, type Card } from "../../cards/spanishDeck";
import type { GameDefinition } from "../GameDefinition";
import { canPlay, deck, type Variant, type View } from "./model";
import { isAction } from "./protocol";

type Seat = Omit<View["players"][number], "count"> & { hand: Card[] };
export type Match = Pick<
    View,
    "revision" | "variant" | "direction" | "penalty" | "winner" | "suit"
> & {
    seats: Seat[];
    current: number;
    stock: Card[];
    discard: Card[];
};

function deal(
    players: Omit<Seat, "hand">[],
    variant: Variant,
    revision: number,
): Match {
    const cards = deck(variant);
    // La primera carta marca el palo sin activar efectos.
    const ordinary = cards.filter(
        card => !card.joker && ![1, 2, 10, 11].includes(card.rank),
    );
    const top = ordinary[Math.floor(Math.random() * ordinary.length)];
    const stock = shuffled(cards.filter(c => c !== top));
    return {
        variant,
        revision,
        stock,
        discard: [top],
        suit: top.suit!,
        direction: 1,
        penalty: false,
        winner: null,
        current: 0,
        seats: players.map(({ id, account }) => ({
            id,
            account,
            hand: stock.splice(0, 7),
        })),
    };
}

export function createGame(variant: Variant): GameDefinition<Match> {
    return {
        init(players) {
            if (players.length < 2 || players.length > 5)
                throw Error("Aforo incompatible con Última");
            return deal(
                players.map(p => ({
                    id: p.conn,
                    account: parseAccount(p.metadata)!,
                })),
                variant,
                0,
            );
        },
        next(state, { conn, payload }) {
            if (!isAction(payload) || payload.revision !== state.revision)
                return state;
            const revision = state.revision + 1;
            if (payload.type === "newGame")
                return state.winner && conn === state.seats[0].id
                    ? deal(state.seats, state.variant, revision)
                    : state;
            const { seats, current, discard } = state;
            const seat = seats[current];
            if (state.winner || conn !== seat.id) return state;
            const top = discard.at(-1)!;
            const legal = (card: Card) => canPlay(card, top, state.suit);
            const advance = (steps: number) =>
                (current + steps + seats.length) % seats.length;
            const replaceHand = (hand: Card[]) =>
                seats.map(s => (s === seat ? { ...s, hand } : s));
            if (payload.type === "play") {
                const card = seat.hand.find(c => sameCard(c, payload.card));
                if (state.penalty || !card || !legal(card)) return state;
                const hand = seat.hand.filter(c => c !== card);
                const direction =
                    card.rank === 11
                        ? state.direction === 1
                            ? -1
                            : 1
                        : state.direction;
                const winner = hand.length ? null : seat.id;
                return {
                    ...state,
                    revision,
                    seats: replaceHand(hand),
                    discard: [...discard, card],
                    direction,
                    suit: payload.suit ?? card.suit!,
                    winner,
                    penalty: !winner && card.rank === 2,
                    current: winner
                        ? current
                        : advance(direction * (card.rank === 1 ? 2 : 1)),
                };
            }
            if (!state.penalty && seat.hand.some(legal)) return state;
            let stock = state.stock.slice(),
                pile = discard;
            const hand = seat.hand.slice();
            for (let i = 0; i < (state.penalty ? 2 : 1); i++) {
                if (!stock.length) {
                    stock = shuffled(pile.slice(0, -1));
                    pile = [top];
                }
                const card = stock.pop();
                if (!card) break;
                hand.push(card);
            }
            return {
                ...state,
                revision,
                current: advance(state.direction),
                penalty: false,
                stock,
                discard: pile,
                seats: replaceHand(hand),
            };
        },
        message(state, player): View | null {
            const seat = state.seats.find(s => s.id === player.conn);
            if (!seat) return null;
            const {
                variant,
                revision,
                direction,
                penalty,
                winner,
                suit,
                seats,
            } = state;
            return {
                kind: "ultima",
                variant,
                revision,
                direction,
                penalty,
                winner,
                suit,
                self: seat.id,
                host: seats[0].id,
                current: seats[state.current].id,
                players: seats.map(({ id, account, hand }) => ({
                    id,
                    account,
                    count: hand.length,
                })),
                hand: seat.hand,
                top: state.discard.at(-1)!,
                stockCount: state.stock.length,
                ...(winner ? { remainingHands: seats.map(s => s.hand) } : {}),
            };
        },
    };
}
