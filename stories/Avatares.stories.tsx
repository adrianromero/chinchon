// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createSignal, For, Match, Switch } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, within } from "storybook/test";
import { avatars } from "../src/components/gamenames/Account";
import "../src/ChinchonAccount.css";
import "../src/components/Player.css";
import "../src/components/games/TableLayout.css";
import "./avatares.css";

type Avatar = { name: string; src: string };

const currentAvatars = avatars.map((src, index) => ({
    name: `Avatar ${String(index + 1).padStart(2, "0")}`,
    src,
}));

const namedPortraits: Record<string, string> = {
    bufon: "Bufón",
    musica: "Música",
    piloto: "Piloto de navío",
};
const portraitFiles = import.meta.glob<string>(
    "./assets/avatares-simeon-dura/*.png",
    { eager: true, import: "default", query: "?url" },
);
const alternateAvatars = Object.keys(portraitFiles)
    .sort()
    .map(path => {
        const slug = path.split("/").at(-1)!.slice(3, -4);
        return {
            name: namedPortraits[slug] ?? slug[0].toUpperCase() + slug.slice(1),
            src: portraitFiles[path],
        };
    });

const sizes = [
    { pixels: 30, use: "Marcador de mesa" },
    { pixels: 32, use: "Botón de perfil" },
    { pixels: 40, use: "Lista de jugadores" },
    { pixels: 96, use: "Jugador en sala" },
    { pixels: 150, use: "Selector de perfil" },
];

function AvatarFrame(props: { size: number; src: string }) {
    return (
        <Switch>
            <Match when={props.size === 30}>
                <span class="table-player-avatar">
                    <img src={props.src} width="30" height="30" alt="" />
                </span>
            </Match>
            <Match when={props.size === 150}>
                <span class="chinchonaccount-avatarcontainer">
                    <img
                        src={props.src}
                        class="chinchonaccount-avatar"
                        alt=""
                    />
                </span>
            </Match>
            <Match when={true}>
                <span
                    class="chinchonplayer-container"
                    classList={{
                        "chinchonplayer-button": props.size === 32,
                        "chinchonplayer-big": props.size === 96,
                    }}
                >
                    <span class="chinchonplayer-iconcontainer">
                        <img
                            src={props.src}
                            class="chinchonplayer-icon"
                            alt=""
                        />
                    </span>
                </span>
            </Match>
        </Switch>
    );
}

function Collection(props: {
    id: string;
    title: string;
    avatars: readonly Avatar[];
    size: number;
}) {
    const [selected, setSelected] = createSignal<string>();
    return (
        <section class="avatar-collection" aria-labelledby={props.id}>
            <header>
                <h2 id={props.id}>{props.title}</h2>
                <span>{props.avatars.length} avatares</span>
            </header>
            <ul
                class="avatar-grid"
                style={{ "--avatar-size": `${props.size}px` }}
            >
                <For each={props.avatars}>
                    {avatar => (
                        <li>
                            <button
                                type="button"
                                aria-pressed={selected() === avatar.src}
                                onClick={() =>
                                    setSelected(previous =>
                                        previous === avatar.src
                                            ? undefined
                                            : avatar.src,
                                    )
                                }
                            >
                                <AvatarFrame
                                    size={props.size}
                                    src={avatar.src}
                                />
                                <span>{avatar.name}</span>
                            </button>
                        </li>
                    )}
                </For>
            </ul>
        </section>
    );
}

function AvatarComparison() {
    const [size, setSize] = createSignal(40);
    return (
        <main class="avatar-comparison">
            <header class="avatar-comparison-heading">
                <div>
                    <h1>Comparar avatares</h1>
                    <p>
                        Elige un avatar de cada colección y cambia el tamaño
                        para compararlos.
                    </p>
                </div>
                <label>
                    Tamaño de visualización
                    <select
                        onChange={event =>
                            setSize(Number(event.currentTarget.value))
                        }
                    >
                        <For each={sizes}>
                            {option => (
                                <option
                                    value={option.pixels}
                                    selected={option.pixels === size()}
                                >
                                    {option.use} · {option.pixels} px
                                </option>
                            )}
                        </For>
                    </select>
                </label>
                <nav aria-label="Ir a colección">
                    <a href="#avatar-current">Colección actual</a>
                    <a href="#avatar-alternative">Simeón Durá</a>
                </nav>
            </header>
            <div class="avatar-collections">
                <Collection
                    id="avatar-current"
                    title="Colección actual"
                    avatars={currentAvatars}
                    size={size()}
                />
                <Collection
                    id="avatar-alternative"
                    title="Simeón Durá"
                    avatars={alternateAvatars}
                    size={size()}
                />
            </div>
        </main>
    );
}

const meta = {
    title: "Componentes/Avatares",
    component: AvatarComparison,
    parameters: { layout: "fullscreen", screenLayout: false },
} satisfies Meta<typeof AvatarComparison>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CompararColecciones: Story = {
    name: "Comparar colecciones",
    play: async ({ canvas, canvasElement, userEvent }) => {
        const current = within(
            canvas.getByRole("region", { name: "Colección actual" }),
        );
        const alternate = within(
            canvas.getByRole("region", { name: "Simeón Durá" }),
        );
        await expect(current.getAllByRole("button")).toHaveLength(46);
        await expect(alternate.getAllByRole("button")).toHaveLength(30);

        const first = current.getByRole("button", { name: "Avatar 01" });
        const second = alternate.getByRole("button", { name: "Rey" });
        const control = canvas.getByRole("combobox", {
            name: "Tamaño de visualización",
        });
        await userEvent.click(first);
        await userEvent.click(second);
        for (const { pixels } of sizes) {
            await userEvent.selectOptions(control, String(pixels));
            for (const button of [first, second]) {
                await expect(button).toHaveAttribute("aria-pressed", "true");
                const frame = button.firstElementChild!;
                await expect(frame.getBoundingClientRect().height).toBe(pixels);
            }
        }

        await userEvent.selectOptions(control, "40");
        await userEvent.click(first);
        await userEvent.click(second);
        await expect(first).toHaveAttribute("aria-pressed", "false");
        await expect(second).toHaveAttribute("aria-pressed", "false");
        canvasElement.ownerDocument.defaultView?.scrollTo({ top: 0 });
    },
};
