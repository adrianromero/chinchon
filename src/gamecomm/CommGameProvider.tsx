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
    CommConnectGame,
    CommGame,
    CommPlayer,
    HOST_PLAYER,
    MAX_PLAYERS,
    type GameMessageType,
    type GamePlayer,
    type Payload,
    type PlayerMessageType,
} from "./CommContextHooks";
import { parseAccount } from "../commons/validation";
import {
    CONNECT_TIMEOUT,
    RESUME_TIMEOUT,
    isMemberId,
    openLink,
    uniqueId,
    type Packet,
    type RoomLink,
} from "./mqttRoom";

export type CommGameProviderProps = {
    children: JSX.Element;
    playerCounts?: readonly number[];
    validateAction: (payload: unknown) => boolean;
};

const CommGameProvider: Component<CommGameProviderProps> = props => {
    const [status, setStatus] = createSignal("DISCONNECTED");
    const [lastError, setError] = createSignal("");
    const [conn, setConn] = createSignal("");
    const [gamePlayers, setPlayers] = createSignal<GamePlayer[]>([]);
    const [gameMessage, setMessage] = createSignal<GameMessageType>({
        id: "",
        conn: "",
        payload: null,
    });
    const [playerMessage, setView] = createSignal<PlayerMessageType>({
        id: "",
        payload: null,
    });
    const [networkNotice, setNotice] = createSignal("");
    let link: RoomLink | undefined;
    let epoch = "";
    let claimed = false;
    let probing = true;
    let claimId = "";
    let playing = false;
    let timeout: ReturnType<typeof setTimeout>;
    let claimTimer: ReturnType<typeof setTimeout>;
    const lastViews = new Map<string, { revision: number; view: unknown }>();
    const sequences = new Map<string, number>();
    const missing = new Map<string, ReturnType<typeof setTimeout>>();
    const meta = (payload: string) =>
        setMessage({ id: uniqueId(), conn: "META", payload });
    function notice() {
        setNotice(
            !link?.ready()
                ? "Reconectando con el broker…"
                : missing.size
                  ? "Esperando que vuelva " +
                    gamePlayers()
                        .filter(p => missing.has(p.conn))
                        .map(p => p.label)
                        .join(", ") +
                    "…"
                  : "",
        );
    }
    function finish(error = "") {
        clearTimeout(timeout);
        clearTimeout(claimTimer);
        for (const timer of missing.values()) clearTimeout(timer);
        missing.clear();
        const notify = claimed;
        claimed = playing = false;
        if (notify) link?.send("host", { type: "closed", epoch });
        link?.close();
        link = undefined;
        lastViews.clear();
        sequences.clear();
        batch(() => {
            setStatus("DISCONNECTED");
            setError(error);
            setConn("");
            setNotice("");
            setPlayers([]);
            setView({ id: "", payload: null });
            meta("DISCONNECTED");
        });
    }
    onCleanup(finish);
    function reply(id: string, packet: Packet) {
        link?.send("to/" + id, { ...packet, epoch });
    }
    function sendCurrent(id: string) {
        const last = lastViews.get(id);
        if (last) reply(id, { type: "view", ...last });
        else reply(id, { type: "welcome" });
    }
    function gameDispatch(id: string, payload: Payload) {
        if (!playing) return;
        if (id === HOST_PLAYER) {
            setView({ id: uniqueId(), payload });
            return;
        }
        if (!gamePlayers().some(p => p.conn === id)) return;
        lastViews.set(id, {
            revision: (lastViews.get(id)?.revision ?? 0) + 1,
            view: payload,
        });
        sendCurrent(id);
    }
    function playerDispatch(payload: Payload) {
        if (
            playing &&
            !probing &&
            link?.ready() &&
            props.validateAction(payload)
        )
            setMessage({ id: uniqueId(), conn: HOST_PLAYER, payload });
    }
    function awaitMember(id: string) {
        clearTimeout(missing.get(id));
        missing.set(
            id,
            setTimeout(() => {
                if (playing) finish("client:remote-disconnect");
                else {
                    missing.delete(id);
                    setPlayers(gamePlayers().filter(p => p.conn !== id));
                    notice();
                }
            }, RESUME_TIMEOUT),
        );
    }
    function received(path: string, packet: Packet) {
        if (path === "host") {
            if (
                packet.type === "claim" &&
                typeof packet.epoch === "string" &&
                isMemberId(packet.epoch) &&
                typeof packet.claimId === "string" &&
                isMemberId(packet.claimId) &&
                packet.epoch !== epoch
            ) {
                if (!probing || epoch < packet.epoch)
                    reply(packet.epoch, {
                        type: "occupied",
                        claimId: packet.claimId,
                    });
                else finish("unavailable-id");
            }
            return;
        }
        if (
            path === "to/" + epoch &&
            packet.type === "occupied" &&
            typeof packet.epoch === "string" &&
            isMemberId(packet.epoch) &&
            packet.epoch !== epoch &&
            packet.claimId === claimId
        ) {
            finish("unavailable-id");
            return;
        }
        if (!claimed || probing || !path.startsWith("from/")) return;
        const id = path.slice(5);
        if (!isMemberId(id)) return;
        const known = gamePlayers().some(p => p.conn === id);
        if (packet.type === "join") {
            const account = parseAccount(packet.account);
            if (!account || (packet.epoch && packet.epoch !== epoch)) return;
            if (!known) {
                if (
                    playing ||
                    gamePlayers().length >=
                        Math.max(...(props.playerCounts ?? [MAX_PLAYERS]))
                ) {
                    reply(id, { type: "full" });
                    return;
                }
                setPlayers([
                    ...gamePlayers(),
                    { conn: id, label: account.name, metadata: account },
                ]);
            }
            clearTimeout(missing.get(id));
            missing.delete(id);
            notice();
            if (packet.revision === lastViews.get(id)?.revision)
                reply(id, { type: "welcome" });
            else sendCurrent(id);
            return;
        }
        if (!known || (packet.type !== "offline" && packet.epoch !== epoch))
            return;
        if (packet.type === "leave" || packet.type === "offline") {
            if (!playing) {
                setPlayers(gamePlayers().filter(p => p.conn !== id));
                return;
            }
            if (packet.type === "leave") {
                finish("client:remote-disconnect");
                return;
            }
            if (!missing.has(id)) awaitMember(id);
            notice();
            return;
        }
        if (
            !playing ||
            packet.type !== "action" ||
            !props.validateAction(packet.action)
        )
            return;
        if (
            typeof packet.sequence !== "number" ||
            !Number.isSafeInteger(packet.sequence) ||
            packet.sequence <= (sequences.get(id) ?? 0)
        )
            return;
        sequences.set(id, packet.sequence);
        // An accepted action causes EngineGame to emit a fresh revision to every player.
        // Thus a QoS 1 duplicate or action from an older hand cannot apply twice.
        if (lastViews.get(id)?.revision !== packet.revision) {
            sendCurrent(id);
            return;
        }
        setMessage({ id: uniqueId(), conn: id, payload: packet.action });
    }
    function startGameRoom(roomId: string, _label: string, metadata: unknown) {
        if (link) return;
        const account = parseAccount(metadata);
        if (!account) return finish("invalid-profile");
        epoch = uniqueId();
        setError("");
        setStatus("CONNECTING");
        timeout = setTimeout(
            () => finish("connection-timeout"),
            CONNECT_TIMEOUT,
        );
        try {
            link = openLink(
                roomId,
                epoch,
                ["host", "from/+", "to/" + epoch],
                "host",
                { type: "offline", epoch },
                {
                    online() {
                        clearTimeout(claimTimer);
                        probing = true;
                        claimId = uniqueId();
                        link?.send("host", { type: "claim", epoch, claimId });
                        if (!link) return;
                        claimTimer = setTimeout(() => {
                            clearTimeout(timeout);
                            probing = false;
                            if (claimed) {
                                for (const guest of gamePlayers())
                                    if (guest.conn !== HOST_PLAYER)
                                        awaitMember(guest.conn);
                            } else {
                                claimed = true;
                                batch(() => {
                                    setStatus("CONNECTED");
                                    setConn(HOST_PLAYER);
                                    setPlayers([
                                        {
                                            conn: HOST_PLAYER,
                                            label: account.name,
                                            metadata: account,
                                        },
                                    ]);
                                    meta("CONNECTED");
                                });
                            }
                            link?.send("host", { type: "online", epoch });
                            notice();
                        }, 1100);
                    },
                    offline() {
                        probing = true;
                        clearTimeout(claimTimer);
                        if (
                            claimed &&
                            !networkNotice().startsWith("Reconectando")
                        ) {
                            clearTimeout(timeout);
                            timeout = setTimeout(
                                () => finish("network"),
                                RESUME_TIMEOUT,
                            );
                        }
                        notice();
                    },
                    failed: () => finish("server-error"),
                    message: received,
                },
            );
        } catch {
            finish("network");
        }
    }
    function stopRoom() {
        if (
            playing ||
            !claimed ||
            probing ||
            !link?.ready() ||
            !(
                props.playerCounts?.includes(gamePlayers().length) ??
                gamePlayers().length >= 2
            )
        )
            return;
        playing = true;
        batch(() => {
            setStatus("CONNECTED-READY");
            meta("CONNECTED-READY");
        });
    }
    return (
        <CommConnectGame.Provider
            value={{
                status,
                lastError,
                startGameRoom,
                stopRoom,
                stopGame: finish,
            }}
        >
            <CommGame.Provider
                value={{ gamePlayers, gameDispatch, gameMessage }}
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
            </CommGame.Provider>
        </CommConnectGame.Provider>
    );
};
export default CommGameProvider;
