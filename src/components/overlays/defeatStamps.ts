// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import type { OverlayAnimation, OverlaySize } from "./AnimatedOverlay";

const zones = [
    [0.78, 0.23],
    [0.24, 0.77],
    [0.23, 0.26],
    [0.75, 0.76],
    [0.5, 0.46],
    [0.76, 0.49],
    [0.48, 0.2],
    [0.24, 0.51],
    [0.5, 0.82],
];
const stampDesigns = [
    {
        label: "DERROTA",
        ink: "#a12530",
        frame: "double",
        fontSize: 64,
        textWidth: 332,
    },
    {
        label: "PERDISTE",
        ink: "#5e358e",
        frame: "oval",
        fontSize: 58,
        textWidth: 308,
    },
    {
        label: "PALIZA",
        ink: "#165a83",
        frame: "dashed",
        fontSize: 64,
        textWidth: 322,
    },
    {
        label: "PARDILLO",
        ink: "#9d4b14",
        frame: "ticket",
        fontSize: 58,
        textWidth: 320,
    },
    {
        label: "MELÓN",
        ink: "#0d6558",
        frame: "corners",
        fontSize: 62,
        textWidth: 330,
    },
    {
        label: "PAQUETE",
        ink: "#486725",
        frame: "capsule",
        fontSize: 59,
        textWidth: 316,
    },
    {
        label: "DESASTRE",
        ink: "#a02b66",
        frame: "octagon",
        fontSize: 57,
        textWidth: 310,
    },
    {
        label: "RIDÍCULO",
        ink: "#62523b",
        frame: "hexagon",
        fontSize: 55,
        textWidth: 306,
    },
] as const;
const stampWidth = 400;
const stampHeight = 134;
const lifetime = 2450;
const impactTime = 140;
const maxTilt = Math.PI / 9;

type StampDesign = (typeof stampDesigns)[number];
type Stamp = {
    left: number;
    top: number;
    size: number;
    angle: number;
    texture: HTMLCanvasElement;
    createdAt: number;
    opacity: number;
};

function random(min: number, max: number) {
    return min + Math.random() * (max - min);
}

function drawFrame(
    brush: CanvasRenderingContext2D,
    frame: StampDesign["frame"],
) {
    brush.lineWidth = 6;
    brush.lineJoin = "round";
    brush.beginPath();
    switch (frame) {
        case "double":
            brush.roundRect(16, 16, 368, 102, 9);
            brush.stroke();
            brush.lineWidth = 1.3;
            brush.beginPath();
            brush.roundRect(23, 23, 354, 88, 5);
            break;
        case "oval":
            brush.ellipse(200, 67, 182, 53, 0, 0, Math.PI * 2);
            break;
        case "dashed":
            brush.setLineDash([14, 8]);
            brush.roundRect(17, 16, 366, 102, 13);
            break;
        case "ticket":
            brush.moveTo(17, 16);
            brush.lineTo(383, 16);
            brush.lineTo(383, 54);
            brush.quadraticCurveTo(355, 67, 383, 80);
            brush.lineTo(383, 118);
            brush.lineTo(17, 118);
            brush.lineTo(17, 80);
            brush.quadraticCurveTo(45, 67, 17, 54);
            brush.closePath();
            break;
        case "corners":
            brush.moveTo(17, 47);
            brush.lineTo(17, 16);
            brush.lineTo(68, 16);
            brush.moveTo(332, 16);
            brush.lineTo(383, 16);
            brush.lineTo(383, 47);
            brush.moveTo(383, 87);
            brush.lineTo(383, 118);
            brush.lineTo(332, 118);
            brush.moveTo(68, 118);
            brush.lineTo(17, 118);
            brush.lineTo(17, 87);
            break;
        case "capsule":
            brush.roundRect(16, 17, 368, 100, 50);
            break;
        case "octagon":
            brush.moveTo(47, 16);
            brush.lineTo(353, 16);
            brush.lineTo(383, 46);
            brush.lineTo(383, 88);
            brush.lineTo(353, 118);
            brush.lineTo(47, 118);
            brush.lineTo(17, 88);
            brush.lineTo(17, 46);
            brush.closePath();
            break;
        case "hexagon":
            brush.moveTo(56, 16);
            brush.lineTo(344, 16);
            brush.lineTo(385, 67);
            brush.lineTo(344, 118);
            brush.lineTo(56, 118);
            brush.lineTo(15, 67);
            brush.closePath();
            break;
    }
    brush.stroke();
}

