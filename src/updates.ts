// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, createSignal, onCleanup, onMount } from "solid-js";

// The new worker can take control immediately. Keep the current in-memory
// game running and switch the UI bundle when the player returns to the lobby.
export function registerUpdates(inLobby: () => boolean) {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    const [pending, setPending] = createSignal(false);
    let controlled = !!navigator.serviceWorker.controller;
    const reloadWhenIdle = () => {
        if (pending() && inLobby()) location.reload();
    };
    const changed = () => {
        setPending(controlled);
        controlled = true;
    };
    onMount(() => {
        const workers = navigator.serviceWorker;
        workers.addEventListener("controllerchange", changed);
        const registration = workers.register(
            import.meta.env.BASE_URL + "sw.js",
        );
        registration.catch(error => console.warn("Service worker", error));
        const check = () => {
            if (document.visibilityState === "visible")
                void registration
                    .then(worker => worker.update())
                    .catch(() => {});
        };
        document.addEventListener("visibilitychange", check);
        const timer = window.setInterval(check, 3600000);
        onCleanup(() => {
            workers.removeEventListener("controllerchange", changed);
            document.removeEventListener("visibilitychange", check);
            clearInterval(timer);
        });
    });
    createEffect(reloadWhenIdle);
}
