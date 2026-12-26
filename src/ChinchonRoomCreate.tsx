/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createSignal, Show, type Component } from "solid-js";

import { Dynamic } from "solid-js/web";
import { games, gameOptions } from "./components/games/gameCatalog";
import CommGameProvider from "./gamecomm/CommGameProvider";
import ChinchonRoomCreateConnecting from "./ChinchonRoomCreateConnecting";

import { changeScreen } from "./components/ScreenTransition";

type ChinchonRoomCreateProps = {
    navigateBack: () => void;
};
const ChinchonRoomCreate: Component<ChinchonRoomCreateProps> = ({
    navigateBack,
}) => {
    const [page, setPage] = createSignal("connecting");
    const [option, setOption] = createSignal(gameOptions[0]);
    const game = () => games[option().gameId];

    return (
        <CommGameProvider
            validateAction={value => game().validateAction(value)}
            playerCounts={game().playerCounts}
        >
            <Dynamic component={option().Engine} />
            <Show when={page() === "connecting"}>
                <ChinchonRoomCreateConnecting
                    navigateBack={navigateBack}
                    option={option()}
                    onGame={setOption}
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
