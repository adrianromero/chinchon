// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { readFile, mkdir } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { minimal2023Preset } from "@vite-pwa/assets-generator/config";
import { instructions } from "@vite-pwa/assets-generator/api/instructions";
import { generateAssets } from "@vite-pwa/assets-generator/api/generate-assets";

const source = new URL("../assets/design/chinchon-icon.png", import.meta.url);
const output = process.argv[2]
    ? resolve(process.argv[2])
    : fileURLToPath(new URL("../public/", import.meta.url));

const instruction = await instructions({
    imageResolver: () => readFile(source),
    imageName: fileURLToPath(source),
    preset: {
        ...minimal2023Preset,
        apple: { ...minimal2023Preset.apple, padding: 0.06 },
    },
    htmlLinks: { xhtml: false, includeId: false },
    basePath: "/",
    resolveSvgName: name => basename(name),
});

await mkdir(output, { recursive: true });
await generateAssets(instruction, true, output);
console.log(`Iconos PWA generados en ${output}`);
