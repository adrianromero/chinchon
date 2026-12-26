// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { Show, type JSX } from "solid-js";
import AppBrand from "./AppBrand";
import type { GameId } from "./games/gameCatalog";
import "./Toolbar.css";

const gameLogos = {
    chinchon: { file: "chinchon-title.webp", width: 1172 },
    cinquillo: { file: "cinquillo-clasico.webp", width: 1097 },
    seises: { file: "los-seises-clasico.webp", width: 1151 },
    ultima: { file: "ultima-clasico.webp", width: 948 },
} satisfies Record<GameId, { file: string; width: number }>;

export default function Toolbar(props: {
    start?: JSX.Element;
    /** Un título convierte el logotipo en el encabezado de la pantalla. */
    logo?: true | string;
    game?: GameId;
    logoSuffix?: string;
    children: JSX.Element;
}) {
    const brand = () => gameLogos[props.game ?? "chinchon"];

    return (
        <header class="chinchon-toolbar">
            <div class="chinchon-toolbar-start">
                <Show when={props.logo} fallback={props.start} keyed>
                    {logo =>
                        logo === true ? (
                            <AppBrand compact />
                        ) : (
                            <h1 class="chinchon-toolbar-brand">
                                <img
                                    src={`${import.meta.env.BASE_URL}images/logos/${brand().file}`}
                                    alt={logo}
                                    width={brand().width}
                                    height="342"
                                    draggable={false}
                                />
                                <Show when={props.logoSuffix}>
                                    <span class="chinchon-toolbar-suffix">
                                        {props.logoSuffix}
                                    </span>
                                </Show>
                            </h1>
                        )
                    }
                </Show>
            </div>
            <div class="chinchon-toolbar-actions">{props.children}</div>
        </header>
    );
}
