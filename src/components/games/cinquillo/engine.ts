import { sameCard, shuffled, suitedDeck, suits } from "../../cards/spanishDeck";
import { parseAccount } from "../../../commons/validation";
import type { GamePlayer } from "../../../gamecomm/CommContextHooks";
import type { GameDefinition } from "../GameDefinition";
import { canPlay, deckRanks, playerCount, type Card, type View } from "./model";
import { isCinquilloAction } from "./protocol";

type Seat = {
    id: string;
    account: View["players"][number]["account"];
    hand: Card[];
};
type Match = Pick<View, "revision" | "series" | "winner"> & {
    seats: Seat[];
    current: number;
};

function deal(players: Omit<Seat, "hand">[], revision: number): Match {
    const deck = shuffled(suitedDeck(deckRanks));
    const seats = players.map(({ id, account }, index) => ({
        id,
        account,
        hand: deck
            .filter((_, position) => position % playerCount === index)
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
            seat.hand.some(card => card.suit === "oros" && card.rank === 5),
        ),
        series: { oros: [], copas: [], espadas: [], bastos: [] },
        winner: null,
    };
}

function init(players: GamePlayer[]) {
    if (players.length !== playerCount)
        throw Error("Cinquillo requiere cuatro jugadores");
    return deal(
        players.map(player => ({
            id: player.conn,
            account: parseAccount(player.metadata)!,
        })),
        0,
    );
}

export const cinquillo: GameDefinition<Match> = {
    init,
    next(state, { conn, payload }) {
        if (!isCinquilloAction(payload) || payload.revision !== state.revision)
            return state;
        const revision = state.revision + 1;
        if (payload.type === "newGame")
            return state.winner && conn === state.seats[0].id
                ? deal(state.seats, revision)
                : state;
        const seat = state.seats[state.current];
        if (state.winner || conn !== seat.id) return state;
        const current = (state.current + 1) % state.seats.length;
        if (payload.type === "pass")
            return seat.hand.some(card => canPlay(card, state.series))
                ? state
                : { ...state, revision, current };

        const { card } = payload;
        if (
            !seat.hand.some(candidate => sameCard(candidate, card)) ||
            !canPlay(card, state.series)
        )
            return state;
        const hand = seat.hand.filter(candidate => !sameCard(candidate, card));
        const winner = hand.length ? null : seat.id;
        return {
            revision,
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
            kind: "cinquillo",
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
                    ? seat.hand.filter(card => canPlay(card, state.series))
                    : [],
            winner: state.winner,
        };
    },
};
