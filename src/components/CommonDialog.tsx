/*
Chinchón
Copyright (C) 2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { createUniqueId, type Component } from "solid-js";
import { JSX } from "solid-js/jsx-runtime";

import "./CommonDialog.css";

type CommonDialogProps = {
    children: JSX.Element;
    onRef: (e: HTMLDialogElement) => void;
    title: string;
    dismissible?: boolean;
};

const CommonDialog: Component<CommonDialogProps> = props => {
    const titleId = createUniqueId();
    let dialog_ref!: HTMLDialogElement;

    return (
        <dialog
            class="dialogcommon-modal"
            aria-labelledby={titleId}
            closedby={props.dismissible === false ? "none" : undefined}
            on:cancel={e => {
                if (props.dismissible === false) e.preventDefault();
            }}
            ref={ref => {
                dialog_ref = ref;
                props.onRef(ref);
            }}
            tabIndex="-1"
            onClick={e => {
                // Si el clic fue exactamente en el <dialog> y no en sus hijos
                if (props.dismissible !== false && e.target === dialog_ref) {
                    dialog_ref.close();
                }
            }}
        >
            <div class="dialogcommon-modal-container">
                <h2 class="dialogcommon-modal-title" id={titleId}>
                    {props.title}
                </h2>
                {props.children}
            </div>
        </dialog>
    );
};

export default CommonDialog;
