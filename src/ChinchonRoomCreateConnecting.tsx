/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import RoomLobby from "./components/RoomLobby";
import { createEffect, onMount, type Component } from "solid-js";

import {
    useCommConnectGame,
    useCommGame,
    useCommPlayer,
} from "./gamecomm/CommContextHooks";
import {
    useAccountContext,
    type Account,
} from "./components/gamenames/Account";
import { useRoomContext } from "./components/gamenames/Room";

import type { GameOption } from "./components/games/gameCatalog";

type ChinchonRoomCreateConnectingProps = {
    navigateBack: () => void;
    route: (page: string) => void;
    option: GameOption;
    onGame: (option: GameOption) => void;
};
const ChinchonRoomCreateConnecting: Component<
    ChinchonRoomCreateConnectingProps
> = props => {
    const { status, lastError, startGameRoom, stopRoom, stopGame } =
        useCommConnectGame();

    const { gamePlayers } = useCommGame();
    const { networkNotice } = useCommPlayer();
    const [account] = useAccountContext();
    const [room] = useRoomContext();

    onMount(() => {
        startGameRoom(room(), account().name, {
            name: account().name,
            avatar: account().avatar,
        });
    });

    createEffect(() => {
        if (status() === "CONNECTED-READY") {
            props.route("game");
        }
    });

    return (
        <RoomLobby
            room={room()}
            account={account()}
            status={status()}
            error={lastError()}
            onBack={() => {
                stopGame();
                props.navigateBack();
            }}
            host={{
                players: gamePlayers().map(player => ({
                    id: player.conn,
                    account: player.metadata as Account,
                    class: "chinchonplayers-player-fade",
                })),
                networkNotice: networkNotice(),
                onStart: stopRoom,
                option: props.option,
                onGame: props.onGame,
            }}
        />
    );
};

export default ChinchonRoomCreateConnecting;
