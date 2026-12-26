// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { canPlay, changesSuit } from "../src/components/games/ultima/model";
import { parseView as ultimaView } from "../src/components/games/ultima/protocol";
import { cardKey } from "../src/components/cards/spanishDeck";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render } from "solid-js/web";
import { type JSX } from "solid-js";
import GameChinchon from "../src/GameChinchon";
import EngineGame from "../src/components/games/EngineGame";
import { createGame } from "../src/components/games/chinchon/engine";
import { cinquillo, seises } from "../src/components/games/cinquillo/engine";
import {
    parseGameView,
    gameOptions,
    games,
    validateGameAction,
} from "../src/components/games/gameCatalog";
import {
    isSeriesAction,
    parseSeriesView,
} from "../src/components/games/cinquillo/protocol";
import Client from "../src/gamecomm/ComClientProvider";
import Host from "../src/gamecomm/CommGameProvider";
import {
    useCommConnectClient,
    useCommConnectGame,
    useCommGame,
    useCommPlayer,
} from "../src/gamecomm/CommContextHooks";
import type { openLink, Packet } from "../src/gamecomm/mqttRoom";

const { sockets } = vi.hoisted(() => ({
    sockets: [] as {
        room: string;
        id: string;
        paths: string[];
        active: boolean;
        events: Parameters<typeof openLink>[5];
        send: (path: string, packet: Packet) => void;
    }[],
}));
vi.mock("../src/gamecomm/mqttRoom", async importOriginal => {
    const actual =
        await importOriginal<typeof import("../src/gamecomm/mqttRoom")>();
    const open: typeof openLink = (
        room,
        id,
        paths,
        _willPath,
        _will,
        events,
    ) => {
        const socket = {
            room,
            id,
            paths,
            active: true,
            events,
            send(path: string, packet: Packet) {
                for (const other of sockets) {
                    if (
                        other.room === room &&
                        other.active &&
                        other.paths.some(
                            filter =>
                                filter === path ||
                                (filter === "from/+" &&
                                    /^from\/[^/]+$/.test(path)),
                        )
                    )
                        other.events.message(path, packet);
                }
            },
        };
        sockets.push(socket);
        return {
            send: socket.send,
            ready: () => socket.active,
            close: () => {
                socket.active = false;
            },
        };
    };
    return { ...actual, openLink: open };
});
const account = { name: "Lola", avatar: 1 };
const cleanups: (() => void)[] = [];
function host(
    room = "MESA",
    options?: {
        playerCounts: number[];
        validateAction: (p: unknown) => boolean;
        engine: () => JSX.Element;
    },
) {
    let host!: ReturnType<typeof useCommConnectGame>,
        game!: ReturnType<typeof useCommGame>,
        player!: ReturnType<typeof useCommPlayer>;
    const Probe = () => {
        host = useCommConnectGame();
        game = useCommGame();
        player = useCommPlayer();
        return null;
    };
    cleanups.push(
        render(
            () => (
                <Host
                    playerCounts={options?.playerCounts}
                    validateAction={
                        options?.validateAction ?? (p => p === "robar")
                    }
                >
                    {options?.engine()}
                    <Probe />
                </Host>
            ),
            document.createElement("div"),
        ),
    );
    host.startGameRoom(room, account.name, account);
    const socket = sockets.at(-1)!;
    socket.events.online();
    vi.advanceTimersByTime(1200);
    return { host, game, player, socket };
}
function guest(room = "MESA", game = false) {
    let client!: ReturnType<typeof useCommConnectClient>,
        player!: ReturnType<typeof useCommPlayer>;
    const Probe = () => {
        client = useCommConnectClient();
        player = useCommPlayer();
        return null;
    };
    cleanups.push(
        render(
            () => (
                <Client
                    validateAction={
                        game ? validateGameAction : p => p === "robar"
                    }
                    parseMessage={
                        game
                            ? parseGameView
                            : p => (typeof p === "string" ? p : null)
                    }
                >
                    <Probe />
                </Client>
            ),
            document.createElement("div"),
        ),
    );
    client.connectRoom(room, account.name, account);
    const socket = sockets.at(-1)!;
    socket.events.online();
    return { client, player, socket };
}
beforeEach(() => {
    vi.useFakeTimers();
});
afterEach(() => {
    while (cleanups.length) cleanups.pop()!();
    sockets.length = 0;
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

it("separa dos salas, respeta aforo y empieza con al menos dos participantes", () => {
    const a = host("A"),
        b = host("B");
    a.host.stopRoom();
    expect(a.host.status()).toBe("CONNECTED");
    const alice = guest("A"),
        bob = guest("B");
    expect(a.game.gamePlayers().map(p => p.conn)).toEqual([
        "master-connection",
        alice.player.conn(),
    ]);
    expect(b.game.gamePlayers().map(p => p.conn)).toEqual([
        "master-connection",
        bob.player.conn(),
    ]);
    guest("A");
    guest("A");
    guest("A");
    expect(guest("A").client.lastError()).toBe("room-full");
    a.host.stopRoom();
    expect(a.host.status()).toBe("CONNECTED-READY");
    a.game.gameDispatch(alice.player.conn(), "vista de Alicia");
    expect(alice.player.playerMessage().payload).toBe("vista de Alicia");
    expect(bob.player.playerMessage().payload).toBe(null);
    expect(guest("A").client.lastError()).toBe("room-full");
});

it("muestra el fin de partida al invitado y le permite volver a la portada", () => {
    vi.stubGlobal("matchMedia", () => ({
        matches: true,
        addEventListener() {},
        removeEventListener() {},
    }));
    const room = "MESA PRUEBA";
    const h = host(room, {
        playerCounts: [2],
        validateAction: () => false,
        engine: () => (
            <EngineGame game_definition={createGame(() => "classic")} />
        ),
    });
    const container = document.createElement("div");
    document.body.append(container);
    const dispose = render(() => <GameChinchon />, container);
    cleanups.push(() => {
        dispose();
        container.remove();
    });

    const roomInput = container.querySelector<HTMLInputElement>("#gameinput")!;
    roomInput.value = room;
    roomInput.dispatchEvent(new Event("input", { bubbles: true }));
    const join = Array.from(container.querySelectorAll("button")).find(
        button => button.textContent?.trim() === "Unirme a un juego",
    );
    join!.click();
    sockets.at(-1)!.events.online();
    h.host.stopRoom();
    expect(container.querySelector(".gamecont-screen")).not.toBeNull();
    for (const dialog of container.querySelectorAll("dialog")) {
        dialog.showModal = () => {
            dialog.open = true;
        };
        dialog.close = () => {
            dialog.open = false;
        };
    }

    h.host.stopGame();

    const ended = container.querySelector<HTMLDialogElement>("dialog[open]");
    expect(ended?.textContent).toContain("Se ha terminado el juego");
    ended!.querySelector("button")!.click();
    expect(container.querySelector("#gameinput")).not.toBeNull();
});

it("detecta anfitrión previo y sala inexistente", () => {
    const first = host();
    expect(host().host.lastError()).toBe("unavailable-id");
    expect(first.host.status()).toBe("CONNECTED");
    const other = guest("OTRA");
    vi.advanceTimersByTime(20_001);
    expect(other.client.lastError()).toBe("connection-timeout");
});
it("ignora sondeos con identificadores que no genera el juego", () => {
    const h = host();
    const g = guest();
    const candidate = crypto.randomUUID();
    g.socket.paths.push("to/" + candidate);
    const message = vi.spyOn(g.socket.events, "message");

    h.socket.events.message("host", {
        type: "claim",
        epoch: candidate,
        claimId: { note: "dato local" },
    });

    expect(message).not.toHaveBeenCalled();
});
it("rechaza comandos duplicados, inválidos o asociados a una revisión obsoleta", () => {
    const h = host(),
        g = guest();
    h.host.stopRoom();
    h.game.gameDispatch(g.player.conn(), "vista1");
    g.player.playerDispatch("robar");
    const accepted = h.game.gameMessage();
    expect(accepted.payload).toBe("robar");
    expect(accepted.conn).toBe(g.player.conn());
    const from = "from/" + g.player.conn(),
        args = {
            type: "action",
            epoch: h.socket.id,
            revision: 1,
            sequence: 1,
            action: "robar",
        };
    g.socket.send(from, args);
    expect(h.game.gameMessage()).toBe(accepted);
    h.game.gameDispatch(g.player.conn(), "vista2");
    g.socket.send(from, { ...args, sequence: 2 });
    g.socket.send(from, {
        ...args,
        sequence: 3,
        revision: 2,
        action: "inventada",
    });
    expect(h.game.gameMessage()).toBe(accepted);
});
it("recupera la vista tras reconectar sin volver a inicializar la partida", () => {
    const h = host(),
        g = guest();
    h.host.stopRoom();
    const start = h.game.gameMessage();
    h.game.gameDispatch(g.player.conn(), "mano1");
    g.socket.active = false;
    g.socket.events.offline();
    h.socket.events.message("from/" + g.player.conn(), { type: "offline" });
    h.game.gameDispatch(g.player.conn(), "mano2");
    expect(g.player.playerMessage().payload).toBe("mano1");
    expect(h.player.networkNotice()).toContain("Lola");
    g.socket.active = true;
    g.socket.events.online();
    expect(g.player.playerMessage().payload).toBe("mano2");
    expect(h.player.networkNotice()).toBe("");
    expect(h.game.gameMessage()).toBe(start);
    expect(g.client.status()).toBe("CONNECTED-READY");
});
it("descarta vistas mal formadas y paquetes de una sesión anterior", () => {
    const h = host(),
        g = guest();
    h.host.stopRoom();
    h.game.gameDispatch(g.player.conn(), { invalid: true });
    expect(g.client.status()).toBe("CONNECTED");
    g.socket.events.message("to/" + g.player.conn(), {
        epoch: crypto.randomUUID(),
        type: "view",
        view: "otra",
        revision: 2,
    });
    expect(g.player.playerMessage().payload).toBe(null);
});
it("libera plazas en el vestíbulo y comunica la salida explícita durante el juego", () => {
    const h = host(),
        first = guest();
    first.client.disconnect();
    expect(h.game.gamePlayers()).toHaveLength(1);
    const g = guest(),
        observer = guest();
    h.host.stopRoom();
    h.game.gameDispatch(g.player.conn(), "mano");
    g.client.disconnect();
    expect(h.host.lastError()).toBe("client:remote-disconnect");
    expect(observer.client.lastError()).toBe("client:remote-disconnect");
});

it("el anfitrión reconectado cede el código si otro ya está en la sala", () => {
    const returning = host();
    const oldGuest = guest();
    returning.host.stopRoom();
    returning.socket.active = false;
    returning.socket.events.offline();
    const owner = host();
    returning.socket.active = true;
    returning.socket.events.online();
    vi.advanceTimersByTime(1200);
    expect(returning.host.lastError()).toBe("unavailable-id");
    expect(oldGuest.client.lastError()).toBe("client:remote-disconnect");
    expect(owner.host.status()).toBe("CONNECTED");
});

it("el anfitrión reanuda conservando reparto y jugadores si el código sigue libre", () => {
    const h = host(),
        g = guest();
    h.host.stopRoom();
    h.game.gameDispatch(g.player.conn(), "mano");
    const start = h.game.gameMessage();
    h.socket.active = false;
    h.socket.events.offline();
    h.socket.active = true;
    h.socket.events.online();
    vi.advanceTimersByTime(1200);
    expect(h.game.gameMessage()).toBe(start);
    expect(h.host.status()).toBe("CONNECTED-READY");
    expect(h.game.gamePlayers()).toHaveLength(2);
    expect(h.player.networkNotice()).toBe("");
    expect(g.player.playerMessage().payload).toBe("mano");
});

it.each([
    { kind: "cinquillo", count: 4, opening: 5, engine: cinquillo },
    { kind: "seises", count: 5, opening: 6, engine: seises },
])(
    "sirve $kind a $count asientos con una vista privada por conexión",
    ({ kind, count, opening, engine }) => {
        const h = host(kind, {
            playerCounts: kind === "seises" ? [4, 5] : [4],
            validateAction: isSeriesAction,
            engine: () => <EngineGame game_definition={engine} />,
        });
        const guests = Array.from({ length: 2 }, () => guest(kind, true));
        h.host.stopRoom();
        expect(h.host.status()).toBe("CONNECTED");
        while (guests.length < count - 1) guests.push(guest(kind, true));
        expect(guest(kind, true).client.lastError()).toBe("room-full");
        h.host.stopRoom();
        const players = [h.player, ...guests.map(g => g.player)];
        const views = () =>
            players.map(p => parseSeriesView(p.playerMessage().payload)!);
        const initial = views();
        expect(initial.flatMap(v => v.hand)).toHaveLength(40);
        expect(
            new Set(
                initial.flatMap(v => v.hand.map(c => `${c.suit}:${c.rank}`)),
            ).size,
        ).toBe(40);
        const opener = initial.findIndex(v => v.self === v.current);
        const card = initial[opener].playable[0];
        const offline = guests.find(g => g.player !== players[opener])!;
        const seat = offline.player.conn();
        offline.socket.active = false;
        offline.socket.events.offline();
        players[opener].playerDispatch({ type: "play", card, revision: 0 });
        expect(
            parseSeriesView(offline.player.playerMessage().payload)?.revision,
        ).toBe(0);
        offline.socket.active = true;
        offline.socket.events.online();
        expect(offline.player.conn()).toBe(seat);
        for (const [index, view] of views().entries()) {
            expect(view.revision).toBe(1);
            expect(view.kind).toBe(kind);
            expect(view.series.oros).toEqual([opening]);
            expect(view.hand).toHaveLength(
                40 / count - Number(index === opener),
            );
        }

        for (let turn = 0; turn < 200; turn++) {
            const current = views().findIndex(
                view => view.current === view.self,
            );
            const view = views()[current];
            expect(view).not.toHaveProperty("remainingHands");
            const card = view.playable[0];
            const action = card
                ? { type: "play", card, revision: view.revision }
                : { type: "pass", revision: view.revision };
            if (card && view.hand.length === 1) {
                const returning = guests.find(
                    g => g.player !== players[current],
                )!;
                returning.socket.active = false;
                returning.socket.events.offline();
                players[current].playerDispatch(action);
                expect(
                    parseSeriesView(returning.player.playerMessage().payload)
                        ?.winner,
                ).toBeNull();
                returning.socket.active = true;
                returning.socket.events.online();
                break;
            }
            players[current].playerDispatch(action);
        }
        const final = views();
        const hands = final[0].players.map(
            ({ id }) => final.find(view => view.self === id)!.hand,
        );
        for (const view of final) {
            expect(view.winner).toBeTruthy();
            expect(view.remainingHands).toEqual(hands);
        }
    },
);

it.each(gameOptions.filter(o => o.gameId === "ultima"))(
    "recupera la mano privada de $label al reconectar",
    ({ value, Engine }) => {
        const h = host(value, {
            playerCounts: games.ultima.playerCounts,
            validateAction: games.ultima.validateAction,
            engine: () => <Engine />,
        });
        const g = guest(value, true);
        h.host.stopRoom();
        const mine = ultimaView(h.player.playerMessage().payload)!;
        const before = ultimaView(g.player.playerMessage().payload)!;
        expect(mine.self).not.toBe(before.self);
        expect(new Set([...mine.hand, ...before.hand].map(cardKey)).size).toBe(
            14,
        );
        g.socket.active = false;
        g.socket.events.offline();
        const card = mine.hand.find(c => canPlay(c, mine.top, mine.suit));
        h.player.playerDispatch(
            card
                ? {
                      type: "play",
                      card,
                      revision: 0,
                      ...(changesSuit(card) ? { suit: "oros" } : {}),
                  }
                : { type: "draw", revision: 0 },
        );
        expect(ultimaView(g.player.playerMessage().payload)?.revision).toBe(0);
        g.socket.active = true;
        g.socket.events.online();
        const restored = ultimaView(g.player.playerMessage().payload)!;
        expect(restored).toMatchObject({
            revision: 1,
            self: before.self,
            hand: before.hand,
            variant: before.variant,
        });
        expect(restored).not.toHaveProperty("remainingHands");
    },
);
