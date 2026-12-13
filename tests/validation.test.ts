// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { describe, expect, it, vi } from "vitest";
import { parseAccount } from "../src/commons/validation";
import { readPreference, savePreference } from "../src/commons/preferences";
import { avatars, avatarUrl } from "../src/components/gamenames/Account";

describe("perfil", () => {
    it("normaliza nombres y conserva los índices de avatar de la sala", () => {
        expect(avatars).toHaveLength(30);
        expect(
            parseAccount({ name: "  Ana 🎲  ", avatar: 45, ignored: true }),
        ).toEqual({ name: "Ana 🎲", avatar: 45 });
        expect(
            parseAccount({ name: "A".repeat(40), avatar: 0 }),
        ).not.toBeNull();
        expect(avatarUrl(29)).toBe(avatars[29]);
        expect(avatarUrl(30)).toBe(avatars[0]);
        expect(avatarUrl(45)).toBe(avatars[15]);
    });
    it.each([
        null,
        [],
        {},
        { name: " ", avatar: 0 },
        { name: "A".repeat(41), avatar: 0 },
        { name: "A\nB", avatar: 0 },
        { name: "Ana", avatar: -1 },
        { name: "Ana", avatar: 46 },
        { name: "Ana", avatar: 0.5 },
        { name: "Ana", avatar: "0" },
    ])("rechaza perfiles corruptos: %j", value => {
        expect(parseAccount(value)).toBeNull();
    });
});

describe("preferencias locales", () => {
    const fallback = () => ({ name: "Invitado", avatar: 0 });
    it("recupera un perfil válido de JSON y reemplaza datos corruptos", () => {
        localStorage.setItem(
            "test-account",
            JSON.stringify({ name: " Ana ", avatar: 1 }),
        );
        expect(
            readPreference(
                "test-account",
                raw => parseAccount(JSON.parse(raw)),
                fallback,
            ),
        ).toEqual({ name: "Ana", avatar: 1 });
        for (const value of [
            "{mal JSON",
            "null",
            "42",
            '{"name":"Ana","avatar":99}',
        ]) {
            localStorage.setItem("test-account", value);
            expect(
                readPreference(
                    "test-account",
                    raw => parseAccount(JSON.parse(raw)),
                    fallback,
                ),
            ).toEqual(fallback());
        }
    });
    it("funciona en memoria si el navegador bloquea lectura y escritura", () => {
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new DOMException("Bloqueado", "SecurityError");
        });
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new DOMException("Sin espacio", "QuotaExceededError");
        });
        expect(
            readPreference(
                "key",
                raw => raw,
                () => "ABC123",
            ),
        ).toBe("ABC123");
        expect(savePreference("key", "ABC123")).toBe(false);
    });
});
