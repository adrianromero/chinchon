import { createSignal } from "solid-js";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { expect } from "storybook/test";
import { CommPlayer } from "../src/gamecomm/CommContextHooks";
import CinquilloTable from "../src/components/games/CinquilloTable";
import { cinquillo } from "../src/components/games/cinquillo/engine";

const meta = {
    title: "Juego/Cinquillo",
    component: CinquilloTable,
} satisfies Meta<typeof CinquilloTable>;
export default meta;

export const Abrir: StoryObj<typeof meta> = {
    args: { navigateBack: () => {} },
    render: args => {
        const players = ["Lola", "Pipirucho", "Cascaplumas", "Mirlitón"].map(
            (name, avatar) => ({
                conn: String(avatar),
                label: name,
                metadata: { name, avatar },
            }),
        );
        const [match, setMatch] = createSignal(cinquillo.init(players));
        const opener = players[match().current];
        return (
            <CommPlayer.Provider
                value={{
                    conn: () => opener.conn,
                    networkNotice: () => "",
                    playerMessage: () => ({
                        id: String(match().revision),
                        payload: cinquillo.message(match(), opener),
                    }),
                    playerDispatch: payload =>
                        setMatch(previous =>
                            cinquillo.next(previous, {
                                conn: opener.conn,
                                id: "storybook",
                                payload,
                            }),
                        ),
                    stopConn: args.navigateBack,
                }}
            >
                <CinquilloTable {...args} />
            </CommPlayer.Provider>
        );
    },
    play: async ({ canvas, userEvent }) => {
        const hand = canvas.getAllByRole("button", {
            name: / de (oros|copas|espadas|bastos)$/,
        });
        await expect(hand).toHaveLength(10);
        await userEvent.click(
            canvas.getByRole("button", { name: "5 de oros" }),
        );
        await expect(
            canvas.getByRole("img", { name: "5 de oros" }),
        ).toBeVisible();
        await expect(canvas.getByText(/^Turno de /)).toBeVisible();
    },
};
