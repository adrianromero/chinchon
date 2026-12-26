// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { expect, it } from "vitest";
import {
    cardKey,
    sameCard,
    type Card,
} from "../src/components/cards/spanishDeck";
import { createGame, type Match } from "../src/components/games/ultima/engine";
import { canPlay, deck } from "../src/components/games/ultima/model";
import { isAction, parseView } from "../src/components/games/ultima/protocol";
import { ultimaTransition } from "../src/components/games/ultima/tableMotion";
import { isAction as chinchonAction } from "../src/components/games/chinchon/protocol";
import { isSeriesAction } from "../src/components/games/cinquillo/protocol";

const players = Array.from({ length: 5 }, (_, i) => ({
    conn: String(i),
    label: String(i),
    metadata: { name: "Jugador " + i, avatar: i },
}));
const game = createGame("double");
const card = (rank: NonNullable<Card["rank"]>, deck: 0 | 1 = 0): Card => ({
    rank,
    suit: "oros",
    deck,
});
const other: Card = { deck: 0, suit: "copas", rank: 7 };
function match(first: Card, count = 3) {
    const state = game.init(players.slice(0, count));
    state.seats[0].hand = [first, other];
    state.discard = [card(5)];
    state.suit = "oros";
    return state;
}
function act(s: Match, payload: object, conn = s.seats[s.current].id) {
    return game.next(s, {
        id: "play",
        conn,
        payload: { revision: s.revision, ...payload },
    });
}
const play = (s: Match) =>
    act(s, { type: "play", card: s.seats[s.current].hand[0] });
