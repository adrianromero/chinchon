import { expect, it } from "vitest";
import { cinquillo, seises } from "../src/components/games/cinquillo/engine";
import {
    canPlay,
    playableCards,
    type Action,
    type Series,
    type View,
} from "../src/components/games/cinquillo/model";
import { parseSeriesView } from "../src/components/games/cinquillo/protocol";

const players = Array.from({ length: 4 }, (_, n) => ({
    conn: String(n),
    label: String(n),
    metadata: { name: String(n), avatar: n },
}));
const message = (conn: string, payload: Action) => ({
    id: "action",
    conn,
    payload,
});

it("abre por el cinco de oros y sigue los índices impresos de una baraja de 40", () => {
    const series: Series = { oros: [], copas: [], espadas: [], bastos: [] };
    expect(canPlay({ suit: "copas", rank: 5 }, series)).toBe(false);
    expect(canPlay({ suit: "oros", rank: 5 }, series)).toBe(true);
    series.oros = [5, 6, 7];
    expect(canPlay({ suit: "oros", rank: 10 }, series)).toBe(true);
    expect(canPlay({ suit: "oros", rank: 11 }, series)).toBe(false);
    expect(canPlay({ suit: "oros", rank: 4 }, series)).toBe(true);
    expect(canPlay({ suit: "copas", rank: 5 }, series)).toBe(true);
});

it("rechaza acciones fuera de turno, pases indebidos y revisiones antiguas", () => {
    const state = cinquillo.init(players);
    const conn = state.seats[state.current].id;
    const card = { suit: "oros", rank: 5 } as const;
    expect(
        cinquillo.next(state, message(conn, { type: "pass", revision: 0 })),
    ).toBe(state);
    expect(
        cinquillo.next(
            state,
            message(players.find(p => p.conn !== conn)!.conn, {
                type: "play",
                card,
                revision: 0,
            }),
        ),
    ).toBe(state);
    expect(
        cinquillo.next(
            state,
            message(conn, { type: "play", card, revision: 1 }),
        ),
    ).toBe(state);
});

it.each([
    { label: "Cinquillo", game: cinquillo },
    { label: "Los Seises", game: seises },
])("$label termina y permite al anfitrión repartir de nuevo", ({ game }) => {
    let state = game.init(players);
    for (let turn = 0; turn < 160 && !state.winner; turn++) {
        const view = game.message(state, players[state.current]) as View;
        expect(parseSeriesView(view)).toBe(view);
        const card = view.playable[0];
        const next = game.next(
            state,
            message(
                view.self,
                card
                    ? { type: "play", card, revision: view.revision }
                    : { type: "pass", revision: view.revision },
            ),
        );
        expect(next.revision).toBe(state.revision + 1);
        state = next;
    }
    expect(state.winner).toBeTruthy();
    expect(state.seats[state.current].hand).toEqual([]);
    const reset: Action = { type: "newGame", revision: state.revision };
    expect(game.next(state, message("1", reset))).toBe(state);
    const next = game.next(state, message("0", reset));
    expect(next.revision).toBe(state.revision + 1);
    expect(next.winner).toBeNull();
    expect(next.seats.every(seat => seat.hand.length === 10)).toBe(true);
});

it("en Los Seises da prioridad a oros solo en la respuesta a la apertura", () => {
    const series: Series = { oros: [6], copas: [], espadas: [], bastos: [] };
    const nextInOros = { suit: "oros", rank: 7 } as const;
    const anotherSix = { suit: "copas", rank: 6 } as const;
    expect(
        playableCards([nextInOros, anotherSix], series, "seises", true),
    ).toEqual([nextInOros]);
    expect(playableCards([anotherSix], series, "seises", true)).toEqual([
        anotherSix,
    ]);
    expect(playableCards([nextInOros, anotherSix], series, "seises")).toEqual([
        nextInOros,
        anotherSix,
    ]);
});
