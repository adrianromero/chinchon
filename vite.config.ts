// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { defineConfig } from "vite";
import solidPlugin from "vite-plugin-solid";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
    base: process.env.PAGES_BASE || "/",
    plugins: [
        solidPlugin(),
        VitePWA({
            injectRegister: false,
            registerType: "autoUpdate",
            // globPatterns incluye los iconos una sola vez.
            includeManifestIcons: false,
            workbox: {
                skipWaiting: true,
                clientsClaim: true,
                navigateFallbackDenylist: [
                    /^\/(?:[^/?]+\/)*storybook(?:[/?]|$)/,
                ],
                globPatterns: ["**/*.{js,css,html,ico,png,ttf,webp,svg}"],
                maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
            },
            manifest: {
                name: "Chinchón y más",
                short_name: "Chinchón",
                description:
                    "Chinchón, Cinquillo, Los Seises y Última con baraja española",
                lang: "es",
                theme_color: "#ffffff",
                background_color: "#ffffff",
                display: "standalone",
                start_url: "./",
                scope: "./",
                icons: [
                    {
                        src: "pwa-64x64.png",
                        sizes: "64x64",
                        type: "image/png",
                    },
                    {
                        src: "pwa-192x192.png",
                        sizes: "192x192",
                        type: "image/png",
                    },
                    {
                        src: "pwa-512x512.png",
                        sizes: "512x512",
                        type: "image/png",
                    },
                    {
                        src: "maskable-icon-512x512.png",
                        sizes: "512x512",
                        type: "image/png",
                        purpose: "maskable",
                    },
                ],
            },
        }),
    ],
    server: {
        port: 3000,
    },
    build: {
        target: "esnext",
    },
});
