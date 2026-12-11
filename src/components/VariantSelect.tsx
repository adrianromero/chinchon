// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import ChevronDown from "lucide-solid/icons/chevron-down";
import { createUniqueId, For } from "solid-js";
import { isVariant, variants, type Variant } from "./games/chinchon/model";
import "./TextField.css";
import "./VariantSelect.css";

type VariantSelectProps = {
    value: Variant;
    disabled?: boolean;
    onChange: (variant: Variant) => void;
};

export default function VariantSelect(props: VariantSelectProps) {
    const id = createUniqueId();

    return (
        <div class="chinchoncommons-inputcontainer chinchon-variant-select">
            <select
                id={id}
                class="chinchoncommons-input"
                value={props.value}
                disabled={props.disabled}
                onChange={event => {
                    const value = event.currentTarget.value;
                    if (isVariant(value)) props.onChange(value);
                }}
            >
                <For each={Object.entries(variants)}>
                    {([id, rules]) => <option value={id}>{rules.label}</option>}
                </For>
            </select>
            <label for={id} class="chinchoncommons-inputlabel">
                Modalidad
            </label>
            <ChevronDown aria-hidden="true" size={18} />
        </div>
    );
}
