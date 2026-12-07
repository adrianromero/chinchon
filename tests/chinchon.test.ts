// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vitest";
import { game, type Match } from "../src/components/games/chinchon/engine";
import {
    arrangement,
    canClose,
    deck,
    isRun,
} from "../src/components/games/chinchon/hands";
import {
    ranks,
    suits,
    sameCard,
    type Card,
} from "../src/components/games/chinchon/model";
import { parseTableView } from "../src/components/games/chinchon/protocol";
import { tableMove } from "../src/components/games/tableMotion";

const players = ["Ana", "Luis", "Leo", "Mar", "Paz"].map((name, avatar) => ({
    conn: name,
    label: name,
    metadata: { name, avatar },
}));

function cards(spec: string): Card[] {
    return spec.split(" ").map(token => {
        const rank = ranks.find(rank => rank === Number(token.slice(0, -1)));
        const suit = suits["OCEB".indexOf(token.slice(-1))];
        if (!rank || !suit) throw Error(`Carta desconocida: ${token}`);
        return { rank, suit };
    });
}

function act(s: Match, payload: object, conn = s.seats[s.current].id) {
    return game.next(s, {
        id: "test",
        conn,
        payload: { revision: s.revision, ...payload },
    });
}

const viewFor = (state: Match, seat: number) =>
    parseTableView(game.message(state, players[seat]));

// A known opening hand for each seat, with the next stock card fixed for Ana.
function position(hands: string[], nextCard: string) {
    const s = game.init(players.slice(0, hands.length));
    const drawn = cards(nextCard)[0];
    s.seats.forEach((seat, i) => {
        seat.hand = cards(hands[i]);
    });
    const taken = [drawn, ...s.seats.flatMap(seat => seat.hand)];
    const remaining = deck().filter(
        card => !taken.some(other => sameCard(card, other)),
    );
    expect(remaining.length + taken.length).toBe(40);
    s.pile = [remaining.pop()!];
    s.stock = [...remaining, drawn];
    return s;
}

function endTurn(s: Match, close: boolean) {
    const card = s.stock.at(-1)!;
    const afterDraw = act(s, { type: "draw", from: "stock" });
    return act(afterDraw, { type: "discard", card, close });
}

describe("reglas de la baraja española", () => {
    it.each([
        ["4O 5O 6O 7O 10O 11O 12O", true, 0, true],
        ["2O 2C 2E 4B 5B 6B 7B", false, 0, true],
        ["2O 2C 2E 4B 5B 6B 5O", false, 5, true],
        ["2O 2C 2E 4B 5B 6B 6O", false, 6, false],
        ["3O 4O 5O 6O 7O 1C 1E", false, 2, false],
        ["2O 3O 4O 5O 6O 4C 4E", false, 8, false],
        ["7B 10B 11B 2O 2C 2E 1O", false, 1, true],
        ["11C 12C 1C 1B 3E 5B 10O", false, 37, false],
    ] as const)("evalúa %s", (spec, natural, loosePoints, close) => {
        const hand = cards(spec);
        expect(isRun(hand)).toBe(natural);
        expect(arrangement(hand).points).toBe(loosePoints);
        expect(canClose(hand)).toBe(close);
    });
});

describe("mesa y turnos", () => {
    it.each([2, 3, 4, 5])(
        "reparte las 40 cartas únicas entre %i personas",
        count => {
            const s = game.init(players.slice(0, count));
            expect(s.stock.length).toBe(39 - 7 * count);
            expect(s.pile).toHaveLength(1);
            for (const seat of s.seats) expect(seat.hand).toHaveLength(7);
            const all = [
                ...s.stock,
                ...s.pile,
                ...s.seats.flatMap(p => p.hand),
            ];
            expect(new Set(all.map(c => c.rank + c.suit)).size).toBe(40);
            expect(s.current).toBe(0);
        },
    );

    it("oculta las manos rivales y valida turno, fase y revisión", () => {
        const s = game.init(players.slice(0, 3));
        const top = s.pile[0];
        const take = { type: "draw", from: "discard" };
        expect(act(s, take, "Luis")).toBe(s);
        const drawn = act(s, take);
        expect(drawn.seats[0].hand).toHaveLength(8);
        expect(s.seats[0].hand).toHaveLength(7);
        expect(act(drawn, take)).toBe(drawn);
        expect(act(drawn, { type: "discard", card: top, close: false })).toBe(
            drawn,
        );
        const discard = {
            type: "discard",
            card: drawn.seats[0].hand[0],
            close: false,
        };
        expect(act(drawn, { ...discard, revision: s.revision })).toBe(drawn);
        const view = parseTableView(game.message(drawn, players[1]));
        expect(view?.hand).toEqual(drawn.seats[1].hand);
        expect(view?.players[0]).toHaveProperty("count", 8);
        expect(view?.players[0]).not.toHaveProperty("hand");
        expect(view?.forbidden).toBeNull();
        expect(view?.closableDiscards).toEqual([]);
        expect(view?.result).toBeNull();
        expect(game.message(s, { ...players[0], conn: "extra" })).toBeNull();
        expect(act(drawn, discard).current).toBe(1);
    });

    it("recicla el descarte cuando termina el mazo sin perder su carta visible", () => {
        let s = game.init(players);
        const initialTop = s.pile[0];
        const initialStock = [...s.stock];
        for (let i = 1; i < initialStock.length; i++) s = endTurn(s, false);
        const card = s.stock.at(-1)!;
        const before = act(s, { type: "draw", from: "stock" });
        s = act(before, { type: "discard", card, close: false });
        expect(tableMove(viewFor(before, 0), viewFor(s, 0))).toMatchObject({
            type: "discard",
            card,
            refillsStock: true,
        });
        expect(s.stock).toHaveLength(4);
        expect(s.pile).toEqual([initialStock[0]]);
        expect(s.stock).toContainEqual(initialTop);
        expect(s.current).toBe(4);
    });
});

