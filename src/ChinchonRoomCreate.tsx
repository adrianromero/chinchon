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
import { createGame } from "./components/games/chinchon/engine";

import type { Variant } from "./components/games/chinchon/model";

type ChinchonRoomCreateProps = {
    navigateBack: () => void;
};
const ChinchonRoomCreate: Component<ChinchonRoomCreateProps> = ({
    navigateBack,
}) => {
    const [page, setPage] = createSignal("connecting");
    const [variant, setVariant] = createSignal<Variant>("classic");
    const game = createGame(variant);

    return (
        <CommGameProvider validateAction={isAction}>
            <EngineGame game_definition={game} />
            <Show when={page() === "connecting"}>
                <ChinchonRoomCreateConnecting
                    navigateBack={navigateBack}
                    variant={variant()}
                    onVariant={setVariant}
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
