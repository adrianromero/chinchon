import {
    suits,
    variants,
    type Card,
    type SuitedCard,
    type Variant,
} from "./model";

function position(card: SuitedCard, variant: Variant) {
    const ranks: readonly number[] = variants[variant].ranks;
    return ranks.indexOf(card.rank);
}

const value = (card: Card, variant: Variant) =>
    card.joker ? 10 : position(card, variant) + 1;

export function deck(variant: Variant = "classic"): Card[] {
    const { ranks, jokers } = variants[variant];
    const cards: Card[] = suits.flatMap(suit =>
        ranks.map(rank => ({ suit, rank })),
    );
    if (jokers) cards.push({ joker: 1 }, { joker: 2 });
    return cards;
}

export function isRun(cards: Card[], variant: Variant = "classic"): boolean {
    const suited = cards.filter(card => !card.joker);
    if (cards.length < 3 || suited.length < 2) return false;

    const ordered = suited
        .map(card => position(card, variant))
        .sort((a, b) => a - b);
    const span = ordered.at(-1)! - ordered[0] + 1;
    return (
        cards.length <= variants[variant].ranks.length &&
        ordered[0] >= 0 &&
        new Set(ordered).size === ordered.length &&
        span <= cards.length &&
        suited.every(card => card.suit === suited[0].suit)
    );
}

function isSet(cards: Card[]) {
    const suited = cards.filter(card => !card.joker);
    return (
        cards.length <= 4 &&
        suited.length >= 2 &&
        new Set(suited.map(card => card.suit)).size === suited.length &&
        suited.every(card => card.rank === suited[0].rank)
    );
}

export function arrangement(
    hand: Card[],
    closing = false,
    variant: Variant = "classic",
) {
    // Seven cards have at most two disjoint melds. Enumerate once, then pair them.
    const melds: { mask: number; cards: Card[] }[] = [];
    for (let mask = 1; mask < 1 << hand.length; mask++) {
        const cards = hand.filter((_, index) => mask & (1 << index));
        if (cards.length >= 3 && (isSet(cards) || isRun(cards, variant)))
            melds.push({
                mask,
                cards: cards.sort((a, b) => {
                    if (a.joker || b.joker)
                        return (a.joker ?? 0) - (b.joker ?? 0);
                    return (
                        a.rank - b.rank ||
                        suits.indexOf(a.suit) - suits.indexOf(b.suit)
                    );
                }),
            });
    }
    const loosePoints = (cards: Card[]) =>
        cards.reduce((sum, card) => sum + value(card, variant), 0);
    let best = {
        groups: [] as Card[][],
        loose: hand,
        points: loosePoints(hand),
    };
    function consider(mask: number, groups: Card[][]) {
        const loose = hand.filter((_, index) => !(mask & (1 << index)));
        const points = loosePoints(loose);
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
export function canClose(hand: Card[], variant: Variant = "classic") {
    const best = arrangement(hand, true, variant);
    return best.loose.length <= 1 && best.points <= 5;
}