describe("jugadas visibles para animar la mesa", () => {
    it("reserva la cara del robo del mazo para quien robó", () => {
        const before = game.init(players.slice(0, 2));
        const after = act(before, { type: "draw", from: "stock" });
        expect(tableMove(viewFor(before, 0), viewFor(after, 0))).toEqual({
            type: "draw",
            from: "stock",
            player: "Ana",
            local: true,
            card: after.seats[0].hand.at(-1),
        });
        expect(tableMove(viewFor(before, 1), viewFor(after, 1))).toEqual({
            type: "draw",
            from: "stock",
            player: "Ana",
            local: false,
            card: null,
        });
    });

    it("distingue las cartas públicas y omite revisiones repetidas o perdidas", () => {
        const first = game.init(players.slice(0, 2));
        const drawn = act(first, { type: "draw", from: "discard" });
        const discarded = act(drawn, {
            type: "discard",
            card: first.seats[0].hand[0],
            close: false,
        });
        const before = viewFor(first, 1);
        const afterDraw = viewFor(drawn, 1);
        const afterDiscard = viewFor(discarded, 1);
        expect(tableMove(before, afterDraw)).toEqual({
            type: "draw",
            from: "discard",
            player: "Ana",
            local: false,
            card: before?.top,
        });
        expect(tableMove(afterDraw, afterDiscard)).toEqual({
            type: "discard",
            player: "Ana",
            local: false,
            card: afterDiscard?.top,
            refillsStock: false,
        });
        expect(tableMove(null, afterDraw)).toBeUndefined();
        expect(tableMove(afterDraw, afterDraw)).toBeUndefined();
        expect(tableMove(before, afterDiscard)).toBeUndefined();
    });
});

describe("recuento y final", () => {
    const clean = "2O 2C 2E 4B 5B 6B 7B";
    const eight = "2B 3B 1B 5C 5O 5E 10C"; // As, dos y tres de bastos; tres cincos; sota suelta.

    it("acepta cerrar en el primer turno, resta diez y acaba al alcanzar exactamente 100", () => {
        const s = position([clean, eight], "4C");
        s.seats[0].score = 4;
        s.seats[1].score = 92;
        const end = endTurn(s, true);
        expect(end.phase).toBe("finished");
        expect(end.seats.map(p => p.score)).toEqual([-6, 100]);
        expect(end.winners).toEqual(["Ana"]);
        expect(end.result?.reason).toBe("close");
    });

    it("bloquea un cierre con dos ases sueltos aun sumando sólo dos", () => {
        const s = position(
            ["3O 4O 5O 6O 7O 1C 1E", "2B 3B 1B 5C 5B 5E 10C"],
            "4C",
        );
        const drawn = act(s, { type: "draw", from: "stock" });
        expect(
            act(drawn, { type: "discard", card: cards("4C")[0], close: true }),
        ).toBe(drawn);
    });

    it("reserva la bonificación a quien cierra y rota el inicio de la ronda", () => {
        const s = position(
            ["2O 2C 2E 4B 5B 6B 5O", "3O 3C 3E 7E 10E 11E 12E"],
            "4C",
        );
        const end = endTurn(s, true);
        expect(end.seats.map(p => p.score)).toEqual([5, 0]);
        expect(end.phase).toBe("roundEnd");
        expect(act(end, { type: "nextRound" }, "Luis")).toBe(end);
        const next = act(end, { type: "nextRound" }, "Ana");
        expect(next.current).toBe(1);
        expect(next.turn).toBe(1);
        expect(next.round).toBe(2);
        expect(next.seats.map(p => p.score)).toEqual([5, 0]);
    });

    it("da prioridad al chinchón declarado en el turno 80", () => {
        const s = position(
            ["4O 5O 6O 7O 10O 11O 12O", "3C 4C 5C 1B 2B 3B 1E"],
            "6C",
        );
        s.turn = 80;
        s.seats[0].score = 99;
        const voluntary = endTurn(s, true);
        expect(voluntary.result?.reason).toBe("chinchon");
        expect(voluntary.winners).toEqual(["Ana"]);
        const forced = endTurn(s, false);
        expect(forced.result?.reason).toBe("limit");
        expect(forced.seats[0].score).toBe(99);
        expect(forced.winners).toEqual([]);
    });

    it("otorga victoria compartida por mínima puntuación", () => {
        const s = position([clean, eight, "1O 1E 1C 11O 11C 11B 3E"], "4C");
        [51, 92, 38].forEach((score, i) => {
            s.seats[i].score = score;
        });
        const end = endTurn(s, true);
        expect(end.seats.map(p => p.score)).toEqual([41, 100, 41]);
        expect(end.winners).toEqual(["Ana", "Leo"]);
    });
});
