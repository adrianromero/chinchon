// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { splitProps, type JSX } from "solid-js";
import "./Button.css";

const variantClasses = {
    primary: "",
    secondary: "chinchoncommons-secondary",
    icon: "chinchoncommons-icon",
    prominent: "chinchoncommons-start",
    profile: "chinchoncommons-user",
    card: "chinchoncommons-graphic",
};

type ButtonAppearance = {
    /** Conserva el estilo y los estados de la acción en cualquier pantalla. */
    variant?: keyof typeof variantClasses;
    /** Reduce el tamaño para acciones que acompañan al contenido. */
    compact?: boolean;
    class?: string;
};

function buttonClass(props: ButtonAppearance) {
    return [
        "chinchoncommons-button",
        variantClasses[props.variant ?? "primary"],
        props.compact && "chinchoncommons-compact",
        props.class,
    ]
        .filter(Boolean)
        .join(" ");
}

export default function Button(
    props: ButtonAppearance & JSX.ButtonHTMLAttributes<HTMLButtonElement>,
) {
    const [visual, native] = splitProps(props, ["variant", "compact", "class"]);
    return <button type="button" class={buttonClass(visual)} {...native} />;
}

export function ButtonLink(
    props: ButtonAppearance & JSX.AnchorHTMLAttributes<HTMLAnchorElement>,
) {
    const [visual, native] = splitProps(props, ["variant", "compact", "class"]);
    return <a class={buttonClass(visual)} {...native} />;
}
