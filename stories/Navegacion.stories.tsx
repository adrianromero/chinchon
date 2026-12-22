// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createSignal, Match, Switch } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect } from "storybook/test";
import ChinchonAccount from "../src/ChinchonAccount";
import { MqttSettingsForm } from "../src/ChinchonMqttSettings";
import { HomeScreen } from "../src/ChinchonPresentation";
import { AccountContext } from "../src/components/gamenames/Account";
import ScreenTransition, {
    changeScreen,
} from "../src/components/ScreenTransition";
import I18NProvider from "../src/Localization";

function NavigationExample() {
    const [page, setPage] = createSignal("presentation");
    const account = createSignal({ name: "Lola", avatar: 2 });
    const [room, setRoom] = createSignal("LUNAROJA");
    const navigate = (next: string) => changeScreen(() => setPage(next));
    const back = () => navigate("presentation");

    return (
        <I18NProvider>
            <AccountContext.Provider value={account}>
                <ScreenTransition>
                    <Switch>
                        <Match when={page() === "account"}>
                            <ChinchonAccount navigateBack={back} />
                        </Match>
                        <Match when={page() === "mqtt"}>
                            <MqttSettingsForm
                                initial={{
                                    broker: "wss://broker.example.test/mqtt",
                                    username: "",
                                    password: "",
                                }}
                                onAccept={back}
                                onCancel={back}
                            />
                        </Match>
                        <Match when={page() === "presentation"}>
                            <HomeScreen
                                account={account[0]()}
                                room={room()}
                                onRoomInput={setRoom}
                                brokerAvailable={false}
                                navigate={navigate}
                            />
                        </Match>
                    </Switch>
                </ScreenTransition>
            </AccountContext.Provider>
        </I18NProvider>
    );
}

const meta = {
    title: "Pantallas/Navegación",
    component: NavigationExample,
    parameters: { layout: "fullscreen" },
} satisfies Meta<typeof NavigationExample>;

export default meta;
export const PortadaPerfilYOpciones: StoryObj<typeof meta> = {
    play: async ({ canvas, userEvent }) => {
        const toolbarTop = (button: HTMLElement) =>
            button.closest("header")!.getBoundingClientRect().top;
        const navigate = async (button: HTMLElement) => {
            await userEvent.click(button);
            await button.ownerDocument.activeViewTransition?.finished;
        };
        const profile = canvas.getByRole("button", { name: "Lola" });
        const homeTop = toolbarTop(profile);

        await navigate(profile);
        await expect(
            await canvas.findByRole("textbox", { name: "Alias" }),
        ).toBeVisible();
        const profileBack = canvas.getByRole("button", { name: "Cancelar" });
        await expect(toolbarTop(profileBack)).toBeCloseTo(homeTop, 1);
        await navigate(profileBack);

        await navigate(
            await canvas.findByRole("button", {
                name: "Configurar conexión MQTT",
            }),
        );
        await expect(
            await canvas.findByRole("textbox", {
                name: "Dirección del broker",
            }),
        ).toBeVisible();
        const mqttBack = canvas.getByRole("button", { name: "Cancelar" });
        await expect(toolbarTop(mqttBack)).toBeCloseTo(homeTop, 1);
        await navigate(mqttBack);
    },
};
