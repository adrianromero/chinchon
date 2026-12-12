/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createSignal, Show, type Component } from "solid-js";

import {
    JoinedGameTable,
    parseGameView,
    validateGameAction,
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
    const [page, setPage] = createSignal("connecting");
    return (
        <CommClientProvider
            parseMessage={parseGameView}
            validateAction={validateGameAction}
        >
            <Show when={page() === "connecting"}>
                <ChinchonRoomJoinConnecting
                    navigateBack={navigateBack}
                    route={next => changeScreen(() => setPage(next))}
                />
            </Show>
            <Show when={page() === "game"}>
                <JoinedGameTable navigateBack={navigateBack} />
            </Show>
        </CommClientProvider>
    );
};

export default ChinchonRoomJoin;
