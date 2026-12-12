/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createSignal, Show, type Component } from "solid-js";

import { Dynamic } from "solid-js/web";
import { games, type GameId } from "./components/games/gameCatalog";
import CommGameProvider from "./gamecomm/CommGameProvider";
import ChinchonRoomCreateConnecting from "./ChinchonRoomCreateConnecting";

import { changeScreen } from "./components/ScreenTransition";

import type { Variant } from "./components/games/chinchon/model";

type ChinchonRoomCreateProps = {
    navigateBack: () => void;
};
const ChinchonRoomCreate: Component<ChinchonRoomCreateProps> = ({
    navigateBack,
}) => {
    const [page, setPage] = createSignal("connecting");
    const [variant, setVariant] = createSignal<Variant>("classic");
    const [gameId, setGameId] = createSignal<GameId>("chinchon");
    const game = () => games[gameId()];

    return (
        <CommGameProvider
            validateAction={value => game().validateAction(value)}
            playerCounts={game().playerCounts}
        >
            <Dynamic component={game().Engine} variant={variant} />
            <Show when={page() === "connecting"}>
                <ChinchonRoomCreateConnecting
                    navigateBack={navigateBack}
                    gameId={gameId()}
                    onGame={setGameId}
                    variant={variant()}
                    onVariant={setVariant}
                    route={next => changeScreen(() => setPage(next))}
                />
            </Show>
            <Show when={page() === "game"}>
                <Dynamic component={game().Table} navigateBack={navigateBack} />
            </Show>
        </CommGameProvider>
    );
};

export default ChinchonRoomCreate;
