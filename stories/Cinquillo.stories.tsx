import { createSignal } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect, waitFor } from "storybook/test";
import { CommPlayer } from "../src/gamecomm/CommContextHooks";
import SeriesTable from "../src/components/games/SeriesTable";
import { cinquillo, seises } from "../src/components/games/cinquillo/engine";

const meta = {
    title: "Juego/Cinquillo",
    component: SeriesTable,
    parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SeriesTable>;
export default meta;

function openingStory(
    engine: typeof cinquillo,
    opening: number,
    count: number,
): StoryObj<typeof meta> {
    return {
        args: { navigateBack: () => {} },
        render: args => {
            const players = [
                "Lola",
                "Pipirucho",
                "Cascaplumas",
                "Mirlitón",
                "Trulari",
            ]
                .slice(0, count)
                .map((name, avatar) => ({
                    conn: String(avatar),
                    label: name,
                    metadata: { name, avatar },
                }));
            const [match, setMatch] = createSignal(engine.init(players));
            const opener = players[match().current];
            return (
                <CommPlayer.Provider
                    value={{
                        conn: () => opener.conn,
                        networkNotice: () => "",
                        playerMessage: () => ({
                            id: String(match().revision),
                            payload: engine.message(match(), opener),
                        }),
                        playerDispatch: payload =>
                            setMatch(previous =>
                                engine.next(previous, {
                                    conn: opener.conn,
                                    id: "storybook",
                                    payload,
                                }),
                            ),
                        stopConn: args.navigateBack,
                    }}
                >
                    <SeriesTable {...args} />
                </CommPlayer.Provider>
            );
        },
        play: async ({ canvas, userEvent }) => {
            const hand = canvas.getAllByRole("button", {
                name: / de (oros|copas|espadas|bastos)$/,
            });
            await expect(hand).toHaveLength(40 / count);
            await userEvent.click(
                canvas.getByRole("button", { name: `${opening} de oros` }),
            );
            await expect(
                canvas.getByRole("img", { name: `${opening} de oros` }),
            ).toBeVisible();
            await waitFor(() =>
                expect(canvas.getByText(/^Turno de /)).toBeVisible(),
            );
        },
    };
}
export const Abrir = openingStory(cinquillo, 5, 4);
export const AbrirLosSeises = openingStory(seises, 6, 5);
