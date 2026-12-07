// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import TextField from "./components/TextField";
import Button from "./components/Button";
import Toolbar from "./components/Toolbar";
import { batch, createSignal, Show, type Component } from "solid-js";
import { mqttSettings, validBroker } from "./Config";

import "./ChinchonMqttSettings.css";

type MqttConnection = {
    broker: string;
    username: string;
    password: string;
};

export function MqttSettingsForm(props: {
    initial: MqttConnection;
    onAccept: (connection: MqttConnection) => void;
    onCancel: () => void;
}) {
    const [broker, setBroker] = createSignal(props.initial.broker);
    const [username, setUsername] = createSignal(props.initial.username);
    const [password, setPassword] = createSignal(props.initial.password);
    const canAccept = () => validBroker(broker());

    return (
        <main>
            <form
                noValidate
                onSubmit={event => {
                    event.preventDefault();
                    if (!canAccept()) return;
                    props.onAccept({
                        broker: broker(),
                        username: username(),
                        password: password(),
                    });
                }}
            >
                <Toolbar logo>
                    <Button
                        variant="secondary"
                        type="button"
                        onClick={props.onCancel}
                    >
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={!canAccept()}>
                        Aceptar
                    </Button>
                </Toolbar>
                <div class="chinchonmqtt-fields">
                    <h1>Conexión MQTT</h1>
                    <TextField
                        label="Dirección del broker"
                        variant="connection"
                        id="mqtt-url"
                        type="url"
                        autocomplete="off"
                        spellcheck={false}
                        value={broker()}
                        onInput={e => setBroker(e.currentTarget.value)}
                        aria-invalid={!canAccept()}
                        aria-describedby={
                            !canAccept() ? "mqtt-url-error" : undefined
                        }
                    />
                    <Show when={!canAccept()}>
                        <p id="mqtt-url-error" role="alert">
                            {location.protocol === "https:"
                                ? "Introduce una dirección segura wss://."
                                : "Introduce una dirección ws:// o wss://."}
                        </p>
                    </Show>
                    <TextField
                        label="Usuario (opcional)"
                        variant="connection"
                        id="mqtt-user"
                        autocomplete="off"
                        autocapitalize="off"
                        spellcheck={false}
                        value={username()}
                        onInput={e => setUsername(e.currentTarget.value)}
                    />
                    <TextField
                        label="Contraseña (opcional)"
                        variant="connection"
                        id="mqtt-password"
                        type="password"
                        autocomplete="off"
                        value={password()}
                        onInput={e => setPassword(e.currentTarget.value)}
                    />
                </div>
            </form>
        </main>
    );
}

const ChinchonMqttSettings: Component<{ navigateBack: () => void }> = props => (
    <MqttSettingsForm
        initial={{
            broker: mqttSettings.broker(),
            username: mqttSettings.username(),
            password: mqttSettings.password(),
        }}
        onCancel={props.navigateBack}
        onAccept={connection => {
            batch(() => {
                mqttSettings.setBroker(connection.broker);
                mqttSettings.setUsername(connection.username);
                mqttSettings.setPassword(connection.password);
            });
            props.navigateBack();
        }}
    />
);

export default ChinchonMqttSettings;
