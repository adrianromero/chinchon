// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { Show, type JSX } from "solid-js";
import ChinchonRoomStatusConnecting from "../ChinchonRoomStatusConnecting";
import { MAX_PLAYERS } from "../gamecomm/CommContextHooks";
import Button from "./Button";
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
        playerCounts?: readonly number[];
        gameSelect?: JSX.Element;
        networkNotice: string;
        onStart: () => void;
        variant?: Variant;
        onVariant?: (variant: Variant) => void;
    };
};

export default function RoomLobby(props: RoomLobbyProps) {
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
                                !(
                                    host().playerCounts?.includes(
                                        host().players.length,
                                    ) ?? host().players.length >= 2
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
                {host => (
                    <section
                        class="chinchon-lobby-roster"
                        aria-label="Jugadores conectados"
                    >
                        <p class="chinchoncommons-status-text">
                            {host().players.length}/
                            {Math.max(...(host().playerCounts ?? [MAX_PLAYERS]))}{" "}
                            jugadores ·{" "}
                            {host().playerCounts?.length === 1
                                ? `se necesitan ${host().playerCounts?.[0]}`
                                : `mínimo ${host().playerCounts?.[0] ?? 2}`}
                        </p>
                        <Players players={host().players} />
                        {host().gameSelect}
                        <Show when={host().onVariant}>
                            {onVariant => (
                                <VariantSelect
                                    value={host().variant ?? "classic"}
                                    disabled={
                                        props.status === "CONNECTED-READY"
                                    }
                                    onChange={onVariant()}
                                />
                            )}
                        </Show>
                    </section>
                )}
            </Show>
        </div>
    );
}
