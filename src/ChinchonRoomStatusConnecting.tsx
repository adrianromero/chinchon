/*
Chinchón
Copyright (C) 2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import { Component } from "solid-js";
import "./ChinchonRoomStatusConnecting.css";

type ChinchonRoomStatusConnectingProps = {
    conn_status: string;
    conn_error: string;
};

const ChinchonRoomStatusConnecting: Component<
    ChinchonRoomStatusConnectingProps
> = props => (
    <div class="chinchoncommons-status-container">
        <div class="chinchoncommons-status-text" role="status">
            {status_text(props.conn_status)}
        </div>
        <div class="chinchoncommons-status-error" role="alert">
            {status_error(props.conn_status, props.conn_error)}
        </div>
    </div>
);

function status_text(conn_status: string): string {
    switch (conn_status) {
        case "CONNECTING":
            return "Conectando con el juego";
        case "CONNECTED":
            return "Esperando jugadores para comenzar el juego";
        default:
            return "";
    }
}

function status_error(conn_status: string, last_error: string): string {
    switch (conn_status) {
        case "DISCONNECTED":
            // There is only last_error when DISCONNECTED
            switch (last_error) {
                case "":
                    return "";
                case "connection-timeout":
                    return "La conexión ha tardado demasiado. Vuelve a intentarlo.";
                case "invalid-profile":
                    return "El perfil del jugador no es válido";
                case "server-error":
                    return "No se ha podido conectar con el servidor";
                case "room-full":
                    return "La sala está completa o la partida ya ha comenzado.";
                case "client:remote-disconnect":
                    return "El juego se ha desconectado";
                case "browser-incompatible":
                    return "El dispositivo es incompatible con el juego";
                case "network":
                    return "Ha sucedido un error al conectar con el servidor";
                case "unavailable-id":
                    return "El juego ya existe, cambia el nombre del juego";
                default:
                    return (
                        last_error +
                        " - " +
                        "Ha sucedido un error en la conexión"
                    );
            }
        default:
            return "";
    }
}

export default ChinchonRoomStatusConnecting;
