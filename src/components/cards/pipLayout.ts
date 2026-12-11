// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { SuitedCard } from "../games/chinchon/model";

type PipAsset =
    | "moneda"
    | "copa"
    | "espada"
    | "espada-larga"
    | "basto-verde"
    | "basto-rojo"
    | "basto-ocre";
type Pip = readonly [
    x: number,
    y: number,
    rotation?: number,
    options?: { asset?: PipAsset; size?: number },
];
type Layout = { size: number; marks: Pip[]; separator?: boolean };

// Coins and cups follow a vertical zigzag on the three and a central pip on the five.
const roundPips: Record<number, Layout> = {
    2: {
        size: 43,
        separator: true,
        marks: [
            [50, 53],
            [50, 104],
        ],
    },
    3: {
        size: 39,
        marks: [
            [33, 47],
            [66, 79],
            [33, 112],
        ],
    },
    4: {
        size: 36,
        marks: [
            [30, 48],
            [70, 48],
            [30, 111],
            [70, 111],
        ],
    },
    5: {
        size: 35,
        marks: [
            [28, 47],
            [72, 47],
            [50, 79],
            [28, 112],
            [72, 112],
        ],
    },
    6: {
        size: 31,
        marks: [
            [30, 45],
            [70, 45],
            [30, 79],
            [70, 79],
            [30, 112],
            [70, 112],
        ],
    },
    7: {
        size: 28,
        marks: [
            [27, 44],
            [73, 44],
            [50, 61],
            [27, 79],
            [73, 79],
            [27, 113],
            [73, 113],
        ],
    },
    8: {
        size: 23,
        marks: [
            [30, 40],
            [70, 40],
            [30, 66],
            [70, 66],
            [30, 92],
            [70, 92],
            [30, 118],
            [70, 118],
        ],
    },
    9: {
        size: 23,
        marks: [
            [27, 40],
            [73, 40],
            [27, 66],
            [73, 66],
            [50, 79],
            [27, 92],
            [73, 92],
            [27, 118],
            [73, 118],
        ],
    },
};

const cupPips: Partial<Record<number, Layout>> = {
    8: {
        size: 31,
        marks: [
            [25, 43],
            [75, 43],
            [50, 61],
            [25, 79],
            [75, 79],
            [50, 97],
            [25, 115],
            [75, 115],
        ],
    },
    9: {
        size: 31,
        marks: [
            [25, 43],
            [50, 43],
            [75, 43],
            [25, 79],
            [50, 79],
            [75, 79],
            [25, 115],
            [50, 115],
            [75, 115],
        ],
    },
};

const eightSwords: Pip[] = [
    [20, 49, 180],
    [40, 49, 180],
    [60, 49, 180],
    [80, 49, 180],
    [20, 109],
    [40, 109],
    [60, 109],
    [80, 109],
];

const swordPips: Record<number, Layout> = {
    2: {
        size: 103,
        marks: [
            [31, 79, 180],
            [69, 79],
        ],
    },
    3: {
        size: 103,
        marks: [
            [23, 79, 180],
            [50, 79],
            [77, 79, 180],
        ],
    },
    4: {
        size: 49,
        marks: [
            [30, 51, 145],
            [70, 51, -145],
            [30, 108, 35],
            [70, 108, -35],
        ],
    },
    5: {
        size: 46,
        marks: [
            [27, 47, 180],
            [73, 47, 180],
            [50, 79, 90],
            [27, 112],
            [73, 112],
        ],
    },
    6: {
        size: 49,
        marks: [
            [24, 50, 180],
            [50, 50, 180],
            [76, 50, 180],
            [24, 108],
            [50, 108],
            [76, 108],
        ],
    },
    7: {
        size: 46,
        marks: [
            [24, 47, 180],
            [50, 47, 180],
            [76, 47, 180],
            [50, 79, 90],
            [24, 112],
            [50, 112],
            [76, 112],
        ],
    },
    8: { size: 47, marks: eightSwords },
    9: { size: 45, marks: [...eightSwords, [50, 79, 90]] },
};