it.each([
    ["classic", 40],
    ["jokers", 50],
    ["double", 84],
] as const)(
    "reparte %s sin perder cartas y con vistas privadas",
    (variant, size) => {
        const engine = createGame(variant);
        expect(() => engine.init(players.slice(0, 1))).toThrow();
        for (let n = 2; n <= 5; n++) {
            const s = engine.init(players.slice(0, n));
            const all = [
                ...s.stock,
                ...s.discard,
                ...s.seats.flatMap(p => p.hand),
            ];
            expect(all).toHaveLength(size);
            expect(new Set(all.map(cardKey))).toEqual(
                new Set(deck(variant).map(cardKey)),
            );
            expect(all.filter(c => c.deck === 1)).toHaveLength(
                variant === "double" ? 42 : 0,
            );
            expect(all.filter(c => c.joker)).toHaveLength(
                variant === "classic" ? 0 : variant === "double" ? 4 : 2,
            );
            expect(all.filter(c => c.rank === 9)).toHaveLength(
                variant === "jokers" ? 4 : 0,
            );
            for (let i = 0; i < n; i++) {
                const v = parseView(engine.message(s, players[i]))!;
                expect(v.hand).toEqual(s.seats[i].hand);
                expect(v.hand).toHaveLength(7);
                expect(v.stockCount).toBe(size - 7 * n - 1);
                expect(v).not.toHaveProperty("remainingHands");
                expect(v).not.toHaveProperty("stock");
                expect(v.players.every(p => !("hand" in p))).toBe(true);
            }
        }
    },
);
it("valida el turno, la revisión, el palo y el ejemplar de la carta", () => {
    const s = match(card(4, 1));
    for (const action of [
        { type: "draw" },
        { type: "play", card: other },
        { type: "play", card: card(4) },
        { type: "play", card: card(4, 1), revision: 2 },
        { type: "newGame" },
    ])
        expect(act(s, action)).toBe(s);
    expect(act(s, { type: "play", card: card(4, 1) }, "1")).toBe(s);
    s.seats[0].hand.push(card(4));
    expect(play(s).seats[0].hand).toEqual([other, card(4)]);
    expect(sameCard({ deck: 1, joker: 1 }, { deck: 0, joker: 1 })).toBe(false);
    expect(canPlay({ ...other, rank: 5 }, card(5), "oros")).toBe(true);
});
it("salta con el as, invierte con el caballo y avanza con el rey", () => {
    expect(play(match(card(1))).current).toBe(2);
    expect(play(match(card(1), 2)).current).toBe(0);
    expect(play(match(card(11)))).toMatchObject({ direction: -1, current: 2 });
    expect(play(match(card(12)))).toMatchObject({ direction: 1, current: 1 });
});
it.each([card(10), { deck: 1, joker: 2 } as Card])(
    "exige elegir palo con %o",
    c => {
        const s = match(c);
        expect(play(s)).toBe(s);
        expect(act(s, { type: "play", card: c, suit: "picas" })).toBe(s);
        const next = act(s, { type: "play", card: c, suit: "copas" });
        expect(next.suit).toBe("copas");
        expect(canPlay(other, c, next.suit)).toBe(true);
        expect(canPlay(card(4), c, next.suit)).toBe(false);
    },
);
it("obliga a robar dos sin acumular y recicla solo el descarte inferior", () => {
    const s = match(card(2));
    s.stock = [card(7)];
    s.seats[1].hand = [card(2, 1)];
    const penalty = play(s);
    expect(play(penalty)).toBe(penalty);
    const next = act(penalty, { type: "draw" });
    expect(next.penalty).toBe(false);
    expect(next.current).toBe(2);
    expect(next.seats[1].hand).toEqual([card(2, 1), card(7), card(5)]);
    expect(next.discard).toEqual([card(2)]);
    expect(s.stock).toHaveLength(1);
});
it("roba y pasa, con reverso en el vuelo de un rival", () => {
    const s = match(other);
    const drawn = card(6);
    s.seats[0].hand = [other];
    const rest = deck("double").filter(
        c => ![other, drawn, ...s.discard].some(used => sameCard(used, c)),
    );
    for (const seat of s.seats.slice(1)) seat.hand = rest.splice(0, 7);
    s.stock = [...rest, drawn];
    const next = act(s, { type: "draw" });
    expect(next.current).toBe(1);
    expect(next.seats[0].hand).toEqual([other, card(6)]);
    const remote = (state: Match) =>
        parseView(game.message(state, players[1]))!;
    expect(ultimaTransition(remote(s), remote(next)).travel?.card).toBeNull();
});
it("termina al descartar, muestra las manos y solo el anfitrión reinicia", () => {
    const s = game.init(players);
    const first = card(2);
    const rest = deck("double").filter(
        c => !sameCard(c, first) && !sameCard(c, card(5)),
    );
    s.discard = [card(5)];
    s.suit = "oros";
    s.seats.forEach((seat, i) => (seat.hand = i ? rest.splice(0, 3) : [first]));
    s.stock = rest;
    const done = play(s);
    expect(done).toMatchObject({ winner: "0", penalty: false });
    const view = parseView(game.message(done, players[1]))!;
    expect(view.remainingHands).toEqual(done.seats.map(s => s.hand));
    expect(parseView({ ...view, remainingHands: [] })).toBeNull();
    expect(act(done, { type: "newGame" }, "1")).toBe(done);
    expect(act(done, { type: "newGame" })).toMatchObject({
        winner: null,
        revision: 2,
        variant: "double",
    });
});
it("rechaza datos manipulados y barajas ajenas a la modalidad", () => {
    const engine = createGame("classic");
    const v = parseView(engine.message(engine.init(players), players[0]))!;
    for (const wrong of [
        { variant: "bad" },
        { direction: 0 },
        { stockCount: 40 },
        { remainingHands: [] },
        { penalty: true },
        { hand: v.hand.map(() => v.hand[0]) },
        { top: { ...v.top, deck: 1 } },
        { top: { deck: 0, joker: 1 } },
        { top: { ...v.top, rank: 8 } },
    ])
        expect(parseView({ ...v, ...wrong })).toBeNull();
    for (const deck of [undefined, 1, 2, -1]) {
        const c = { ...card(3), deck };
        const action = { type: "play", revision: 0, card: c };
        expect(isAction(action)).toBe(deck === 1);
        expect(isSeriesAction(action)).toBe(false);
        expect(
            chinchonAction({ ...action, type: "discard", close: false }),
        ).toBe(false);
    }
});
