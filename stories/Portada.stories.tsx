// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, createSignal } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fireEvent, fn } from "storybook/test";
import { HomeScreen } from "../src/ChinchonPresentation";
import I18NProvider from "../src/Localization";

const exampleCode = "LUNAROJA";

function HomeExample(props: {
    initialRoom: string;
    brokerAvailable: boolean;
    navigate: (page: string) => void;
}) {
    const [room, setRoom] = createSignal(props.initialRoom);
    createEffect(() => setRoom(props.initialRoom));

    return (
        <I18NProvider>
            <HomeScreen
                navigate={props.navigate}
                account={{ name: "Lola", avatar: 2 }}
                room={room()}
                onRoomInput={setRoom}
                brokerAvailable={props.brokerAvailable}
            />
        </I18NProvider>
    );
}

const meta = {
    title: "Pantallas/Portada",
    component: HomeExample,
    parameters: { layout: "fullscreen" },
    args: { initialRoom: exampleCode, brokerAvailable: true, navigate: fn() },
} satisfies Meta<typeof HomeExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Normal: Story = {
    play: async ({ args, canvas, userEvent, step }) => {
        const code = canvas.getByRole("textbox", { name: "Juego" });
        await step("Validar el código y unirse al juego", async () => {
            const join = canvas.getByRole("button", { name: /unirme/i });
            await userEvent.clear(code);
            await expect(join).toBeDisabled();
            const error = canvas.getByRole("alert");
            await expect(error).toHaveTextContent(
                "Escribe un código de al menos 8 caracteres.",
            );
            await userEvent.type(code, "Lu12#+?");
            await expect(join).toBeDisabled();
            await expect(error).toBeVisible();
            const validCode = "Lu12#+?8";
            await userEvent.type(code, "8");
            await expect(code).toHaveValue(validCode);
            await expect(error).not.toBeVisible();
            await userEvent.click(join);
            await expect(args.navigate).toHaveBeenCalledWith("join");
        });
        await fireEvent.input(code, { target: { value: args.initialRoom } });
        await expect(code).toHaveValue(args.initialRoom);
    },
};
export const BrokerNoDisponible: Story = { args: { brokerAvailable: false } };
