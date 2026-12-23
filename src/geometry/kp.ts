// The KP catalog's MATH — PLAN §30.5d, §30.7. The page draws; this decides.
//
// KP is Kléman and Pavlovitch, whose [19] Pavlovitch & Kléman (1987),
// *Generalised 2D Penrose Tilings: Structural Properties* is the catalog the
// two extra rhombs come from. Jake named them after it on 2026-12-21: not
// defects, KP rhombs.
//
// Jake's scenario, from 2026-12-17: *"start at sun. symmetric. Gamma Sum
// floating. increase gamma and watch for transition."* Walking the symmetric
// ray lands on singularity after singularity; each one is a K-gon that has to
// be resolved into tiles, and off the Penrose class the four tiles T, t, T′,
// t′ — the KP rhombs — are what there is to resolve it with.
//
// It lived in `app/kp-rhombs.ts` (then `app/defect.ts`) until 2026-12-20, when §30.7 came to need the
// same walk from a test and from a survey of candidate entries — and a
// catalog whose entries are chosen by one copy of the solver and drawn by
// another is a catalog that will disagree with itself.

import { collectRhombs, makeDirections } from "./pentagrid.js";
import { nearestConcurrency, scanRegions } from "./regularity.js";
import { resolveConcurrency } from "./resolve.js";
import { rhombArrows, extremeCorner } from "./decor.js";
import { vertexIndex } from "./roof.js";
import type { Pentagrid, Rhomb, Vec2 } from "./types.js";
import type { Resolution } from "./resolve.js";

export const CAT_DIRS = makeDirections(true);
export const RAY = [1, 1, 1, 1, 1].map((v) => v / Math.sqrt(5));
export const SUN: number[] = [0.2, 0.2, 0.2, 0.2, 0.2];
/** How much plane the arrows are solved over, and how much is drawn. */
/**
 * THE STANDARD PATCH, in tiling units — Jake, 2026-12-20: *"Use a standard
 * size patch for all demonstrations."* Ten, which is `PATCH_MIN`, the floor
 * the app's own patch control now enforces (§30.6g).
 *
 * Six was the old figure and it is too small to answer with. A patch that
 * realizes only FOUR index levels off the Penrose class has `extremeCorner`
 * forcing every one of its tiles as though the class were 0, and then two
 * forced neighbors disagree and there is no arrowing at all: measured at flip
 * 1, radius 6 round the nearest site, 329 tiles all forced and a clash at
 * (5.46, −0.65). The fifth level is what buys the freedom to repair it, and
 * ten reaches it (§30.7).
 */
export const SOLVE_R = 10;
export const NUDGE = 2e-4;
/**
 * The window the FLIP COUNT is defined in, in grid units. Not the patch: the
 * catalog's entries are numbered by which singularity the symmetric ray meets,
 * and that is a function of how much grid the search can see. Widening it would
 * renumber every entry, so it stays at the six it was measured with.
 */
const GRID_RECT = { xMin: -6, xMax: 6, yMin: -6, yMax: 6 };
export const vkey = (x: number, y: number) => `${x.toFixed(5)},${y.toFixed(5)}`;

export interface Opt {
    kind: "Penrose" | "KP";
    arrows: ReturnType<typeof rhombArrows>;
    /**
     * The option's NAME, for asking another solve to keep it: kind plus the
     * reading its first quadrant takes. Four values in all — `P0`, `P2`, `d0`,
     * `d2` — and `prefer` is keyed by them (§30.9).
     */
    sig: string;
    /**
     * Which reading each QUADRANT takes, 0 or 2 — the same four numbers the
     * arrows were built from. Carried so the panel can paint the tile's
     * pentaplex the way the four-tile figure does, quadrant by quadrant
     * (§30.6d): the decoration and the arrows are two readings of one choice,
     * and deriving it twice is how they come to disagree.
     */
    exts: (0 | 2)[];
}
export interface Solved {
    rhombs: Rhomb[];
    opt: Opt[];                       // the chosen word, per tile
    level: Map<string, number>;       // the de Bruijn level at each vertex
    ambiguous: number;
    /** The index window the patch realized, which places the dressing. */
    lo: number;
    levels: number;
    /**
     * How many assignments the backtracker made. Equal to `free` when it never
     * had to undo one — which is the difference between an ALGORITHM and a
     * SEARCH, and worth knowing (§30.22).
     */
    tries: number;
    /**
     * How many tiles still had a CHOICE once arc consistency had run — the
     * freedom the backtracker actually had, as against `ambiguous`, which is
     * the freedom the arrow rule hands it before the neighbors are consulted
     * (§30.9).
     */
    free: number;
}

