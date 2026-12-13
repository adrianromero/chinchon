// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import UserRound from "lucide-solid/icons/user-round";
import X from "lucide-solid/icons/x";
import { For, Show, type JSX } from "solid-js";
import { avatarUrl, type Account } from "../gamenames/Account";
import { avatarAnchor } from "./tableMotion";

export default function TableRoster(props: {
    players: { id: string; account: Account; eliminated?: boolean }[];
    current: string | null;
    self: string;
    label: string;
    details: (id: string) => JSX.Element;
}) {
    return (
        <ul class="table-scores" aria-label={props.label}>
            <For each={props.players.map(p => p.id)}>
                {id => {
                    const player = () => props.players.find(p => p.id === id)!;
                    const eliminated = () => !!player().eliminated;
                    const active = () => props.current === id && !eliminated();
                    return (
                        <li
                            classList={{
                                "table-score-active": active(),
                                "table-score-eliminated": eliminated(),
                            }}
                            aria-current={active() ? "step" : undefined}
                        >
                            <span class="table-player-avatar">
                                <img
                                    alt=""
                                    data-motion-anchor={avatarAnchor(id)}
                                    src={avatarUrl(player().account.avatar)}
                                    width="38"
                                    height="38"
                                />
                                <Show when={eliminated()}>
                                    <X
                                        class="table-player-badge table-player-badge-eliminated"
                                        role="img"
                                        aria-label="Fuera de juego"
                                    />
                                </Show>
                                <Show when={id === props.self}>
                                    <UserRound
                                        class="table-player-badge table-player-badge-self"
                                        role="img"
                                        aria-label="Tú"
                                    />
                                </Show>
                            </span>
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
