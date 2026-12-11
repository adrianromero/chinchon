// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createEffect, createSignal, onCleanup, onMount, Show } from "solid-js";
import { Portal } from "solid-js/web";
import Button from "../Button";

const colors = [
    "#d52672",
    "#b57900",
    "#007db6",
    "#8440dd",
    "#188146",
    "#d03e31",
    "#246ad3",
    "#898000",
    "#b13aba",
    "#008779",
    "#c7601b",
    "#c325a0",
];
const positions = [
    [0.16, 0.19],
    [0.83, 0.77],
    [0.5, 0.47],
    [0.84, 0.19],
    [0.16, 0.79],
    [0.48, 0.16],
    [0.83, 0.48],
    [0.47, 0.83],
    [0.15, 0.48],
];

type Rocket = {
    startX: number;
    startY: number;
    x: number;
    y: number;
    baseColor: number;
    opacityScale: number;
    duration: number;
    age: number;
};

type Particle = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    age: number;
    lifetime: number;
    opacity: number;
    trail: number;
    width: number;
};

export default function VictoryFireworks() {
    const [available, setAvailable] = createSignal(false);
    const [enabled, setEnabled] = createSignal(false);

    function setup(canvas: HTMLCanvasElement) {
        const drawingContext = canvas.getContext("2d");
        if (!drawingContext) return;
        const context = drawingContext;

        const motionPreference = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        );
        let particles: Particle[] = [];
        let rockets: Rocket[] = [];
        let frame: number | null = null;
        let nextLaunch = 0;
        let previousTime: number | null = null;
        let launchIndex = 0;
        let width = 0;
        let height = 0;

        function resize() {
            const bounds = canvas.getBoundingClientRect();
            const scale = Math.min(window.devicePixelRatio || 1, 2);
            width = bounds.width;
            height = bounds.height;
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
            context.setTransform(scale, 0, 0, scale, 0, 0);
            particles = [];
            rockets = [];
        }

        function launch() {
            const [column, row] = positions[launchIndex % positions.length];
            const left = column + (Math.random() - 0.5) * 0.25;
            const top = row + (Math.random() - 0.5) * 0.25;
            const startX = Math.min(
                0.98,
                Math.max(0.02, left + (Math.random() - 0.5) * 0.48),
            );
            rockets.push({
                startX: width * startX,
                startY: height + 8,
                x: width * left,
                y: height * top,
                baseColor: launchIndex++ % colors.length,
                opacityScale: left > 0.35 && left < 0.65 ? 0.78 : 1,
                duration: 0.26 + (1 - top) * (0.49 + Math.random() * 0.28),
                age: 0,
            });
        }

        function rocketPosition(rocket: Rocket, progress: number) {
            const ease = progress * (1.55 - 0.55 * progress);
            return [
                rocket.startX + (rocket.x - rocket.startX) * progress,
                rocket.startY + (rocket.y - rocket.startY) * ease,
            ];
        }

        function drawRocket(rocket: Rocket, dt: number) {
            rocket.age += dt;
            if (rocket.age >= rocket.duration) {
                burst(rocket);
                return false;
            }

            const progress = rocket.age / rocket.duration;
            const [x, y] = rocketPosition(rocket, progress);
            const [tailX, tailY] = rocketPosition(
                rocket,
                Math.max(0, progress - 0.095 / rocket.duration),
            );
            const trail = context.createLinearGradient(tailX, tailY, x, y);
            trail.addColorStop(0, "transparent");
            trail.addColorStop(1, colors[rocket.baseColor]);
            context.globalAlpha = 0.68 * rocket.opacityScale;
            context.strokeStyle = trail;
            context.lineWidth = 2.2;
            context.beginPath();
            context.moveTo(tailX, tailY);
            context.lineTo(x, y);
            context.stroke();
            return true;
        }

        function burst({ x, y, baseColor, opacityScale }: Rocket) {
            const size = Math.min(width, height);
            const count = size < 600 ? 40 : 64;
            const speedScale = Math.min(size, 1100);
            const rotation = Math.random() * Math.PI * 2;

            for (let index = 0; index < count; index++) {
                const angle = rotation + (Math.PI * 2 * index) / count;
                const speed = (0.13 + Math.random() * 0.36) * speedScale;
                const color =
                    colors[(baseColor + (index % 4) * 3) % colors.length];
                particles.push({
                    x,
                    y,
                    color,
                    age: 0,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    lifetime: 1.35 + Math.random() * 0.95,
                    opacity: opacityScale * (0.34 + Math.random() * 0.35),
                    trail: 0.045 + Math.random() * 0.05,
                    width: 1.15 + Math.random() * 0.95,
                });
            }
        }

        function draw(time: number) {
            const dt =
                previousTime === null
                    ? 0
                    : Math.min((time - previousTime) / 1000, 0.04);
            previousTime = time;
            if (time >= nextLaunch) {
                launch();
                nextLaunch = time + 270 + Math.random() * 210;
            }

            context.clearRect(0, 0, width, height);
            context.lineCap = "round";
            rockets = rockets.filter(rocket => drawRocket(rocket, dt));

            const drag = Math.exp(-1.25 * dt);
            particles = particles.filter(particle => {
                particle.age += dt;
                if (particle.age >= particle.lifetime) return false;

                particle.vx *= drag;
                particle.vy = particle.vy * drag + 37 * dt;
                particle.x += particle.vx * dt;
                particle.y += particle.vy * dt;

                const fade = Math.pow(
                    1 - particle.age / particle.lifetime,
                    1.35,
                );
                context.globalAlpha =
                    fade * particle.opacity * Math.min(1, particle.age * 12);
                context.strokeStyle = particle.color;
                context.lineWidth = particle.width;
                context.beginPath();
                context.moveTo(
                    particle.x - particle.vx * particle.trail,
                    particle.y - particle.vy * particle.trail,
                );
                context.lineTo(particle.x, particle.y);
                context.stroke();
                return true;
            });

            frame = requestAnimationFrame(draw);
        }

        function stop() {
            if (frame !== null) cancelAnimationFrame(frame);
            frame = null;
            previousTime = null;
            nextLaunch = 0;
            particles = [];
            rockets = [];
            context.clearRect(0, 0, width, height);
        }

        function updatePlayback() {
            if (enabled() && !document.hidden) {
                if (frame === null) frame = requestAnimationFrame(draw);
            } else {
                stop();
            }
        }

        function updateMotionPreference() {
            setEnabled(!motionPreference.matches);
        }

        resize();
        setAvailable(true);
        updateMotionPreference();
        createEffect(updatePlayback);
        motionPreference.addEventListener("change", updateMotionPreference);
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", updatePlayback);
        onCleanup(() => {
            stop();
            motionPreference.removeEventListener(
                "change",
                updateMotionPreference,
            );
            window.removeEventListener("resize", resize);
            document.removeEventListener("visibilitychange", updatePlayback);
        });
    }

    return (
        <>
            <Portal>
                <canvas
                    class="table-victory-fireworks"
                    aria-hidden="true"
                    ref={canvas => onMount(() => setup(canvas))}
                />
            </Portal>
            <Show when={available()}>
                <Button
                    variant="secondary"
                    compact
                    onClick={() => setEnabled(value => !value)}
                >
                    {enabled() ? "Pausar fuegos" : "Activar fuegos"}
                </Button>
            </Show>
        </>
    );
}
