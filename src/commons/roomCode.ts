// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

const MIN_CHARACTERS = 8;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SAMPLE_LIMIT = 256 - (256 % ALPHABET.length);

const characters = new Intl.Segmenter(undefined, { granularity: "grapheme" });

export function normalizeRoomCode(value: string): string | null {
    const code = value.normalize("NFC");
    let count = 0;
    for (const _ of characters.segment(code)) {
        if (++count === MIN_CHARACTERS) return code;
    }
    return null;
}

export function generateRoomCode(): string {
    const bytes = new Uint8Array(MIN_CHARACTERS);
    let code = "";
    while (code.length < MIN_CHARACTERS) {
        for (const byte of crypto.getRandomValues(bytes)) {
            if (byte < SAMPLE_LIMIT) code += ALPHABET[byte % ALPHABET.length];
        }
    }
    return code.slice(0, MIN_CHARACTERS);
}
