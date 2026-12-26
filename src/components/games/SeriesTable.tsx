// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import {
    For,
    Show,
    createEffect,
    createMemo,
    createSignal,
    onCleanup,
} from "solid-js";
import { useCommPlayer } from "../../gamecomm/CommContextHooks";
import Button from "../Button";
import PlayingCard, { cardName } from "../cards/PlayingCard";
import { ranks, suitedDeck, suits } from "../cards/spanishDeck";
import GameContainer from "./GameContainer";
import TableRoster from "./TableRoster";
import { createHandOrder, HandOrderButton } from "./TableHandOrder";
import TableFelt from "./TableFelt";
import TableCardFlight from "./TableCardFlight";
import EmptyHandResults from "./EmptyHandResults";
import TableResultCards from "./TableResultCards";
import { cardKey, createTableMotion, handAnchor } from "./tableMotion";
import { seriesGames, type Series, type View } from "./cinquillo/model";
import { seriesAnchor, seriesTransition } from "./cinquillo/tableMotion";
import { parseSeriesView } from "./cinquillo/protocol";
import "./TableLayout.css";
import "./CinquilloTable.css";

const suitLabels = {
    oros: "Oros",
    copas: "Copas",
    espadas: "Espadas",
    bastos: "Bastos",
};

const cardsByKey = new Map(
    suitedDeck(ranks).map(card => [cardKey(card), card]),
);

function seriesExtremes(run: Series[keyof Series]) {
    return run.length < 2 ? run : [run[0], run[run.length - 1]];
}

function SeriesBoard(props: {
    series: Series;
    arriving: (anchor: string) => boolean;
}) {
    return (
        <ul class="cinquillo-series" aria-label="Series por palo">
            <For each={suits}>
                {suit => (
                    <li>
                        <h2>{suitLabels[suit]}</h2>
                        <Show
                            when={props.series[suit].length}
                            fallback={
                                <span class="cinquillo-unopened">
                                    Sin abrir
                                </span>
                            }
                        >
                            <div class="cinquillo-extremes">
                                <For each={seriesExtremes(props.series[suit])}>
                                    {(rank, position) => {
                                        const anchor = seriesAnchor({
                                            deck: 0,
                                            suit,
                                            rank,
                                        });
                                        return (
                                            <>
                                                <Show when={position() === 1}>
                                                    <span aria-hidden="true">
                                                        –
                                                    </span>
                                                </Show>
                                                <div
                                                    class="cinquillo-extreme"
                                                    data-motion-anchor={anchor}
                                                    data-motion-shift="series"
                                                    classList={{
                                                        "table-card-in-flight":
                                                            props.arriving(
                                                                anchor,
                                                            ),
                                                    }}
                                                >
                                                    <PlayingCard
                                                        suit={suit}
                                                        rank={rank}
                                                    />
                                                </div>
                                            </>
                                        );
                                    }}
                                </For>
                            </div>
                        </Show>
                    </li>
                )}
            </For>
        </ul>
    );
}

