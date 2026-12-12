import { ranks, suits } from "../../cards/spanishDeck";
import type { Account } from "../../gamenames/Account";

export type Card = {
    suit: (typeof suits)[number];
    rank: (typeof ranks)[number];
};
export type Series = Record<Card["suit"], Card["rank"][]>;
export const playerCount = 4;
export const deckRanks = ranks;
export type Action = { revision: number } & (
    { type: "play"; card: Card } | { type: "pass" } | { type: "newGame" }
);

export type View = {
    kind: "cinquillo";
    revision: number;
    self: string;
    host: string;
    current: string;
    players: { id: string; account: Account; count: number }[];
    hand: Card[];
    series: Series;
    playable: Card[];
    winner: string | null;
};

export function canPlay(card: Card, series: Series) {
    if (suits.every(suit => !series[suit].length))
        return card.suit === "oros" && card.rank === 5;
    const run = series[card.suit];
    if (!run.length) return card.rank === 5;
    const index = ranks.indexOf(card.rank);
    return (
        index === ranks.indexOf(run[0]) - 1 ||
        index === ranks.indexOf(run[run.length - 1]) + 1
    );
}