const same = (p: { double: boolean; dx: number; dy: number },
              q: { double: boolean; dx: number; dy: number }) =>
    p.double === q.double && Math.abs(p.dx - q.dx) < 1e-9 && Math.abs(p.dy - q.dy) < 1e-9;

/** The n-th singularity along the symmetric ray, and where it is in the GRID. */
export function symmetricFlip(n: number) {
    let at = 0;
    let g = [...SUN];
    let where: { x: number; y: number } | null = null;
    for (let i = 0; i < n; i++) {
        const hit = nearestConcurrency({ n: 5, directions: CAT_DIRS, gamma: g } as Pentagrid,
                                       g, RAY, GRID_RECT, { lo: 1e-7, hi: 0.35 });
        if (!hit) break;
        at += hit.t;
        g = SUN.map((v, j) => v + at * RAY[j]);
        where = hit;
    }
    return { gamma: g, where };
}

/**
 * The hexagon that flip stands for.
 *
 * THE TWO PLANES: `nearestConcurrency` answers where three LINES meet, in the
 * grid; the tiles and the 2k-gon live in the DUAL, and `Resolution` carries
 * its own place there. They are eight units apart for the γ below, and
 * centering a picture on the wrong one draws ordinary tiling (PLAN §30.5b).
 */
export function hexagonOf(gamma: number[], where: { x: number; y: number } | null): Resolution | null {
    if (!where) return null;
    const pg = { n: 5, directions: CAT_DIRS, gamma } as Pentagrid;
    const found = scanRegions(pg, GRID_RECT,
                              { candidate: 6, concurrentTol: 1e-7, scale: 60 });
    const here = found.concurrencies
        .find((c) => Math.hypot(c.x - where.x, c.y - where.y) < 1e-3);
    return here ? resolveConcurrency(pg, here) : null;
}

/**
 * A class as an element of **Q(φ)** — PLAN §30.21. Jake, 2026-12-22: *"Put
 * class in terms of phi (not sqrt 5) when possible. Use (a + bφ)/q (plus the
 * decimal value of course)."*
 *
 * Every class a singularity of the symmetric ray lands on is in Z[φ] — the
 * roots are solved from the gridline geometry, which is all sums of φ and 1 —
 * so the honest name for one is a pair of integers, not six decimals. √5 says
 * the same thing (φ = (1 + √5)/2) and says it in a worse alphabet: φ⁻⁶ is
 * `9 − 4√5` but it is `13 − 8φ`, and the second is the one you can read the
 * next term off.
 *
 * Returns null when nothing with parts this small fits — which is the answer
 * for a number that is not in the field, and a warning for one that is.
 */
export function qphi(x: number, tol = 1e-9): string | null {
    const PHI = (1 + Math.sqrt(5)) / 2;
    let best: { a: number; b: number; q: number; cost: number } | null = null;
    for (let q = 1; q <= 8; q++) {
        for (let b = -400; b <= 400; b++) {
            const a = Math.round(q * x - b * PHI);
            if (Math.abs((a + b * PHI) / q - x) > tol) continue;
            const cost = Math.abs(a) + Math.abs(b) + q;
            if (!best || cost < best.cost) best = { a, b, q, cost };
        }
    }
    if (!best) return null;
    const { a, b, q } = best;
    const neg = (n: number) => (n < 0 ? "\u2212" : "") + Math.abs(n);
    const term = Math.abs(b) === 1 ? "\u03c6" : `${Math.abs(b)}\u03c6`;
    const num = b === 0 ? neg(a)
        : a === 0 ? (b < 0 ? "\u2212" : "") + term
        : `${neg(a)} ${b < 0 ? "\u2212" : "+"} ${term}`;
    return q === 1 ? num : `(${num})/${q}`;
}

