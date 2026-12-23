/**
 * The figure library: what figures exist, and where they are kept — PLAN §32,
 * phase 2.
 *
 * `geometry/figures.ts` says what a figure IS and how to place it. This says
 * which ones there are. Two sources, one list:
 *
 * - **the built-ins**, which ship in the repo and cannot be edited or deleted;
 * - **the customs**, in `localStorage` under one versioned key, which is Jake's
 *   *"store them into brower memory (a la cookies)"* — localStorage rather than
 *   cookies, which are capped near 4 KB and sent on every request (§32.5).
 *
 * Everything read back out of storage came from outside this program — an older
 * version wrote it, or somebody edited it in a console, or a file was imported
 * from another machine — so it is validated piece by piece and anything that
 * does not parse is treated as absent. §9.5's rule: refuse, never guess.
 *
 * Nothing here knows how to DRAW. A caller asks for a figure by name and hands
 * it to `renderFigure`; a name nobody knows comes back null and the caller
 * falls back to the dressing's coded figure and says so (§32.5's missing-figure
 * notice).
 */
import { BUILT_IN } from "../geometry/builtins.js";
import type { Figure, Shape } from "../geometry/figures.js";
import { storeGet, storeSet } from "./store.js";

/** Which dressing a figure is for. */
export type Dressing = Figure["dressing"];

export const DRESSINGS: readonly Dressing[] =
    ["pentaplex", "curves", "nextgen", "kites", "ammann"];

/**
 * One key, with the format version in it.
 *
 * Version 1 is `{ figures: Figure[] }` — an object rather than a bare array, so
 * a later version can add a field beside it without the shape of the stored
 * value being the thing that changed.
 */
export const FIGURE_KEY = "pentagrid.figures.v1";

/** Caps, so a bad import cannot fill the quota or hang a draw. */
const MAX_FIGURES = 200;
const MAX_SHAPES = 64;
const MAX_POINTS = 256;
const MAX_NAME = 32;

/**
 * A legal figure name, or null.
 *
 * It travels in a `data-` attribute and in a share link, and it is shown in a
 * dropdown, so: printable, short, and none of the characters that would have to
 * be escaped to survive either trip. Surrounding space is TRIMMED rather than
 * refused — a name pasted with a space around it is the name.
 */
export function figureName(raw: unknown): string | null {
    if (typeof raw !== "string") return null;
    const name = raw.trim();
    if (!name || name.length > MAX_NAME) return null;
    return /^[A-Za-z0-9][A-Za-z0-9 ._-]*$/.test(name) ? name : null;
}

const isPt = (v: unknown): boolean =>
    Array.isArray(v) && v.length === 2
    && v.every((n) => typeof n === "number" && Number.isFinite(n));

const isPts = (v: unknown): boolean =>
    Array.isArray(v) && v.length >= 2 && v.length <= MAX_POINTS && v.every(isPt);

const isRole = (v: unknown): boolean =>
    typeof v === "string" && v.length > 0 && v.length <= 24;

const num = (v: unknown): boolean => typeof v === "number" && Number.isFinite(v);

/** A corner of the tile, which is where a sector's wedge can be. */
const isCorner = (v: unknown): boolean =>
    isPt(v) && (v as number[]).every((n) => n === 0 || n === 1);

export function validShape(v: unknown): v is Shape {
    if (!v || typeof v !== "object") return false;
    const s = v as Record<string, unknown>;
    if (!isRole(s.role)) return false;
    if (s.mirror !== undefined && typeof s.mirror !== "boolean") return false;
    switch (s.kind) {
        case "poly":
        case "path":
            return isPts(s.points);
        case "ngon":
            return isPt(s.at) && num(s.r) && (s.r as number) > 0
                && (s.n === undefined
                    || (typeof s.n === "number" && s.n >= 3 && s.n <= 20
                        && Number.isInteger(s.n)))
                && (s.angle === undefined || num(s.angle));
        case "sector":
            return isCorner(s.at) && num(s.r0) && num(s.r1)
                && (s.r0 as number) >= 0 && (s.r1 as number) > (s.r0 as number);
        default:
            return false;
    }
}

