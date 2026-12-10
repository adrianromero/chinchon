// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { connect } from "mqtt";
import { mqttSettings } from "../Config";
import { isRecord } from "../commons/validation";
import { MAX_WIRE_LENGTH, roomCipher } from "./roomCipher";

export const CONNECT_TIMEOUT = 20_000;
export const RESUME_TIMEOUT = 60_000;
export function uniqueId(): string {
    if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
    // Mobile devices testing over a LAN HTTP origin have getRandomValues.
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join(
        "",
    );
    return [
        hex.slice(0, 8),
        hex.slice(8, 12),
        hex.slice(12, 16),
        hex.slice(16, 20),
        hex.slice(20),
    ].join("-");
}
export const isMemberId = (id: string) =>
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id);
export type Packet = Record<string, unknown> & { type: string };
export type RoomLink = ReturnType<typeof openLink>;

type Events = {
    online(): void;
    offline(): void;
    failed(): void;
    message(path: string, packet: Packet): void;
};

// Every socket subscribes only inside one normalized room. A clean reconnect
// must re-subscribe before the application sends admission or resume requests.
export function openLink(
    room: string,
    id: string,
    paths: string[],
    willPath: string,
    will: Packet,
    events: Events,
) {
    const { prefix, seal, open } = roomCipher(room);
    const willTopic = prefix + willPath;
    const client = connect(mqttSettings.broker(), {
        clientId: "ch-" + id.replaceAll("-", "").slice(0, 20),
        username: mqttSettings.username() || undefined,
        password: mqttSettings.password() || undefined,
        protocolVersion: 4,
        clean: true,
        reconnectPeriod: 1500,
        connectTimeout: 8000,
        keepalive: 15,
        timerVariant: typeof Worker === "undefined" ? "native" : "auto",
        resubscribe: false,
        queueQoSZero: false,
        will: {
            topic: willTopic,
            payload: seal(willTopic, JSON.stringify(will)),
            qos: 1,
            retain: false,
        },
    });
    let closed = false;
    let ready = false;
    client.on("connect", () => {
        if (closed) return;
        client.subscribe(
            paths.map(path => prefix + path),
            { qos: 1 },
            (err, grants) => {
                if (closed || !client.connected) return;
                if (err || !grants?.length || grants.some(g => g.qos > 2))
                    return events.failed();
                ready = true;
                events.online();
            },
        );
    });
    client.on("close", () => {
        ready = false;
        if (!closed) events.offline();
    });
    client.on("error", err => {
        const code = "code" in err ? err.code : null;
        if (!closed && (code === 4 || code === 5)) events.failed();
    });
    client.on("message", (topic, bytes, packet) => {
        if (
            closed ||
            packet.retain ||
            !topic.startsWith(prefix) ||
            bytes.length > MAX_WIRE_LENGTH
        )
            return;
        const plaintext = open(topic, bytes.toString());
        if (plaintext === null) return;
        let msg: unknown;
        try {
            msg = JSON.parse(plaintext);
        } catch {
            return;
        }
        if (isRecord(msg) && typeof msg.type === "string")
            events.message(topic.slice(prefix.length), msg as Packet);
    });

    return {
        send(path: string, value: Packet) {
            if (closed || !ready || !client.connected) return;
            const topic = prefix + path;
            client.publish(topic, seal(topic, JSON.stringify(value)), {
                qos: 1,
                retain: false,
            });
        },
        ready: () => ready && !closed && client.connected,
        close() {
            if (closed) return;
            closed = true;
            // Deliver any explicit departure before DISCONNECT if still online.
            client.end(!client.connected);
        },
    };
}
