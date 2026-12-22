/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createSignal, Show, type Component } from "solid-js";
import { Dynamic } from "solid-js/web";

import {
    games,
    parseGameView,
    validateGameAction,
    type GameId,
} from "./components/games/gameCatalog";
import CommClientProvider from "./gamecomm/ComClientProvider";
import ChinchonRoomJoinConnecting from "./ChinchonRoomJoinConnecting";
import { changeScreen } from "./components/ScreenTransition";

type ChinchonRoomJoinProps = {
    navigateBack: () => void;
};
const ChinchonRoomJoin: Component<ChinchonRoomJoinProps> = ({
    navigateBack,
}) => {
    const [game, setGame] = createSignal<GameId>();
    return (
        <CommClientProvider
            parseMessage={parseGameView}
            validateAction={validateGameAction}
        >
            <Show
                when={game()}
                keyed
                fallback={
                    <ChinchonRoomJoinConnecting
                        navigateBack={navigateBack}
                        onStart={id => changeScreen(() => setGame(id))}
                    />
                }
            >
                {id => (
                    <Dynamic
                        component={games[id].Table}
                        navigateBack={navigateBack}
                    />
                )}
            </Show>
        </CommClientProvider>
    );
};

export default ChinchonRoomJoin;
