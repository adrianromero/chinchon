// @vitest-environment node
// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { getManifest } from "workbox-build";

it("Workbox conserva rutas, exclusiones y hashes usando la versión corregida de glob", async () => {
    const root = await mkdtemp(join(tmpdir(), "chinchon-precache-"));
    try {
        await mkdir(join(root, "images"));
        await mkdir(join(root, "assets"));
        for (const name of [
            "index.html",
            "icon.png",
            "LICENSE.txt",
            "images/niño.png",
            "images/skip.png",
            "assets/app.js",
            "assets/style.css",
            "assets/unused.map",
        ]) {
            await writeFile(join(root, name), name);
        }
        const options = {
            globDirectory: root,
            globPatterns: ["**/*.{js,css,html,ico,png,ttf}"],
            globIgnores: ["**/skip.png"],
        };
        const first = await getManifest(options);
        expect(first.warnings).toEqual([]);
        expect(first.manifestEntries.map(entry => entry.url).sort()).toEqual([
            "assets/app.js",
            "assets/style.css",
            "icon.png",
            "images/niño.png",
            "index.html",
        ]);
        const revision = first.manifestEntries.find(
            entry => entry.url === "assets/app.js",
        )!.revision;
        await writeFile(join(root, "assets/app.js"), "nueva versión");
        const second = await getManifest(options);
        expect(
            second.manifestEntries.find(entry => entry.url === "assets/app.js")!
                .revision,
        ).not.toBe(revision);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});
