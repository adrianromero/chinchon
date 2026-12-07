import type { GameDefinition } from "../GameDefinition";
import type { GamePlayer } from "../../../gamecomm/CommContextHooks";
import { parseAccount } from "../../../commons/validation";
import { arrangement, canClose, deck, isRun } from "./hands";
import { sameCard, type Card, type PlayerView, type TableView } from "./model";
import { isAction } from "./protocol";

type Seat = Omit<PlayerView, "count"> & { hand: Card[] };
export type Match = {
    seats: Seat[];
    stock: Card[];
    pile: Card[];
    current: number;
    round: number;
    turn: number;
    revision: number;
    phase: TableView["phase"];
    forbidden: Card | null;
    result: TableView["result"];
    winners: string[];
};

function shuffled(cards: Card[]) {
    const mixed = [...cards];
    for (let i = mixed.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
}

function deal(seats: Seat[], round: number, revision: number): Match {
    const stock = shuffled(deck());
    const players = seats.map(seat => ({ ...seat, hand: [] as Card[] }));
    for (let i = 0; i < 7; ++i)
        for (let offset = 0; offset < players.length; offset++)
            players[(round - 1 + offset) % players.length].hand.push(
                stock.pop()!,
            );
    return {
        seats: players,
        stock,
        pile: [stock.pop()!],
        current: (round - 1) % seats.length,
        round,
        revision,
        turn: 1,
        phase: "draw",
        forbidden: null,
        result: null,
        winners: [],
    };
}

function finish(s: Match, closed: boolean) {
    const closer = closed ? s.seats[s.current].id : null;
    const natural = closed && isRun(s.seats[s.current].hand);
    const hands = s.seats.map(seat => {
        const hand = arrangement(seat.hand, seat.id === closer);
        const points =
            seat.id === closer && !hand.loose.length
                ? natural
                    ? 0
                    : -10
                : hand.points;
        seat.score += points;
        return { id: seat.id, ...hand, points };
    });
    s.result = {
        closer,
        hands,
        reason: natural ? "chinchon" : closed ? "close" : "limit",
    };
    if (natural) s.winners = [closer!];
    else if (s.seats.some(seat => seat.score >= 100)) {
        const min = Math.min(...s.seats.map(seat => seat.score));
        s.winners = s.seats
            .filter(seat => seat.score === min)
            .map(seat => seat.id);
    }
    s.phase = s.winners.length ? "finished" : "roundEnd";
}

export const game: GameDefinition<Match> = {
    init(players: GamePlayer[]) {
        if (players.length < 2 || players.length > 5)
            throw Error("Se necesitan de 2 a 5 jugadores");
        return deal(
            players.map(p => ({
                id: p.conn,
                account: parseAccount(p.metadata)!,
                score: 0,
                hand: [],
            })),
            1,
            0,
        );
    },
    next(state, { conn, payload }) {
        if (!isAction(payload) || payload.revision !== state.revision)
            return state;
        if (payload.type === "nextRound")
            return state.phase === "roundEnd" && conn === state.seats[0].id
                ? deal(state.seats, state.round + 1, state.revision + 1)
                : state;
        if (state.seats[state.current].id !== conn) return state;
        const s = structuredClone(state);
        const seat = s.seats[s.current];
        if (payload.type === "draw") {
            if (s.phase !== "draw") return state;
            const source = payload.from === "stock" ? s.stock : s.pile;
            const card = source.pop();
            if (!card) return state;
            seat.hand.push(card);
            s.forbidden = payload.from === "discard" ? card : null;
            s.phase = "discard";
        } else {
            if (
                s.phase !== "discard" ||
                (s.forbidden && sameCard(s.forbidden, payload.card))
            )
                return state;
            const index = seat.hand.findIndex(card =>
                sameCard(card, payload.card),
            );
            if (index < 0) return state;
            s.pile.push(...seat.hand.splice(index, 1));
            if (payload.close && !canClose(seat.hand)) return state;
            s.forbidden = null;
            if (payload.close || s.turn === 80) finish(s, payload.close);
            else {
                if (!s.stock.length) {
                    const visible = s.pile.pop()!;
                    s.stock = shuffled(s.pile);
                    s.pile = [visible];
                }
                s.current = (s.current + 1) % s.seats.length;
                s.turn++;
                s.phase = "draw";
            }
        }
        s.revision++;
        return s;
    },
    message(state, player): TableView | null {
        const seat = state.seats.find(p => p.id === player.conn);
        if (!seat) return null;
        const active =
            state.current === state.seats.indexOf(seat) &&
            state.phase === "discard";
        return {
            kind: "chinchon",
            revision: state.revision,
            phase: state.phase,
            round: state.round,
            turn: state.turn,
            current: state.seats[state.current].id,
            self: seat.id,
            host: state.seats[0].id,
            players: state.seats.map(({ id, account, score, hand }) => ({
                id,
                account,
                score,
                count: hand.length,
            })),
            hand: seat.hand,
            stockCount: state.stock.length,
            top: state.pile.at(-1) ?? null,
            forbidden: active ? state.forbidden : null,
            closableDiscards: active
                ? seat.hand.filter(
                      (card, i) =>
                          !(
                              state.forbidden && sameCard(card, state.forbidden)
                          ) && canClose(seat.hand.filter((_, j) => i !== j)),
                  )
                : [],
            result: state.result,
            winners: state.winners,
        };
    },
};
