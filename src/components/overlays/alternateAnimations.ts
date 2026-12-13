// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { OverlayAnimation } from "./AnimatedOverlay";

type Draw = ReturnType<OverlayAnimation["create"]>["draw"];
const tau = 2 * Math.PI;
const unit = (value: number) => Math.max(0, Math.min(1, value));
const between = (min: number, max: number) => min + Math.random() * (max - min);

function timedAnimation(
    id: string,
    createDraw: (context: CanvasRenderingContext2D) => Draw,
): OverlayAnimation {
    return {
        id,
        create: context => ({ draw: createDraw(context), reset() {} }),
    };
}

function cardArt(context: CanvasRenderingContext2D, name: string) {
    const image = context.canvas.ownerDocument.createElement("img");
    image.src = `${import.meta.env.BASE_URL}images/cartas/${name}.webp`;
    return image;
}

export const goldRain = timedAnimation("gold-rain", context => {
    const art = cardArt(context, "motivos/moneda");
    const coins = Array.from({ length: 44 }, () => ({
        x: between(0.06, 0.94),
        offset: Math.random(),
        scale: between(0.42, 1),
        speed: between(2.4, 5),
        tilt: between(-0.75, 0.75),
        spin: between(1.5, 3.5),
    }));

    return ({ width, height, elapsed }) => {
        const seconds = elapsed / 1000;
        const maxSize = Math.min(Math.min(width, height) * 0.1, 66);
        for (const coin of coins) {
            const progress = (seconds / coin.speed + coin.offset) % 1;
            const size = maxSize * coin.scale;
            const y = progress * (height + size * 2) - size;
            const x =
                width * coin.x + Math.sin(progress * 7 + coin.spin) * size;
            const turn = Math.max(
                0.12,
                Math.abs(Math.cos((progress * coin.spin + coin.offset) * tau)),
            );
            context.save();
            context.translate(x, y);
            context.rotate(coin.tilt);
            context.scale(turn, 1);
            context.globalAlpha = 0.78;
            if (art.naturalWidth) {
                context.drawImage(art, -size / 2, -size / 2, size, size);
            } else {
                context.fillStyle = "#db9d31";
                context.beginPath();
                context.arc(0, 0, size / 2, 0, tau);
                context.fill();
            }
            context.restore();
        }
    };
});

function drawCard(
    context: CanvasRenderingContext2D,
    width: number,
    face?: HTMLImageElement,
) {
    const height = width * 1.54;
    const corner = width * 0.065;
    context.fillStyle = "#fff8e4";
    context.strokeStyle = "#544332";
    context.lineWidth = Math.max(1, width * 0.022);
    context.beginPath();
    context.roundRect(-width / 2, -height, width, height, corner);
    context.fill();
    context.stroke();

    if (face) {
        context.fillStyle = "#79501e";
        context.font = `bold ${width * 0.22}px Georgia`;
        context.fillText("1", -width * 0.39, -height * 0.77);
        if (face.naturalWidth)
            context.drawImage(
                face,
                -width * 0.43,
                -height * 0.72,
                width * 0.86,
                height * 0.65,
            );
        return;
    }

    context.fillStyle = "#495b70";
    context.beginPath();
    context.roundRect(
        -width * 0.42,
        -height * 0.94,
        width * 0.84,
        height * 0.88,
        corner,
    );
    context.fill();
    context.strokeStyle = "#c5ac7d";
    context.strokeRect(
        -width * 0.34,
        -height * 0.88,
        width * 0.68,
        height * 0.76,
    );
    context.beginPath();
    context.moveTo(0, -height * 0.74);
    context.lineTo(width * 0.23, -height / 2);
    context.lineTo(0, -height * 0.26);
    context.lineTo(-width * 0.23, -height / 2);
    context.closePath();
    context.stroke();
}

const fanPositions = [
    { x: 0.27, y: 0.42, tilt: -0.18 },
    { x: 0.7, y: 0.7, tilt: 0.2 },
];