function makeTexture(
    document: Document,
    { label, ink, frame, fontSize, textWidth }: StampDesign,
) {
    const texture = document.createElement("canvas");
    texture.width = stampWidth * 2;
    texture.height = stampHeight * 2;
    const brush = texture.getContext("2d");
    if (!brush) return texture;
    brush.scale(2, 2);
    brush.strokeStyle = ink;
    brush.fillStyle = ink;
    drawFrame(brush, frame);

    brush.font = `900 ${fontSize}px system-ui, sans-serif`;
    brush.textAlign = "center";
    brush.textBaseline = "middle";
    brush.fillText(label, 200, 69, textWidth);

    for (let index = 0; index < 38; index++) {
        const x = random(10, 390);
        const edge = index % 2 === 0 ? 14 : 120;
        brush.globalAlpha = random(0.22, 0.58);
        brush.fillRect(x, edge + random(-9, 9), random(1, 4), random(1, 3));
    }

    brush.globalCompositeOperation = "destination-out";
    for (let index = 0; index < 1300; index++) {
        brush.globalAlpha = random(0.2, 0.84);
        brush.fillRect(
            random(9, 391),
            random(10, 124),
            random(0.7, 3),
            random(0.55, 1.8),
        );
    }
    return texture;
}

export const defeatStamps: OverlayAnimation = {
    id: "defeat-stamps",
    controls: {
        animated: { enable: "Activar sellos", disable: "Pausar sellos" },
        still: { enable: "Mostrar sellos", disable: "Limpiar sellos" },
    },
    create(context) {
        let textures: HTMLCanvasElement[] | undefined;
        let stamps: Stamp[] = [];
        let nextStamp = 0;
        let zoneIndex = 0;

        function getTextures() {
            return (textures ??= stampDesigns.map(design =>
                makeTexture(context.canvas.ownerDocument, design),
            ));
        }

        function createStamp(time: number): Stamp {
            const [column, row] = zones[zoneIndex % zones.length];
            const stamp = {
                left: column + random(-0.115, 0.115),
                top: row + random(-0.105, 0.105),
                size: random(0.46, 1),
                angle:
                    (random(3, 20) / 20) *
                    maxTilt *
                    (zoneIndex % 2 === 0 ? -1 : 1),
                texture: getTextures()[zoneIndex % stampDesigns.length],
                createdAt: time,
                opacity:
                    column === 0.5 && row === 0.46 ? 0.43 : random(0.56, 0.77),
            };
            zoneIndex++;
            return stamp;
        }

        function drawStamp(
            stamp: Stamp,
            age: number,
            { width, height }: OverlaySize,
        ) {
            const settledWidth =
                Math.min(width * 0.62, height * 0.92, 345) * stamp.size;
            const settledHeight = (settledWidth * stampHeight) / stampWidth;
            const impact = Math.min(1, age / impactTime);
            const scale = 1 + 0.2 * (1 - impact) ** 2;
            const cosine = Math.cos(stamp.angle);
            const sine = Math.abs(Math.sin(stamp.angle));
            const marginX =
                (scale * (cosine * settledWidth + sine * settledHeight)) / 2 +
                5;
            const marginY =
                (scale * (sine * settledWidth + cosine * settledHeight)) / 2 +
                5;
            const x =
                width > marginX * 2
                    ? Math.min(
                          width - marginX,
                          Math.max(marginX, width * stamp.left),
                      )
                    : width / 2;
            const y =
                height > marginY * 2
                    ? Math.min(
                          height - marginY,
                          Math.max(marginY, height * stamp.top),
                      )
                    : height / 2;
            const fade = Math.min(1, (lifetime - age) / 1120);

            context.save();
            context.translate(x, y);
            context.rotate(stamp.angle);
            context.scale(scale, scale);
            context.globalAlpha = stamp.opacity * Math.min(1, age / 70) * fade;
            context.drawImage(
                stamp.texture,
                -settledWidth / 2,
                -settledHeight / 2,
                settledWidth,
                settledHeight,
            );
            context.restore();
        }

        return {
            draw({ elapsed, ...size }) {
                if (elapsed >= nextStamp) {
                    stamps.push(createStamp(elapsed));
                    nextStamp = elapsed + random(440, 720);
                }
                stamps = stamps.filter(
                    stamp => elapsed - stamp.createdAt < lifetime,
                );
                for (const stamp of stamps)
                    drawStamp(stamp, elapsed - stamp.createdAt, size);
            },
            drawStill(size) {
                if (stamps.length === 0)
                    stamps = Array.from({ length: 3 }, () => createStamp(0));
                for (const stamp of stamps) drawStamp(stamp, impactTime, size);
            },
            reset() {
                stamps = [];
                nextStamp = 0;
            },
        };
    },
};
