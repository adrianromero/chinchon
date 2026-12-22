import { sameCard, shuffled, suitedDeck, suits } from "../../cards/spanishDeck";
import { parseAccount } from "../../../commons/validation";
import type { GamePlayer } from "../../../gamecomm/CommContextHooks";
import type { GameDefinition } from "../GameDefinition";
import {
    deckRanks,
    playableCards,
    seriesGames,
    type Card,
    type SeriesGame,
    type View,
} from "./model";
import { isSeriesAction } from "./protocol";

type Seat = {
    id: string;
    account: View["players"][number]["account"];
    hand: Card[];
};
type Match = Pick<View, "revision" | "series" | "winner" | "firstReply"> & {
    seats: Seat[];
    current: number;
};

function deal(
    players: Omit<Seat, "hand">[],
    revision: number,
    kind: SeriesGame,
): Match {
    const { openingRank } = seriesGames[kind];
    const deck = shuffled(suitedDeck(deckRanks));
    const seats = players.map(({ id, account }, index) => ({
        id,
        account,
        hand: deck
            .filter((_, position) => position % players.length === index)
            .sort(
                (a, b) =>
                    suits.indexOf(a.suit) - suits.indexOf(b.suit) ||
                    a.rank - b.rank,
            ),
    }));
    return {
        revision,
        seats,
        current: seats.findIndex(seat =>
            seat.hand.some(
                card => card.suit === "oros" && card.rank === openingRank,
            ),
        ),
        series: { oros: [], copas: [], espadas: [], bastos: [] },
        winner: null,
    };
}

function seriesEngine(kind: SeriesGame): GameDefinition<Match> {
    const { label, playerCounts } = seriesGames[kind];
    const supportedCounts: readonly number[] = playerCounts;
    return {
        init(players: GamePlayer[]) {
            if (!supportedCounts.includes(players.length))
                throw Error(`Aforo incompatible con ${label}`);
            return deal(
                players.map(player => ({
                    id: player.conn,
                    account: parseAccount(player.metadata)!,
                })),
                0,
                kind,
            );
        },
        next(state, { conn, payload }) {
            if (!isSeriesAction(payload) || payload.revision !== state.revision)
                return state;
            const revision = state.revision + 1;
            if (payload.type === "newGame")
                return state.winner && conn === state.seats[0].id
                    ? deal(state.seats, revision, kind)
                    : state;
            const seat = state.seats[state.current];
            if (state.winner || conn !== seat.id) return state;
            const current = (state.current + 1) % state.seats.length;
            const legal = playableCards(
                seat.hand,
                state.series,
                kind,
                state.firstReply,
            );
            if (payload.type === "pass")
                return legal.length
                    ? state
                    : { ...state, revision, current, firstReply: undefined };

            const { card } = payload;
            if (!legal.some(candidate => sameCard(candidate, card)))
                return state;
            const hand = seat.hand.filter(
                candidate => !sameCard(candidate, card),
            );
            const winner = hand.length ? null : seat.id;
            return {
                revision,
                firstReply:
                    kind === "seises" && !state.series.oros.length
                        ? true
                        : undefined,
                current: winner ? state.current : current,
                winner,
                seats: state.seats.map(candidate =>
                    candidate === seat ? { ...seat, hand } : candidate,
                ),
                series: {
                    ...state.series,
                    [card.suit]: [...state.series[card.suit], card.rank].sort(
                        (a, b) => a - b,
                    ),
                },
            };
        },
        message(state, player): View | null {
            const seat = state.seats.find(
                candidate => candidate.id === player.conn,
            );
            if (!seat) return null;
            const current = state.seats[state.current].id;
            return {
                kind,
                ...(state.firstReply ? { firstReply: true } : {}),
                revision: state.revision,
                self: seat.id,
                host: state.seats[0].id,
                current,
                players: state.seats.map(({ id, account, hand }) => ({
                    id,
                    account,
                    count: hand.length,
                })),
                hand: seat.hand,
                series: state.series,
                playable:
                    !state.winner && current === seat.id
                        ? playableCards(
                              seat.hand,
                              state.series,
                              kind,
                              state.firstReply,
                          )
                        : [],
                winner: state.winner,
                ...(state.winner
                    ? { remainingHands: state.seats.map(seat => seat.hand) }
                    : {}),
            };
        },
    };
}
export const cinquillo = seriesEngine("cinquillo");
export const seises = seriesEngine("seises");
