// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { For, Show, createMemo, createSignal } from "solid-js";
import { Dynamic } from "solid-js/web";
import RotateCw from "lucide-solid/icons/rotate-cw";
import RotateCcw from "lucide-solid/icons/rotate-ccw";
import { useCommPlayer } from "../../gamecomm/CommContextHooks";
import Button from "../Button";
import PlayingCard from "../cards/PlayingCard";
import { pipLayout } from "../cards/pipLayout";
import { suits, type Card } from "../cards/spanishDeck";
import GameContainer from "./GameContainer";
import TableRoster from "./TableRoster";
import { createHandOrder, HandOrderButton } from "./TableHandOrder";
import TableFelt from "./TableFelt";
import TablePiles, { cardLabel } from "./TablePiles";
import TableCardFlight from "./TableCardFlight";
import EmptyHandResults from "./EmptyHandResults";
import TableResultCards from "./TableResultCards";
import { createTableMotion, handAnchor } from "./tableMotion";
import {
    canPlay,
    changesSuit,
    deckSize,
    variants,
    type Suit,
} from "./ultima/model";
import { parseView } from "./ultima/protocol";
import { ultimaTransition } from "./ultima/tableMotion";
import "./TableLayout.css";
import "./UltimaTable.css";

const suitLabels = {
    oros: "Oros",
    copas: "Copas",
    espadas: "Espadas",
    bastos: "Bastos",
};

function TableStatus(props: { direction: 1 | -1; suit: Suit }) {
    const clockwise = () => props.direction === 1;
    const motif = () => pipLayout(props.suit, 4)!.asset;

    return (
        <div class="ultima-status" aria-live="polite">
            <div class="ultima-status-row">
                <Dynamic
                    component={clockwise() ? RotateCw : RotateCcw}
                    class="ultima-direction"
                    aria-hidden="true"
                />
                <span>{clockwise() ? "Horario" : "Antihorario"}</span>
            </div>
            <div class="ultima-status-row">
                <span class="ultima-suit-icon">
                    <img
                        src={`${import.meta.env.BASE_URL}images/cartas/motivos/${motif()}.webp`}
                        alt=""
                    />
                </span>
                <strong>{suitLabels[props.suit]}</strong>
            </div>
        </div>
    );
}

function effect(card: Card) {
    if (changesSuit(card)) return "Elige el siguiente palo";
    if (card.rank === 1) return "Salta al siguiente jugador";
    if (card.rank === 2) return "El siguiente roba dos y pasa";
    if (card.rank === 11) return "Invierte el sentido";
}
function SuitPicker(props: { suit?: Suit; onSelect: (suit: Suit) => void }) {
    return (
        <div
            class="table-actions ultima-suits"
            role="group"
            aria-label="Elige el siguiente palo"
        >
            <For each={suits}>
                {suit => (
                    <Button
                        variant="card"
                        aria-label={suitLabels[suit]}
                        aria-pressed={props.suit === suit}
                        classList={{ "table-card-chosen": props.suit === suit }}
                        onClick={() => props.onSelect(suit)}
                    >
                        <PlayingCard suit={suit} rank={1} />
                    </Button>
                )}
            </For>
        </div>
    );
}

