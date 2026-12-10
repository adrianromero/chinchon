/*
Chinchón
Copyright (C) 2025 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { Component, createSignal } from "solid-js";
import { JSX } from "solid-js/jsx-runtime";
import { RoomContext } from "./Room";
import { readPreference, savePreference } from "../../commons/preferences";
import { generateRoomCode, normalizeRoomCode } from "../../commons/roomCode";

export type RoomProviderProps = {
    children: JSX.Element;
};

const RoomProvider: Component<RoomProviderProps> = props => {
    const key = "chinchon-room-v2-" + location.search;
    const savedRoom = readPreference(key, normalizeRoomCode, () =>
        readPreference(
            "chinchon-room-" + location.search,
            normalizeRoomCode,
            generateRoomCode,
        ),
    );
    savePreference(key, savedRoom);

    const [room, setRoom] = createSignal(savedRoom);
    const updateRoom = (value: string) => {
        setRoom(value);
        const code = normalizeRoomCode(value);
        if (code) savePreference(key, code);
    };

    return (
        <RoomContext.Provider value={[room, updateRoom]}>
            {props.children}
        </RoomContext.Provider>
    );
};

export default RoomProvider;
