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
import TableFelt from "./TableFelt";
import TableCardFlight from "./TableCardFlight";
import TableResultCards from "./TableResultCards";
import AnimatedOverlay from "../overlays/AnimatedOverlay";
import { victoryFireworks } from "../overlays/victoryFireworks";
import { defeatStamps } from "../overlays/defeatStamps";
import { cardKey, createTableMotion, handAnchor } from "./tableMotion";
import { seriesGames, type Card, type View } from "./cinquillo/model";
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

function SeriesHandResults(props: {
    players: View["players"];
    hands: Card[][];
}) {
    return (
        <section
            class="series-result-hands table-result-enter"
            aria-labelledby="series-result-hands"
        >
            <h3 id="series-result-hands">Cartas restantes</h3>
            <div class="table-result-hands">
                <For each={props.players}>
                    {(player, index) => (
                        <section class="table-hand-result">
                            <h4>{player.account.name}</h4>
                            <Show
                                when={player.count}
                                fallback={<p>Sin cartas</p>}
                            >
                                <TableResultCards
                                    cards={props.hands[index()]}
                                />
                            </Show>
                        </section>
                    )}
                </For>
            </div>
        </section>
    );
}

export default function SeriesTable(props: { navigateBack: () => void }) {
    const { playerMessage, playerDispatch, networkNotice } = useCommPlayer();
    const received = createMemo(() => parseSeriesView(playerMessage().payload));
    const motion = createTableMotion(received, networkNotice, seriesTransition);
    const { view } = motion;
    const hand = createMemo(() =>
        (view()?.hand ?? []).map(card => cardsByKey.get(cardKey(card))!),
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
                                    when={!motion.settling() && game().winner}
                                >
                                    {winner => (
                                        <section class="table-result-heading table-result-enter table-result-highlight">
                                            <div role="status">
                                                <h2>
                                                    Victoria de {name(winner())}
                                                </h2>
                                                <p>
                                                    Ha colocado todas sus
                                                    cartas.
                                                </p>
                                            </div>
                                            <AnimatedOverlay
                                                animation={
                                                    game().self === winner()
                                                        ? victoryFireworks
                                                        : defeatStamps
                                                }
                                            />
                                            <Show
                                                when={
                                                    game().self === game().host
                                                }
                                                fallback={
                                                    <p>
                                                        El anfitrión puede
                                                        iniciar otro juego.
                                                    </p>
                                                }
                                            >
                                                <Button
                                                    onClick={() =>
                                                        playerDispatch({
                                                            type: "newGame",
                                                            revision:
                                                                game().revision,
                                                        })
                                                    }
                                                >
                                                    Iniciar nuevo juego
                                                </Button>
                                            </Show>
                                        </section>
                                    )}
                                </Show>
                                <Show
                                    when={
                                        !motion.settling() &&
                                        game().remainingHands
                                    }
                                >
                                    {hands => (
                                        <SeriesHandResults
                                            players={game().players}
                                            hands={hands()}
                                        />
                                    )}
                                </Show>
                                <TableFelt
                                    player={
                                        game().winner && !motion.settling()
                                            ? undefined
                                            : game().current
                                    }
                                    turnText={
                                        passed()
                                            ? `${turnText()} · ${name(passed()!)} pasa`
                                            : turnText()
                                    }
                                >
                                    <ul
                                        class="cinquillo-series"
                                        aria-label="Series por palo"
                                    >
                                        <For each={suits}>
                                            {suit => {
                                                const run = () =>
                                                    game().series[suit];
                                                const extremes = () => {
                                                    const cards = run();
                                                    return cards.length < 2
                                                        ? cards
                                                        : [
                                                              cards[0],
                                                              cards[
                                                                  cards.length -
                                                                      1
                                                              ],
                                                          ];
                                                };
                                                return (
                                                    <li>
                                                        <h2>
                                                            {suitLabels[suit]}
                                                        </h2>
                                                        <Show
                                                            when={run().length}
                                                            fallback={
                                                                <span class="cinquillo-unopened">
                                                                    Sin abrir
                                                                </span>
                                                            }
                                                        >
                                                            <div class="cinquillo-extremes">
                                                                <For
                                                                    each={extremes()}
                                                                >
                                                                    {(
                                                                        rank,
                                                                        position,
                                                                    ) => {
                                                                        const anchor =
                                                                            seriesAnchor(
                                                                                {
                                                                                    suit,
                                                                                    rank,
                                                                                },
                                                                            );
                                                                        return (
                                                                            <>
                                                                                <Show
                                                                                    when={
                                                                                        position() ===
                                                                                        1
                                                                                    }
                                                                                >
                                                                                    <span aria-hidden="true">
                                                                                        –
                                                                                    </span>
                                                                                </Show>
                                                                                <div
                                                                                    class="cinquillo-extreme"
                                                                                    data-motion-anchor={
                                                                                        anchor
                                                                                    }
                                                                                    data-motion-shift="series"
                                                                                    classList={{
                                                                                        "table-card-in-flight":
                                                                                            motion.arriving(
                                                                                                anchor,
                                                                                            ),
                                                                                    }}
                                                                                >
                                                                                    <PlayingCard
                                                                                        suit={
                                                                                            suit
                                                                                        }
                                                                                        rank={
                                                                                            rank
                                                                                        }
                                                                                    />
                                                                                </div>
                                                                            </>
                                                                        );
                                                                    }}
                                                                </For>
                                                            </div>
                                                        </Show>
                                                    </li>
                                                );
                                            }}
                                        </For>
                                    </ul>
                                </TableFelt>
                                <Show
                                    when={
                                        !game().winner ||
                                        (motion.settling() && !!hand().length)
                                    }
                                >
                                    <section class="table-hand">
                                        <header>
                                            <h2>Tu mano</h2>
                                        </header>
                                        <div
                                            class="table-hand-cards"
                                            classList={{
                                                "table-hand-dealing":
                                                    motion.dealing(),
                                            }}
                                        >
                                            <For each={hand()}>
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
                                                                cardKey(card),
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
                                                                game().revision,
                                                        })
                                                    }
                                                >
                                                    Pasar
                                                </Button>
                                            </div>
                                        </Show>
                                    </section>
                                </Show>
                            </>
                        );
                    }}
                </Show>
            </div>
        </GameContainer>
    );
}
