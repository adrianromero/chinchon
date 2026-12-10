// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

const MIN_LETTERS = 8;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SAMPLE_LIMIT = 256 - (256 % ALPHABET.length);

export function normalizeRoomCode(value: string): string | null {
    const code = value.trim().normalize("NFC");
    if (!/^(?:\p{L}\p{M}*)+$/u.test(code)) return null;
    const letters = code.match(/\p{L}/gu);
    return letters && letters.length >= MIN_LETTERS
        ? code.toUpperCase().normalize("NFC")
        : null;
}

export function generateRoomCode(): string {
    const bytes = new Uint8Array(MIN_LETTERS);
    let code = "";
    while (code.length < MIN_LETTERS) {
        for (const byte of crypto.getRandomValues(bytes)) {
            if (byte < SAMPLE_LIMIT) code += ALPHABET[byte % ALPHABET.length];
        }
    }
    return code.slice(0, MIN_LETTERS);
}
