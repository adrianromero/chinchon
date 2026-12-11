// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { createUniqueId, Show, splitProps, type JSX } from "solid-js";
import "./TextField.css";

type TextFieldProps = JSX.InputHTMLAttributes<HTMLInputElement> & {
    /** Etiqueta visible dentro del campo. */
    label: string;
    /** Los códigos de sala usan monoespaciada y los valores MQTT se alinean a la izquierda. */
    variant?: "room" | "connection";
    error?: { message: string; visible: boolean };
};

export default function TextField(props: TextFieldProps) {
    const [field, input] = splitProps(props, [
        "id",
        "label",
        "variant",
        "class",
        "classList",
        "error",
    ]);
    const fallbackId = createUniqueId();
    const id = () => field.id ?? fallbackId;
    const errorId = () => `${id()}-error`;
    const description = () =>
        field.error?.visible
            ? [input["aria-describedby"], errorId()].filter(Boolean).join(" ")
            : input["aria-describedby"];

    return (
        <div class="chinchoncommons-inputcontainer">
            <input
                {...input}
                id={id()}
                aria-invalid={field.error?.visible ?? input["aria-invalid"]}
                aria-describedby={description()}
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
            <Show when={field.error}>
                {error => (
                    <p
                        id={errorId()}
                        class="chinchoncommons-inputerror"
                        role="alert"
                        aria-hidden={!error().visible}
                        title={error().visible ? error().message : undefined}
                    >
                        {error().message}
                    </p>
                )}
            </Show>
        </div>
    );
}