export function validFigure(v: unknown): v is Figure {
    if (!v || typeof v !== "object") return false;
    const f = v as Record<string, unknown>;
    if (f.version !== 1) return false;
    if (figureName(f.name) === null) return false;
    if (!DRESSINGS.includes(f.dressing as Dressing)) return false;
    if (f.note !== undefined && (typeof f.note !== "string" || f.note.length > 2000)) {
        return false;
    }
    for (const half of [f.thick, f.thin]) {
        if (!Array.isArray(half) || half.length > MAX_SHAPES) return false;
        if (!half.every(validShape)) return false;
    }
    // The authored KP halves — PLAN §32 phase 5. Optional, and absent on
    // nearly every figure: absent means a KP rhomb wears the cross-cut of the
    // two halves above, which is what "derived first" means.
    for (const half of [f.thickKp, f.thinKp]) {
        if (half === undefined) continue;
        if (!Array.isArray(half) || half.length > MAX_SHAPES) return false;
        if (!half.every(validShape)) return false;
    }
    // A figure that draws nothing on either shape is not a figure.
    return (f.thick as unknown[]).length + (f.thin as unknown[]).length > 0;
}

/** The customs, as stored — never the built-ins. */
export function customFigures(): Figure[] {
    const raw = storeGet(FIGURE_KEY);
    if (raw === null) return [];
    let got: unknown;
    try { got = JSON.parse(raw); } catch { return []; }
    const list = (got as { figures?: unknown })?.figures;
    if (!Array.isArray(list)) return [];
    // Piece by piece: one bad figure does not cost the reader the others.
    return list.filter(validFigure).slice(0, MAX_FIGURES) as Figure[];
}

function writeCustoms(figures: Figure[]): void {
    storeSet(FIGURE_KEY, JSON.stringify({ figures }));
    for (const cb of watchers) cb();
}

const watchers = new Set<() => void>();
/** Run `cb` whenever the library changes. Returns the unsubscribe. */
export function onFiguresChanged(cb: () => void): () => void {
    watchers.add(cb);
    return () => { watchers.delete(cb); };
}

/** Is this name one of the figures that ship? Those cannot be written over. */
export function isBuiltIn(dressing: Dressing, name: string): boolean {
    return BUILT_IN.some((f) => f.dressing === dressing && f.name === name);
}

/** Every figure for one dressing: the built-ins first, then the customs. */
export function listFigures(dressing: Dressing): Figure[] {
    return [
        ...BUILT_IN.filter((f) => f.dressing === dressing),
        ...customFigures().filter((f) => f.dressing === dressing),
    ];
}

/** One figure by name, or null — which is a caller's cue to fall back. */
export function getFigure(dressing: Dressing, name: string): Figure | null {
    const want = figureName(name);
    if (want === null) return null;
    return listFigures(dressing).find((f) => f.name === want) ?? null;
}

/**
 * Write a custom figure, replacing one of the same name.
 *
 * Refuses rather than throws — the designer shows `why` — and refuses a
 * built-in's name outright: a reader who has edited "penta" wants a figure
 * called something else, not a page where "penta" means two different things
 * depending on the browser.
 */
export function saveFigure(fig: unknown): { ok: true } | { ok: false; why: string } {
    if (!validFigure(fig)) return { ok: false, why: "not a figure" };
    if (isBuiltIn(fig.dressing, fig.name)) {
        return { ok: false, why: `"${fig.name}" is a built-in figure; pick another name` };
    }
    const rest = customFigures().filter(
        (f) => !(f.dressing === fig.dressing && f.name === fig.name));
    if (rest.length >= MAX_FIGURES) return { ok: false, why: "the library is full" };
    writeCustoms([...rest, fig]);
    return { ok: true };
}

/** Delete a custom figure. Built-ins are not deletable; returns what happened. */
export function deleteFigure(dressing: Dressing, name: string): boolean {
    const before = customFigures();
    const after = before.filter((f) => !(f.dressing === dressing && f.name === name));
    if (after.length === before.length) return false;
    writeCustoms(after);
    return true;
}

/** The whole custom library as text — §32.5's escape hatch. */
export function exportFigures(): string {
    return JSON.stringify({ version: 1, figures: customFigures() }, null, 2);
}

/**
 * Take figures from exported text. Existing names are replaced; built-in names
 * and anything that does not validate are skipped, and the count of each comes
 * back so the designer can say what happened.
 */
export function importFigures(text: string): { added: number; skipped: number } {
    let got: unknown;
    try { got = JSON.parse(text); } catch { return { added: 0, skipped: 0 }; }
    const list = Array.isArray(got) ? got : (got as { figures?: unknown })?.figures;
    if (!Array.isArray(list)) return { added: 0, skipped: 0 };
    let added = 0, skipped = 0;
    const keep = customFigures();
    for (const item of list.slice(0, MAX_FIGURES)) {
        if (!validFigure(item) || isBuiltIn(item.dressing, item.name)) { skipped++; continue; }
        const at = keep.findIndex(
            (f) => f.dressing === item.dressing && f.name === item.name);
        if (at >= 0) keep[at] = item; else keep.push(item);
        added++;
    }
    if (added) writeCustoms(keep.slice(0, MAX_FIGURES));
    return { added, skipped };
}
