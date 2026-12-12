// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import ChevronDown from "lucide-solid/icons/chevron-down";
import { createUniqueId, For, Show } from "solid-js";
import ChinchonRoomStatusConnecting from "../ChinchonRoomStatusConnecting";
import Button from "./Button";
import { games, isGameId, type GameId } from "./games/gameCatalog";
import type { Variant } from "./games/chinchon/model";
import type { Account } from "./gamenames/Account";
import Player from "./Player";
import Players, { type ComponentPlayer } from "./Players";
import Toolbar from "./Toolbar";
import VariantSelect from "./VariantSelect";
import "./RoomLobby.css";

type RoomLobbyProps = {
    room: string;
    account: Account;
    status: string;
    error: string;
    onBack: () => void;
    host?: {
        players: ComponentPlayer[];
        gameId: GameId;
        onGame: (id: GameId) => void;
        networkNotice: string;
        onStart: () => void;
        variant: Variant;
        onVariant: (variant: Variant) => void;
    };
};

const gameIds = Object.keys(games).filter(isGameId);

export default function RoomLobby(props: RoomLobbyProps) {
    const gameSelectId = createUniqueId();
    const playerCounts = (id: GameId): readonly number[] =>
        games[id].playerCounts;

    return (
        <div class="chinchon-lobby">
            <Toolbar logo>
                <Button variant="secondary" onClick={props.onBack}>
                    Volver
                </Button>
                <Show when={props.host}>
                    {host => (
                        <Button
                            disabled={
                                props.status !== "CONNECTED" ||
                                !playerCounts(host().gameId).includes(
                                    host().players.length,
                                ) ||
                                !!host().networkNotice
                            }
                            onClick={host().onStart}
                        >
                            Comenzar
                        </Button>
                    )}
                </Show>
            </Toolbar>
            <h1 class="chinchon-lobby-room">{props.room}</h1>
            <div class="chinchon-lobby-current">
                <div class="chinchonconnect-player">
                    <Player
                        name={props.account.name}
                        avatar={props.account.avatar}
                        class="chinchonplayer-big"
                    />
                </div>
                <ChinchonRoomStatusConnecting
                    conn_status={props.status}
                    conn_error={props.error}
                />
                <Show when={props.host?.networkNotice}>
                    {notice => <p role="status">{notice()}</p>}
                </Show>
            </div>
            <Show when={props.host}>
                {host => {
                    const counts = () => playerCounts(host().gameId);
                    const canSelectGame = (id: GameId) =>
                        host().players.length <= Math.max(...playerCounts(id));
                    return (
                        <section
                            class="chinchon-lobby-roster"
                            aria-label="Jugadores conectados"
                        >
                            <p class="chinchoncommons-status-text">
                                {host().players.length}/{Math.max(...counts())}{" "}
                                jugadores ·{" "}
                                {counts().length === 1
                                    ? `se necesitan ${counts()[0]}`
                                    : `mínimo ${counts()[0]}`}
                            </p>
                            <Players players={host().players} />
                            <div class="chinchoncommons-inputcontainer chinchon-variant-select">
                                <select
                                    class="chinchoncommons-input"
                                    id={gameSelectId}
                                    value={host().gameId}
                                    disabled={
                                        props.status === "CONNECTED-READY"
                                    }
                                    onChange={event => {
                                        const id = event.currentTarget.value;
                                        if (isGameId(id) && canSelectGame(id))
                                            host().onGame(id);
                                    }}
                                >
                                    <For each={gameIds}>
                                        {id => (
                                            <option
                                                value={id}
                                                disabled={!canSelectGame(id)}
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
                            <Show when={host().gameId === "chinchon"}>
                                <VariantSelect
                                    value={host().variant}
                                    disabled={
                                        props.status === "CONNECTED-READY"
                                    }
                                    onChange={host().onVariant}
                                />
                            </Show>
                        </section>
                    );
                }}
            </Show>
        </div>
    );
}
