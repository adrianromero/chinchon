// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { Show, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import "./Toolbar.css";

const chinchonTitle = `${import.meta.env.BASE_URL}images/logos/chinchon-title.webp`;

export default function Toolbar(props: {
    start?: JSX.Element;
    /** Un título convierte el logotipo en el encabezado de la pantalla. */
    logo?: true | string;
    children: JSX.Element;
}) {
    return (
        <header
            class="chinchon-toolbar"
            classList={{ "chinchon-toolbar-branded": !!props.logo }}
        >
            <div class="chinchon-toolbar-start">
                <Show when={props.logo} fallback={props.start} keyed>
                    {logo => (
                        <Dynamic
                            component={logo === true ? "div" : "h1"}
                            class="chinchon-toolbar-brand"
                        >
                            <img
                                src={chinchonTitle}
                                alt={logo === true ? "Chinchón" : logo}
                                width="1172"
                                height="342"
                                draggable={false}
                            />
                        </Dynamic>
                    )}
                </Show>
            </div>
            <div class="chinchon-toolbar-actions">{props.children}</div>
        </header>
    );
}
