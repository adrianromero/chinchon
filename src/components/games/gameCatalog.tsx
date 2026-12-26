// Copyright (c) 2026 Adrián Romero
// SPDX-License-Identifier: MIT

import { type Component } from "solid-js";
import { isRecord } from "../../commons/validation";
import { MAX_PLAYERS } from "../../gamecomm/CommContextHooks";
import ChinchonTable from "./ChinchonTable";
import SeriesTable from "./SeriesTable";
import EngineGame from "./EngineGame";
import { createGame } from "./chinchon/engine";
import { variants } from "./chinchon/model";
import { isAction, parseTableView } from "./chinchon/protocol";
import { cinquillo, seises } from "./cinquillo/engine";
import { seriesGames } from "./cinquillo/model";
import { isSeriesAction, parseSeriesView } from "./cinquillo/protocol";

import UltimaTable from "./UltimaTable";
import { variants as ultimaVariants } from "./ultima/model";
import { createGame as createUltima } from "./ultima/engine";
import {
    isAction as isUltimaAction,
    parseView as parseUltimaView,
} from "./ultima/protocol";
import type { GameDefinition } from "./GameDefinition";

function engine<State>(definition: GameDefinition<State>) {
    return () => <EngineGame game_definition={definition} />;
}
function options<Key extends string, State>(
    rules: Record<Key, { optionId: string; titleSuffix: string }>,
    create: (key: Key) => GameDefinition<State>,
) {
    return (Object.keys(rules) as Key[]).map(key => ({
        value: rules[key].optionId,
        suffix: rules[key].titleSuffix,
        Engine: engine(create(key)),
    }));
}

type Game = {
    label: string;
    playerCounts: readonly number[];
    options: { value: string; suffix: string; Engine: Component }[];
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
        options: options(variants, key => createGame(() => key)),
        Table: ChinchonTable,
        validateAction: isAction,
        parseView: parseTableView,
    },
    cinquillo: {
        ...seriesGames.cinquillo,
        options: [
            { value: "cinquillo", suffix: "", Engine: engine(cinquillo) },
        ],
        Table: SeriesTable,
        validateAction: isSeriesAction,
        parseView: parseSeriesView,
    },
    seises: {
        ...seriesGames.seises,
        options: [{ value: "seises", suffix: "", Engine: engine(seises) }],
        Table: SeriesTable,
        validateAction: isSeriesAction,
        parseView: parseSeriesView,
    },
    ultima: {
        label: "Última",
        playerCounts: [2, 3, 4, 5],
        options: options(ultimaVariants, createUltima),
        Table: UltimaTable,
        validateAction: isUltimaAction,
        parseView: parseUltimaView,
    },
} satisfies Record<string, Game>;

export const gameOptions = Object.keys(games)
    .filter(isGameId)
    .flatMap(gameId => {
        const game: Game = games[gameId];
        return game.options.map(({ value, suffix, Engine }) => ({
            value,
            gameId,
            Engine,
            label: [game.label, suffix].filter(Boolean).join(" "),
        }));
    });
export type GameOption = (typeof gameOptions)[number];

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
