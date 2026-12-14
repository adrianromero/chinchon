import type { Account } from "../../gamenames/Account";

import { fullRanks, ranks, type Card } from "../../cards/spanishDeck";
export {
    fullRanks,
    ranks,
    sameCard,
    suits,
    type Card,
    type SuitedCard,
} from "../../cards/spanishDeck";

export const variants = {
    classic: {
        optionId: "chinchon-classic",
        titleSuffix: "Clásico",
        ranks,
        jokers: 0,
        limit: 100,
    },
    quick: {
        optionId: "chinchon-quick",
        titleSuffix: "Rápido",
        ranks,
        jokers: 2,
        limit: 50,
    },
    full: {
        optionId: "chinchon-48-cards",
        titleSuffix: "48 Cartas",
        ranks: fullRanks,
        jokers: 2,
        limit: 100,
    },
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
