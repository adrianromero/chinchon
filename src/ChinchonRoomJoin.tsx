/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createSignal, Show, type Component } from "solid-js";

import { parseTableView, isAction } from "./components/games/chinchon/protocol";
import CommClientProvider from "./gamecomm/ComClientProvider";
import ChinchonRoomJoinConnecting from "./ChinchonRoomJoinConnecting";
import { changeScreen } from "./components/ScreenTransition";
import ChinchonTable from "./components/games/ChinchonTable";

type ChinchonRoomJoinProps = {
    navigateBack: () => void;
};
const ChinchonRoomJoin: Component<ChinchonRoomJoinProps> = ({
    navigateBack,
}) => {
    const [page, setPage] = createSignal("connecting");
    return (
        <CommClientProvider
            parseMessage={parseTableView}
            validateAction={isAction}
        >
            <Show when={page() === "connecting"}>
                <ChinchonRoomJoinConnecting
                    navigateBack={navigateBack}
                    route={next => changeScreen(() => setPage(next))}
                />
            </Show>
            <Show when={page() === "game"}>
                <ChinchonTable navigateBack={navigateBack} />
            </Show>
        </CommClientProvider>
    );
};

export default ChinchonRoomJoin;