/** One K-gon of a singular γ, placed in the DUAL where the tiles are. */
export interface FlipSite {
    res: Resolution;
    /** Distance from the origin, in tiling units. */
    d: number;
    /** Where it sits round the origin, in degrees. */
    angle: number;
}

/**
 * The K-gons of a singular γ that lie in ONE SECTOR, nearest the origin first
 * — PLAN §30.7. Jake, 2026-12-20: *"remember that the patch has 5 fold
 * symmetry, so concentrate on one sector."*
 *
 * Quite so: the symmetric ray keeps γ 5-fold symmetric, so every singularity
 * comes as an orbit of five or ten, and four fifths of what a scan reports is
 * the same picture turned. A sector of 72° keeps one representative of each
 * orbit — at flip 1, 321 concurrencies in a ±20 grid window come down to 26
 * sites, and those 26 are 26 different things.
 *
 * Distance matters as much as shape (§30.5f): the index window is whatever the
 * patch realizes, and a patch near the origin at a small class sees four
 * levels where one further out sees five.
 */
export function sectorSites(gamma: number[], gridScan = 9): FlipSite[] {
    const pg = { n: 5, directions: CAT_DIRS, gamma } as Pentagrid;
    const found = scanRegions(pg, { xMin: -gridScan, xMax: gridScan,
                                    yMin: -gridScan, yMax: gridScan },
                              { candidate: 6, concurrentTol: 1e-7, scale: 60 });
    const out: FlipSite[] = [];
    for (const c of found.concurrencies) {
        const res = resolveConcurrency(pg, c);
        if (!res) continue;
        const angle = (Math.atan2(res.y, res.x) * 180 / Math.PI + 360) % 360;
        if (angle >= 72) continue;
        out.push({ res, d: Math.hypot(res.x, res.y), angle });
    }
    return out.sort((a, b) => a.d - b.d);
}

/**
 * The site of a singular γ nearest a wanted radius, in the standard sector —
 * how a catalog entry names the K-gon it is about. By RADIUS rather than by
 * rank in the list, so widening the scan cannot renumber the catalog.
 */
export function siteAt(gamma: number[], wanted: number): FlipSite | null {
    const all = sectorSites(gamma);
    if (!all.length) return null;
    return all.reduce((best, s) =>
        Math.abs(s.d - wanted) < Math.abs(best.d - wanted) ? s : best);
}

/**
 * A tile's γ-INVARIANT name: the crossing it came from. Vertex coordinates move
 * whenever γ does and the four K-tuples are relabeled whenever a line sweeps
 * past, but (j, k, nⱼ, nₖ) never changes — PLAN §30.5d.
 */
export function crossingOf(r: Rhomb): string {
    return `${r.j},${r.k},${r.nj},${r.nk}`;
}

/**
 * EVERY K-gon of a singular γ, in the dual — all five sectors, not one.
 *
 * The catalog names a site in one sector because the five are the same picture
 * turned (§30.7a). A PANEL has to know about all of them, because the picture
 * it draws is a window on the plane and the neighbors of its K-gon are other
 * people's K-gons: on the symmetric ray a radius-10 patch holds 123 of them,
 * every one flipping at the same instant, which is the whole reason the third
 * panel looks as though tiles changed far from the singularity (§30.9).
 */
export function allSites(gamma: number[], gridScan = 9): Resolution[] {
    const pg = { n: 5, directions: CAT_DIRS, gamma } as Pentagrid;
    const found = scanRegions(pg, { xMin: -gridScan, xMax: gridScan,
                                    yMin: -gridScan, yMax: gridScan },
                              { candidate: 6, concurrentTol: 1e-7, scale: 60 });
    const out: Resolution[] = [];
    for (const c of found.concurrencies) {
        const res = resolveConcurrency(pg, c);
        if (res) out.push(res);
    }
    return out;
}

