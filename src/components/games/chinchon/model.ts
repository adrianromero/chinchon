import type { Account } from "../../gamenames/Account";

export const suits = ["oros", "copas", "espadas", "bastos"] as const;
export const ranks = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12] as const;
export const fullRanks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export type SuitedCard = {
    suit: (typeof suits)[number];
    rank: (typeof fullRanks)[number];
    joker?: never;
};
export type Card = SuitedCard | { joker: 1 | 2; suit?: never; rank?: never };

export const variants = {
    classic: { label: "Clásica", ranks, jokers: 0, limit: 100 },
    quick: { label: "Rápida", ranks, jokers: 2, limit: 50 },
    full: { label: "48 cartas", ranks: fullRanks, jokers: 2, limit: 100 },
} as const;
export type Variant = keyof typeof variants;
export const isVariant = (value: unknown): value is Variant =>
    typeof value === "string" && Object.hasOwn(variants, value);

export type Phase = "draw" | "discard" | "roundEnd" | "finished";
export type Action = { revision: number } & (
    | { type: "draw"; from: "stock" | "discard" }
    | { type: "discard"; card: Card; close: boolean }
    | { type: "nextRound" }
    | { type: "newGame" }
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
    eliminated: boolean;
};
export type TableView = {
    kind: "chinchon";
    variant: Variant;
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
    a.joker === b.joker && a.rank === b.rank && a.suit === b.suit;
