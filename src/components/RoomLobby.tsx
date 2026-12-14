// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import ChevronDown from "lucide-solid/icons/chevron-down";
import { batch, createUniqueId, For, Show } from "solid-js";
import ChinchonRoomStatusConnecting from "../ChinchonRoomStatusConnecting";
import Button from "./Button";
import { games, isGameId, type GameId } from "./games/gameCatalog";
import { isVariant, variants, type Variant } from "./games/chinchon/model";
import type { Account } from "./gamenames/Account";
import Player from "./Player";
import Players, { type ComponentPlayer } from "./Players";
import Toolbar from "./Toolbar";
import "./TextField.css";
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

const gameOptions = [
    ...Object.keys(variants)
        .filter(isVariant)
        .map(variant => ({
            value: variants[variant].optionId,
            label: `${games.chinchon.label} ${variants[variant].titleSuffix}`,
            gameId: "chinchon" as const,
            variant,
        })),
    ...Object.keys(games)
        .filter(isGameId)
        .filter(id => id !== "chinchon")
        .map(gameId => ({
            value: gameId,
            label: games[gameId].label,
            gameId,
        })),
];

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
                            <div class="chinchoncommons-inputcontainer chinchon-lobby-game-select">
                                <select
                                    class="chinchoncommons-input"
                                    id={gameSelectId}
                                    value={
                                        host().gameId === "chinchon"
                                            ? variants[host().variant].optionId
                                            : host().gameId
                                    }
                                    disabled={
                                        props.status === "CONNECTED-READY"
                                    }
                                    onChange={event => {
                                        const value = event.currentTarget.value;
                                        const option = gameOptions.find(
                                            option => option.value === value,
                                        );
                                        if (
                                            !option ||
                                            !canSelectGame(option.gameId)
                                        )
                                            return;
                                        batch(() => {
                                            if (option.gameId === "chinchon")
                                                host().onVariant(
                                                    option.variant,
                                                );
                                            host().onGame(option.gameId);
                                        });
                                    }}
                                >
                                    <For each={gameOptions}>
                                        {option => (
                                            <option
                                                value={option.value}
                                                disabled={
                                                    !canSelectGame(
                                                        option.gameId,
                                                    )
                                                }
                                            >
                                                {option.label}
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
                        </section>
                    );
                }}
            </Show>
        </div>
    );
}
