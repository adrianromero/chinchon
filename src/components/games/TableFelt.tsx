// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createMemo, Show, untrack, type JSX } from "solid-js";
import { Transition } from "solid-transition-group";
import "./TableFelt.css";

function TurnLabel(props: { player: string; text: string }) {
    return (
        <div class="table-turn-label" role="status">
            <Transition
                name="table-turn-label"
                onBeforeExit={element =>
                    element.setAttribute("aria-hidden", "true")
                }
            >
                <Show when={props.player} keyed>
                    {player => {
                        const text = createMemo<string>(
                            previous =>
                                props.player === player ? props.text : previous,
                            untrack(() => props.text),
                        );
                        return <strong>{text()}</strong>;
                    }}
                </Show>
            </Transition>
        </div>
    );
}

export default function TableFelt(props: {
    player?: string;
    turnText: string;
    progress?: JSX.Element;
    children: JSX.Element;
}) {
    return (
        <section class="table-felt" aria-label="Tapete">
            <Show when={props.player}>
                {player => (
                    <header class="table-turn">
                        <TurnLabel player={player()} text={props.turnText} />
                        <Show when={props.progress}>
                            {progress => (
                                <div class="table-progress">{progress()}</div>
                            )}
                        </Show>
                    </header>
                )}
            </Show>
            {props.children}
        </section>
    );
}
