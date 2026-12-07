import { isRecord, parseAccount } from "../../../commons/validation";
import { ranks, suits, type Card, type Action, type TableView } from "./model";

const uint = (v: unknown) =>
    typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
const integer = (v: unknown) =>
    typeof v === "number" && Number.isSafeInteger(v);
const hasExactFields = (value: Record<string, unknown>, fields: string[]) =>
    Object.keys(value).length === fields.length &&
    fields.every(field => Object.hasOwn(value, field));

function card(v: unknown): v is Card {
    return (
        isRecord(v) &&
        hasExactFields(v, ["suit", "rank"]) &&
        suits.some(s => s === v.suit) &&
        ranks.some(r => r === v.rank)
    );
}
const cards = (v: unknown, max = 8) =>
    Array.isArray(v) && v.length <= max && v.every(card);

export function isAction(v: unknown): v is Action {
    if (!isRecord(v) || !uint(v.revision)) return false;
    switch (v.type) {
        case "nextRound":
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
    if (
        !isRecord(v) ||
        v.kind !== "chinchon" ||
        !uint(v.revision) ||
        !["draw", "discard", "roundEnd", "finished"].some(p => p === v.phase) ||
        !uint(v.round) ||
        !uint(v.turn) ||
        !uint(v.stockCount) ||
        !cards(v.hand) ||
        !cards(v.closableDiscards) ||
        !(v.top === null || card(v.top)) ||
        !(v.forbidden === null || card(v.forbidden)) ||
        !Array.isArray(v.players) ||
        v.players.length < 2 ||
        v.players.length > 5 ||
        !v.players.every(
            p =>
                isRecord(p) &&
                typeof p.id === "string" &&
                parseAccount(p.account) &&
                integer(p.score) &&
                uint(p.count),
        )
    )
        return null;
    const ids = new Set(v.players.map(p => p.id));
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
            r.hands.length !== ids.size ||
            !r.hands.every(
                h =>
                    isRecord(h) &&
                    ids.has(h.id) &&
                    integer(h.points) &&
                    cards(h.loose, 7) &&
                    Array.isArray(h.groups) &&
                    h.groups.length <= 2 &&
                    h.groups.every(
                        g => Array.isArray(g) && g.length >= 3 && cards(g, 7),
                    ),
            )
        )
            return null;
    } else if (v.result !== null) return null;
    return v as TableView;
}
