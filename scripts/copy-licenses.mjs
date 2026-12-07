// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { copyFile, readFile, readdir, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const output = new URL(
    process.argv[2] === "storybook" ? "storybook-static/" : "dist/",
    root,
);
const lock = JSON.parse(
    await readFile(new URL("package-lock.json", root), "utf8"),
);

// MQTT.js ships a precompiled browser bundle with a separate dependency tree.
const mqttVersion = lock.packages["node_modules/mqtt"].version;
const mqttNoticesPath = `licenses/mqtt-${mqttVersion}.txt`;
const mqttNotices = await readFile(
    new URL(`docs/${mqttNoticesPath}`, root),
    "utf8",
);
const notices = await readFile(
    new URL("docs/THIRD_PARTY_NOTICES.md", root),
    "utf8",
);

const licenses = new Map();
const buildRuntimePackages = new Set([
    "node_modules/rolldown",
    "node_modules/vite",
    "node_modules/vite-plugin-pwa",
]);
const licensePattern = /^(?:licen[cs]es?|copying)(?:[._-].*)?$/i;
const noticePattern =
    /^(?:notice|copyright(?:notice)?|third[-_]party[-_](?:licenses?|notices?))(?:[._-].*)?$/i;
for (const [path, pkg] of Object.entries(lock.packages).sort(([a], [b]) =>
    a.localeCompare(b),
)) {
    if (
        !path ||
        (pkg.dev &&
            !path.startsWith("node_modules/workbox-") &&
            !buildRuntimePackages.has(path))
    )
        continue;
    const directory = new URL(`${path}/`, root);
    const files = (await readdir(directory, { withFileTypes: true }))
        .filter(entry => entry.isFile())
        .map(entry => entry.name);
    if (!files.some(name => licensePattern.test(name)))
        throw new Error(`Falta texto de licencia para ${path}`);
    for (const name of files
        .filter(name => licensePattern.test(name) || noticePattern.test(name))
        .sort()) {
        const text = (await readFile(new URL(name, directory), "utf8")).trim();
        const packages = licenses.get(text) ?? [];
        packages.push(
            `${path.replace(/^node_modules\//, "")}@${pkg.version} (${pkg.license ?? "ver texto"}) — ${name}`,
        );
        licenses.set(text, packages);
    }
}
const separator = "\n\n----------------------------------------\n\n";
await copyFile(new URL("LICENSE", root), new URL("LICENSE", output));
await writeFile(
    new URL("THIRD_PARTY_NOTICES.md", output),
    notices
        .replace(
            "[Índice de documentación](README.md)",
            "[Licencias y créditos](creditos.html)",
        )
        .replace("(../LICENSE)", "(LICENSE)")
        .replaceAll("(../public/fonts/", "(fonts/")
        .replace(
            "(biblioteca-nacional/README.md)",
            "(creditos.html#baraja-historica)",
        )
        .replace(`(${mqttNoticesPath})`, "(THIRD_PARTY_LICENSES.txt)") +
        "\nConsulta los [textos completos de las licencias y avisos del juego](THIRD_PARTY_LICENSES.txt).\n",
);
await writeFile(
    new URL("THIRD_PARTY_LICENSES.txt", output),
    [
        ...[...licenses].map(
            ([text, packages]) => `${packages.join("\n")}\n\n${text}`,
        ),
        mqttNotices.trimEnd(),
    ].join(separator) + "\n",
);
