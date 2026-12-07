// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { For, createUniqueId } from "solid-js";

const background = "#102b38";
const ink = "#f5df9b";
const lattice = Array.from({ length: 33 }, (_, index) => {
    const x = -10 + (index - 16) * 6;
    return `M${x} 17l120 120M${x} 137l120-120`;
}).join("");

const horizontalOrnaments = [25, 35, 45, 55, 65, 75];
const verticalOrnaments = [27, 37, 47, 57, 67, 77, 87, 97, 107, 117, 127];
const petalAngles = [0, 90, 180, 270];

export default function CardBack() {
    const border = createUniqueId();
    const latticeClip = createUniqueId();
    const ornament = createUniqueId();
    const petal = createUniqueId();

    return (
        <g class="playing-card-back">
            <defs>
                <pattern
                    id={border}
                    x="46"
                    y="73"
                    width="8"
                    height="8"
                    patternUnits="userSpaceOnUse"
                >
                    <path
                        d="M4 .6 7.4 4 4 7.4 .6 4Z"
                        fill="none"
                        stroke={ink}
                        stroke-width=".6"
                    />
                    <circle cx="4" cy="4" r=".75" fill={ink} />
                </pattern>
                <clipPath id={latticeClip}>
                    <rect x="20" y="21" width="60" height="112" rx="1.5" />
                </clipPath>
                <path
                    id={ornament}
                    d="M-5 0c2-3 3-3 5 0 2-3 3-3 5 0-2 3-3 3-5 0-2 3-3 3-5 0Z"
                />
                <path id={petal} d="M0-2C-4-5-3-9 0-12 3-9 4-5 0-2Z" />
            </defs>
            <rect
                x="1"
                y="1"
                width="98"
                height="152"
                rx="6"
                fill={background}
                stroke={ink}
                stroke-width="1.5"
            />
            <rect
                x="2"
                y="2"
                width="96"
                height="150"
                rx="5"
                fill={`url(#${border})`}
            />
            <rect
                x="10"
                y="10"
                width="80"
                height="134"
                rx="3"
                fill={background}
                stroke={ink}
                stroke-width="1.3"
            />
            <g fill="none" stroke={ink}>
                <rect
                    x="12"
                    y="12"
                    width="76"
                    height="130"
                    rx="2"
                    stroke-width=".6"
                />
                <rect
                    x="19"
                    y="20"
                    width="62"
                    height="114"
                    rx="2"
                    stroke-width="1.2"
                />
                <path
                    d={lattice}
                    clip-path={`url(#${latticeClip})`}
                    stroke-width=".7"
                />
                <g stroke-width=".8" stroke-linejoin="round">
                    <For each={horizontalOrnaments}>
                        {x => (
                            <>
                                <use href={`#${ornament}`} x={x} y="16" />
                                <use href={`#${ornament}`} x={x} y="138" />
                            </>
                        )}
                    </For>
                    <For each={verticalOrnaments}>
                        {y => (
                            <>
                                <use
                                    href={`#${ornament}`}
                                    transform={`translate(15.5 ${y}) rotate(90)`}
                                />
                                <use
                                    href={`#${ornament}`}
                                    transform={`translate(84.5 ${y}) rotate(90)`}
                                />
                            </>
                        )}
                    </For>
                    <circle cx="15.5" cy="16" r="1.4" />
                    <circle cx="84.5" cy="16" r="1.4" />
                    <circle cx="15.5" cy="138" r="1.4" />
                    <circle cx="84.5" cy="138" r="1.4" />
                </g>
            </g>
            <g transform="translate(50 77)">
                <path
                    d="M0-22 22 0 0 22-22 0Z"
                    fill={background}
                    stroke={ink}
                    stroke-width="1.4"
                />
                <path
                    d="M0-18 18 0 0 18-18 0Z"
                    fill="none"
                    stroke={ink}
                    stroke-width=".65"
                />
                <g fill={ink}>
                    <For each={petalAngles}>
                        {angle => (
                            <use
                                href={`#${petal}`}
                                transform={`rotate(${angle})`}
                            />
                        )}
                    </For>
                    <circle r="1.5" />
                    <circle cx="-5.5" cy="-5.5" r="1" />
                    <circle cx="5.5" cy="-5.5" r="1" />
                    <circle cx="-5.5" cy="5.5" r="1" />
                    <circle cx="5.5" cy="5.5" r="1" />
                </g>
            </g>
        </g>
    );
}
