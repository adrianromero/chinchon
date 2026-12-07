/*
Chinchón
Copyright (C) 2025 Adrián Romero
SPDX-License-Identifier: MIT
*/

import RoomLobby from "./components/RoomLobby";
import { createEffect, onMount, type Component } from "solid-js";

import { useCommConnectClient } from "./gamecomm/CommContextHooks";
import { useAccountContext } from "./components/gamenames/Account";
import { useRoomContext } from "./components/gamenames/Room";

type ChinchonRoomJoinConnectingProps = {
    navigateBack: () => void;
    route: (page: string) => void;
};
const ChinchonRoomJoinConnecting: Component<
    ChinchonRoomJoinConnectingProps
> = ({ navigateBack, route }) => {
    const { status, lastError, connectRoom, disconnect } =
        useCommConnectClient();

    const [account] = useAccountContext();
    const [room] = useRoomContext();

    onMount(() => {
        connectRoom(room(), account().name, {
            name: account().name,
            avatar: account().avatar,
        });
    });

    createEffect(() => {
        if (status() === "CONNECTED-READY") {
            route("game");
        }
    });

    return (
        <RoomLobby
            room={room()}
            account={account()}
            status={status()}
            error={lastError()}
            onBack={() => {
                disconnect();
                navigateBack();
            }}
        />
    );
};

export default ChinchonRoomJoinConnecting;
