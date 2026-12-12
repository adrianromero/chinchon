export const suits = ["oros", "copas", "espadas", "bastos"] as const;
export const ranks = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12] as const;
export const fullRanks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
export type SuitedCard = {
    suit: (typeof suits)[number];
    rank: (typeof fullRanks)[number];
    joker?: never;
};
export type Card = SuitedCard | { joker: 1 | 2; suit?: never; rank?: never };

export const sameCard = (a: Card, b: Card) =>
    a.joker === b.joker && a.rank === b.rank && a.suit === b.suit;

export function suitedDeck<Rank extends SuitedCard["rank"]>(
    cardRanks: readonly Rank[],
) {
    return suits.flatMap(suit => cardRanks.map(rank => ({ suit, rank })));
}

export function shuffled<Card>(cards: readonly Card[]) {
    const mixed = [...cards];
    for (let i = mixed.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
}
