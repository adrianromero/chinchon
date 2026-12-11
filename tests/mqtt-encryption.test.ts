// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { EventEmitter } from "node:events";
import { expect, it, vi } from "vitest";
import { connect } from "mqtt";
import { generateRoomCode, normalizeRoomCode } from "../src/commons/roomCode";
import { openLink, uniqueId } from "../src/gamecomm/mqttRoom";
import { roomCipher } from "../src/gamecomm/roomCipher";

vi.mock("mqtt", () => ({ connect: vi.fn() }));

it("acepta ocho caracteres Unicode o más y conserva las mayúsculas y los espacios", () => {
    expect(generateRoomCode()).toMatch(/^[A-Z]{8}$/);
    expect(normalizeRoomCode("")).toBeNull();
    expect(normalizeRoomCode("sietele")).toBeNull();
    expect(normalizeRoomCode("LUNA2026")).toBe("LUNA2026");
    expect(normalizeRoomCode(" a2+#/🙂 ")).toBe(" a2+#/🙂 ");
    expect(normalizeRoomCode("👩‍💻".repeat(7))).toBeNull();
    expect(normalizeRoomCode("👩‍💻".repeat(8))).toBe("👩‍💻".repeat(8));
    const composed = "RincónDeMontaña";
    expect(normalizeRoomCode(composed.normalize("NFD"))).toBe(composed);
});

it("deriva salas distintas si cambia una mayúscula y une representaciones Unicode equivalentes", () => {
    const code = "Rincón#+2026";
    const host = roomCipher(code);
    const equivalent = roomCipher(code.normalize("NFD"));
    const differentCase = roomCipher("rincón#+2026");
    expect(equivalent.prefix).toBe(host.prefix);
    expect(differentCase.prefix).not.toBe(host.prefix);
    const topic = host.prefix + "host";
    const wire = host.seal(topic, "vista");
    expect(equivalent.open(topic, wire)).toBe("vista");
    expect(differentCase.open(topic, wire)).toBeNull();
});

it("cifra publicaciones y testamentos, y entrega solo mensajes auténticos del topic correcto", () => {
    const options = vi.mocked(connect);
    const socket = Object.assign(new EventEmitter(), {
        connected: true,
        publish: vi.fn(),
        end: vi.fn(),
    });
    options.mockReturnValue(socket as unknown as ReturnType<typeof connect>);
    const code = "aB2026#/+🙂";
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

    const peer = roomCipher(code);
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
