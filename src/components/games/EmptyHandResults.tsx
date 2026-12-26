// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import TableResultHands from "./TableResultHands";
import AnimatedOverlay from "../overlays/AnimatedOverlay";
import { victoryFireworks } from "../overlays/victoryFireworks";
import { defeatStamps } from "../overlays/defeatStamps";
import { For, Show, type JSX } from "solid-js";
import type { Card } from "../cards/spanishDeck";
import TableResultCards from "./TableResultCards";
import Button from "../Button";
type Result = {
    players: { account: { name: string }; id: string; count: number }[];
    self: string;
    host: string;
    winner: string | null;
    remainingHands?: Card[][];
};
export default function EmptyHandResults(props: {
    children: JSX.Element;
    view: Result;
    onRestart: () => void;
}) {
    const winner = () =>
        props.view.players.find(player => player.id === props.view.winner);
    return (
        <section class="table-results empty-hand-results table-result-enter">
            <div class="table-result-heading table-result-highlight">
                <div role="status">
                    <h2>Victoria de {winner()?.account.name}</h2>
                    <p>Ha colocado todas sus cartas.</p>
                </div>
                <AnimatedOverlay
                    animation={
                        props.view.self === props.view.winner
                            ? victoryFireworks
                            : defeatStamps
                    }
                />
                <Show
                    when={props.view.self === props.view.host}
                    fallback={<p>El anfitrión puede iniciar otro juego.</p>}
                >
                    <Button onClick={props.onRestart}>
                        Iniciar nuevo juego
                    </Button>
                </Show>
            </div>
            {props.children}
            <Show when={props.view.remainingHands}>
                {hands => (
                    <TableResultHands title="Cartas restantes">
                        <For each={props.view.players}>
                            {(player, index) => (
                                <section class="table-hand-result">
                                    <h4>{player.account.name}</h4>
                                    <Show
                                        when={player.count}
                                        fallback={<p>Sin cartas</p>}
                                    >
                                        <TableResultCards
                                            cards={hands()[index()]}
                                        />
                                    </Show>
                                </section>
                            )}
                        </For>
                    </TableResultHands>
                )}
            </Show>
        </section>
    );
}
