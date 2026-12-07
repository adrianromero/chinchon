/*
Chinchón
Copyright (C) 2025 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { Component, createSignal } from "solid-js";
import { JSX } from "solid-js/jsx-runtime";
import { Account, AccountContext, avatars, players } from "./Account";
import { parseAccount } from "../../commons/validation";
import { readPreference, savePreference } from "../../commons/preferences";

export type AccountProviderProps = {
    children: JSX.Element;
};

const AccountProvider: Component<AccountProviderProps> = props => {
    const key = "chinchon-account-" + location.search;
    const local_account = readPreference(
        key,
        raw => parseAccount(JSON.parse(raw)),
        () => ({
            name: players[Math.floor(Math.random() * players.length)],
            avatar: Math.floor(Math.random() * avatars.length),
        }),
    );
    savePreference(key, JSON.stringify(local_account));

    const [account, set_account] = createSignal<Account>(local_account);
    const new_set_account = (value: Account) => {
        const next = parseAccount(value);
        if (!next) return;
        set_account(next);
        savePreference(key, JSON.stringify(next));
    };

    return (
        <AccountContext.Provider value={[account, new_set_account]}>
            {props.children}
        </AccountContext.Provider>
    );
};

export default AccountProvider;
