// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { For, type JSX } from "solid-js";
import { avatars, type Account } from "../gamenames/Account";
import { avatarAnchor } from "./tableMotion";

export default function TableRoster(props: {
    players: { id: string; account: Account }[];
    current: string | null;
    label: string;
    details: (id: string) => JSX.Element;
}) {
    return (
        <ul class="table-scores" aria-label={props.label}>
            <For each={props.players.map(p => p.id)}>
                {id => {
                    const player = () => props.players.find(p => p.id === id)!;
                    const active = () => props.current === id;
                    return (
                        <li
                            classList={{ "table-score-active": active() }}
                            aria-current={active() ? "step" : undefined}
                        >
                            <img
                                alt=""
                                data-motion-anchor={avatarAnchor(id)}
                                src={avatars[player().account.avatar]}
                                width="38"
                                height="38"
                            />
                            <div>
                                <span
                                    class="table-player-name"
                                    title={player().account.name}
                                >
                                    {player().account.name}
                                </span>
                                {props.details(id)}
                            </div>
                        </li>
                    );
                }}
            </For>
        </ul>
    );
}
