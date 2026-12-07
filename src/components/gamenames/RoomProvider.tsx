/*
Chinchón
Copyright (C) 2025 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { Component, createSignal } from "solid-js";
import { JSX } from "solid-js/jsx-runtime";
import { RoomContext } from "./Room";
import { readPreference, savePreference } from "../../commons/preferences";

export type RoomProviderProps = {
    children: JSX.Element;
};

const generateRandomRoom = (length: number = 6): string => {
    const characters: string = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let result: string = "";

    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        result += characters.charAt(randomIndex);
    }

    return result;
};

const RoomProvider: Component<RoomProviderProps> = props => {
    const key = "chinchon-room-" + location.search;
    const savedRoom = readPreference(
        key,
        value => (value.trim() ? value : null),
        generateRandomRoom,
    );
    savePreference(key, savedRoom);

    const [room, setRoom] = createSignal(savedRoom);
    const updateRoom = (value: string) => {
        setRoom(value);
        if (value.trim()) savePreference(key, value);
    };

    return (
        <RoomContext.Provider value={[room, updateRoom]}>
            {props.children}
        </RoomContext.Provider>
    );
};

export default RoomProvider;
