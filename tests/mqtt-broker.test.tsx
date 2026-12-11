// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { expect, it, vi } from "vitest";
import { connectAsync } from "mqtt";
import { render } from "solid-js/web";
import Host from "../src/gamecomm/CommGameProvider";
import Client from "../src/gamecomm/ComClientProvider";
import {
    useCommConnectClient,
    useCommConnectGame,
    useCommGame,
    useCommPlayer,
} from "../src/gamecomm/CommContextHooks";
import { mqttSettings } from "../src/Config";
import { generateRoomCode } from "../src/commons/roomCode";

// Explicit opt-in keeps ordinary CI independent of network/broker availability.
it.runIf(process.env.CHINCHON_TEST_BROKER)(
    "intercambia acciones y vistas en dos salas concurrentes por MQTT real",
    async () => {
        mqttSettings.setBroker(process.env.CHINCHON_TEST_BROKER!);
        const cleanup: (() => void)[] = [];
        function mount(room: string) {
            let host!: ReturnType<typeof useCommConnectGame>,
                game!: ReturnType<typeof useCommGame>;
            let client!: ReturnType<typeof useCommConnectClient>,
                player!: ReturnType<typeof useCommPlayer>;
            const A = () => {
                host = useCommConnectGame();
                game = useCommGame();
                return null;
            };
            const B = () => {
                client = useCommConnectClient();
                player = useCommPlayer();
                return null;
            };
            cleanup.push(
                render(
                    () => (
                        <Host validateAction={p => p === "robar"}>
                            <A />
                        </Host>
                    ),
                    document.createElement("div"),
                ),
            );
            cleanup.push(
                render(
                    () => (
                        <Client
                            validateAction={p => p === "robar"}
                            parseMessage={p =>
                                typeof p === "string" ? p : null
                            }
                        >
                            <B />
                        </Client>
                    ),
                    document.createElement("div"),
                ),
            );
            const account = { name: "Prueba", avatar: 0 };
            host.startGameRoom(room, account.name, account);
            client.connectRoom(room, account.name, account);
            return { host, game, player };
        }
        const wait = (f: () => void) =>
            vi.waitFor(f, { timeout: 10_000, interval: 25 });
        try {
            const suffix = "Rincón#+/2026" + generateRoomCode();
            const a = mount("A" + suffix),
                b = mount("a" + suffix);
            await wait(() => {
                expect(a.game.gamePlayers()).toHaveLength(2);
                expect(b.game.gamePlayers()).toHaveLength(2);
            });
            a.host.stopRoom();
            b.host.stopRoom();
            a.game.gameDispatch(a.game.gamePlayers()[1].conn, "mano A");
            b.game.gameDispatch(b.game.gamePlayers()[1].conn, "mano B");
            await wait(() => {
                expect(a.player.playerMessage().payload).toBe("mano A");
                expect(b.player.playerMessage().payload).toBe("mano B");
            });
            a.player.playerDispatch("robar");
            await wait(() =>
                expect(a.game.gameMessage().payload).toBe("robar"),
            );
            expect(b.game.gameMessage().conn).toBe("META");

            // MQTT closes the original socket when a second connection uses
            // the same client ID. This interrupts the real transport without
            // stopping the broker or affecting anyone else on it.
            const id = a.player.conn();
            const temporary = await connectAsync(mqttSettings.broker(), {
                clientId: "ch-" + id.replaceAll("-", "").slice(0, 20),
                reconnectPeriod: 0,
                timerVariant: "native",
            });
            try {
                await wait(() => expect(a.player.networkNotice()).toBeTruthy());
                a.game.gameDispatch(id, "mano actualizada durante el corte");
                expect(a.player.playerMessage().payload).toBe("mano A");
            } finally {
                await temporary.endAsync();
            }
            await wait(() => {
                expect(a.player.networkNotice()).toBe("");
                expect(a.player.playerMessage().payload).toBe(
                    "mano actualizada durante el corte",
                );
            });
            expect(a.player.conn()).toBe(id);
            expect(a.game.gamePlayers()).toHaveLength(2);
            expect(b.player.playerMessage().payload).toBe("mano B");
        } finally {
            for (const dispose of cleanup.reverse()) dispose();
        }
    },
    25_000,
);
