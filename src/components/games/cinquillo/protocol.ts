import { isRecord, parseAccount } from "../../../commons/validation";
import { sameCard, suits } from "../../cards/spanishDeck";
import {
    playableCards,
    deckRanks,
    seriesGames,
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
const isHand = (value: unknown, limit: number): value is Card[] =>
    Array.isArray(value) &&
    value.length <= limit &&
    value.every(isCard) &&
    new Set(value.map(card => `${card.suit}:${card.rank}`)).size ===
        value.length;

export function isSeriesAction(value: unknown): value is Action {
    if (!isRecord(value) || !uint(value.revision)) return false;
    const size = Object.keys(value).length;
    if (value.type === "play") return size === 3 && isCard(value.card);
    return size === 2 && (value.type === "pass" || value.type === "newGame");
}

function isSeries(value: unknown, openingRank: Card["rank"]): value is Series {
    return (
        isRecord(value) &&
        Object.keys(value).length === suits.length &&
        suits.every(suit => {
            const run = value[suit];
            return (
                Array.isArray(run) &&
                run.length <= deckRanks.length &&
                run.every(isRank) &&
                (!run.length || run.includes(openingRank)) &&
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

export function parseSeriesView(value: unknown): View | null {
    if (
        !isRecord(value) ||
        (value.kind !== "cinquillo" && value.kind !== "seises")
    )
        return null;
    const { kind } = value;
    const { openingRank } = seriesGames[kind];
    const playerCounts: readonly number[] = seriesGames[kind].playerCounts;
    if (
        !Array.isArray(value.players) ||
        !playerCounts.includes(value.players.length)
    )
        return null;
    const playerCount = value.players.length;
    const deckSize = deckRanks.length * suits.length;
    const handSize = deckSize / playerCount;
    if (
        !uint(value.revision) ||
        !isHand(value.hand, handSize) ||
        !isHand(value.playable, handSize) ||
        !isSeries(value.series, openingRank)
    )
        return null;
    const {
        players,
        hand,
        playable,
        series,
        self,
        host,
        current,
        winner,
        firstReply,
        remainingHands,
    } = value;
    if (
        !players.every(
            p =>
                isRecord(p) &&
                typeof p.id === "string" &&
                p.id &&
                Object.keys(p).length === 3 &&
                parseAccount(p.account) &&
                uint(p.count) &&
                p.count <= handSize,
        )
    )
        return null;
    const played = suits.reduce(
        (total, suit) => total + series[suit].length,
        0,
    );
    if (
        firstReply !== undefined &&
        (firstReply !== true || kind !== "seises" || played !== 1)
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
        players.reduce((total, p) => total + p.count, 0) + played !==
            deckSize ||
        (played > 0 && !series.oros.length)
    )
        return null;
    if (remainingHands !== undefined) {
        if (
            winner === null ||
            !Array.isArray(remainingHands) ||
            remainingHands.length !== playerCount
        )
            return null;
        const seen = new Set<string>();
        for (const [index, cards] of remainingHands.entries()) {
            const player = players[index];
            if (
                !isHand(cards, player.count) ||
                cards.length !== player.count ||
                (player.id === self &&
                    !cards.every(card => hand.some(own => sameCard(own, card))))
            )
                return null;
            for (const card of cards) {
                const key = `${card.suit}:${card.rank}`;
                if (seen.has(key) || series[card.suit].includes(card.rank))
                    return null;
                seen.add(key);
            }
        }
    }
    const legal =
        self === current && winner === null
            ? playableCards(hand, series, kind, firstReply)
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