/** What each tile of a solve chose, by crossing — the input to `prefer`. */
export function crossingSigs(st: Solved): Map<string, string> {
    const out = new Map<string, string>();
    st.rhombs.forEach((r, i) => out.set(crossingOf(r), st.opt[i].sig));
    return out;
}

/**
 * Arrow the patch with the four tiles, as §30.5b does.
 *
 * `drop` leaves tiles out — the middle panel drops the superposed ones, so a
 * singularity shows as the one region it is. `radius` is the patch, and it
 * MATTERS: the index window is whatever the patch realizes, and a patch that
 * sees four levels off the class forces every tile as if it were Penrose
 * (§30.7).
 */
export function solveArrows(
    gamma: number[], about: Vec2,
    opts: {
        drop?: (r: Rhomb) => boolean;
        radius?: number;
        /**
         * KEEP WHAT WAS THERE — PLAN §30.9. Jake, 2026-12-20: *"I'm still
         * troubled by the fact that the third panel always shows tiles changed
         * _outside_ the singularity area."*
         *
         * A patch off the class has hundreds of ambiguous tiles, and the CSP is
         * free to assign any of them either way: two independent solves differ
         * all over, and none of that difference means anything. Handed the
         * previous solve — `crossingSigs` of it — every tile keeps its old
         * reading wherever its domain still allows it, so what differs between
         * two panels is what HAD to differ.
         */
        prefer?: Map<string, string>;
        /**
         * The index window to read the tiles against, when the caller knows
         * it from the CLASS rather than from the patch (§30.26).
         */
        window?: { lo: number; levels: number };
        /**
         * Tiles held to one reading, by crossing — PLAN §30.27. Asking
         * whether the OTHER choice also works is how uniqueness is tested,
         * and uniqueness is what "every tile is a Penrose rhomb or a KP
         * rhomb" means.
         */
        pin?: Map<string, string>;
    } = {},
): Solved | null {
    const { drop, prefer } = opts;
    const R = opts.radius ?? SOLVE_R;
    const pg = { n: 5, directions: CAT_DIRS, gamma } as Pentagrid;
    let rhombs = collectRhombs(pg, {
        xMin: about[0] - R, xMax: about[0] + R,
        yMin: about[1] - R, yMax: about[1] + R,
    });
    if (drop) rhombs = rhombs.filter((r) => !drop(r));
    return solvePatch(pg, rhombs, prefer, opts.window, opts.pin);
}

/**
 * The same solve over a patch somebody else collected — PLAN §30.24.
 *
 * The tiling view has its own rhombs, its own rect and its own cache, and
 * collecting them twice to arrow them would be both slower and a second
 * answer to "which tiles are in the patch". So the collecting half is
 * `solveArrows` above and the deciding half is here.
 */
