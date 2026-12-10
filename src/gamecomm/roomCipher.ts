// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { xchacha20poly1305 } from "@noble/ciphers/chacha.js";
import { managedNonce } from "@noble/ciphers/utils.js";
import { hkdf } from "@noble/hashes/hkdf.js";
import { scrypt } from "@noble/hashes/scrypt.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { normalizeRoomCode } from "../commons/roomCode";

const encode = new TextEncoder();
const decode = new TextDecoder("utf-8", { fatal: true });
const cipher = managedNonce(xchacha20poly1305);
const PROTOCOL = "chinchon/v2";
const salt = encode.encode(PROTOCOL);
const MAX_PAYLOAD_BYTES = 128_000;
const FRAME_OVERHEAD =
    xchacha20poly1305.nonceLength + xchacha20poly1305.tagLength;
export const MAX_WIRE_LENGTH = 2 * (MAX_PAYLOAD_BYTES + FRAME_OVERHEAD);

export function roomCipher(room: string) {
    const code = normalizeRoomCode(room);
    if (!code) throw new Error("Código de sala inválido");
    const secret = scrypt(encode.encode(code), salt, {
        N: 2 ** 15,
        r: 8,
        p: 1,
        dkLen: 32,
    });
    const roomId = hkdf(sha256, secret, salt, encode.encode("topic"), 20);
    const key = hkdf(sha256, secret, salt, encode.encode("payload"), 32);
    secret.fill(0);

    return {
        prefix: PROTOCOL + "/" + bytesToHex(roomId).toUpperCase() + "/",
        seal(topic: string, value: string) {
            const payload = encode.encode(value);
            if (payload.length > MAX_PAYLOAD_BYTES)
                throw new Error("Mensaje de sala demasiado grande");
            return bytesToHex(
                cipher(key, encode.encode(topic)).encrypt(payload),
            );
        },
        open(topic: string, value: string) {
            if (
                value.length < FRAME_OVERHEAD * 2 ||
                value.length > MAX_WIRE_LENGTH
            )
                return null;
            try {
                const payload = cipher(key, encode.encode(topic)).decrypt(
                    hexToBytes(value),
                );
                return decode.decode(payload);
            } catch {
                return null;
            }
        },
    };
}
