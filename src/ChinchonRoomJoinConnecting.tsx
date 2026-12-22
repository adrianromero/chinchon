/*
Chinchón
Copyright (C) 2025 Adrián Romero
SPDX-License-Identifier: MIT
*/

import RoomLobby from "./components/RoomLobby";
import { createEffect, on, onMount, type Component } from "solid-js";

import {
    useCommConnectClient,
    useCommPlayer,
} from "./gamecomm/CommContextHooks";
import { useAccountContext } from "./components/gamenames/Account";
import { useRoomContext } from "./components/gamenames/Room";
import { viewGame, type GameId } from "./components/games/gameCatalog";

type ChinchonRoomJoinConnectingProps = {
    navigateBack: () => void;
    onStart: (game: GameId) => void;
};
const ChinchonRoomJoinConnecting: Component<
    ChinchonRoomJoinConnectingProps
> = ({ navigateBack, onStart }) => {
    const { status, lastError, connectRoom, disconnect } =
        useCommConnectClient();
    const { playerMessage } = useCommPlayer();

    const [account] = useAccountContext();
    const [room] = useRoomContext();

    onMount(() => {
        connectRoom(room(), account().name, {
            name: account().name,
            avatar: account().avatar,
        });
    });

    createEffect(
        on(status, current => {
            if (current === "CONNECTED-READY") {
                const game = viewGame(playerMessage().payload);
                if (game) onStart(game);
            }
        }),
    );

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
