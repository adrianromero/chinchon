/*
Chinchón
Copyright (C) 2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import Button from "../Button";
import Pause from "lucide-solid/icons/pause";
import {
    Component,
    createEffect,
    createSignal,
    JSX,
    Show,
    onCleanup,
} from "solid-js";

import { Transition } from "solid-transition-group";
import "./GameContainer.css";
import { useCommPlayer } from "../../gamecomm/CommContextHooks";
import CommonDialog from "../CommonDialog";
import Toolbar from "../Toolbar";
import type { GameId } from "./gameCatalog";

type GameContainerProps = {
    navigateBack: () => void;
    title: string;
    game?: GameId;
    logoLabel?: string;
    children: JSX.Element;
};
const GameContainer: Component<GameContainerProps> = props => {
    const { stopConn, conn, networkNotice } = useCommPlayer();
    const [exit_dialog, set_exit_dialog] = createSignal<boolean>(false);

    let dialog_ref!: HTMLDialogElement;
    let exit_ref!: HTMLDialogElement;
    let running = true;

    createEffect(() => {
        if (!conn()) {
            // Game has been disconnected
            if (running) {
                set_exit_dialog(true);
            } else {
                props.navigateBack();
            }
        }
    });

    createEffect(() => {
        if (exit_dialog()) {
            dialog_ref.close();
            if (!exit_ref.open) exit_ref.showModal();
        }
    });

    onCleanup(() => {
        dialog_ref?.close();
        exit_ref?.close();
    });

    return (
        <div class="gamecont-screen">
            <Toolbar
                logo={props.game ? props.title : undefined}
                game={props.game}
                logoLabel={props.logoLabel}
                start={
                    props.game ? undefined : (
                        <h1 class="gamecont-title">{props.title}</h1>
                    )
                }
            >
                <Button
                    variant="icon"
                    aria-label="Opciones de partida"
                    onClick={() => {
                        dialog_ref.showModal();
                    }}
                >
                    <Pause aria-hidden="true" />
                </Button>
            </Toolbar>
            <CommonDialog
                title="Se ha terminado el juego"
                dismissible={false}
                onRef={ref => (exit_ref = ref)}
            >
                <Button
                    variant="secondary"
                    autofocus
                    onClick={props.navigateBack}
                >
                    Salir
                </Button>
            </CommonDialog>
            <CommonDialog title="Opciones" onRef={ref => (dialog_ref = ref)}>
                <Button
                    variant="secondary"
                    autofocus
                    onClick={() => {
                        dialog_ref.close();
                    }}
                >
                    Continuar
                </Button>
                <Button
                    variant="secondary"
                    onClick={() => {
                        dialog_ref.close();
                        running = false;
                        stopConn();
                    }}
                >
                    Salir
                </Button>
            </CommonDialog>
            <div class="gamecont-notices" role="status">
                <Transition
                    name="gamecont-notice"
                    appear
                    onBeforeExit={element =>
                        element.setAttribute("aria-hidden", "true")
                    }
                >
                    <Show when={networkNotice()} keyed>
                        {notice => <p class="gamecont-notice">{notice}</p>}
                    </Show>
                </Transition>
            </div>
            {props.children}
        </div>
    );
};

export default GameContainer;
