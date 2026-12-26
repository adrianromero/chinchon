// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createSignal, Show } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, fn } from "storybook/test";
import Button from "../src/components/Button";
import { CommPlayer } from "../src/gamecomm/CommContextHooks";
import UltimaTable from "../src/components/games/UltimaTable";
import { createGame, type Match } from "../src/components/games/ultima/engine";
import { deck, type Variant } from "../src/components/games/ultima/model";
import { cardKey } from "../src/components/cards/spanishDeck";

import "./mesa.css";

const scenes = {
    reparto: [
        "0:copas-5",
        "0:oros-3 0:copas-6 0:espadas-5 0:bastos-7 0:oros-10 0:espadas-4 0:bastos-1",
    ],
    robar: ["0:bastos-12", "0:oros-3 0:espadas-5 0:oros-10 0:espadas-4"],
    comodin: ["0:espadas-8", "0:oros-9 0:joker-1 0:bastos-4 0:copas-8"],
    doble: [
        "0:oros-6",
        "0:oros-4 1:oros-4 0:copas-6 1:espadas-1 1:espadas-6 0:bastos-4 0:copas-12 1:joker-1 0:espadas-7",
    ],
    penalizacion: [
        "1:bastos-2",
        "0:oros-4 1:oros-4 0:copas-2 0:espadas-1 0:espadas-6 0:bastos-4 0:copas-12 0:joker-1 0:espadas-7",
    ],
    aviso: ["0:espadas-7", "0:espadas-5 0:oros-10"],
    victoria: ["0:oros-7", "0:oros-10"],
    resultado: ["0:oros-10", ""],
    otro: ["0:copas-11", "0:oros-4 0:espadas-5 0:bastos-1"],
    reconexion: ["0:copas-10", "0:oros-7 0:bastos-12"],
};
type Stage = keyof typeof scenes;
function scene(stage: Stage) {
    const variant: Variant =
        stage === "comodin"
            ? "jokers"
            : stage === "doble" || stage === "penalizacion"
              ? "double"
              : "classic";
    const engine = createGame(variant);
    const players = ["Lola", "Trotacartas", "Pipirucho", "Cascaplumas"].map(
        (name, avatar) => ({
            conn: name,
            label: name,
            metadata: { name, avatar },
        }),
    );
    const stock = deck(variant);
    function take(key: string) {
        const index = stock.findIndex(c => cardKey(c) === key);
        if (index < 0) throw Error(key);
        return stock.splice(index, 1)[0];
    }
    const [key, hand] = scenes[stage];
    const top = take(key);
    const seats = players.map((p, i) => ({
        id: p.conn,
        account: p.metadata,
        hand: i
            ? stock.splice(0, stage === "reparto" ? 7 : i + 1)
            : hand.split(" ").filter(Boolean).map(take),
    }));
    const state: Match = {
        variant,
        seats,
        revision: stage === "reparto" ? 0 : 12,
        current: stage === "otro" ? 1 : 0,
        stock,
        discard: [top],
        direction: stage === "otro" ? -1 : 1,
        penalty: stage === "penalizacion",
        suit: stage === "reconexion" ? "oros" : top.suit!,
        winner: stage === "resultado" ? players[0].conn : null,
    };
    const [match, update] = createSignal(state);
    const [conn, connect] = createSignal(players[0].conn);
    const [replay, setReplay] = createSignal(1);
    const reset = () => {
        update(state);
        connect(players[0].conn);
        setReplay(value => value + 1);
    };
    return (
        <CommPlayer.Provider
            value={{
                conn,
                networkNotice: () =>
                    stage === "reconexion" ? "Reconectando con el broker…" : "",
                playerMessage: () => ({
                    id: String(match().revision),
                    payload: engine.message(match(), players[0]),
                }),
                playerDispatch: payload =>
                    update(prev =>
                        engine.next(prev, {
                            id: "story",
                            conn: conn(),
                            payload,
                        }),
                    ),
                stopConn: () => connect(""),
            }}
        >
            <Show when={stage !== "resultado" && stage !== "otro"}>
                <div class="table-story-controls">
                    <Button onClick={reset}>Reiniciar escena</Button>
                </div>
            </Show>
            <Show when={replay()} keyed>
                {_replay => <UltimaTable navigateBack={fn()} />}
            </Show>
        </CommPlayer.Provider>
    );
}
function Example(props: { stage: Stage }) {
    return (
        <Show when={props.stage} keyed>
            {scene}
        </Show>
    );
}
const meta = {
    title: "Pantallas/Última",
    component: Example,
    parameters: { layout: "fullscreen" },
    args: { stage: "reparto" },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Reparto: Story = {
    play: async ({ canvas, userEvent }) => {
        const card = canvas.getByRole("button", { name: "6 de copas" });
        const play = canvas.getByRole("button", { name: "Jugar Carta" });
        await expect(play).toBeDisabled();
        await userEvent.click(card);
        await expect(play).toBeEnabled();
        await userEvent.click(card);
        await expect(card).toHaveAttribute("aria-pressed", "true");
        await expect(play).toBeEnabled();

        const other = canvas.getByRole("button", { name: "5 de espadas" });
        await userEvent.click(other);
        await expect(other).toHaveAttribute("aria-pressed", "true");
        await expect(card).toHaveAttribute("aria-pressed", "false");

        const hand = canvas
            .getByRole("heading", { name: "Tu mano" })
            .closest("section")!;
        const cardOrder = () =>
            [...hand.querySelectorAll(".table-card")].map(card =>
                card.getAttribute("aria-label"),
            );
        const bySuit = cardOrder();
        await userEvent.click(
            canvas.getByRole("button", { name: "Ordenar por número" }),
        );
        await expect(cardOrder()[0]).toBe("As de bastos");
        await expect(other).toHaveAttribute("aria-pressed", "true");
        await userEvent.click(
            canvas.getByRole("button", { name: "Ordenar por palo" }),
        );
        await expect(cardOrder()).toEqual(bySuit);

        await userEvent.click(
            canvas.getByRole("button", { name: "Reiniciar escena" }),
        );
        await expect(
            canvas.getByRole("button", { name: "Jugar Carta" }),
        ).toBeDisabled();
        await expect(
            canvas.getByRole("button", { name: "6 de copas" }),
        ).toHaveAttribute("aria-pressed", "false");
    },
};
export const Robar: Story = {
    args: { stage: "robar" },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole("button", { name: "Robar una carta" }),
        ).toBeEnabled();
    },
};
export const ElegirPalo: Story = {
    args: { stage: "comodin" },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole("button", { name: "Comodín 1" }),
        ).toBeEnabled();
        await expect(
            canvas.getByRole("button", { name: "Jugar Carta" }),
        ).toBeDisabled();
    },
};
export const Doble: Story = {
    name: "Doble Baraja",
    args: { stage: "doble" },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole("button", { name: "4 de oros, baraja 1" }),
        ).toBeEnabled();
        await expect(
            canvas.getByRole("button", { name: "4 de oros, baraja 2" }),
        ).toBeEnabled();
        await expect(
            canvas.getByRole("button", { name: "Jugar Carta" }),
        ).toBeDisabled();
    },
};
export const RobarDos: Story = { args: { stage: "penalizacion" } };
export const Aviso: Story = {
    args: { stage: "aviso" },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole("button", { name: "5 de espadas" }),
        ).toBeEnabled();
        await expect(
            canvas.getByRole("button", { name: /Jugar y decir/ }),
        ).toBeDisabled();
    },
};
export const UltimaCarta: Story = {
    name: "Última Carta",
    args: { stage: "victoria" },
    play: async ({ canvas }) => {
        await expect(
            canvas.getByRole("button", { name: "Sota de oros" }),
        ).toBeEnabled();
        await expect(
            canvas.getByRole("button", { name: "Jugar Carta" }),
        ).toBeDisabled();
    },
};
export const ResultadoFinal: Story = {
    args: { stage: "resultado" },
    play: async ({ canvas }) => {
        await expect(
            canvas.queryByRole("button", { name: "Reiniciar escena" }),
        ).toBeNull();
        await expect(
            canvas.getByRole("button", { name: "Iniciar nuevo juego" }),
        ).toBeEnabled();
    },
};
export const SentidoInverso: Story = {
    args: { stage: "otro" },
    play: async ({ canvas }) => {
        await expect(
            canvas.queryByRole("button", { name: "Reiniciar escena" }),
        ).toBeNull();
        await expect(
            canvas.queryByRole("button", { name: "Reiniciar escena" }),
        ).toBeNull();
        await expect(
            canvas.queryByRole("button", { name: "Jugar Carta" }),
        ).toBeNull();
        await expect(
            canvas.queryByRole("button", { name: "Robar una carta" }),
        ).toBeNull();
    },
};
export const Reconectando: Story = { args: { stage: "reconexion" } };
