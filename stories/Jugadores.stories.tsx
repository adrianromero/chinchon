// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { createMemo } from "solid-js";
import { expect, within } from "storybook/test";
import TableRoster from "../src/components/games/TableRoster";
import "../src/components/games/TableLayout.css";

const players = [
    { id: "lola", account: { name: "Lola", avatar: 2 }, score: 28 },
    { id: "bruno", account: { name: "Bruno", avatar: 18 }, score: 51 },
    { id: "ines", account: { name: "Inés", avatar: 21 }, score: 13 },
    { id: "mateo", account: { name: "Mateo", avatar: 9 }, score: 64 },
    {
        id: "vera",
        account: { name: "Vera", avatar: 32 },
        score: 108,
        eliminated: true,
    },
];

function RosterExample(props: { current: string; selfEliminated?: boolean }) {
    const seats = createMemo(() =>
        players.map(player =>
            player.id === "lola" && props.selfEliminated
                ? { ...player, score: 105, eliminated: true }
                : player,
        ),
    );
    return (
        <div class="game-table" style={{ "max-width": "390px" }}>
            <TableRoster
                players={seats()}
                current={props.current}
                self="lola"
                label="Jugadores y puntuaciones"
                details={id => (
                    <span class="table-player-points">
                        {seats().find(player => player.id === id)!.score} pts
                    </span>
                )}
            />
        </div>
    );
}

const meta = {
    title: "Componentes/Barra de jugadores",
    component: RosterExample,
    parameters: { layout: "fullscreen" },
    args: { current: "lola" },
} satisfies Meta<typeof RosterExample>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MiTurno: Story = {
    play: async ({ canvas }) => {
        const seat = canvas.getByText("Lola").closest("li")!;
        await expect(seat).toHaveAttribute("aria-current", "step");
        await expect(
            within(seat).getByRole("img", { name: "Tú" }),
        ).toBeVisible();
        const eliminatedSeat = canvas.getByText("Vera").closest("li")!;
        await expect(eliminatedSeat).toHaveAccessibleDescription(
            "Fuera de juego",
        );
    },
};

export const TurnoDeOtroJugador: Story = {
    args: { current: "bruno" },
    play: async ({ canvas }) => {
        await expect(canvas.getByText("Bruno").closest("li")).toHaveAttribute(
            "aria-current",
            "step",
        );
        const seat = canvas.getByText("Lola").closest("li")!;
        await expect(seat).not.toHaveAttribute("aria-current");
        await expect(
            within(seat).getByRole("img", { name: "Tú" }),
        ).toBeVisible();
    },
};

export const MiAsientoEliminado: Story = {
    args: { current: "bruno", selfEliminated: true },
    play: async ({ canvas }) => {
        const seat = canvas.getByText("Lola").closest("li")!;
        await expect(seat).not.toHaveAttribute("aria-current");
        await expect(
            within(seat).getByRole("img", { name: "Tú" }),
        ).toBeVisible();
        await expect(seat).toHaveAccessibleDescription("Fuera de juego");
        await expect(within(seat).getAllByRole("img")).toHaveLength(1);
    },
};
