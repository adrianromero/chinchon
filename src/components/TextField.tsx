// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createUniqueId, splitProps, type JSX } from "solid-js";
import "./TextField.css";

type TextFieldProps = JSX.InputHTMLAttributes<HTMLInputElement> & {
    /** Etiqueta visible dentro del campo. */
    label: string;
    /** Los códigos de sala usan monoespaciada y los valores MQTT se alinean a la izquierda. */
    variant?: "room" | "connection";
};

export default function TextField(props: TextFieldProps) {
    const [field, input] = splitProps(props, [
        "id",
        "label",
        "variant",
        "class",
        "classList",
    ]);
    const fallbackId = createUniqueId();
    const id = () => field.id ?? fallbackId;

    return (
        <div class="chinchoncommons-inputcontainer">
            <input
                {...input}
                id={id()}
                class={
                    field.class
                        ? `chinchoncommons-input ${field.class}`
                        : "chinchoncommons-input"
                }
                classList={{
                    ...field.classList,
                    "chinchon-field-room": field.variant === "room",
                    "chinchon-field-connection": field.variant === "connection",
                }}
            />
            <label for={id()} class="chinchoncommons-inputlabel">
                {field.label}
            </label>
        </div>
    );
}
