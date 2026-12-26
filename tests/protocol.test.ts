// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { describe, expect, it } from "vitest";
import { game } from "../src/components/games/chinchon/engine";
import {
    isAction,
    parseTableView,
} from "../src/components/games/chinchon/protocol";

const players = [
    { conn: "host", label: "Ana", metadata: { name: "Ana", avatar: 0 } },
    {
        conn: "guest",
        label: "Luis",
        metadata: { name: "Luis", avatar: 1, note: "dato local" },
    },
];
const view = parseTableView(game.message(game.init(players), players[0]))!;

describe("mensajes de chinchón", () => {
    it.each([
        null,
        [],
        {},
        { type: "draw", from: "table", revision: 1 },
        { type: "draw", from: "stock", revision: -1 },
        { type: "draw", from: "stock", revision: 1, note: "dato local" },
        { type: "nextRound", revision: 1, note: "dato local" },
        {
            type: "discard",
            card: { deck: 0, suit: "bastos", rank: 13 },
            close: true,
            revision: 0,
        },
        {
            type: "discard",
            card: { deck: 0, joker: 3 },
            close: true,
            revision: 0,
        },
        {
            type: "discard",
            card: { deck: 0, suit: "oros", rank: 7 },
            close: "yes",
            revision: 0,
        },
        {
            type: "discard",
            card: { deck: 0, suit: "oros", rank: 7, note: "dato local" },
            close: false,
            revision: 0,
        },
    ])("rechaza comandos inválidos (%j)", value =>
        expect(isAction(value)).toBe(false),
    );

    it("acepta las vistas individuales producidas por el motor", () => {
        expect(view.self).toBe("host");
        expect(view.hand).toHaveLength(7);
        expect(view.players[1]).not.toHaveProperty("hand");
        expect(view.players[1].account).toEqual({ name: "Luis", avatar: 1 });
    });

    it.each([
        { top: { deck: 0, suit: "picas", rank: 1 } },
        { top: { deck: 0, joker: 1 } },
        { top: { deck: 0, suit: "oros", rank: 8 } },
        { variant: "unknown" },
        { self: "extraño" },
        { players: [view.players[0], view.players[0]] },
        { phase: "roundEnd" },
        { winners: ["desconocido"] },
        { hand: Array(9).fill(view.hand[0]) },
        {
            phase: "finished",
            result: {
                reason: "close",
                closer: "host",
                hands: ["host", "guest"].map(id => ({
                    id,
                    points: 2,
                    groups: [[]],
                    loose: [],
                })),
            },
        },
    ])("descarta vistas dañadas (%j)", change =>
        expect(parseTableView({ ...view, ...change })).toBeNull(),
    );
});
