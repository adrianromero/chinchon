// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { beforeEach, expect, it, vi } from "vitest";
import { render } from "solid-js/web";
import AccountProvider from "../src/components/gamenames/AccountProvider";
import RoomProvider from "../src/components/gamenames/RoomProvider";
import {
    useAccountContext,
    type AccountContextType,
} from "../src/components/gamenames/Account";
import {
    useRoomContext,
    type RoomContextType,
} from "../src/components/gamenames/Room";
import { parseAccount } from "../src/commons/validation";

beforeEach(() => localStorage.clear());

function mount() {
    let account!: NonNullable<AccountContextType>;
    let room!: NonNullable<RoomContextType>;
    const Probe = () => {
        account = useAccountContext();
        room = useRoomContext();
        return null;
    };
    const dispose = render(
        () => (
            <AccountProvider>
                <RoomProvider>
                    <Probe />
                </RoomProvider>
            </AccountProvider>
        ),
        document.createElement("div"),
    );
    return { account, room, dispose };
}

it("repara perfiles guardados inválidos y persiste solo perfiles válidos", () => {
    const accountKey = "chinchon-account-" + location.search;
    localStorage.setItem(accountKey, '{"name":null,"avatar":99}');
    const { account, dispose } = mount();
    try {
        expect(parseAccount(account[0]())).not.toBeNull();
        expect(JSON.parse(localStorage.getItem(accountKey)!)).toEqual(
            account[0](),
        );
        account[1]({ name: "  Ana  ", avatar: 2 });
        account[1]({ name: "", avatar: -1 });
        expect(account[0]()).toEqual({ name: "Ana", avatar: 2 });
        expect(JSON.parse(localStorage.getItem(accountKey)!)).toEqual(
            account[0](),
        );
    } finally {
        dispose();
    }
});

it("reasigna un avatar de la colección anterior sin perder el alias", () => {
    const accountKey = "chinchon-account-" + location.search;
    localStorage.setItem(accountKey, '{"name":"Ana","avatar":45}');
    const { account, dispose } = mount();
    try {
        expect(account[0]()).toEqual({ name: "Ana", avatar: 15 });
        expect(JSON.parse(localStorage.getItem(accountKey)!)).toEqual(
            account[0](),
        );
    } finally {
        dispose();
    }
});

it("mantiene perfil y sala operativos si localStorage no está disponible", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new DOMException("Bloqueado");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new DOMException("Bloqueado");
    });
    const { account, room, dispose } = mount();
    try {
        const code = "LUNAROJA";
        account[1]({ name: "Ana", avatar: 1 });
        room[1](code);
        expect(account[0]()).toEqual({ name: "Ana", avatar: 1 });
        expect(room[0]()).toBe(code);
    } finally {
        dispose();
    }
});
