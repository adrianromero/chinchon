/*
Chinchón
Copyright (C) 2025-2026 Adrián Romero
SPDX-License-Identifier: MIT
*/

import TextField from "./components/TextField";
import Button, { ButtonLink } from "./components/Button";
import CircleQuestionMark from "lucide-solid/icons/circle-question-mark";
import Settings from "lucide-solid/icons/settings";
import { For, Show, type Component } from "solid-js";
import {
    useAccountContext,
    type Account,
} from "./components/gamenames/Account";

import "./ChinchonPresentation.css";
import { useRoomContext } from "./components/gamenames/Room";
import Player from "./components/Player";
import Toolbar from "./components/Toolbar";
import { mqttSettings, validBroker } from "./Config";
import { useI18N } from "./Localization";
import PlayingCard from "./components/cards/PlayingCard";
import { normalizeRoomCode } from "./commons/roomCode";

const chinchonTitle = `${import.meta.env.BASE_URL}images/logos/chinchon-title.webp`;
// Paint the cards back to front so the ace sits on top of the fan.
const coinRun = [7, 6, 5, 4, 3, 2, 1] as const;

type HomeScreenProps = {
    navigate: (page: string) => void;
    account: Account;
    room: string;
    onRoomInput: (room: string) => void;
    brokerAvailable: boolean;
};

export function HomeScreen(props: HomeScreenProps) {
    const { t } = useI18N();
    const validCode = () => normalizeRoomCode(props.room) !== null;
    const invalidCode = () => !!props.room.trim() && !validCode();
    const canJoin = () => validCode() && props.brokerAvailable;

    return (
        <div class="chinchongame-home">
            <Toolbar
                start={
                    <Button
                        variant="profile"
                        onClick={() => props.navigate("account")}
                    >
                        <Player
                            name={props.account.name}
                            avatar={props.account.avatar}
                            class="chinchonplayer-button"
                        />
                    </Button>
                }
            >
                <Button
                    variant="icon"
                    type="button"
                    aria-label="Conexión MQTT"
                    title="Conexión MQTT"
                    onClick={() => props.navigate("mqtt")}
                >
                    <Settings aria-hidden="true" />
                </Button>
                <ButtonLink
                    variant="icon"
                    href={import.meta.env.BASE_URL + "guia.html"}
                    aria-label="Acerca de Chinchón"
                    title="Acerca de Chinchón"
                >
                    <CircleQuestionMark aria-hidden="true" />
                </ButtonLink>
            </Toolbar>
            <div class="chinchongame-content">
                <div class="chinchongame-artwork">
                    <div
                        class="chinchongame-fan"
                        role="img"
                        aria-label="Escalera del as al siete de oros"
                    >
                        <For each={coinRun}>
                            {rank => (
                                <div
                                    class="chinchongame-fan-card"
                                    style={{ "--fan-offset": 4 - rank }}
                                    aria-hidden="true"
                                >
                                    <PlayingCard suit="oros" rank={rank} />
                                </div>
                            )}
                        </For>
                    </div>
                    <h1 class="chinchongame-title">
                        <img
                            src={chinchonTitle}
                            alt="Chinchón"
                            width="1172"
                            height="342"
                            draggable={false}
                        />
                    </h1>
                </div>
                <div class="chinchongame-controls">
                    <TextField
                        label={t("game")}
                        variant="room"
                        id="gameinput"
                        value={props.room}
                        onInput={e => props.onRoomInput(e.currentTarget.value)}
                        autocomplete="off"
                        autocapitalize="off"
                        spellcheck="false"
                        aria-invalid={invalidCode()}
                        aria-describedby={
                            invalidCode() ? "room-code-error" : undefined
                        }
                    />
                    <Show when={invalidCode()}>
                        <p id="room-code-error" class="chinchongame-code-error">
                            {t("invalid_room_code")}
                        </p>
                    </Show>
                    <div class="chinchongame-gamebuttons">
                        <Show when={!props.brokerAvailable}>
                            <Button
                                variant="secondary"
                                onClick={() => props.navigate("mqtt")}
                            >
                                Configurar conexión MQTT
                            </Button>
                        </Show>
                        <Button
                            variant="prominent"
                            onClick={() => {
                                if (canJoin()) props.navigate("join");
                            }}
                            disabled={!canJoin()}
                        >
                            {t("join_game")}
                        </Button>
                        <Button
                            variant="prominent"
                            onClick={() => {
                                if (canJoin()) props.navigate("create");
                            }}
                            disabled={!canJoin()}
                        >
                            {t("create_game")}
                        </Button>
                    </div>
                </div>
            </div>
            <footer class="chinchon-credits">
                <span>Copyright © 2025–2026 Adrián Romero</span>
                <div class="chinchon-credits-links">
                    <a href="https://github.com/adrianromero/chinchon/blob/HEAD/LICENSE">
                        Licencia MIT
                    </a>
                    <a href="https://github.com/adrianromero/chinchon/blob/HEAD/docs/THIRD_PARTY_NOTICES.md">
                        Créditos
                    </a>
                </div>
            </footer>
        </div>
    );
}

const ChinchonPresentation: Component<
    Pick<HomeScreenProps, "navigate">
> = props => {
    const [room, setRoom] = useRoomContext();
    const [account] = useAccountContext();
    return (
        <HomeScreen
            navigate={props.navigate}
            account={account()}
            room={room()}
            onRoomInput={setRoom}
            brokerAvailable={validBroker(mqttSettings.broker())}
        />
    );
};

export default ChinchonPresentation;
