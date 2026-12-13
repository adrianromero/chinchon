// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { For, Show, createMemo } from "solid-js";
import { useCommPlayer } from "../../gamecomm/CommContextHooks";
import Button from "../Button";
import PlayingCard, { cardName } from "../cards/PlayingCard";
import { sameCard, suits } from "../cards/spanishDeck";
import GameContainer from "./GameContainer";
import TableRoster from "./TableRoster";
import TableFelt from "./TableFelt";
import { seriesGames } from "./cinquillo/model";
import { parseSeriesView } from "./cinquillo/protocol";
import "./ChinchonTable.css";
import "./CinquilloTable.css";

const suitLabels = {
    oros: "Oros",
    copas: "Copas",
    espadas: "Espadas",
    bastos: "Bastos",
};

export default function SeriesTable(props: { navigateBack: () => void }) {
    const { playerMessage, playerDispatch } = useCommPlayer();
    const view = createMemo(() => parseSeriesView(playerMessage().payload));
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
            <div class="chinchon-table cinquillo-table">
                <Show
                    when={view()}
                    fallback={<p role="status">Esperando el reparto…</p>}
                >
                    {game => {
                        const name = (id: string) =>
                            game().players.find(p => p.id === id)?.account.name;
                        const myTurn = () => game().self === game().current;
                        const turnText = () => {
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
                                    label="Jugadores y cartas restantes"
                                    details={id => (
                                        <span class="table-player-points">
                                            {
                                                game().players.find(
                                                    p => p.id === id,
                                                )?.count
                                            }{" "}
                                            cartas
                                            {id === game().self ? " · Tú" : ""}
                                        </span>
                                    )}
                                />
                                <Show when={game().winner}>
                                    {winner => (
                                        <section class="table-result-heading table-result-highlight">
                                            <div role="status">
                                                <h2>
                                                    Victoria de {name(winner())}
                                                </h2>
                                                <p>
                                                    Ha colocado todas sus
                                                    cartas.
                                                </p>
                                            </div>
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
                                <TableFelt
                                    player={
                                        game().winner
                                            ? undefined
                                            : game().current
                                    }
                                    turnText={turnText()}
                                >
                                    <ul
                                        class="cinquillo-series"
                                        aria-label="Series por palo"
                                    >
                                        <For each={suits}>
                                            {suit => {
                                                const run = () =>
                                                    game().series[suit];
                                                const low = () => run()[0];
                                                const high = () =>
                                                    run()[run().length - 1];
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
                                                                <PlayingCard
                                                                    suit={suit}
                                                                    rank={low()}
                                                                />
                                                                <Show
                                                                    when={
                                                                        low() !==
                                                                        high()
                                                                    }
                                                                >
                                                                    <span aria-hidden="true">
                                                                        –
                                                                    </span>
                                                                    <PlayingCard
                                                                        suit={
                                                                            suit
                                                                        }
                                                                        rank={high()}
                                                                    />
                                                                </Show>
                                                            </div>
                                                        </Show>
                                                    </li>
                                                );
                                            }}
                                        </For>
                                    </ul>
                                </TableFelt>
                                <Show when={!game().winner}>
                                    <section class="table-hand">
                                        <header>
                                            <h2>Tu mano</h2>
                                        </header>
                                        <div class="table-hand-cards">
                                            <For each={game().hand}>
                                                {card => (
                                                    <Button
                                                        variant="card"
                                                        class="table-card"
                                                        aria-label={cardName(
                                                            card.suit,
                                                            card.rank,
                                                        )}
                                                        disabled={
                                                            !game().playable.some(
                                                                legal =>
                                                                    sameCard(
                                                                        legal,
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
