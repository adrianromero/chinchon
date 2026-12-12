/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import ChevronDown from "lucide-solid/icons/chevron-down";
import RoomLobby from "./components/RoomLobby";
import {
    createEffect,
    createUniqueId,
    For,
    onMount,
    type Component,
} from "solid-js";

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

import { games, isGameId, type GameId } from "./components/games/gameCatalog";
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
    const gameSelectId = createUniqueId();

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
                playerCounts: games[props.gameId].playerCounts,
                variant: props.variant,
                onVariant:
                    props.gameId === "chinchon" ? props.onVariant : undefined,
                gameSelect: (
                    <div class="chinchoncommons-inputcontainer chinchon-variant-select">
                        <select
                            class="chinchoncommons-input"
                            id={gameSelectId}
                            value={props.gameId}
                            disabled={status() === "CONNECTED-READY"}
                            onChange={event => {
                                const id = event.currentTarget.value;
                                if (
                                    isGameId(id) &&
                                    gamePlayers().length <=
                                        Math.max(...games[id].playerCounts)
                                )
                                    props.onGame(id);
                            }}
                        >
                            <For each={Object.keys(games).filter(isGameId)}>
                                {id => (
                                    <option
                                        value={id}
                                        disabled={
                                            gamePlayers().length >
                                            Math.max(...games[id].playerCounts)
                                        }
                                    >
                                        {games[id].label}
                                    </option>
                                )}
                            </For>
                        </select>
                        <label
                            class="chinchoncommons-inputlabel"
                            for={gameSelectId}
                        >
                            Juego
                        </label>
                        <ChevronDown aria-hidden="true" size={18} />
                    </div>
                ),
            }}
        />
    );
};

export default ChinchonRoomCreateConnecting;
