// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Account } from "../components/gamenames/Account";

// Las salas siguen aceptando los índices de la colección anterior.
const AVATAR_ID_LIMIT = 46;
export const MAX_NAME_LENGTH = 40;

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseAccount(value: unknown): Account | null {
    if (!isRecord(value) || typeof value.name !== "string") return null;
    const name = value.name.trim();
    if (
        !name ||
        name.length > MAX_NAME_LENGTH ||
        /[\u0000-\u001f\u007f]/.test(name)
    )
        return null;
    if (
        typeof value.avatar !== "number" ||
        !Number.isInteger(value.avatar) ||
        value.avatar < 0 ||
        value.avatar >= AVATAR_ID_LIMIT
    )
        return null;
    return { name, avatar: value.avatar };
}
