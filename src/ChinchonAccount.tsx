/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import TextField from "./components/TextField";
import Button from "./components/Button";
import Toolbar from "./components/Toolbar";
import ArrowLeft from "lucide-solid/icons/arrow-left";
import ArrowRight from "lucide-solid/icons/arrow-right";
import { createSignal, For, Show, onMount, type Component } from "solid-js";
import { Transition } from "solid-transition-group";

import "./ChinchonAccount.css";
import { parseAccount } from "./commons/validation";
import { avatars, useAccountContext } from "./components/gamenames/Account";

type ChinchonAccountProps = {
    navigateBack: () => void;
};
const ChinchonAccount: Component<ChinchonAccountProps> = ({ navigateBack }) => {
    const [account, set_account] = useAccountContext();

    const [avatar_index, set_avatar_index] = createSignal(-1);
    const [transition_name, set_transition_name] = createSignal("");

    const [name, setName] = createSignal(account().name);
    const validAccount = () =>
        parseAccount({ name: name(), avatar: avatar_index() });

    onMount(() => {
        set_avatar_index(account().avatar);
    });

    const ok = () => {
        const next = validAccount();
        if (!next) return;
        set_account(next);
        navigateBack();
    };

    const next_avatar_index = () => {
        set_transition_name("avatar-transition-next");
        set_avatar_index(i => (i >= avatars.length - 1 ? 0 : i + 1));
    };

    const prev_avatar_index = () => {
        set_transition_name("avatar-transition-prev");
        set_avatar_index(i => (i <= 0 ? avatars.length - 1 : i - 1));
    };

    return (
        <div>
            <Toolbar logo>
                <Button variant="secondary" onClick={navigateBack}>
                    Cancelar
                </Button>

                <Button onClick={ok} disabled={!validAccount()}>
                    Aceptar
                </Button>
            </Toolbar>
            <div class="chinchonaccount-selectavatar">
                <Button
                    variant="icon"
                    onClick={prev_avatar_index}
                    aria-label="Avatar anterior"
                >
                    <ArrowLeft aria-hidden="true" />
                </Button>

                <div class="chinchonaccount-avatarcontainer">
                    <Transition name={transition_name()}>
                        <For each={avatar_index() < 0 ? [] : [avatar_index()]}>
                            {index => (
                                <img
                                    src={avatars[index]}
                                    class="chinchonaccount-avatar"
                                    alt="Avatar"
                                    draggable={false}
                                />
                            )}
                        </For>
                    </Transition>
                </div>
                <Button
                    variant="icon"
                    onClick={next_avatar_index}
                    aria-label="Avatar siguiente"
                >
                    <ArrowRight aria-hidden="true" />
                </Button>
            </div>
            <div class="chinchonaccount-selectname">
                <TextField
                    label="Alias"
                    id="player-name"
                    value={name()}
                    onInput={e => setName(e.currentTarget.value)}
                    aria-invalid={!validAccount()}
                    aria-describedby={
                        !validAccount() ? "name-error" : undefined
                    }
                    name="name"
                    maxlength="40"
                    spellcheck="false"
                />
                <Show when={!validAccount()}>
                    <p id="name-error" role="alert">
                        Escribe un alias de entre 1 y 40 caracteres, sin
                        caracteres de control.
                    </p>
                </Show>
            </div>
        </div>
    );
};

export default ChinchonAccount;
