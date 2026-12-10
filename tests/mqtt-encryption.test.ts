// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { EventEmitter } from "node:events";
import { expect, it, vi } from "vitest";
import { connect } from "mqtt";
import { generateRoomCode, normalizeRoomCode } from "../src/commons/roomCode";
import { openLink, uniqueId } from "../src/gamecomm/mqttRoom";
import { roomCipher } from "../src/gamecomm/roomCipher";

vi.mock("mqtt", () => ({ connect: vi.fn() }));

it("acepta ocho letras o más, sin distinguir mayúsculas ni representaciones Unicode equivalentes", () => {
    expect(generateRoomCode()).toMatch(/^[A-Z]{8}$/);
    expect(normalizeRoomCode("sietele")).toBeNull();
    expect(normalizeRoomCode("LUNA2026")).toBeNull();
    expect(normalizeRoomCode(" lunaroja ")).toBe("LUNAROJA");
    const composed = "RincónDeMontaña";
    expect(normalizeRoomCode(composed.normalize("NFD"))).toBe(
        "RINCÓNDEMONTAÑA",
    );
    expect(roomCipher(composed).prefix).toBe(
        roomCipher(composed.toLowerCase().normalize("NFD")).prefix,
    );
});

it("cifra publicaciones y testamentos, y entrega solo mensajes auténticos del topic correcto", () => {
    const options = vi.mocked(connect);
    const socket = Object.assign(new EventEmitter(), {
        connected: true,
        publish: vi.fn(),
        end: vi.fn(),
    });
    options.mockReturnValue(socket as unknown as ReturnType<typeof connect>);
    const code = generateRoomCode();
    const message = vi.fn();
    const link = openLink(
        code,
        uniqueId(),
        ["host", "to/+"],
        "host",
        {
            type: "offline",
        },
        { online: vi.fn(), offline: vi.fn(), failed: vi.fn(), message },
    );

    const peer = roomCipher(" " + code.toLowerCase() + "\n");
    try {
        const will = options.mock.lastCall?.[1]?.will;
        const host = peer.prefix + "host";
        expect(host).toMatch(/^chinchon\/v2\/[0-9A-F]{40}\/host$/);
        expect(will?.topic).toBe(host);
        expect(will?.payload).toMatch(/^[a-f0-9]+$/);
        expect(peer.open(host, String(will?.payload))).toBe(
            '{"type":"offline"}',
        );

        const subscribe = vi.fn((_paths, _options, callback) =>
            callback(null, [{ qos: 1 }]),
        );
        Object.assign(socket, { subscribe });
        socket.emit("connect");
        const packet = { type: "view", hand: "As de oros" };
        link.send("to/guest", packet);
        link.send("to/guest", packet);
        const [topic, wire] = socket.publish.mock.calls[0];
        expect(topic).toBe(peer.prefix + "to/guest");
        expect(wire).toMatch(/^[a-f0-9]+$/);
        expect(wire).not.toBe(socket.publish.mock.calls[1][1]);
        expect(peer.open(topic, wire)).toBe(JSON.stringify(packet));

        const receive = (path: string, value: string, retain = false) =>
            socket.emit("message", path, Buffer.from(value), { retain });
        const otherRoom = roomCipher(generateRoomCode());
        const modified = (wire[0] === "0" ? "1" : "0") + wire.slice(1);
        receive(topic, JSON.stringify(packet));
        receive(topic, modified);
        receive(topic, otherRoom.seal(topic, JSON.stringify(packet)));
        receive(peer.prefix + "to/someone-else", wire);
        receive(topic, wire, true);
        expect(message).not.toHaveBeenCalled();

        receive(topic, wire);
        expect(message).toHaveBeenCalledExactlyOnceWith("to/guest", packet);
    } finally {
        link.close();
    }
});
