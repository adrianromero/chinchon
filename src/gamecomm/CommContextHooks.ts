/*
Chinchón
Copyright (C) 2025 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createContext, useContext } from "solid-js";

export type Payload = unknown;

export const HOST_PLAYER = "master-connection";
export const MAX_PLAYERS = 5;

// CommConnectGame

export type CommConnectGameType = {
    startGameRoom: (roomid: string, label: string, metadata: unknown) => void;
    stopRoom: () => void;
    stopGame: () => void;
    status: () => string;
    lastError: () => string;
} | null;

export const CommConnectGame = createContext<CommConnectGameType>(null);

export const useCommConnectGame = () => {
    const connectgame = useContext(CommConnectGame);
    if (!connectgame) {
        throw new Error("useCommConnectGameContext: missing context");
    }
    return connectgame;
};

// CommGame

export type GamePlayer = { conn: string; label: string; metadata: unknown };
export type GameMessageType = { id: string; conn: string; payload: Payload };

export type CommGameType = {
    gameDispatch: (conn: string, payload: Payload) => void;
    gamePlayers: () => GamePlayer[];
    gameMessage: () => GameMessageType;
} | null;

export const CommGame = createContext<CommGameType>(null);

export const useCommGame = () => {
    const game = useContext(CommGame);
    if (!game) {
        throw new Error("useCommGame: missing context");
    }
    return game;
};

// CommPlayer

export type PlayerMessageType = { id: string; payload: Payload };

export type CommPlayerType = {
    networkNotice: () => string;
    playerDispatch: (payload: Payload) => void;
    playerMessage: () => PlayerMessageType;
    conn: () => string;
    stopConn: () => void;
} | null;

export const CommPlayer = createContext<CommPlayerType>(null);

export const useCommPlayer = () => {
    const client = useContext(CommPlayer);
    if (!client) {
        throw new Error("useCommClient: missing context");
    }
    return client;
};

// CommConnectClient

export type CommConnectClientType = {
    connectRoom: (roomid: string, label: string, metadata: unknown) => void;
    disconnect: () => void;
    status: () => string;
    lastError: () => string;
} | null;

export const CommConnectClient = createContext<CommConnectClientType>(null);

export const useCommConnectClient = () => {
    const client = useContext(CommConnectClient);
    if (!client) {
        throw new Error("useCommConnectClient: missing context");
    }
    return client;
};
