/*
Chinchón
Copyright (C) 2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import Button from "../Button";
import {
    For,
    Show,
    createEffect,
    createMemo,
    createSignal,
    on,
    untrack,
} from "solid-js";
import { Transition } from "solid-transition-group";
import { useCommPlayer } from "../../gamecomm/CommContextHooks";
import PlayingCard, { cardName } from "../cards/PlayingCard";
import { avatars } from "../gamenames/Account";
import {
    sameCard,
    suits,
    variants,
    type Card,
    type RoundHand,
    type TableView,
} from "./chinchon/model";
import GameContainer from "./GameContainer";
import TableCardFlight, { type CardFlight } from "./TableCardFlight";
import VictoryFireworks from "./VictoryFireworks";
import {
    cardKey,
    measureAnchor,
    measureHand,
    moveHand,
    tableMove,
    wantsTableMotion,
} from "./tableMotion";
import { deck, isRun } from "./chinchon/hands";
import { parseTableView } from "./chinchon/protocol";
import "./ChinchonTable.css";

const cardsByKey = new Map(deck("full").map(card => [cardKey(card), card]));
const cardLabel = (card: Card) =>
    card.joker ? `Comodín ${card.joker}` : cardName(card.suit, card.rank);
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
const playerName = (view: TableView, id: string | null) =>
    view.players.find(p => p.id === id)?.account.name ?? "Jugador";

function Scoreboard(props: { view: TableView }) {
    return (
        <ul class="table-scores" aria-label="Jugadores y puntuaciones">
            <For each={props.view.players.map(p => p.id)}>
                {id => {
                    const player = () =>
                        props.view.players.find(p => p.id === id)!;
                    const active = () =>
                        !props.view.result && props.view.current === id;
                    return (
                        <li
                            classList={{ "table-score-active": active() }}
                            aria-current={active() ? "step" : undefined}
                        >
                            <img
                                alt=""
                                data-player-avatar={id}
                                src={avatars[player().account.avatar]}
                                width="38"
                                height="38"
                            />
                            <div>
                                <span
                                    class="table-player-name"
                                    title={player().account.name}
                                >
                                    {player().account.name}
                                </span>
                                <span class="table-player-points">
                                    {player().score} pts
                                    {id === props.view.self ? " · Tú" : ""}
                                </span>
                                <Show when={player().eliminated}>
                                    <span class="table-player-points">
                                        Fuera de juego
                                    </span>
                                </Show>
                            </div>
                        </li>
                    );
                }}
            </For>
        </ul>
    );
}

function TurnLabel(props: { player: string; text: () => string }) {
    return (
        <div class="table-turn-label" role="status">
            <Transition
                name="table-turn-label"
                onBeforeExit={element =>
                    element.setAttribute("aria-hidden", "true")
                }
            >
                <Show when={props.player} keyed>
                    {player => {
                        const text = createMemo<string>(
                            previous =>
                                props.player === player
                                    ? props.text()
                                    : previous,
                            untrack(props.text),
                        );
                        return <strong>{text()}</strong>;
                    }}
                </Show>
            </Transition>
        </div>
    );
}

function ResultCards(props: { cards: Card[]; label: string }) {
    return (
        <div class="table-result-group">
            <span>{props.label}</span>
            <div class="table-result-cards">
                <For each={props.cards}>
                    {card => (
                        <div>
                            <PlayingCard {...card} />
                        </div>
                    )}
                </For>
            </div>
        </div>
    );
}

function HandResult(props: { view: TableView; hand: RoundHand }) {
    return (
        <section class="table-hand-result">
            <header>
                <h4>{playerName(props.view, props.hand.id)}</h4>
                <strong>{signed(props.hand.points)} pts</strong>
            </header>
            <div class="table-result-groups">
                <For each={props.hand.groups}>
                    {cards => (
                        <ResultCards
                            cards={cards}
                            label={
                                isRun(cards, props.view.variant)
                                    ? cards.length === 7 &&
                                      cards.every(card => !card.joker)
                                        ? "Chinchón"
                                        : "Escalera"
                                    : cards.length === 4
                                      ? "Cuarteto"
                                      : "Trío"
                            }
                        />
                    )}
                </For>
                <Show when={props.hand.loose.length}>
                    <ResultCards cards={props.hand.loose} label="Sueltas" />
                </Show>
            </div>
        </section>
    );
}

function Results(props: { view: TableView; onAdvance: () => void }) {
    const result = () => props.view.result!;
    const finished = () => props.view.phase === "finished";
    const winnerNames = () =>
        props.view.winners.map(id => playerName(props.view, id)).join(" y ");
    return (
        <section class="table-results">
            <div
                class="table-result-heading"
                classList={{
                    "table-result-highlight":
                        result().reason === "chinchon" || finished(),
                }}
            >
                <div role="status">
                    <Show when={finished()} fallback={<h2>Ronda cerrada</h2>}>
                        <h2>
                            {props.view.winners.length > 1
                                ? "Victoria compartida de"
                                : "Victoria de"}{" "}
                            {winnerNames()}
                        </h2>
                    </Show>
                    <p>
                        {result().reason === "limit"
                            ? "Se han completado los 80 turnos."
                            : result().reason === "chinchon"
                              ? `${playerName(props.view, result().closer)} ha hecho chinchón.`
                              : `${playerName(props.view, result().closer)} ha cerrado la ronda.`}
                    </p>
                </div>
                <Show
                    when={
                        finished() &&
                        props.view.winners.includes(props.view.self)
                    }
                >
                    <VictoryFireworks />
                </Show>
                <Show
                    when={props.view.host === props.view.self}
                    fallback={
                        <Show when={!finished()}>
                            <p>El anfitrión dará paso a la siguiente ronda.</p>
                        </Show>
                    }
                >
                    <Button onClick={props.onAdvance}>
                        {finished() ? "Iniciar nuevo juego" : "Siguiente ronda"}
                    </Button>
                </Show>
            </div>
            <h3 id="round-breakdown">Recuento de la ronda</h3>
            <div
                class="table-result-hands"
                role="region"
                aria-labelledby="round-breakdown"
                tabindex="0"
            >
                <For each={result().hands}>
                    {hand => <HandResult view={props.view} hand={hand} />}
                </For>
            </div>
        </section>
    );
}

export default function ChinchonTable(props: { navigateBack: () => void }) {
    const { playerMessage, playerDispatch } = useCommPlayer();
    const received = createMemo(() => parseTableView(playerMessage().payload));
    const [view, setView] = createSignal(received());
    const [flight, setFlight] = createSignal<CardFlight>();
    const [closing, setClosing] = createSignal(false);
    const [dealing, setDealing] = createSignal(view()?.revision === 0);
    function finishFlight(current: CardFlight) {
        if (flight() !== current) return;
        setFlight(undefined);
        setClosing(false);
    }
    let tableRoot!: HTMLDivElement;
    const pile = (from: "stock" | "discard") =>
        tableRoot?.querySelector<HTMLElement>(
            from === "stock" ? ".table-deck" : ".table-discard",
        );
    const avatar = (player: string) =>
        tableRoot?.querySelector<HTMLElement>(
            `[data-player-avatar="${CSS.escape(player)}"]`,
        );

    const handCard = (card: Card) =>
        tableRoot?.querySelector<HTMLElement>(
            `[data-card-key="${cardKey(card)}"]`,
        );

    createEffect(
        on(received, next => {
            const before = view();
            if (
                next &&
                before?.revision === next.revision &&
                before.self === next.self
            )
                return;

            const move = tableMove(before, next);
            const animate = move && wantsTableMotion();
            const oldHand =
                animate && move.local ? measureHand(tableRoot) : undefined;
            const origin = animate
                ? measureAnchor(
                      move.type === "draw"
                          ? pile(move.from)
                          : move.local
                            ? handCard(move.card)
                            : avatar(move.player),
                  )
                : undefined;
            setFlight(undefined);
            setClosing(!!(next?.result && origin));
            setDealing(
                next?.phase === "draw" &&
                    next.turn === 1 &&
                    (before
                        ? next.revision === before.revision + 1 &&
                          (next.round === before.round + 1 ||
                              (before.phase === "finished" && next.round === 1))
                        : next.revision === 0),
            );
            setView(next);
            if (!move || !origin) return;

            queueMicrotask(() => {
                if (!tableRoot.isConnected || view() !== next) return;
                const destination = measureAnchor(
                    move.type === "discard"
                        ? pile("discard")
                        : move.local && move.card
                          ? handCard(move.card)
                          : avatar(move.player),
                );
                if (oldHand) moveHand(tableRoot, oldHand);
                if (destination) setFlight({ move, origin, destination });
                else setClosing(false);
            });
        }),
    );
    const [selection, select] = createSignal<{
        revision: number;
        card: Card;
    }>();
    const [sortByRank, setSortByRank] = createSignal(false);

    const cards = createMemo(() =>
        (view()?.hand ?? [])
            .map(card => cardsByKey.get(cardKey(card))!)
            .sort((a, b) => {
                if (a.joker || b.joker) return (a.joker ?? 0) - (b.joker ?? 0);
                const suitOrder = suits.indexOf(a.suit) - suits.indexOf(b.suit);
                return sortByRank()
                    ? a.rank - b.rank || suitOrder
                    : suitOrder || a.rank - b.rank;
            }),
    );
    const incomingCard = (card: Card) => {
        const move = flight()?.move;
        return (
            move?.local &&
            move.type === "draw" &&
            move.card &&
            sameCard(card, move.card)
        );
    };
    function toggleSort() {
        const next = !sortByRank();
        const before = wantsTableMotion() ? measureHand(tableRoot) : undefined;
        const currentView = view();
        if (flight()?.move.local && flight()?.move.type === "draw")
            setFlight(undefined);
        setDealing(false);
        setSortByRank(next);
        if (!before) return;

        queueMicrotask(() => {
            if (
                tableRoot.isConnected &&
                view() === currentView &&
                sortByRank() === next
            )
                moveHand(tableRoot, before);
        });
    }

    const selected = () =>
        selection()?.revision === view()?.revision
            ? selection()?.card
            : undefined;
    const spectating = () =>
        view()?.players.some(
            player => player.id === view()?.self && player.eliminated,
        );
    const myTurn = () => view()?.current === view()?.self;
    const drawing = () => myTurn() && view()?.phase === "draw";
    const discarding = () => myTurn() && view()?.phase === "discard";
    // El motor añade el robo al final; la interfaz ordena una copia de la mano.
    const drawnFromStock = () =>
        discarding() && !view()?.forbidden ? view()?.hand.at(-1) : undefined;
    const canClose = () => {
        const card = selected();
        return card && view()?.closableDiscards.some(c => sameCard(c, card));
    };
    function draw(from: "stock" | "discard") {
        if (drawing())
            playerDispatch({ type: "draw", from, revision: view()!.revision });
    }
    function discard(close: boolean) {
        const card = selected();
        if (discarding() && card && (!close || canClose()))
            playerDispatch({
                type: "discard",
                card,
                close,
                revision: view()!.revision,
            });
    }
    const turnText = () => {
        const game = view()!;
        if (game.result) return "Ronda cerrada";
        if (!myTurn()) return `Turno de ${playerName(game, game.current)}`;
        if (drawing()) return "Tu turno · Roba una carta";
        return selected()
            ? `Has elegido ${cardLabel(selected()!).toLowerCase()}`
            : "Tu turno · Elige un descarte";
    };
    const table = (
        <div class="chinchon-table" ref={tableRoot}>
            <Show when={flight()} keyed>
                {current => (
                    <TableCardFlight
                        flight={current}
                        onFinish={() => finishFlight(current)}
                    />
                )}
            </Show>
            <Show
                when={view()}
                fallback={<p role="status">Esperando el reparto…</p>}
            >
                {game => (
                    <>
                        <p class="table-variant">
                            {variants[game().variant].label}
                        </p>
                        <Scoreboard view={game()} />
                        <Show
                            when={!game().result || closing()}
                            fallback={
                                <Results
                                    view={game()}
                                    onAdvance={() =>
                                        playerDispatch({
                                            type:
                                                game().phase === "finished"
                                                    ? "newGame"
                                                    : "nextRound",
                                            revision: game().revision,
                                        })
                                    }
                                />
                            }
                        >
                            <section class="table-felt" aria-label="Tapete">
                                <div class="table-turn">
                                    <TurnLabel
                                        player={game().current}
                                        text={turnText}
                                    />
                                    <div class="table-progress">
                                        <span>Ronda {game().round}</span>
                                        <span>Turno {game().turn}/80</span>
                                    </div>
                                </div>
                                <div class="table-piles">
                                    <button
                                        class="table-pile"
                                        aria-label="Robar del mazo"
                                        aria-description={`${game().stockCount} cartas`}
                                        disabled={!drawing()}
                                        onClick={() => draw("stock")}
                                    >
                                        <div class="table-deck">
                                            <Show when={game().stockCount}>
                                                <PlayingCard faceDown />
                                            </Show>
                                        </div>
                                        <span>
                                            Mazo <b>{game().stockCount}</b>
                                        </span>
                                    </button>
                                    <button
                                        class="table-pile"
                                        aria-label="Robar del descarte"
                                        aria-description={
                                            game().top
                                                ? cardLabel(game().top!)
                                                : "Vacío"
                                        }
                                        disabled={!drawing() || !game().top}
                                        onClick={() => draw("discard")}
                                    >
                                        <div class="table-discard">
                                            <Show when={game().top}>
                                                {top => (
                                                    <PlayingCard {...top()} />
                                                )}
                                            </Show>
                                        </div>
                                        <span>Descarte</span>
                                    </button>
                                </div>
                            </section>
                            <Show when={spectating()}>
                                <p class="table-hint">
                                    Has quedado fuera de juego. Puedes seguir
                                    viendo la partida.
                                </p>
                            </Show>
                            <section class="table-hand" hidden={spectating()}>
                                <header>
                                    <h2>Tu mano</h2>
                                    <Button
                                        variant="secondary"
                                        compact
                                        onClick={toggleSort}
                                    >
                                        {sortByRank()
                                            ? "Ordenar por palo"
                                            : "Ordenar por número"}
                                    </Button>
                                </header>
                                <div
                                    class="table-hand-cards"
                                    classList={{
                                        "table-hand-dealing": dealing(),
                                    }}
                                >
                                    <For each={cards()}>
                                        {(card, position) => {
                                            const chosen = () =>
                                                !!selected() &&
                                                sameCard(card, selected()!);
                                            const forbidden = () =>
                                                !!game().forbidden &&
                                                sameCard(
                                                    card,
                                                    game().forbidden!,
                                                );
                                            const newlyDrawn = () => {
                                                const drawn = drawnFromStock();
                                                return (
                                                    !!drawn &&
                                                    sameCard(card, drawn)
                                                );
                                            };
                                            return (
                                                <Button
                                                    variant="card"
                                                    class="table-card"
                                                    data-card-key={cardKey(
                                                        card,
                                                    )}
                                                    style={{
                                                        "--deal-position":
                                                            position(),
                                                    }}
                                                    aria-label={cardLabel(card)}
                                                    aria-description={
                                                        forbidden()
                                                            ? "Carta robada del descarte"
                                                            : newlyDrawn()
                                                              ? "Carta nueva del mazo"
                                                              : undefined
                                                    }
                                                    aria-pressed={chosen()}
                                                    classList={{
                                                        "table-card-in-flight":
                                                            !!incomingCard(
                                                                card,
                                                            ),
                                                        "table-card-chosen":
                                                            chosen(),
                                                        "table-card-forbidden":
                                                            forbidden(),
                                                        "table-card-new":
                                                            newlyDrawn(),
                                                    }}
                                                    disabled={
                                                        !discarding() ||
                                                        forbidden()
                                                    }
                                                    onClick={() =>
                                                        select({
                                                            revision:
                                                                game().revision,
                                                            card,
                                                        })
                                                    }
                                                >
                                                    <PlayingCard {...card} />
                                                </Button>
                                            );
                                        }}
                                    </For>
                                </div>
                                <Show when={discarding()}>
                                    <div class="table-actions">
                                        <Button
                                            disabled={!selected()}
                                            onClick={() => discard(false)}
                                        >
                                            Descartar
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            disabled={!canClose()}
                                            onClick={() => discard(true)}
                                        >
                                            Cerrar ronda
                                        </Button>
                                    </div>
                                    <Show
                                        when={
                                            game().closableDiscards.length > 0
                                        }
                                        fallback={
                                            <Show when={game().forbidden}>
                                                <p class="table-hint">
                                                    Conserva la carta que has
                                                    robado del descarte.
                                                </p>
                                            </Show>
                                        }
                                    >
                                        <p class="table-hint">
                                            Puedes cerrar descartando{" "}
                                            {game()
                                                .closableDiscards.map(c =>
                                                    cardLabel(c).toLowerCase(),
                                                )
                                                .join(" o ")}
                                            .
                                        </p>
                                    </Show>
                                </Show>
                            </section>
                        </Show>
                    </>
                )}
            </Show>
        </div>
    );
    return (
        <GameContainer
            navigateBack={props.navigateBack}
            title="Mesa de Chinchón"
        >
            {table}
        </GameContainer>
    );
}
