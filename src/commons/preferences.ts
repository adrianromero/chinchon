// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

export function savePreference(key: string, value: string): boolean {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch {
        return false;
    }
}

export function readPreference<T>(
    key: string,
    parse: (value: string) => T | null,
    fallback: () => T,
): T {
    try {
        const stored = localStorage.getItem(key);
        if (stored !== null) {
            const parsed = parse(stored);
            if (parsed !== null) return parsed;
        }
    } catch {
        // El navegador puede bloquear el almacenamiento o contener JSON corrupto.
    }
    return fallback();
}
