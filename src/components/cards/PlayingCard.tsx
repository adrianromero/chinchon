// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { For, Show } from "solid-js";
import type { Card } from "../games/chinchon/model";
import CardBack from "./CardBack";
import { pipLayout } from "./pipLayout";
import SuitIndex from "./SuitIndex";
import "./PlayingCard.css";

export type CardSuit = Card["suit"];
type Face = { suit: CardSuit; rank: Card["rank"] | 8 | 9; faceDown?: false };
type Back = { faceDown: true; suit?: never; rank?: never };
type Language = "es" | "en";
type Props = (Face | Back) & { lang?: Language };

const suits = {
    oros: { ink: "#79501e", en: "coins" },
    copas: { ink: "#973f45", en: "cups" },
    espadas: { ink: "#335d72", en: "swords" },
    bastos: { ink: "#47623c", en: "clubs" },
};
const courts = {
    es: ["Sota", "Caballo", "Rey"],
    en: ["Page", "Knight", "King"],
};

export function cardName(suit: CardSuit, rank: number, lang: Language = "es") {
    const name =
        courts[lang][rank - 10] ??
        (rank === 1 ? (lang === "es" ? "As" : "Ace") : rank);
    return lang === "en"
        ? `${name} of ${suits[suit].en}`
        : `${name} de ${suit}`;
}

function FaceArt(props: Face) {
    const layout = () => pipLayout(props.suit, props.rank);
    const art = `${import.meta.env.BASE_URL}images/cartas/`;
    return (
        <>
            <rect
                class="playing-card-frame"
                x="1"
                y="1"
                width="98"
                height="152"
                rx="6"
                fill="#fff9e9"
                stroke="#514638"
                stroke-width="1.8"
            />
            <g fill={suits[props.suit].ink}>
                <text x="8" y="35" class="playing-card-index">
                    {props.rank}
                </text>
                <SuitIndex
                    suit={props.suit}
                    x={
                        props.rank === 1
                            ? 27
                            : props.rank === 11
                              ? 43
                              : props.rank >= 10
                                ? 47
                                : 35
                    }
                />
            </g>
            <g transform="translate(0 14)">
                <Show
                    when={layout()}
                    fallback={
                        <image
                            x="5"
                            y="28"
                            width="90"
                            height="106"
                            href={`${art}${props.suit}-${props.rank}.webp`}
                        />
                    }
                >
                    {numbered => (
                        <g class="playing-card-pips">
                            <For each={numbered().marks}>
                                {([x, y, angle = 0, options]) => {
                                    const size = () =>
                                        options?.size ?? numbered().size;
                                    const asset = () =>
                                        options?.asset ?? numbered().asset;
                                    return (
                                        <image
                                            href={`${art}motivos/${asset()}.webp`}
                                            x={-size() / 2}
                                            y={-size() / 2}
                                            width={size()}
                                            height={size()}
                                            transform={`translate(${x} ${y}) rotate(${angle})`}
                                        />
                                    );
                                }}
                            </For>
                            <Show when={numbered().separator}>
                                <image
                                    class="playing-card-separator"
                                    href={`${art}motivos/separador.webp`}
                                    x="23"
                                    y="75"
                                    width="54"
                                    height="8"
                                />
                            </Show>
                        </g>
                    )}
                </Show>
            </g>
        </>
    );
}

export default function PlayingCard(props: Props) {
    return (
        <span class="playing-card">
            <svg
                viewBox="0 0 100 154"
                role="img"
                aria-label={
                    props.faceDown
                        ? props.lang === "en"
                            ? "Face-down card"
                            : "Carta boca abajo"
                        : cardName(props.suit, props.rank, props.lang)
                }
            >
                <Show when={!props.faceDown} fallback={<CardBack />}>
                    <FaceArt suit={props.suit!} rank={props.rank!} />
                </Show>
            </svg>
        </span>
    );
}