export default function UltimaTable(props: { navigateBack: () => void }) {
    const { playerMessage, playerDispatch, networkNotice } = useCommPlayer();
    const received = createMemo(() => parseView(playerMessage().payload));
    const motion = createTableMotion(received, networkNotice, ultimaTransition);
    const { view } = motion;
    const order = createHandOrder(() => view()?.hand ?? [], motion.reorderHand);
    const [choice, select] = createSignal<{
        revision: number;
        card: Card;
        suit?: Suit;
    }>();
    return (
        <GameContainer
            game="ultima"
            title="Última"
            logoSuffix={
                view() ? variants[view()!.variant].titleSuffix : undefined
            }
            navigateBack={props.navigateBack}
        >
            <div class="game-table ultima-table" ref={motion.attach}>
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
                        const player = (id: string) =>
                            game().players.find(p => p.id === id)!;
                        const mine = () =>
                            !game().winner && game().current === game().self;
                        const selected = () =>
                            choice()?.revision === game().revision
                                ? choice()
                                : undefined;
                        const playable = (card: Card) =>
                            mine() &&
                            !game().penalty &&
                            canPlay(card, game().top, game().suit);
                        const canConfirm = () => {
                            const pick = selected();
                            return (
                                !!pick &&
                                playable(pick.card) &&
                                (!changesSuit(pick.card) || !!pick.suit)
                            );
                        };
                        const play = () => {
                            const pick = selected();
                            if (pick && canConfirm())
                                playerDispatch({ type: "play", ...pick });
                        };
                        const draw = () =>
                            mine() && !game().hand.some(playable);
                        const available = () =>
                            deckSize(game().variant) -
                            1 -
                            game().players.reduce((n, p) => n + p.count, 0);
                        const drawText = () =>
                            !available()
                                ? "Pasar"
                                : game().penalty && available() >= 2
                                  ? "Robar 2 y pasar"
                                  : "Robar una carta";
                        const take = () =>
                            playerDispatch({
                                type: "draw",
                                revision: game().revision,
                            });
                        const turn = () => {
                            if (game().winner) return "Última carta";
                            if (!mine())
                                return (
                                    "Turno de " +
                                    player(game().current).account.name
                                );
                            if (game().penalty)
                                return "Tu turno · " + drawText();
                            if (draw()) return "Tu turno · No tienes jugada";
                            return (
                                "Tu turno · " +
                                ((selected() && effect(selected()!.card)) ||
                                    "Elige una carta")
                            );
                        };
                        const Hand = () => (
                            <section class="table-hand">
                                <header>
                                    <div>
                                        <h2>Tu mano</h2>
                                        <Show
                                            when={
                                                mine() &&
                                                game().hand.length === 2 &&
                                                !draw()
                                            }
                                        >
                                            <strong>¡Avisa al jugar!</strong>
                                        </Show>
                                    </div>
                                    <HandOrderButton order={order} />
                                </header>
                                <div
                                    class="table-hand-cards"
                                    classList={{
                                        "table-hand-dealing": motion.dealing(),
                                    }}
                                >
                                    <For each={order.cards()}>
                                        {(card, index) => {
                                            const chosen = () =>
                                                selected()?.card === card;
                                            return (
                                                <Button
                                                    variant="card"
                                                    class="table-card"
                                                    data-motion-anchor={handAnchor(
                                                        card,
                                                    )}
                                                    data-motion-shift="hand"
                                                    style={{
                                                        "--deal-position":
                                                            index(),
                                                    }}
                                                    aria-label={
                                                        cardLabel(card) +
                                                        (game().variant ===
                                                        "double"
                                                            ? ", baraja " +
                                                              (card.deck + 1)
                                                            : "")
                                                    }
                                                    aria-description={effect(
                                                        card,
                                                    )}
                                                    aria-pressed={chosen()}
                                                    classList={{
                                                        "table-card-chosen":
                                                            chosen(),
                                                        "table-card-in-flight":
                                                            motion.arriving(
                                                                handAnchor(
                                                                    card,
                                                                ),
                                                            ),
                                                        "ultima-blocked":
                                                            mine() &&
                                                            !playable(card),
                                                    }}
                                                    disabled={!playable(card)}
                                                    onClick={() => {
                                                        if (chosen()) return;
                                                        select({
                                                            revision:
                                                                game().revision,
                                                            card,
                                                        });
                                                    }}
                                                >
                                                    <PlayingCard {...card} />
                                                </Button>
                                            );
                                        }}
                                    </For>
                                </div>
                                <Show when={mine()}>
                                    <Show when={selected()}>
                                        {pick => (
                                            <Show
                                                when={changesSuit(pick().card)}
                                            >
                                                <SuitPicker
                                                    suit={pick().suit}
                                                    onSelect={suit =>
                                                        select({
                                                            ...pick(),
                                                            suit,
                                                        })
                                                    }
                                                />
                                            </Show>
                                        )}
                                    </Show>
                                    <div class="table-actions">
                                        <Button
                                            disabled={!canConfirm()}
                                            onClick={play}
                                        >
                                            {game().hand.length === 2
                                                ? "Jugar y decir «¡Última!»"
                                                : "Jugar Carta"}
                                        </Button>
                                        <Show when={draw()}>
                                            <Button onClick={take}>
                                                {drawText()}
                                            </Button>
                                        </Show>
                                    </div>
                                </Show>
                            </section>
                        );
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
                                            {player(id).count === 1
                                                ? "¡Última!"
                                                : player(id).count + " cartas"}
                                        </span>
                                    )}
                                />
                                <Show
                                    when={!game().winner || motion.settling()}
                                    fallback={
                                        <EmptyHandResults
                                            view={game()}
                                            onRestart={() =>
                                                playerDispatch({
                                                    type: "newGame",
                                                    revision: game().revision,
                                                })
                                            }
                                        >
                                            <div class="table-hand-result ultima-last">
                                                <strong>
                                                    Última carta jugada
                                                </strong>
                                                <TableResultCards
                                                    cards={[game().top]}
                                                />
                                            </div>
                                        </EmptyHandResults>
                                    }
                                >
                                    <TableFelt
                                        player={game().current}
                                        turnText={turn()}
                                        progress={
                                            <TableStatus
                                                direction={game().direction}
                                                suit={game().suit}
                                            />
                                        }
                                    >
                                        <TablePiles
                                            top={game().top}
                                            stockCount={game().stockCount}
                                            arriving={motion.arriving(
                                                "discard",
                                            )}
                                            onStock={
                                                draw() && available()
                                                    ? take
                                                    : undefined
                                            }
                                        />
                                    </TableFelt>
                                    <Hand />
                                </Show>
                            </>
                        );
                    }}
                </Show>
            </div>
        </GameContainer>
    );
}
