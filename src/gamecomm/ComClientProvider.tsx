// Copyright (c) 2025-2026 Adrián Romero
// SPDX-License-Identifier: MIT

import {
    batch,
    createSignal,
    onCleanup,
    type Component,
    type JSX,
} from "solid-js";
import {
    CommConnectClient,
    CommPlayer,
    type Payload,
    type PlayerMessageType,
} from "./CommContextHooks";
import { parseAccount } from "../commons/validation";
import {
    CONNECT_TIMEOUT,
    RESUME_TIMEOUT,
    openLink,
    uniqueId,
    isMemberId,
    type RoomLink,
} from "./mqttRoom";

export type CommClientProviderProps = {
    children: JSX.Element;
    parseMessage: (payload: unknown) => Payload | null;
    validateAction: (payload: unknown, view: Payload) => boolean;
};

const CommClientProvider: Component<CommClientProviderProps> = props => {
    const [status, setStatus] = createSignal("DISCONNECTED");
    const [lastError, setError] = createSignal("");
    const [conn, setConn] = createSignal("");
    const [playerMessage, setView] = createSignal<PlayerMessageType>({
        id: "",
        payload: null,
    });
    const [networkNotice, setNotice] = createSignal("");
    let link: RoomLink | undefined;
    let id = "",
        epoch = "",
        revision = 0,
        sequence = 0;
    let timeout: ReturnType<typeof setTimeout>;
    let heartbeat: ReturnType<typeof setInterval>;
    let lastSeen = 0;
    function finish(error = "") {
        clearTimeout(timeout);
        clearInterval(heartbeat);
        if (epoch && !error) link?.send("from/" + id, { type: "leave", epoch });
        link?.close();
        link = undefined;
        epoch = "";
        revision = sequence = 0;
        batch(() => {
            setError(error);
            setStatus("DISCONNECTED");
            setConn("");
            setNotice("");
            setView({ id: "", payload: null });
        });
    }
    onCleanup(finish);
    function playerDispatch(action: Payload) {
        if (
            status() === "CONNECTED-READY" &&
            !networkNotice() &&
            props.validateAction(action, playerMessage().payload)
        )
            link?.send("from/" + id, {
                type: "action",
                action,
                epoch,
                revision,
                sequence: ++sequence,
            });
    }
    function connectRoom(roomId: string, _label: string, metadata: unknown) {
        if (link) return;
        const account = parseAccount(metadata);
        if (!account) return finish("invalid-profile");
        id = uniqueId();
        const from = "from/" + id;
        const hello = () =>
            link?.send(from, { type: "join", account, epoch, revision });
        function heard() {
            setNotice("");
            lastSeen = Date.now();
            clearTimeout(timeout);
            timeout = setTimeout(
                () => finish("client:remote-disconnect"),
                RESUME_TIMEOUT,
            );
        }
        setStatus("CONNECTING");
        setError("");
        timeout = setTimeout(
            () => finish("connection-timeout"),
            CONNECT_TIMEOUT,
        );
        try {
            link = openLink(
                roomId,
                id,
                ["host", "to/" + id],
                from,
                { type: "offline" },
                {
                    online: hello,
                    offline() {
                        if (epoch) setNotice("Reconectando con el broker…");
                    },
                    failed: () => finish("server-error"),
                    message(path, packet) {
                        if (
                            typeof packet.epoch !== "string" ||
                            !isMemberId(packet.epoch) ||
                            (epoch && packet.epoch !== epoch)
                        )
                            return;
                        if (path === "host") {
                            if (packet.type === "online") hello();
                            if (!epoch) return;
                            if (packet.type === "closed")
                                finish("client:remote-disconnect");
                            if (packet.type === "offline")
                                setNotice("Esperando al anfitrión…");
                            return;
                        }
                        if (path !== "to/" + id) return;
                        if (packet.type === "full") return finish("room-full");
                        if (packet.type === "welcome") {
                            epoch = packet.epoch;
                            heard();
                            if (!revision)
                                batch(() => {
                                    setConn(id);
                                    setStatus("CONNECTED");
                                });
                        }
                        if (
                            packet.type === "view" &&
                            typeof packet.revision === "number" &&
                            Number.isSafeInteger(packet.revision) &&
                            packet.revision > 0
                        ) {
                            if (revision >= packet.revision) return;
                            const view = props.parseMessage(packet.view);
                            if (view === null) return;
                            epoch = packet.epoch;
                            revision = packet.revision;
                            heard();
                            batch(() => {
                                setConn(id);
                                setView({ id: uniqueId(), payload: view });
                                setStatus("CONNECTED-READY");
                            });
                        }
                    },
                },
            );
            heartbeat = setInterval(() => {
                if (epoch && Date.now() - lastSeen > 15_000)
                    setNotice("Esperando al anfitrión…");
                hello();
            }, 5000);
        } catch {
            finish("network");
        }
    }
    return (
        <CommConnectClient.Provider
            value={{ status, lastError, connectRoom, disconnect: finish }}
        >
            <CommPlayer.Provider
                value={{
                    conn,
                    playerMessage,
                    playerDispatch,
                    stopConn: finish,
                    networkNotice,
                }}
            >
                {props.children}
            </CommPlayer.Provider>
        </CommConnectClient.Provider>
    );
};
export default CommClientProvider;
