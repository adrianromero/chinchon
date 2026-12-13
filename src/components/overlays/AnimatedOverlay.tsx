// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, createSignal, onCleanup, onMount, Show } from "solid-js";
import { Portal } from "solid-js/web";
import Button from "../Button";
import "./AnimatedOverlay.css";

export type OverlaySize = { width: number; height: number };
type OverlayFrame = OverlaySize & { elapsed: number; delta: number };
type PlaybackLabels = { enable: string; disable: string };

export type OverlayAnimation = {
    id: string;
    create: (context: CanvasRenderingContext2D) => {
        draw: (frame: OverlayFrame) => void;
        reset: () => void;
        drawStill?: (size: OverlaySize) => void;
    };
    controls?: { animated: PlaybackLabels; still?: PlaybackLabels };
};

function OverlayPlayback(props: { animation: OverlayAnimation }) {
    const [available, setAvailable] = createSignal(false);
    const [enabled, setEnabled] = createSignal(false);
    const [reducedMotion, setReducedMotion] = createSignal(false);
    const labels = () =>
        reducedMotion()
            ? props.animation.controls?.still
            : props.animation.controls?.animated;

    function setup(canvas: HTMLCanvasElement) {
        const drawingContext = canvas.getContext("2d");
        if (!drawingContext) return;
        const context = drawingContext;

        const animation = props.animation.create(context);
        const preference = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        );
        let size: OverlaySize = { width: 0, height: 0 };
        let request: number | undefined;
        let startedAt: number | undefined;
        let previousTime: number | undefined;

        function clear() {
            context.clearRect(0, 0, size.width, size.height);
        }

        function draw(time: number) {
            startedAt ??= time;
            clear();
            context.save();
            animation.draw({
                ...size,
                elapsed: time - startedAt,
                delta: time - (previousTime ?? time),
            });
            context.restore();
            previousTime = time;
            request = requestAnimationFrame(draw);
        }

        function stop() {
            if (request !== undefined) cancelAnimationFrame(request);
            request = undefined;
            startedAt = undefined;
            previousTime = undefined;
            animation.reset();
            clear();
        }

        function drawStill() {
            clear();
            context.save();
            animation.drawStill?.(size);
            context.restore();
        }

        function updatePlayback() {
            stop();
            if (!enabled() || document.hidden) return;
            if (reducedMotion()) drawStill();
            else request = requestAnimationFrame(draw);
        }

        function resize() {
            const { width, height } = canvas.getBoundingClientRect();
            const scale = Math.min(window.devicePixelRatio || 1, 2);
            size = { width, height };
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
            context.setTransform(scale, 0, 0, scale, 0, 0);
            if (reducedMotion() && enabled() && !document.hidden) drawStill();
            else animation.reset();
        }

        function updateMotionPreference() {
            setReducedMotion(preference.matches);
            setEnabled(!preference.matches);
        }

        resize();
        updateMotionPreference();
        setAvailable(true);
        createEffect(updatePlayback);
        preference.addEventListener("change", updateMotionPreference);
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", updatePlayback);
        onCleanup(() => {
            stop();
            preference.removeEventListener("change", updateMotionPreference);
            window.removeEventListener("resize", resize);
            document.removeEventListener("visibilitychange", updatePlayback);
        });
    }

    return (
        <>
            <Portal>
                <canvas
                    class="animated-overlay"
                    data-overlay={props.animation.id}
                    aria-hidden="true"
                    ref={canvas => onMount(() => setup(canvas))}
                />
            </Portal>
            <Show when={available() && labels()}>
                {text => (
                    <Button
                        variant="secondary"
                        compact
                        onClick={() => setEnabled(value => !value)}
                    >
                        {enabled() ? text().disable : text().enable}
                    </Button>
                )}
            </Show>
        </>
    );
}

export default function AnimatedOverlay(props: {
    animation: OverlayAnimation;
}) {
    return (
        <Show when={props.animation} keyed>
            {animation => <OverlayPlayback animation={animation} />}
        </Show>
    );
}
