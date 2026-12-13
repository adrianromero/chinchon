// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import {
    batch,
    createEffect,
    createSignal,
    on,
    onCleanup,
    onMount,
    type Accessor,
} from "solid-js";
import type { Card } from "../cards/spanishDeck";
import "./TableMotion.css";

export const cardKey = (card: Card) =>
    card.joker ? `joker-${card.joker}` : `${card.suit}-${card.rank}`;
export const handAnchor = (card: Card) => `hand:${cardKey(card)}`;
export const avatarAnchor = (player: string) => `avatar:${player}`;

type ShiftGroup = "hand" | "series";
type FlightProfile = "between-cards" | "from-avatar" | "to-avatar" | "to-hand";

type Travel = {
    from: string;
    to: string;
    card: Card | null;
    profile: FlightProfile;
    angle?: number;
    flip?: boolean;
    shift: ShiftGroup[];
    beforeResult?: boolean;
};

export type TableTransition = { deal?: boolean; travel?: Travel };

type Anchor = { x: number; y: number; width: number };
export type CardFlight = {
    card: Card | null;
    profile: FlightProfile;
    angle?: number;
    flip?: boolean;
    origin: Anchor;
    destination: Anchor;
};

function measureAnchor(
    element: HTMLElement | null | undefined,
): Anchor | undefined {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: element.offsetWidth,
    };
}

function shiftElements(table: HTMLElement, groups: ShiftGroup[]) {
    return groups.flatMap(group =>
        Array.from(
            table.querySelectorAll<HTMLElement>(
                `[data-motion-shift="${group}"][data-motion-anchor]`,
            ),
        ),
    );
}

function measureCards(cards: HTMLElement[]) {
    return new Map(
        cards.map(card => [
            card.dataset.motionAnchor,
            card.getBoundingClientRect(),
        ]),
    );
}

function moveCards(
    cards: HTMLElement[],
    before: ReturnType<typeof measureCards>,
) {
    for (const card of cards) card.classList.remove("table-card-shifting");
    const shifts = cards.map(card => {
        const previous = before.get(card.dataset.motionAnchor);
        const current = card.getBoundingClientRect();
        return {
            card,
            x: previous ? previous.left - current.left : 0,
            y: previous ? previous.top - current.top : 0,
        };
    });
    for (const { card, x, y } of shifts) {
        if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) continue;
        card.style.setProperty("--card-shift-x", x + "px");
        card.style.setProperty("--card-shift-y", y + "px");
        card.classList.add("table-card-shifting");
    }
}

type Revision = { kind: string; self: string; revision: number };

export function createTableMotion<
    View extends Revision,
    Plan extends TableTransition,
>(
    received: Accessor<View | null>,
    networkNotice: Accessor<string>,
    describe: (before: View | null, after: View) => Plan,
) {
    const initial = received();
    const [view, setView] = createSignal(initial);
    const [transition, setTransition] = createSignal<Plan>();
    const [flight, setFlight] = createSignal<CardFlight>();
    const [landing, setLanding] = createSignal<string>();
    const [settling, setSettling] = createSignal(false);
    const [dealing, setDealing] = createSignal(
        !!(initial && !networkNotice() && describe(null, initial).deal),
    );
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let root: HTMLElement | undefined;
    let animation = 0;
    const locate = (anchor: string) =>
        root?.querySelector<HTMLElement>(
            `[data-motion-anchor="${CSS.escape(anchor)}"]`,
        );

    function cancel() {
        animation++;
        batch(() => {
            setFlight(undefined);
            setLanding(undefined);
            setSettling(false);
        });
    }

    function finish(current: CardFlight) {
        if (current === flight()) cancel();
    }

    function updateMotionPreference() {
        cancel();
        setDealing(false);
    }

    function checkFlightPosition() {
        const current = flight();
        const target = landing();
        if (!current || !target) return;
        const anchor = measureAnchor(locate(target));
        if (
            !anchor ||
            Math.abs(anchor.x - current.destination.x) > 1 ||
            Math.abs(anchor.y - current.destination.y) > 1 ||
            anchor.width !== current.destination.width
        )
            cancel();
    }

    function checkVisibility() {
        if (document.hidden) cancel();
    }

    function canAnimate() {
        return root?.isConnected && !preference.matches && !document.hidden;
    }

    onMount(() => {
        preference.addEventListener("change", updateMotionPreference);
        window.addEventListener("resize", checkFlightPosition);
        window.addEventListener("scroll", checkFlightPosition, true);
        document.addEventListener("visibilitychange", checkVisibility);
        onCleanup(() => {
            animation++;
            preference.removeEventListener("change", updateMotionPreference);
            window.removeEventListener("resize", checkFlightPosition);
            window.removeEventListener("scroll", checkFlightPosition, true);
            document.removeEventListener("visibilitychange", checkVisibility);
        });
    });

    createEffect(
        on([received, networkNotice], ([next, notice], previous) => {
            const before = view();
            const sameViewer =
                next?.kind === before?.kind && next?.self === before?.self;
            if (
                next &&
                before &&
                sameViewer &&
                next.revision === before.revision
            ) {
                if (notice) {
                    cancel();
                    setTransition(undefined);
                    setDealing(false);
                }
                return;
            }

            const contiguous = before
                ? sameViewer && next?.revision === before.revision + 1
                : next?.revision === 0;
            const plan =
                next && contiguous && !notice && !previous?.[1]
                    ? describe(before, next)
                    : undefined;
            const travel = plan?.travel;
            const animated = travel && canAnimate();
            const origin = animated
                ? measureAnchor(locate(travel.from))
                : undefined;
            const positions =
                animated && root
                    ? measureCards(shiftElements(root, travel.shift))
                    : undefined;

            batch(() => {
                cancel();
                setTransition(() => plan);
                setDealing(!!plan?.deal);
                setSettling(!!(origin && travel?.beforeResult));
                setView(() => next);
            });
            if (!travel || !origin) return;

            const revision = animation;
            queueMicrotask(() => {
                if (revision !== animation || !root?.isConnected) return;
                const destination = measureAnchor(locate(travel.to));
                if (positions)
                    moveCards(shiftElements(root, travel.shift), positions);
                if (!destination) {
                    cancel();
                    return;
                }
                batch(() => {
                    setLanding(travel.to);
                    setFlight({
                        card: travel.card,
                        profile: travel.profile,
                        flip: travel.flip,
                        angle: travel.angle,
                        origin,
                        destination,
                    });
                });
            });
        }),
    );

    function reorderHand(update: () => void) {
        const positions =
            canAnimate() && root
                ? measureCards(shiftElements(root, ["hand"]))
                : undefined;
        if (landing()?.startsWith("hand:")) cancel();
        setDealing(false);
        update();
        if (!positions) return;
        const revision = animation;
        queueMicrotask(() => {
            if (root?.isConnected && revision === animation)
                moveCards(shiftElements(root, ["hand"]), positions);
        });
    }

    return {
        view,
        transition,
        dealing,
        flight,
        settling,
        finish,
        reorderHand,
        arriving: (anchor: string) => landing() === anchor,
        attach: (element: HTMLElement) => {
            root = element;
        },
    };
}
