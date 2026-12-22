// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { type Component } from "solid-js";
import { isRecord } from "../../commons/validation";
import { MAX_PLAYERS } from "../../gamecomm/CommContextHooks";
import ChinchonTable from "./ChinchonTable";
import SeriesTable from "./SeriesTable";
import EngineGame from "./EngineGame";
import { createGame } from "./chinchon/engine";
import { type Variant } from "./chinchon/model";
import { isAction, parseTableView } from "./chinchon/protocol";
import { cinquillo, seises } from "./cinquillo/engine";
import { seriesGames } from "./cinquillo/model";
import { isSeriesAction, parseSeriesView } from "./cinquillo/protocol";

type Game = {
    label: string;
    playerCounts: readonly number[];
    Engine: Component<{ variant: () => Variant }>;
    Table: Component<{ navigateBack: () => void }>;
    validateAction: (value: unknown) => boolean;
    parseView: (value: unknown) => { kind: string } | null;
};

export const games = {
    chinchon: {
        label: "Chinchón",
        playerCounts: Array.from(
            { length: MAX_PLAYERS - 1 },
            (_, index) => index + 2,
        ),
        Engine: props => (
            <EngineGame game_definition={createGame(props.variant)} />
        ),
        Table: ChinchonTable,
        validateAction: isAction,
        parseView: parseTableView,
    },
    cinquillo: {
        ...seriesGames.cinquillo,
        Engine: () => <EngineGame game_definition={cinquillo} />,
        Table: SeriesTable,
        validateAction: isSeriesAction,
        parseView: parseSeriesView,
    },
    seises: {
        ...seriesGames.seises,
        Engine: () => <EngineGame game_definition={seises} />,
        Table: SeriesTable,
        validateAction: isSeriesAction,
        parseView: parseSeriesView,
    },
} satisfies Record<string, Game>;

export type GameId = keyof typeof games;

export function isGameId(value: unknown): value is GameId {
    return typeof value === "string" && Object.hasOwn(games, value);
}

export function viewGame(value: unknown) {
    return isRecord(value) && isGameId(value.kind) ? value.kind : undefined;
}

export function parseGameView(value: unknown) {
    const id = viewGame(value);
    return id ? games[id].parseView(value) : null;
}

export function validateGameAction(action: unknown, view: unknown) {
    const id = viewGame(view);
    return id !== undefined && games[id].validateAction(action);
}
