/*
Chinchón
Copyright (C) 2025 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createContext, useContext } from "solid-js";

export type RoomContextType = [() => string, (room: string) => void] | null;

export const RoomContext = createContext<RoomContextType>(null);

export const useRoomContext = () => {
    const room_context = useContext(RoomContext);
    if (!room_context) {
        throw new Error("useRoomContext: missing context");
    }
    return room_context;
};
