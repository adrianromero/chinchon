// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { For } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import PlayingCard from "../src/components/cards/PlayingCard";
import { suits } from "../src/components/games/chinchon/model";
import "./baraja.css";

const galleryRanks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const jokers = [1, 2, 3] as const;

function Gallery() {
    return (
        <main class="baraja-gallery">
            <h1>Baraja española</h1>
            <For each={suits}>
                {suit => (
                    <section>
                        <h2>{suit}</h2>
                        <ul>
                            <For each={galleryRanks}>
                                {rank => (
                                    <li>
                                        <PlayingCard suit={suit} rank={rank} />
                                    </li>
                                )}
                            </For>
                        </ul>
                    </section>
                )}
            </For>
            <section>
                <h2>Comodines</h2>
                <ul>
                    <For each={jokers}>
                        {joker => (
                            <li>
                                <PlayingCard joker={joker} />
                            </li>
                        )}
                    </For>
                </ul>
            </section>
            <section>
                <h2>Reverso</h2>
                <ul>
                    <li>
                        <PlayingCard faceDown />
                    </li>
                </ul>
            </section>
        </main>
    );
}

const meta = {
    title: "Baraja",
    component: Gallery,
    parameters: { layout: "fullscreen", screenLayout: false },
} satisfies Meta<typeof Gallery>;

export default meta;

export const Completa: StoryObj<typeof meta> = {};
