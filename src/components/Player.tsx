/*
Chinchón
Copyright (C) 2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { type Component } from "solid-js";
import { avatarUrl } from "./gamenames/Account";

import "./Player.css";

type PlayerProps = { name: string; avatar: number; class?: string };

const Player: Component<PlayerProps> = props => {
    return (
        <div class={"chinchonplayer-container " + (props.class || "")}>
            <div class="chinchonplayer-iconcontainer">
                <img
                    src={avatarUrl(props.avatar)}
                    class="chinchonplayer-icon"
                    alt=""
                    draggable={false}
                />
            </div>
            <span class="chinchonplayer-name">{props.name}</span>
        </div>
    );
};

export default Player;
