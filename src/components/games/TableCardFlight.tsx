// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { onMount, Show } from "solid-js";
import PlayingCard from "../cards/PlayingCard";
import type { CardFlight } from "./tableMotion";
import "./TableCardFlight.css";

export default function TableCardFlight(props: {
    flight: CardFlight;
    onFinish: (flight: CardFlight) => void;
}) {
    const { card, profile, flip, angle, origin, destination } = props.flight;
    const width =
        profile === "to-hand" || profile === "to-avatar"
            ? origin.width
            : destination.width;
    const height = width * (77 / 50);
    let element!: HTMLDivElement;
    onMount(() => {
        const animations = element.getAnimations();
        void Promise.allSettled(
            animations.map(animation => animation.finished),
        ).then(() => props.onFinish(props.flight));
    });

    return (
        <div
            ref={element}
            class="table-card-flight"
            data-flight={profile}
            aria-hidden="true"
            style={{
                "--flight-width": width + "px",
                "--flight-from-x": origin.x - width / 2 + "px",
                "--flight-from-y": origin.y - height / 2 + "px",
                "--flight-to-x": destination.x - width / 2 + "px",
                "--flight-to-y": destination.y - height / 2 + "px",
                "--flight-origin-scale": origin.width / width,
                "--flight-destination-scale": destination.width / width,
                "--flight-from-angle": (angle ?? 0) + "deg",
            }}
        >
            <div class="table-card-flight-art">
                <Show when={card} fallback={<PlayingCard faceDown />}>
                    {face => (
                        <Show
                            when={flip}
                            fallback={<PlayingCard {...face()} />}
                        >
                            <div class="table-card-flight-flip">
                                <PlayingCard faceDown />
                                <PlayingCard {...face()} />
                            </div>
                        </Show>
                    )}
                </Show>
            </div>
        </div>
    );
}
