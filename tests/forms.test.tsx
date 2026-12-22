// @vitest-environment-options {"url": "https://example.test/chinchon/"}
// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { expect, it, vi } from "vitest";
import { render } from "solid-js/web";
import AccountProvider from "../src/components/gamenames/AccountProvider";
import Account from "../src/ChinchonAccount";
import GameChinchon from "../src/GameChinchon";
import { mqttSettings } from "../src/Config";

function type(input: HTMLInputElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
}

it("impide guardar un nombre vacío y permite guardar uno normalizado", () => {
    const root = document.createElement("div");
    document.body.append(root);
    const back = vi.fn();
    const dispose = render(
        () => (
            <AccountProvider>
                <Account navigateBack={back} />
            </AccountProvider>
        ),
        root,
    );
    try {
        const input = root.querySelector<HTMLInputElement>("#player-name")!;
        const accept = [...root.querySelectorAll("button")].find(
            button => button.textContent === "Aceptar",
        )!;
        type(input, "   ");
        expect(accept.disabled).toBe(true);
        expect(input.getAttribute("aria-invalid")).toBe("true");
        accept.click();
        expect(back).not.toHaveBeenCalled();
        type(input, "  Ana  ");
        expect(accept.disabled).toBe(false);
        accept.click();
        expect(back).toHaveBeenCalledOnce();
        expect(root.querySelector('label[for="player-name"]')).not.toBeNull();
    } finally {
        dispose();
        root.remove();
    }
});

it("edita MQTT desde la portada y aplica los cambios solo al aceptar", () => {
    const key = "chinchon-mqtt-url";
    const savedUrl = localStorage.getItem(key);
    const initial = {
        broker: mqttSettings.broker(),
        username: mqttSettings.username(),
        password: mqttSettings.password(),
    };
    const root = document.createElement("div");
    document.body.append(root);
    const dispose = render(() => <GameChinchon />, root);
    const button = (label: string) =>
        [...root.querySelectorAll("button")].find(
            b =>
                b.getAttribute("aria-label") === label ||
                b.textContent === label,
        )!;
    const brokerInput = () =>
        root.querySelector<HTMLInputElement>("#mqtt-url")!;
    const userInput = () => root.querySelector<HTMLInputElement>("#mqtt-user")!;
    const passwordInput = () =>
        root.querySelector<HTMLInputElement>("#mqtt-password")!;
    try {
        expect(brokerInput()).toBeNull();
        expect(
            root.querySelector('h1 img[alt="Chinchón y más"]'),
        ).not.toBeNull();
        expect(root.querySelector('h1 img[alt=""]')?.getAttribute("src")).toBe(
            import.meta.env.BASE_URL + "images/logos/y-mas.svg",
        );
        expect(
            root
                .querySelector('a[aria-label="Guía de Chinchón y más"]')
                ?.getAttribute("href"),
        ).toBe(import.meta.env.BASE_URL + "guia.html");
        expect(initial.broker).toBe("");
        expect(button("Conexión MQTT")).toBeUndefined();
        type(root.querySelector<HTMLInputElement>("#gameinput")!, "LUNAROJA");
        expect(button("Crear un juego nuevo").disabled).toBe(true);
        expect(button("Unirme a un juego").disabled).toBe(true);
        button("Configurar conexión MQTT").click();
        expect(root.querySelector("h1")?.textContent).toBe("Conexión MQTT");
        expect(
            root.querySelector('header img[alt="Chinchón y más"]'),
        ).not.toBeNull();
        expect(brokerInput().value).toBe(initial.broker);
        type(brokerInput(), "mqtt://example.test:1883");
        expect(brokerInput().getAttribute("aria-invalid")).toBe("true");
        expect(button("Aceptar").disabled).toBe(true);
        type(brokerInput(), "wss://example.test:8443/mqtt");
        type(userInput(), "amigos");
        type(passwordInput(), "clave-de-prueba");
        expect(button("Aceptar").disabled).toBe(false);
        expect(mqttSettings.broker()).toBe(initial.broker);
        expect(mqttSettings.username()).toBe(initial.username);
        expect(mqttSettings.password()).toBe(initial.password);
        expect(localStorage.getItem(key)).toBe(savedUrl);

        button("Cancelar").click();
        button("Configurar conexión MQTT").click();
        expect(brokerInput().value).toBe(initial.broker);
        expect(userInput().value).toBe(initial.username);
        expect(passwordInput().value).toBe(initial.password);
        type(brokerInput(), "wss://example.test:8443/mqtt");
        type(userInput(), "amigos");
        type(passwordInput(), "clave-de-prueba");
        button("Aceptar").click();

        expect(brokerInput()).toBeNull();
        expect(button("Crear un juego nuevo").disabled).toBe(false);
        expect(button("Unirme a un juego").disabled).toBe(false);
        expect(mqttSettings.broker()).toBe("wss://example.test:8443/mqtt");
        expect(mqttSettings.username()).toBe("amigos");
        expect(mqttSettings.password()).toBe("clave-de-prueba");
        expect(localStorage.getItem(key)).toBe("wss://example.test:8443/mqtt");
        expect(JSON.stringify(localStorage)).not.toContain("clave-de-prueba");

        button("Configurar conexión MQTT").click();
        expect(brokerInput().value).toBe("wss://example.test:8443/mqtt");
    } finally {
        mqttSettings.setBroker(initial.broker);
        mqttSettings.setUsername(initial.username);
        mqttSettings.setPassword(initial.password);
        if (savedUrl === null) localStorage.removeItem(key);
        else localStorage.setItem(key, savedUrl);
        dispose();
        root.remove();
    }
});