const eightClubs: Pip[] = [
    [19, 49, 180, { asset: "basto-rojo" }],
    [40, 49, 0, { asset: "basto-verde" }],
    [60, 49, 180, { asset: "basto-rojo" }],
    [81, 49, 0, { asset: "basto-verde" }],
    [19, 109, 0, { asset: "basto-verde" }],
    [40, 109, 180, { asset: "basto-rojo" }],
    [60, 109, 0, { asset: "basto-verde" }],
    [81, 109, 180, { asset: "basto-rojo" }],
];

// Bastos follow the positions, colors and rotations in the Simeón Durá cards.
const clubPips: Record<number, Layout> = {
    2: {
        size: 112,
        marks: [
            [27, 79, 0, { asset: "basto-verde" }],
            [73, 79, 180, { asset: "basto-rojo" }],
        ],
    },
    3: {
        size: 111,
        marks: [
            [50, 79, -150, { asset: "basto-verde" }],
            [50, 79, 150, { asset: "basto-ocre" }],
            [50, 79, 0, { asset: "basto-rojo" }],
        ],
    },
    4: {
        size: 49,
        marks: [
            [31, 51, -32, { asset: "basto-verde" }],
            [69, 51, 32, { asset: "basto-rojo" }],
            [31, 108, -148, { asset: "basto-rojo" }],
            [69, 108, 148, { asset: "basto-verde" }],
        ],
    },
    5: {
        size: 46,
        marks: [
            [31, 47, -148, { asset: "basto-verde" }],
            [69, 47, 148, { asset: "basto-rojo" }],
            [50, 79, 90, { asset: "basto-ocre" }],
            [31, 112, -32, { asset: "basto-rojo" }],
            [69, 112, 32, { asset: "basto-verde" }],
        ],
    },
    6: {
        size: 49,
        marks: [
            [24, 50, 0, { asset: "basto-verde" }],
            [50, 50, 180, { asset: "basto-rojo" }],
            [76, 50, 0, { asset: "basto-verde" }],
            [24, 108, 180, { asset: "basto-rojo" }],
            [50, 108, 0, { asset: "basto-verde" }],
            [76, 108, 180, { asset: "basto-rojo" }],
        ],
    },
    7: {
        size: 46,
        marks: [
            [24, 47, 0, { asset: "basto-verde" }],
            [50, 47, 180, { asset: "basto-rojo" }],
            [76, 47, 0, { asset: "basto-verde" }],
            [50, 79, -90, { asset: "basto-ocre" }],
            [24, 112, 180, { asset: "basto-rojo" }],
            [50, 112, 0, { asset: "basto-verde" }],
            [76, 112, 180, { asset: "basto-rojo" }],
        ],
    },
    8: { size: 47, marks: eightClubs },
    9: {
        size: 45,
        marks: [...eightClubs, [50, 79, -90, { asset: "basto-ocre" }]],
    },
};

export function pipLayout(
    suit: SuitedCard["suit"],
    rank: SuitedCard["rank"],
): (Layout & { asset: PipAsset }) | undefined {
    if (rank === 1 || rank >= 10) return;

    if (suit === "bastos") return { ...clubPips[rank], asset: "basto-verde" };
    if (suit === "espadas") {
        return {
            ...swordPips[rank],
            asset: rank <= 3 ? "espada-larga" : "espada",
        };
    }
    const asset = suit === "oros" ? "moneda" : "copa";
    if (suit === "oros" && rank === 5) {
        return {
            asset,
            size: 29,
            marks: [
                [30, 45],
                [70, 45],
                [50, 79, 0, { size: 44 }],
                [30, 113],
                [70, 113],
            ],
        };
    }
    const layout =
        (suit === "copas" ? cupPips[rank] : undefined) ?? roundPips[rank];
    return { ...layout, asset };
}
