/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createSignal, Show, type Component } from "solid-js";

import { isAction } from "./components/games/chinchon/protocol";
import CommGameProvider from "./gamecomm/CommGameProvider";
import ChinchonRoomCreateConnecting from "./ChinchonRoomCreateConnecting";

import { changeScreen } from "./components/ScreenTransition";
import ChinchonTable from "./components/games/ChinchonTable";
import EngineGame from "./components/games/EngineGame";
import { game } from "./components/games/chinchon/engine";

type ChinchonRoomCreateProps = {
    navigateBack: () => void;
};
const ChinchonRoomCreate: Component<ChinchonRoomCreateProps> = ({
    navigateBack,
}) => {
    const [page, setPage] = createSignal("connecting");

    return (
        <CommGameProvider validateAction={isAction}>
            <EngineGame game_definition={game} />
            <Show when={page() === "connecting"}>
                <ChinchonRoomCreateConnecting
                    navigateBack={navigateBack}
                    route={next => changeScreen(() => setPage(next))}
                />
            </Show>
            <Show when={page() === "game"}>
                <ChinchonTable navigateBack={navigateBack} />
            </Show>
        </CommGameProvider>
    );
};

export default ChinchonRoomCreate;
