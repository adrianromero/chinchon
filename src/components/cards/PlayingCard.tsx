// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { For, Show } from "solid-js";
import type { SuitedCard } from "../games/chinchon/model";
import CardBack from "./CardBack";
import { pipLayout } from "./pipLayout";
import SuitIndex from "./SuitIndex";
import "./PlayingCard.css";

export type CardSuit = SuitedCard["suit"];
type Face = {
    suit: CardSuit;
    rank: SuitedCard["rank"];
    faceDown?: false;
    joker?: never;
};
type Back = { faceDown: true; suit?: never; rank?: never; joker?: never };
type Joker = { joker: 1 | 2 | 3; faceDown?: false; suit?: never; rank?: never };
type Language = "es" | "en";
type Props = (Face | Back | Joker) & { lang?: Language };

const art = `${import.meta.env.BASE_URL}images/cartas/`;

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

function CardFrame() {
    return (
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
    );
}

function JokerIndex() {
    return (
        <svg
            x="7"
            y="7"
            width="30"
            height="30"
            viewBox="0 0 30 30"
            aria-hidden="true"
            color="#2b2928"
        >
            <g fill="none" stroke="currentColor" stroke-width="1.7">
                <circle cx="15" cy="15" r="13" />
                <path
                    d="M15 5
                       C17.5 5 17.5 8.5 19.5 10.5
                       C21.5 12.5 25 12.5 25 15
                       C25 17.5 21.5 17.5 19.5 19.5
                       C17.5 21.5 17.5 25 15 25
                       C12.5 25 12.5 21.5 10.5 19.5
                       C8.5 17.5 5 17.5 5 15
                       C5 12.5 8.5 12.5 10.5 10.5
                       C12.5 8.5 12.5 5 15 5Z"
                />
            </g>
            <path
                fill="currentColor"
                d="M15 10
                   Q16.2 13.8 20 15 Q16.2 16.2 15 20
                   Q13.8 16.2 10 15 Q13.8 13.8 15 10Z"
            />
        </svg>
    );
}

function CardIllustration(props: { file: string }) {
    return (
        <image
            x="5"
            y="42"
            width="90"
            height="106"
            href={`${art}${props.file}.webp`}
        />
    );
}

function FaceArt(props: Face) {
    const layout = () => pipLayout(props.suit, props.rank);
    return (
        <>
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
            <Show
                when={layout()}
                fallback={
                    <CardIllustration file={`${props.suit}-${props.rank}`} />
                }
            >
                {numbered => (
                    <g class="playing-card-pips" transform="translate(0 14)">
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
        </>
    );
}

export default function PlayingCard(props: Props) {
    const label = () => {
        if (props.faceDown)
            return props.lang === "en" ? "Face-down card" : "Carta boca abajo";
        if (props.joker) return props.lang === "en" ? "Joker" : "Comodín";
        return cardName(props.suit, props.rank, props.lang);
    };

    return (
        <span class="playing-card">
            <svg viewBox="0 0 100 154" role="img" aria-label={label()}>
                {props.faceDown ? (
                    <CardBack />
                ) : (
                    <>
                        <CardFrame />
                        {props.joker ? (
                            <>
                                <JokerIndex />
                                <CardIllustration
                                    file={`comodin-${props.joker}`}
                                />
                            </>
                        ) : (
                            <FaceArt suit={props.suit} rank={props.rank} />
                        )}
                    </>
                )}
            </svg>
        </span>
    );
}
