// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, on, type JSX } from "solid-js";
import { useCommGame } from "../../gamecomm/CommContextHooks";
import type { GameDefinition } from "./GameDefinition";

export default function EngineGame<State>(props: {
    game_definition: GameDefinition<State>;
}): JSX.Element {
    const { gameDispatch, gameMessage, gamePlayers } = useCommGame();
    let match: State | undefined;

    createEffect(
        on(gameMessage, message => {
            if (!message.id) return;
            const players = gamePlayers();
            if (message.conn === "META") {
                if (message.payload !== "CONNECTED-READY") {
                    match = undefined;
                    return;
                }
                match = props.game_definition.init(players);
            } else {
                if (match === undefined) return;
                const next = props.game_definition.next(match, message);
                if (next === match) return;
                match = next;
            }
            for (const player of players) {
                const view = props.game_definition.message(match, player);
                if (view) gameDispatch(player.conn, view);
            }
        }),
    );
    return null;
}