export const acesFan = timedAnimation("aces-fan", context => {
    const cards = ["bastos", "copas", "espadas", "oros"].map(suit =>
        cardArt(context, `${suit}-1`),
    );

    return ({ width, height, elapsed }) => {
        const size = Math.min(width * 0.19, height * 0.26, 116);
        fanPositions.forEach((position, index) => {
            const time = (elapsed / 1000 + index * 1.7) % 3.4;
            const opening = 1 - (1 - unit(time / 0.65)) ** 3;
            const opacity = unit(time / 0.25) * unit((3.05 - time) / 0.7);
            context.save();
            context.globalAlpha = opacity;
            context.translate(width * position.x, height * position.y);
            context.rotate(position.tilt);
            cards.forEach((card, cardIndex) => {
                context.save();
                context.rotate((cardIndex - 1.5) * 0.43 * opening);
                drawCard(context, size, card);
                context.restore();
            });
            context.restore();
        });
    };
});

const towerCards = [
    { x: -0.67, y: 0, tilt: 0.28 },
    { x: 0.03, y: 0, tilt: -0.28 },
    { x: -0.03, y: 0, tilt: 0.28 },
    { x: 0.67, y: 0, tilt: -0.28 },
    { x: -0.32, y: -1.05, tilt: 0.26 },
    { x: 0.32, y: -1.05, tilt: -0.26 },
];

export const fallingCards = timedAnimation("falling-cards", context => {
    const towers = [
        { x: 0.29, y: 0.48 },
        { x: 0.69, y: 0.75 },
    ];

    return ({ width, height, elapsed }) => {
        const size = Math.min(width * 0.13, height * 0.16, 76);
        towers.forEach((tower, towerIndex) => {
            const time = (elapsed / 1000 + towerIndex * 1.8) % 4;
            towerCards.forEach((card, cardIndex) => {
                const fall = Math.max(0, time - 0.85 - cardIndex * 0.075);
                const outward = card.tilt > 0 ? -1 : 1;
                context.save();
                context.globalAlpha =
                    unit(time / 0.32) * unit(1 - fall / 1.45) * 0.88;
                context.translate(
                    width * tower.x + size * (card.x + outward * fall * 0.8),
                    height * tower.y + size * (card.y + 2.45 * fall ** 2),
                );
                context.rotate(card.tilt + outward * fall * 2);
                drawCard(context, size);
                context.restore();
            });
        });
    };
});

export const rainstorm = timedAnimation("rainstorm", context => {
    const drops = Array.from({ length: 59 }, () => ({
        x: between(-0.12, 1.12),
        y: Math.random(),
        speed: between(0.5, 1.25),
        length: between(0.3, 1),
    }));
    const ripples = Array.from({ length: 10 }, () => ({
        x: between(0.08, 0.92),
        y: between(0.55, 0.94),
        offset: between(0, 2),
    }));

    return ({ width, height, elapsed }) => {
        const seconds = elapsed / 1000;
        const size = Math.min(width, height);
        context.strokeStyle = "#466881";
        context.lineWidth = 1.6;
        context.lineCap = "round";
        for (const drop of drops) {
            const progress = (drop.y + seconds * drop.speed) % 1;
            const x = width * drop.x - (progress - 0.5) * size * 0.18;
            const y = progress * height;
            const trail = size * drop.length * 0.063;
            context.globalAlpha =
                drop.length * 0.62 * Math.sin(progress * Math.PI);
            context.beginPath();
            context.moveTo(x, y);
            context.lineTo(x + trail * 0.35, y - trail);
            context.stroke();
        }
        for (const ripple of ripples) {
            const progress = ((seconds + ripple.offset) % 2) / 2;
            const radius = (0.012 + progress * 0.1) * size;
            context.globalAlpha = (1 - progress) ** 2 * 0.6;
            context.beginPath();
            context.ellipse(
                width * ripple.x,
                height * ripple.y,
                radius,
                radius * 0.27,
                0,
                0,
                tau,
            );
            context.stroke();
        }
    };
});
