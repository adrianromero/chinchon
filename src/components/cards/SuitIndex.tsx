// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { SuitedCard } from "../games/chinchon/model";

const silhouettes: Record<SuitedCard["suit"], string> = {
    oros: "M6 1a5 5 0 1 0 0 10A5 5 0 0 0 6 1Z",
    copas: "M1 1h10v2a4 4 0 0 1-4 4v2h2v2H3V9h2V7a4 4 0 0 1-4-4Z",
    espadas: "M6 0 8 3l-.5 4H10v2H7v2l-1 1-1-1V9H2V7h2.5L4 3Z",
    bastos: "M4 11 4.7 6 2 4l1-1 2 1.3L5.5 2a2 2 0 0 1 4 .5L9 5 7 6.5 6 11Z",
};

export default function SuitIndex(props: {
    suit: SuitedCard["suit"];
    x: number;
}) {
    return (
        <svg
            x={props.x}
            y="12"
            width="20"
            height="20"
            viewBox="0 0 12 12"
            aria-hidden="true"
        >
            <path d={silhouettes[props.suit]} />
        </svg>
    );
}
