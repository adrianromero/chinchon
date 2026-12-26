import { isRecord } from "../../commons/validation";
export const suits = ["oros", "copas", "espadas", "bastos"] as const;
export const ranks = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12] as const;
export const fullRanks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export type Deck = 0 | 1;
export type SuitedCard = {
    deck: Deck;
    suit: (typeof suits)[number];
    rank: (typeof fullRanks)[number];
    joker?: never;
};
export type Card =
    SuitedCard | { deck: Deck; joker: 1 | 2; suit?: never; rank?: never };

export const sameCard = (a: Card, b: Card) =>
    a.deck === b.deck &&
    a.joker === b.joker &&
    a.rank === b.rank &&
    a.suit === b.suit;

export function suitedDeck<Rank extends SuitedCard["rank"]>(
    cardRanks: readonly Rank[],
) {
    return suits.flatMap(suit =>
        cardRanks.map(rank => ({ deck: 0 as const, suit, rank })),
    );
}

export function buildDeck(rules: {
    ranks: readonly SuitedCard["rank"][];
    jokers: 0 | 2;
    decks?: 1 | 2;
}): Card[] {
    const cards: Card[] = suitedDeck(rules.ranks);
    if (rules.jokers) cards.push({ deck: 0, joker: 1 }, { deck: 0, joker: 2 });
    if (rules.decks === 2)
        cards.push(...cards.map(card => ({ ...card, deck: 1 as const })));
    return cards;
}

export function shuffled<Card>(cards: readonly Card[]) {
    const mixed = [...cards];
    for (let i = mixed.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
}

export function isCard(value: unknown): value is Card {
    if (!isRecord(value) || (value.deck !== 0 && value.deck !== 1))
        return false;
    const size = Object.keys(value).length;
    return (
        Object.hasOwn(value, "deck") &&
        ((size === 2 &&
            Object.hasOwn(value, "joker") &&
            (value.joker === 1 || value.joker === 2)) ||
            (size === 3 &&
                Object.hasOwn(value, "suit") &&
                Object.hasOwn(value, "rank") &&
                suits.some(s => s === value.suit) &&
                fullRanks.some(r => r === value.rank)))
    );
}
export const cardKey = (card: Card) =>
    `${card.deck}:${card.joker ? `joker-${card.joker}` : `${card.suit}-${card.rank}`}`;
