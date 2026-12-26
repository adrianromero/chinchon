// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { Show } from "solid-js";
import PlayingCard, { cardName } from "../cards/PlayingCard";
import type { Card } from "../cards/spanishDeck";
import "./TablePiles.css";
export const cardLabel = (card: Card) =>
    card.joker ? `Comodín ${card.joker}` : cardName(card.suit, card.rank);

export default function TablePiles(props: {
    top: Card | null;
    stockCount: number;
    arriving: boolean;
    refilling?: boolean;
    onStock?: () => void;
    onDiscard?: () => void;
}) {
    return (
        <div class="table-piles">
            <button
                class="table-pile"
                aria-label="Robar del mazo"
                aria-description={`${props.stockCount} cartas`}
                disabled={!props.onStock}
                onClick={() => props.onStock?.()}
            >
                <div
                    class="table-deck"
                    data-motion-anchor="stock"
                    classList={{
                        "table-deck-refilling": props.refilling,
                    }}
                >
                    <Show when={props.stockCount}>
                        <PlayingCard faceDown />
                    </Show>
                </div>
                <span>
                    Mazo <b>{props.stockCount}</b>
                </span>
            </button>
            <button
                class="table-pile"
                aria-label={props.onDiscard ? "Robar del descarte" : "Descarte"}
                aria-description={props.top ? cardLabel(props.top!) : "Vacío"}
                disabled={!props.onDiscard || !props.top}
                onClick={() => props.onDiscard?.()}
            >
                <div
                    class="table-discard"
                    data-motion-anchor="discard"
                    classList={{
                        "table-card-in-flight": props.arriving,
                    }}
                >
                    <Show when={props.top}>
                        {top => <PlayingCard {...top()} />}
                    </Show>
                </div>
                <span>Descarte</span>
            </button>
        </div>
    );
}
