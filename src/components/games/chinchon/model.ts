import type { Account } from "../../gamenames/Account";

export const suits = ["oros", "copas", "espadas", "bastos"] as const;
export const ranks = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12] as const;
export type Card = {
    suit: (typeof suits)[number];
    rank: (typeof ranks)[number];
};
export type Phase = "draw" | "discard" | "roundEnd" | "finished";
export type Action = { revision: number } & (
    | { type: "draw"; from: "stock" | "discard" }
    | { type: "discard"; card: Card; close: boolean }
    | { type: "nextRound" }
);
export type RoundHand = {
    id: string;
    groups: Card[][];
    loose: Card[];
    points: number;
};
export type PlayerView = {
    id: string;
    account: Account;
    score: number;
    count: number;
};
export type TableView = {
    kind: "chinchon";
    revision: number;
    phase: Phase;
    round: number;
    turn: number;
    current: string;
    self: string;
    host: string;
    players: PlayerView[];
    hand: Card[];
    stockCount: number;
    top: Card | null;
    forbidden: Card | null;
    closableDiscards: Card[];
    result: {
        reason: "close" | "chinchon" | "limit";
        closer: string | null;
        hands: RoundHand[];
    } | null;
    winners: string[];
};
export const sameCard = (a: Card, b: Card) =>
    a.rank === b.rank && a.suit === b.suit;
