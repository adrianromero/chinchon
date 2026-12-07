// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { Show } from "solid-js";
import PlayingCard from "../cards/PlayingCard";
import type { Anchor, TableMove } from "./tableMotion";
import "./TableCardFlight.css";

export type CardFlight = {
    move: TableMove;
    origin: Anchor;
    destination: Anchor;
};

export default function TableCardFlight(props: {
    flight: CardFlight;
    onFinish: () => void;
}) {
    const { move, origin, destination } = props.flight;
    const drawing = move.type === "draw";
    const direction = drawing ? "draw" : "discard";
    const flip = drawing && move.local && move.from === "stock" && move.card;
    const width = drawing ? origin.width : destination.width;
    const height = width * (77 / 50);

    return (
        <div
            class="table-card-flight"
            data-flight={`${move.local ? "local" : "remote"}-${direction}`}
            data-stock-refill={
                move.type === "discard" && move.refillsStock ? "" : undefined
            }
            aria-hidden="true"
            style={{
                "--flight-width": width + "px",
                "--flight-from-x": origin.x - width / 2 + "px",
                "--flight-from-y": origin.y - height / 2 + "px",
                "--flight-to-x": destination.x - width / 2 + "px",
                "--flight-to-y": destination.y - height / 2 + "px",
                "--flight-origin-scale": origin.width / width,
                "--flight-destination-scale": destination.width / width,
                "--flight-from-angle":
                    drawing && move.from === "stock" ? "-4deg" : "0deg",
            }}
            onAnimationEnd={event => {
                if (event.target === event.currentTarget) props.onFinish();
            }}
        >
            <div class="table-card-flight-art">
                <Show
                    when={flip}
                    fallback={
                        <Show
                            when={move.card}
                            fallback={<PlayingCard faceDown />}
                        >
                            {card => <PlayingCard {...card()} />}
                        </Show>
                    }
                >
                    {card => (
                        <div class="table-card-flight-flip">
                            <PlayingCard faceDown />
                            <PlayingCard {...card()} />
                        </div>
                    )}
                </Show>
            </div>
        </div>
    );
}
