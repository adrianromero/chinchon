import { ranks, suits } from "../../cards/spanishDeck";
import type { Account } from "../../gamenames/Account";

export type Card = {
    deck: 0;
    suit: (typeof suits)[number];
    rank: (typeof ranks)[number];
};
export type Series = Record<Card["suit"], Card["rank"][]>;
export const seriesGames = {
    cinquillo: {
        label: "Cinquillo",
        playerCounts: [4],
        openingRank: 5,
        openingName: "cinco",
    },
    seises: {
        label: "Los Seises",
        playerCounts: [4, 5],
        openingRank: 6,
        openingName: "seis",
    },
} as const satisfies Record<
    string,
    {
        label: string;
        playerCounts: readonly number[];
        openingRank: Card["rank"];
        openingName: string;
    }
>;

export type SeriesGame = keyof typeof seriesGames;
export const deckRanks = ranks;
export type Action = { revision: number } & (
    { type: "play"; card: Card } | { type: "pass" } | { type: "newGame" }
);

export type View = {
    kind: SeriesGame;
    firstReply?: true;
    revision: number;
    self: string;
    host: string;
    current: string;
    players: { id: string; account: Account; count: number }[];
    hand: Card[];
    series: Series;
    playable: Card[];
    winner: string | null;
    // Solo al terminar, en el mismo orden que players.
    remainingHands?: Card[][];
};

export function canPlay(
    card: Card,
    series: Series,
    openingRank: Card["rank"] = 5,
) {
    if (suits.every(suit => !series[suit].length))
        return card.suit === "oros" && card.rank === openingRank;
    const run = series[card.suit];
    if (!run.length) return card.rank === openingRank;
    const index = ranks.indexOf(card.rank);
    return (
        index === ranks.indexOf(run[0]) - 1 ||
        index === ranks.indexOf(run[run.length - 1]) + 1
    );
}

export function playableCards(
    hand: Card[],
    series: Series,
    kind: SeriesGame,
    firstReply?: true,
) {
    const legal = hand.filter(card =>
        canPlay(card, series, seriesGames[kind].openingRank),
    );
    if (firstReply && legal.some(card => card.suit === "oros"))
        return legal.filter(card => card.suit === "oros");
    return legal;
}
