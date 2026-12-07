import { ranks, suits, type Card } from "./model";

const position = (card: Card) => ranks.indexOf(card.rank);
const value = (card: Card) => position(card) + 1;
export const deck = (): Card[] =>
    suits.flatMap(suit => ranks.map(rank => ({ suit, rank })));

export function isRun(cards: Card[]): boolean {
    const ordered = [...cards].sort((a, b) => a.rank - b.rank);
    return (
        ordered.length >= 3 &&
        ordered.every(
            (card, i) =>
                card.suit === ordered[0].suit &&
                (!i || position(card) === position(ordered[i - 1]) + 1),
        )
    );
}

export function arrangement(hand: Card[], closing = false) {
    // Seven cards have at most two disjoint melds. Enumerate once, then pair them.
    const melds: { mask: number; cards: Card[] }[] = [];
    for (let mask = 1; mask < 1 << hand.length; mask++) {
        const cards = hand.filter((_, index) => mask & (1 << index));
        if (
            cards.length >= 3 &&
            (cards.every(c => c.rank === cards[0].rank) || isRun(cards))
        )
            melds.push({
                mask,
                cards: cards.sort(
                    (a, b) =>
                        a.rank - b.rank ||
                        suits.indexOf(a.suit) - suits.indexOf(b.suit),
                ),
            });
    }
    let best = {
        groups: [] as Card[][],
        loose: hand,
        points: hand.reduce((s, c) => s + value(c), 0),
    };
    function consider(mask: number, groups: Card[][]) {
        const loose = hand.filter((_, index) => !(mask & (1 << index)));
        const points = loose.reduce((sum, card) => sum + value(card), 0);
        if (closing && (loose.length > 1 || points > 5)) return;
        if (
            points < best.points ||
            (points === best.points && groups.length < best.groups.length)
        )
            best = { groups, loose, points };
    }
    for (const [i, first] of melds.entries()) {
        consider(first.mask, [first.cards]);
        for (const second of melds.slice(i + 1))
            if (!(first.mask & second.mask))
                consider(first.mask | second.mask, [first.cards, second.cards]);
    }
    return best;
}
export function canClose(hand: Card[]) {
    const best = arrangement(hand, true);
    return best.loose.length <= 1 && best.points <= 5;
}
