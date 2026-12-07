/*
Chinchón
Copyright (C) 2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { GameMessageType, GamePlayer } from "../../gamecomm/CommContextHooks";

export type GameDefinition<State> = {
    init: (players: GamePlayer[]) => State;
    next: (state: State, action: GameMessageType) => State;
    message(State: State, player: GamePlayer): unknown;
};
