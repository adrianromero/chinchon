import type { GameDefinition } from "../GameDefinition";
import type { GamePlayer } from "../../../gamecomm/CommContextHooks";
import { parseAccount } from "../../../commons/validation";
import { arrangement, canClose, deck, isRun } from "./hands";
import {
    sameCard,
    variants,
    type Card,
    type PlayerView,
    type TableView,
    type Variant,
} from "./model";
import { isAction } from "./protocol";

type Seat = Omit<PlayerView, "count"> & { hand: Card[] };
export type Match = {
    variant: Variant;
    starter: number;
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

function nextActive(seats: Seat[], from: number) {
    for (let offset = 1; offset <= seats.length; offset++) {
        const index = (from + offset) % seats.length;
        if (!seats[index].eliminated) return index;
    }
    throw Error("No quedan jugadores en la mesa");
}

function deal(
    seats: Seat[],
    variant: Variant,
    starter: number,
    round: number,
    revision: number,
): Match {
    const stock = shuffled(deck(variant));
    const players = seats.map(seat => ({ ...seat, hand: [] as Card[] }));
    for (let i = 0; i < 7; ++i) {
        let index = starter;
        do {
            players[index].hand.push(stock.pop()!);
            index = nextActive(players, index);
        } while (index !== starter);
    }
    return {
        variant,
        starter,
        seats: players,
        stock,
        pile: [stock.pop()!],
        current: starter,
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
    const closingHand = s.seats[s.current].hand;
    const natural =
        closed &&
        closingHand.every(card => !card.joker) &&
        isRun(closingHand, s.variant);
    const active = s.seats.filter(seat => !seat.eliminated);
    const hands = active.map(seat => {
        const hand = arrangement(seat.hand, seat.id === closer, s.variant);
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
    const limit = variants[s.variant].limit;
    if (natural) s.winners = [closer!];
    else if (active.some(seat => seat.score >= limit)) {
        if (s.variant === "full") {
            const remaining = active.filter(seat => seat.score < limit);
            if (!remaining.length) {
                // In a simultaneous elimination, keep the lowest score.
                // Equal scores keep the first seat in the original order.
                remaining.push(
                    active.reduce((best, seat) =>
                        seat.score < best.score ? seat : best,
                    ),
                );
            }
            for (const seat of active)
                seat.eliminated = !remaining.includes(seat);
            if (remaining.length === 1) s.winners = [remaining[0].id];
        } else {
            const min = Math.min(...active.map(seat => seat.score));
            s.winners = active
                .filter(seat => seat.score === min)
                .map(seat => seat.id);
        }
    }
    s.phase = s.winners.length ? "finished" : "roundEnd";
}

function init(players: GamePlayer[], variant: Variant): Match {
    if (players.length < 2 || players.length > 5)
        throw Error("Se necesitan de 2 a 5 jugadores");
    return deal(
        players.map(p => ({
            id: p.conn,
            account: parseAccount(p.metadata)!,
            score: 0,
            eliminated: false,
            hand: [],
        })),
        variant,
        0,
        1,
        0,
    );
}

export const game: GameDefinition<Match> = {
    init: players => init(players, "classic"),
    next(state, { conn, payload }) {
        if (!isAction(payload) || payload.revision !== state.revision)
            return state;
        if (payload.type === "nextRound")
            return state.phase === "roundEnd" && conn === state.seats[0].id
                ? deal(
                      state.seats,
                      state.variant,
                      nextActive(state.seats, state.starter),
                      state.round + 1,
                      state.revision + 1,
                  )
                : state;
        if (payload.type === "newGame") {
            if (state.phase !== "finished" || conn !== state.seats[0].id)
                return state;
            return deal(
                state.seats.map(seat => ({
                    ...seat,
                    score: 0,
                    eliminated: false,
                })),
                state.variant,
                0,
                1,
                state.revision + 1,
            );
        }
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
            if (payload.close && !canClose(seat.hand, s.variant)) return state;
            s.forbidden = null;
            if (payload.close || s.turn === 80) finish(s, payload.close);
            else {
                if (!s.stock.length) {
                    const visible = s.pile.pop()!;
                    s.stock = shuffled(s.pile);
                    s.pile = [visible];
                }
                s.current = nextActive(s.seats, s.current);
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
            variant: state.variant,
            revision: state.revision,
            phase: state.phase,
            round: state.round,
            turn: state.turn,
            current: state.seats[state.current].id,
            self: seat.id,
            host: state.seats[0].id,
            players: state.seats.map(
                ({ id, account, score, hand, eliminated }) => ({
                    id,
                    account,
                    score,
                    count: hand.length,
                    eliminated,
                }),
            ),
            hand: seat.hand,
            stockCount: state.stock.length,
            top: state.pile.at(-1) ?? null,
            forbidden: active ? state.forbidden : null,
            closableDiscards: active
                ? seat.hand.filter(
                      (card, i) =>
                          !(
                              state.forbidden && sameCard(card, state.forbidden)
                          ) &&
                          canClose(
                              seat.hand.filter((_, j) => i !== j),
                              state.variant,
                          ),
                  )
                : [],
            result: state.result,
            winners: state.winners,
        };
    },
};

export function createGame(
    selectedVariant: () => Variant,
): GameDefinition<Match> {
    return { ...game, init: players => init(players, selectedVariant()) };
}