export function solvePatch(
    pg: Pentagrid, rhombs: Rhomb[], prefer?: Map<string, string>,
    window?: { lo: number; levels: number },
    pin?: Map<string, string>,
): Solved | null {
    // THE WINDOW IS THE PLANE'S, WHEN THE CALLER KNOWS IT — PLAN §30.26.
    // Measuring it from the patch is what made small patches unsolvable: off
    // the class the index takes five values SOMEWHERE, and a patch too small
    // to contain the fifth one measures four, forces every tile as though the
    // class were 0, and contradicts itself. The class says how many levels
    // there are; only the caller knows the class.
    let lo = Infinity, hi = -Infinity;
    for (const r of rhombs) for (const t of r.kTuples) {
        const m = vertexIndex(t);
        if (m < lo) lo = m;
        if (m > hi) hi = m;
    }
    if (window) { lo = window.lo; hi = window.lo + window.levels - 1; }
    const levels = hi - lo + 1;
    const word = (r: Rhomb, pick: (i: number) => 0 | 2) =>
        [0, 1, 2, 3].map((i) => rhombArrows(pg, r, lo, levels, pick(i))[i]);
    const dom = rhombs.map((r) => {
        const e = extremeCorner(r, lo, levels);
        const opt = (kind: Opt["kind"], pick: (i: number) => 0 | 2): Opt => ({
            kind, arrows: word(r, pick), exts: [0, 1, 2, 3].map(pick),
            sig: (kind === "KP" ? "k" : "P") + pick(0),
        });
        const all: Opt[] = [
            opt("Penrose", () => 0),
            opt("Penrose", () => 2),
            opt("KP", (i) => (i === 0 || i === 2 ? 0 : 2)),
            opt("KP", (i) => (i === 0 || i === 2 ? 2 : 0)),
        ];
        let dom = e === null ? all : [all[e === 0 ? 0 : 1]];
        // HELD, when the caller is testing whether the other choice works.
        const held = pin?.get(crossingOf(r));
        if (held !== undefined) dom = dom.filter((o) => o.sig === held);
        // The old reading first, so the search keeps it where it can.
        const want = prefer?.get(crossingOf(r));
        if (want !== undefined && dom.length > 1) {
            const k = dom.findIndex((o) => o.sig === want);
            if (k > 0) dom.unshift(...dom.splice(k, 1));
        }
        return dom;
    });
    const ambiguous = dom.filter((d) => d.length > 1).length;
    // `lo` and `levels` go out with the answer: the pentaplex is placed by the
    // index window, and a panel that re-derived it would be drawing a
    // different patch's dressing.

    const owners = new Map<string, { idx: number; i: number }[]>();
    rhombs.forEach((r, idx) => {
        for (let i = 0; i < 4; i++) {
            const k = [vkey(...r.vertices[i] as [number, number]),
                       vkey(...r.vertices[(i + 1) % 4] as [number, number])].sort().join("|");
            if (!owners.has(k)) owners.set(k, []);
            owners.get(k)!.push({ idx, i });
        }
    });
    const pairs = [...owners.values()].filter((o) => o.length === 2);
    const queue = [...pairs];
    while (queue.length) {
        const [A, B] = queue.shift()!;
        for (const [X, Y] of [[A, B], [B, A]]) {
            const before = dom[X.idx].length;
            dom[X.idx] = dom[X.idx].filter((ox) =>
                dom[Y.idx].some((oy) => same(ox.arrows[X.i], oy.arrows[Y.i])));
            if (!dom[X.idx].length) return null;
            if (dom[X.idx].length < before) {
                for (const e of pairs) {
                    if (e[0].idx === X.idx || e[1].idx === X.idx) queue.push(e);
                }
            }
        }
    }
    const free = dom.filter((d) => d.length > 1).length;
    const pick: number[] = dom.map((d) => (d.length === 1 ? 0 : -1));
    const nb: [number, number, number][][] = rhombs.map(() => []);
    for (const [A, B] of pairs) {
        nb[A.idx].push([A.i, B.idx, B.i]);
        nb[B.idx].push([B.i, A.idx, A.i]);
    }
    const fits = (i: number, c: number) => nb[i].every(([mine, other, theirs]) =>
        pick[other] < 0 || same(dom[i][c].arrows[mine], dom[other][pick[other]].arrows[theirs]));
    const open = rhombs.map((_, i) => i).filter((i) => dom[i].length > 1);
    let tries = 0;
    const walk = (k: number): boolean => {
        if (k === open.length) return true;
        const i = open[k];
        for (let c = 0; c < dom[i].length; c++) {
            pick[i] = c;
            tries++;
            if (fits(i, c) && walk(k + 1)) return true;
        }
        pick[i] = -1;
        return false;
    };
    if (!walk(0)) return null;
    const level = new Map<string, number>();
    for (const r of rhombs) {
        for (let i = 0; i < 4; i++) {
            level.set(vkey(...r.vertices[i] as [number, number]),
                      vertexIndex(r.kTuples[i]) - lo + 1);
        }
    }
    return { rhombs, opt: dom.map((d, i) => d[pick[i]]), level, ambiguous, lo, levels,
             free, tries };
}
