// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { For, createUniqueId } from "solid-js";

const background = "#102b38";
const ink = "#f5df9b";
// Nine half-steps between the horizontal and vertical edges give identical cuts.
const latticeStep = (2 * (56 - 30)) / 9;
// Keep the outer edge fixed and end the opening at a row of intersections.
const frameWidth = 31.6 - 5 * latticeStep;
const frameInset = frameWidth / 2;
const diamondRadius = 4 * latticeStep - 1.25;
const lattice = Array.from({ length: 33 }, (_, index) => {
    const x = -10 + (index - 16) * latticeStep;
    return `M${x} 17l120 120M${x} 137l120-120`;
}).join("");

// Share the corner diamonds between the two runs of the border.
const borderColumns = Array.from(
    { length: 12 },
    (_, i) => 5.6 + (88.8 * i) / 11,
);
const borderRows = Array.from(
    { length: 17 },
    (_, i) => 5.6 + (142.8 * (i + 1)) / 18,
);

const horizontalOrnaments = [25, 35, 45, 55, 65, 75];
const verticalOrnaments = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50];
const petalAngles = [0, 90, 180, 270];

export default function CardBack() {
    const border = createUniqueId();
    const latticeClip = createUniqueId();
    const ornament = createUniqueId();
    const petal = createUniqueId();

    return (
        <g class="playing-card-back">
            <defs>
                <g id={border}>
                    <path
                        d="M0-3 3 0 0 3-3 0Z"
                        fill="none"
                        stroke={ink}
                        stroke-width=".6"
                    />
                    <circle r=".75" fill={ink} />
                </g>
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
            <For each={borderColumns}>
                {x => (
                    <>
                        <use href={`#${border}`} x={x} y="5.6" />
                        <use href={`#${border}`} x={x} y="148.4" />
                    </>
                )}
            </For>
            <For each={borderRows}>
                {y => (
                    <>
                        <use href={`#${border}`} x="5.6" y={y} />
                        <use href={`#${border}`} x="94.4" y={y} />
                    </>
                )}
            </For>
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
                    x={18.4 + frameInset}
                    y={19.4 + frameInset}
                    width={63.2 - frameWidth}
                    height={115.2 - frameWidth}
                    rx={2.6 - frameInset}
                    stroke-width={frameWidth}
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
                    {/* Both runs end 4.5 units from the corner circle centres. */}
                    <g transform={`translate(0 77) scale(1 ${56.5 / 55})`}>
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
                    </g>
                    <circle cx="15.5" cy="16" r="1.4" />
                    <circle cx="84.5" cy="16" r="1.4" />
                    <circle cx="15.5" cy="138" r="1.4" />
                    <circle cx="84.5" cy="138" r="1.4" />
                </g>
            </g>
            <g transform="translate(50 77)">
                <path
                    d={`M0 ${-diamondRadius} L${diamondRadius} 0 0 ${diamondRadius} ${-diamondRadius} 0Z`}
                    fill={background}
                    stroke={ink}
                    stroke-width="2.5"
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
