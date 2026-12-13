// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { onCleanup, onMount, Show } from "solid-js";
import { Portal } from "solid-js/web";
import "./AnimatedOverlay.css";

export type OverlaySize = { width: number; height: number };
type OverlayFrame = OverlaySize & { elapsed: number; delta: number };

export type OverlayAnimation = {
    id: string;
    create: (context: CanvasRenderingContext2D) => {
        draw: (frame: OverlayFrame) => void;
        reset: () => void;
    };
};

function runOverlay(canvas: HTMLCanvasElement, effect: OverlayAnimation) {
    const drawingContext = canvas.getContext("2d");
    if (!drawingContext) return;
    const context = drawingContext;

    const animation = effect.create(context);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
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

    function updatePlayback() {
        if (preference.matches || document.hidden) {
            stop();
        } else if (request === undefined) {
            request = requestAnimationFrame(draw);
        }
    }

    function resize() {
        const { width, height } = canvas.getBoundingClientRect();
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        size = { width, height };
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        context.setTransform(scale, 0, 0, scale, 0, 0);
        animation.reset();
    }

    resize();
    updatePlayback();
    preference.addEventListener("change", updatePlayback);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", updatePlayback);
    onCleanup(() => {
        stop();
        preference.removeEventListener("change", updatePlayback);
        window.removeEventListener("resize", resize);
        document.removeEventListener("visibilitychange", updatePlayback);
    });
}

export default function AnimatedOverlay(props: {
    animation: OverlayAnimation;
}) {
    return (
        <Show when={props.animation} keyed>
            {animation => (
                <Portal>
                    <canvas
                        class="animated-overlay"
                        data-overlay={animation.id}
                        aria-hidden="true"
                        ref={canvas =>
                            onMount(() => runOverlay(canvas, animation))
                        }
                    />
                </Portal>
            )}
        </Show>
    );
}
