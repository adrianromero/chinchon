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

import type { GameId } from "./components/games/gameCatalog";
import type { Variant } from "./components/games/chinchon/model";

type ChinchonRoomCreateConnectingProps = {
    navigateBack: () => void;
    route: (page: string) => void;
    gameId: GameId;
    onGame: (id: GameId) => void;
    variant: Variant;
    onVariant: (variant: Variant) => void;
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
                gameId: props.gameId,
                onGame: props.onGame,
                variant: props.variant,
                onVariant: props.onVariant,
            }}
        />
    );
};

export default ChinchonRoomCreateConnecting;
