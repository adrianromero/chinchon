/*
Chinchón
Copyright (C) 2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createEffect, For, Show, type Component } from "solid-js";

import "./Players.css";

import { Account } from "./gamenames/Account";
import Player from "./Player";
import { createStore, reconcile } from "solid-js/store";

export type ComponentPlayer = {
    id: string;
    account: Account;
    class?: string;
    image?: string;
};

export type PlayersProps = {
    players: ComponentPlayer[];
};

const Players: Component<PlayersProps> = props => {
    const [localplayers, set_localplayers] = createStore<ComponentPlayer[]>([]);

    createEffect(() => {
        set_localplayers(reconcile(props.players, { key: "id" }));
    });

    return (
        <div class="chinchonplayers">
            <For each={localplayers}>
                {player => {
                    return (
                        <div>
                            <div class="chinchonplayers-line">
                                <Player
                                    name={player.account.name}
                                    avatar={player.account.avatar}
                                    class={player.class}
                                />
                                <Show when={player.image}>
                                    <img
                                        src={player.image}
                                        class="chinchonplayers-image"
                                        alt="Estado del jugador"
                                        draggable={false}
                                    />
                                </Show>
                            </div>
                        </div>
                    );
                }}
            </For>
        </div>
    );
};

export default Players;
