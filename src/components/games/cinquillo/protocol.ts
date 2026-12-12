import { isRecord, parseAccount } from "../../../commons/validation";
import { sameCard, suits } from "../../cards/spanishDeck";
import {
    canPlay,
    deckRanks,
    playerCount,
    type Action,
    type Card,
    type Series,
    type View,
} from "./model";

const uint = (value: unknown): value is number =>
    typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const isRank = (value: unknown): value is Card["rank"] =>
    deckRanks.some(rank => rank === value);
const isCard = (value: unknown): value is Card =>
    isRecord(value) &&
    Object.keys(value).length === 2 &&
    suits.some(suit => suit === value.suit) &&
    isRank(value.rank);
const isHand = (value: unknown): value is Card[] =>
    Array.isArray(value) &&
    value.length <= 10 &&
    value.every(isCard) &&
    new Set(value.map(card => `${card.suit}:${card.rank}`)).size ===
        value.length;

export function isCinquilloAction(value: unknown): value is Action {
    if (!isRecord(value) || !uint(value.revision)) return false;
    const size = Object.keys(value).length;
    if (value.type === "play") return size === 3 && isCard(value.card);
    return size === 2 && (value.type === "pass" || value.type === "newGame");
}

function isSeries(value: unknown): value is Series {
    return (
        isRecord(value) &&
        Object.keys(value).length === suits.length &&
        suits.every(suit => {
            const run = value[suit];
            return (
                Array.isArray(run) &&
                run.length <= deckRanks.length &&
                run.every(isRank) &&
                (!run.length || run.includes(5)) &&
                run.every(
                    (rank, index) =>
                        !index ||
                        deckRanks.indexOf(rank) ===
                            deckRanks.indexOf(run[index - 1]) + 1,
                )
            );
        })
    );
}

export function parseCinquilloView(value: unknown): View | null {
    if (
        !isRecord(value) ||
        value.kind !== "cinquillo" ||
        !uint(value.revision) ||
        !Array.isArray(value.players) ||
        value.players.length !== playerCount ||
        !isHand(value.hand) ||
        !isHand(value.playable) ||
        !isSeries(value.series)
    )
        return null;
    const { players, hand, playable, series, self, host, current, winner } =
        value;
    if (
        !players.every(
            p =>
                isRecord(p) &&
                typeof p.id === "string" &&
                p.id &&
                Object.keys(p).length === 3 &&
                parseAccount(p.account) &&
                uint(p.count) &&
                p.count <= 10,
        )
    )
        return null;
    const ids = new Set(players.map(p => p.id));
    if (
        ids.size !== playerCount ||
        !ids.has(self) ||
        host !== players[0].id ||
        !ids.has(current) ||
        (winner !== null && winner !== current) ||
        players.some(p => (p.count === 0) !== (p.id === winner)) ||
        players.find(p => p.id === self).count !== hand.length ||
        hand.some(card => series[card.suit].includes(card.rank)) ||
        players.reduce((total, p) => total + p.count, 0) +
            suits.reduce((total, suit) => total + series[suit].length, 0) !==
            40 ||
        (suits.some(suit => series[suit].length) && !series.oros.length)
    )
        return null;
    const legal =
        self === current && winner === null
            ? hand.filter(card => canPlay(card, series))
            : [];
    if (
        legal.length !== playable.length ||
        !legal.every(card =>
            playable.some(candidate => sameCard(card, candidate)),
        )
    )
        return null;
    return value as View;
}
