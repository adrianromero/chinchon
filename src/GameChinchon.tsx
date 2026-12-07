/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createSignal, Show, type Component } from "solid-js";
import { registerUpdates } from "./updates";

import ChinchonPresentation from "./ChinchonPresentation";
import ChinchonAccount from "./ChinchonAccount";
import ChinchonMqttSettings from "./ChinchonMqttSettings";

import ScreenLayout from "./components/ScreenLayout";
import ScreenTransition, { changeScreen } from "./components/ScreenTransition";
import AccountProvider from "./components/gamenames/AccountProvider";
import RoomProvider from "./components/gamenames/RoomProvider";
import ChinchonRoomCreate from "./ChinchonRoomCreate";
import ChinchonRoomJoin from "./ChinchonRoomJoin";
import I18NProvider from "./Localization";

const GameChinchon: Component = () => {
    const [page, setPage] = createSignal("presentation");

    registerUpdates(() => page() === "presentation");

    const navigate = (next: string) => changeScreen(() => setPage(next));
    const navigatePresentation = () => navigate("presentation");

    return (
        <I18NProvider>
            <AccountProvider>
                <RoomProvider>
                    <ScreenLayout>
                        <ScreenTransition>
                            <Show when={page() === "presentation"}>
                                <ChinchonPresentation navigate={navigate} />
                            </Show>
                            <Show when={page() === "account"}>
                                <ChinchonAccount
                                    navigateBack={navigatePresentation}
                                />
                            </Show>
                            <Show when={page() === "mqtt"}>
                                <ChinchonMqttSettings
                                    navigateBack={navigatePresentation}
                                />
                            </Show>
                            <Show when={page() === "create"}>
                                <ChinchonRoomCreate
                                    navigateBack={navigatePresentation}
                                />
                            </Show>
                            <Show when={page() === "join"}>
                                <ChinchonRoomJoin
                                    navigateBack={navigatePresentation}
                                />
                            </Show>
                        </ScreenTransition>
                    </ScreenLayout>
                </RoomProvider>
            </AccountProvider>
        </I18NProvider>
    );
};

export default GameChinchon;
