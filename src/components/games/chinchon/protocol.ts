import { isRecord, parseAccount } from "../../../commons/validation";
import {
    fullRanks,
    isVariant,
    suits,
    variants,
    type Card,
    type Action,
    type TableView,
} from "./model";

const uint = (v: unknown): v is number =>
    typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const integer = (v: unknown) =>
    typeof v === "number" && Number.isSafeInteger(v);
const hasExactFields = (value: Record<string, unknown>, fields: string[]) =>
    Object.keys(value).length === fields.length &&
    fields.every(field => Object.hasOwn(value, field));

function card(v: unknown): v is Card {
    if (!isRecord(v)) return false;
    if (hasExactFields(v, ["joker"])) return v.joker === 1 || v.joker === 2;
    return (
        hasExactFields(v, ["suit", "rank"]) &&
        suits.some(s => s === v.suit) &&
        fullRanks.some(r => r === v.rank)
    );
}

export function isAction(v: unknown): v is Action {
    if (!isRecord(v) || !uint(v.revision)) return false;
    switch (v.type) {
        case "nextRound":
        case "newGame":
            return hasExactFields(v, ["type", "revision"]);
        case "draw":
            return (
                hasExactFields(v, ["type", "revision", "from"]) &&
                (v.from === "stock" || v.from === "discard")
            );
        case "discard":
            return (
                hasExactFields(v, ["type", "revision", "card", "close"]) &&
                card(v.card) &&
                typeof v.close === "boolean"
            );
        default:
            return false;
    }
}

export function parseTableView(v: unknown): TableView | null {
    if (!isRecord(v)) return null;
    const variant = v.variant === undefined ? "classic" : v.variant;
    if (!isVariant(variant)) return null;
    const rules = variants[variant];
    const inDeck = (value: unknown) =>
        card(value) &&
        (value.joker
            ? rules.jokers > 0
            : rules.ranks.some(rank => rank === value.rank));
    const viewCards = (value: unknown, max = 8): value is Card[] =>
        Array.isArray(value) && value.length <= max && value.every(inDeck);
    if (
        v.kind !== "chinchon" ||
        !uint(v.revision) ||
        !["draw", "discard", "roundEnd", "finished"].some(p => p === v.phase) ||
        !uint(v.round) ||
        !uint(v.turn) ||
        !uint(v.stockCount) ||
        !viewCards(v.hand) ||
        !viewCards(v.closableDiscards) ||
        !(v.top === null || inDeck(v.top)) ||
        !(v.forbidden === null || inDeck(v.forbidden)) ||
        !Array.isArray(v.players) ||
        v.players.length < 2 ||
        v.players.length > 5 ||
        !v.players.every(
            p =>
                isRecord(p) &&
                typeof p.id === "string" &&
                parseAccount(p.account) &&
                integer(p.score) &&
                uint(p.count) &&
                p.count <= 8 &&
                (typeof p.eliminated === "boolean"
                    ? variant === "full" || !p.eliminated
                    : v.variant === undefined && p.eliminated === undefined),
        )
    )
        return null;
    const ids = new Set(v.players.map(p => p.id));
    const dealt = new Set(v.players.filter(p => p.count > 0).map(p => p.id));
    if (
        ids.size !== v.players.length ||
        ![v.self, v.host, v.current].every(id => ids.has(id)) ||
        !Array.isArray(v.winners) ||
        !v.winners.every(id => ids.has(id))
    )
        return null;
    if (v.phase === "roundEnd" || v.phase === "finished") {
        const r = v.result;
        if (
            !isRecord(r) ||
            !["close", "limit", "chinchon"].some(s => s === r.reason) ||
            !(r.closer === null || ids.has(r.closer)) ||
            !Array.isArray(r.hands) ||
            r.hands.length !== dealt.size ||
            new Set(r.hands.map(h => isRecord(h) && h.id)).size !==
                dealt.size ||
            !r.hands.every(
                h =>
                    isRecord(h) &&
                    dealt.has(h.id) &&
                    integer(h.points) &&
                    viewCards(h.loose, 7) &&
                    Array.isArray(h.groups) &&
                    h.groups.length <= 2 &&
                    h.groups.every(
                        g =>
                            Array.isArray(g) &&
                            g.length >= 3 &&
                            viewCards(g, 7),
                    ),
            )
        )
            return null;
    } else if (v.result !== null) return null;
    if (v.variant === undefined)
        return {
            ...v,
            variant,
            players: v.players.map(p => ({ ...p, eliminated: false })),
        } as TableView;
    return v as TableView;
}