function SeriesResults(props: { view: View; onRestart: () => void }) {
    return (
        <EmptyHandResults {...props}>
            <ul
                class="table-hand-result series-result-board"
                aria-label="Cartas en la mesa"
            >
                <For each={suits}>
                    {suit => (
                        <li>
                            <strong>{suitLabels[suit]}</strong>
                            <Show
                                when={props.view.series[suit].length}
                                fallback={<span>Sin abrir</span>}
                            >
                                <TableResultCards
                                    cards={seriesExtremes(
                                        props.view.series[suit],
                                    ).map(rank => ({
                                        deck: 0 as const,
                                        suit,
                                        rank,
                                    }))}
                                />
                            </Show>
                        </li>
                    )}
                </For>
            </ul>
        </EmptyHandResults>
    );
}
export default function SeriesTable(props: { navigateBack: () => void }) {
    const { playerMessage, playerDispatch, networkNotice } = useCommPlayer();
    const received = createMemo(() => parseSeriesView(playerMessage().payload));
    const motion = createTableMotion(received, networkNotice, seriesTransition);
    const { view } = motion;
    const order = createHandOrder(
        () => (view()?.hand ?? []).map(card => cardsByKey.get(cardKey(card))!),
        motion.reorderHand,
    );
    const playable = createMemo(() => new Set(view()?.playable.map(cardKey)));
    const [passed, setPassed] = createSignal<string>();
    createEffect(() => {
        const player = motion.transition()?.passed;
        setPassed(player);
        if (!player) return;
        const timer = window.setTimeout(() => setPassed(undefined), 1500);
        onCleanup(() => window.clearTimeout(timer));
    });
    const rules = () => {
        const kind = view()?.kind;
        return kind ? seriesGames[kind] : undefined;
    };
    return (
        <GameContainer
            game={view()?.kind}
            title={rules()?.label ?? "Mesa"}
            navigateBack={props.navigateBack}
        >
            <div class="game-table cinquillo-table" ref={motion.attach}>
                <Show when={motion.flight()} keyed>
                    {flight => (
                        <TableCardFlight
                            flight={flight}
                            onFinish={motion.finish}
                        />
                    )}
                </Show>
                <Show
                    when={view()}
                    fallback={<p role="status">Esperando el reparto…</p>}
                >
                    {game => {
                        const name = (id: string) =>
                            game().players.find(p => p.id === id)?.account.name;
                        const myTurn = () => game().self === game().current;
                        const turnText = () => {
                            if (game().winner) return "Última carta";
                            if (!myTurn())
                                return `Turno de ${name(game().current)}`;
                            if (!game().series.oros.length)
                                return `Tu turno · Abre con el ${rules()?.openingName} de oros`;
                            if (!game().playable.length)
                                return "Tu turno · No tienes jugada";
                            return "Tu turno · Coloca una carta";
                        };
                        return (
                            <>
                                <TableRoster
                                    players={game().players}
                                    current={
                                        game().winner ? null : game().current
                                    }
                                    self={game().self}
                                    label="Jugadores y cartas restantes"
                                    details={id => (
                                        <span class="table-player-points">
                                            {
                                                game().players.find(
                                                    p => p.id === id,
                                                )?.count
                                            }{" "}
                                            cartas
                                        </span>
                                    )}
                                />
                                <Show
                                    when={!game().winner || motion.settling()}
                                    fallback={
                                        <SeriesResults
                                            view={game()}
                                            onRestart={() =>
                                                playerDispatch({
                                                    type: "newGame",
                                                    revision: game().revision,
                                                })
                                            }
                                        />
                                    }
                                >
                                    <TableFelt
                                        player={game().current}
                                        turnText={
                                            passed()
                                                ? `${turnText()} · ${name(passed()!)} pasa`
                                                : turnText()
                                        }
                                    >
                                        <SeriesBoard
                                            series={game().series}
                                            arriving={motion.arriving}
                                        />
                                    </TableFelt>
                                    <Show
                                        when={
                                            !game().winner ||
                                            order.cards().length
                                        }
                                    >
                                        <section class="table-hand">
                                            <header>
                                                <h2>Tu mano</h2>
                                                <HandOrderButton
                                                    order={order}
                                                />
                                            </header>
                                            <div
                                                class="table-hand-cards"
                                                classList={{
                                                    "table-hand-dealing":
                                                        motion.dealing(),
                                                }}
                                            >
                                                <For each={order.cards()}>
                                                    {(card, position) => (
                                                        <Button
                                                            variant="card"
                                                            class="table-card"
                                                            data-motion-anchor={handAnchor(
                                                                card,
                                                            )}
                                                            data-motion-shift="hand"
                                                            style={{
                                                                "--deal-position":
                                                                    position(),
                                                            }}
                                                            aria-label={cardName(
                                                                card.suit,
                                                                card.rank,
                                                            )}
                                                            disabled={
                                                                !playable().has(
                                                                    cardKey(
                                                                        card,
                                                                    ),
                                                                )
                                                            }
                                                            onClick={() =>
                                                                playerDispatch({
                                                                    type: "play",
                                                                    card,
                                                                    revision:
                                                                        game()
                                                                            .revision,
                                                                })
                                                            }
                                                        >
                                                            <PlayingCard
                                                                {...card}
                                                            />
                                                        </Button>
                                                    )}
                                                </For>
                                            </div>
                                            <Show
                                                when={
                                                    myTurn() &&
                                                    !game().playable.length
                                                }
                                            >
                                                <div class="table-actions">
                                                    <Button
                                                        onClick={() =>
                                                            playerDispatch({
                                                                type: "pass",
                                                                revision:
                                                                    game()
                                                                        .revision,
                                                            })
                                                        }
                                                    >
                                                        Pasar
                                                    </Button>
                                                </div>
                                            </Show>
                                        </section>
                                    </Show>
                                </Show>
                            </>
                        );
                    }}
                </Show>
            </div>
        </GameContainer>
    );
}
