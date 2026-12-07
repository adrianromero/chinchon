// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createSignal } from "solid-js";
import { readPreference, savePreference } from "./commons/preferences";

const key = "chinchon-mqtt-url";
export function validBroker(value: string) {
    try {
        const url = new URL(value);
        return (
            (url.protocol === "wss:" ||
                (url.protocol === "ws:" && location.protocol !== "https:")) &&
            !url.username &&
            !url.password &&
            !url.hash &&
            !url.search
        );
    } catch {
        return false;
    }
}

const defaultUrl = () =>
    ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) &&
    location.protocol !== "https:"
        ? "ws://localhost:9001/mqtt"
        : "";
const [broker, setBroker] = createSignal(
    readPreference(key, v => (validBroker(v) ? v : null), defaultUrl),
);
const [username, setUsername] = createSignal("");
const [password, setPassword] = createSignal("");

export const mqttSettings = {
    broker,
    username,
    password,
    setUsername,
    setPassword,
    setBroker(value: string) {
        setBroker(value.trim());
        if (validBroker(value.trim())) savePreference(key, value.trim());
    },
};
