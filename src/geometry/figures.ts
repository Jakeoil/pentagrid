// A figure as DATA, not as a function — PLAN §32, phase 1.
//
// Every dressing this project draws paints the same kind of thing: a figure
// inside one rhomb, placed by the tile's extreme corner. Today each of them is
// code — `rhombPentagons`, `rhombDeflation`, `rhombKitesDarts`, `rhombAmmann`,
// the curve sectors — which is exactly why there is no tile designer: a new
// figure means a new function. This is the same geometry expressed as data,
// with one interpreter, so that a figure can come from the repo or from the
// reader's own browser and nothing downstream can tell the difference.
//
// Jake, 2026-12-23: *"I want to make a tile designer. I want it to be able to
// create or alter tiles for a given dressing. […] It will be very edge aware
// (or should I say arrow aware). common points like dressing edge crossing and
// fill crossings. The center of the tile will be more fluid, but the axial
// symmetry inherent in these tile types will be enforced."*
//
// ── THE FRAME: EDGE COORDINATES ──────────────────────────────────────
//
// A point is `(a, b)`, meaning E + a·e1 + b·e2, where E is the tile's extreme
// corner and e1, e2 are the two edges leaving it. So:
//
//     (0,0)  the extreme corner          (1,1)  the corner opposite it
//     (a,0)  on the first near edge      (1,b)  on the far edge beyond (1,0)
//     (a,a)  on the tile's own axis      (1/2,1/2)  the center
//
// Three things fall out of this choice, and they are the reason for it:
//
//  1. THE MIRROR IS A SWAP. Reflecting across the axis is `(a,b) → (b,a)`,
//     exactly, in integer arithmetic. §32.2 measured that every figure the
//     view draws is mirror-symmetric about that axis to machine epsilon — all
//     five dressings, both shapes — so the symmetry Jake asks to have enforced
//     is not a constraint to police here, it is the coordinate system. A
//     figure is authored as a HALF TILE and the other half is this swap.
//  2. THE RULER IS EXACT. Every crossing the existing figures make with an
//     edge is at a φ-ladder fraction (see `RULER`), and a fraction along an
//     edge is just one of the two coordinates.
//  3. NO TRIGONOMETRY, and no dependence on where the tile sits or which way
//     round its vertices were listed.
//
// Distances (an n-gon's radius, a sector's radii) are in EDGE UNITS, which the
// skew of the frame does not touch: a rhomb's edge is 1.
//
// Angles are in degrees from the tile's AXIS — the bisector at the extreme
// corner, pointing into the tile — positive turning toward e2. That is
// orientation-free (it is defined from e1 and e2 themselves, not from the
// plane), and under the mirror it simply negates.

import { extremeCorner } from "./decor.js";
import { clipToConvex } from "./region.js";
import type { Rhomb, Vec2 } from "./types.js";

export const PHI = (1 + Math.sqrt(5)) / 2;

/**
 * THE RULER — the fractions along an edge that the existing figures actually
 * use, measured (PLAN §32.3) rather than chosen:
 *
 * | figure | near edges | far edges |
 * |---|---|---|
 * | pentaplex, arrow-build | 1/φ² | 1/φ³ (T), 1−1/φ³ (t) |
 * | next-gen | 0, 1 | 0, 1, 1/φ (T), 1/φ² (t) |
 * | kites | 0, 1 | 0, 1 |
 * | ammann | φ/2 | 1/2, 1/(4φ) (T), 1−1/(4φ) (t) |
 *
 * It is the Fibonacci ladder, which is the whole reason the dressings agree
 * across a shared edge: a crossing sits at one of these fractions from the
 * TAIL of that edge's single arrow, so the neighbor places the same point.
 * The designer snaps to it and names what it snapped to.
 */
export const RULER: readonly { readonly name: string; readonly at: number }[] = [
    { name: "0", at: 0 },
    { name: "1/(4φ)", at: 1 / (4 * PHI) },
    { name: "1/φ³", at: 1 / (PHI * PHI * PHI) },
    { name: "1/φ²", at: 1 / (PHI * PHI) },
    { name: "1/2", at: 1 / 2 },
    { name: "1/φ", at: 1 / PHI },
    { name: "φ/2", at: PHI / 2 },
    { name: "1−1/(4φ)", at: 1 - 1 / (4 * PHI) },
    { name: "1", at: 1 },
];

/** The ruler mark a fraction is sitting on, or null if it is off the ladder. */
export function onRuler(f: number, tol = 1e-9): string | null {
    for (const { name, at } of RULER) if (Math.abs(at - f) <= tol) return name;
    return null;
}

/** A point in edge coordinates: E + a·e1 + b·e2. */
export type Pt = readonly [number, number];

/**
 * What a piece of a figure is painted as. Open on purpose — a role is a name
 * the DRESSING resolves against the palette it already has (`Pe1`, `Pe3` and
 * the P1 ground for the pentaplex; the dark and blue sectors for the curves;
 * `thin` for the deflation; `dart` for P2; `bar` for the ammann chords), so
 * adding a figure never means adding a color here.
 */
export type Role = string;

/**
 * One piece of a figure.
 *
 * `mirror` is AUTO by default: the interpreter builds the mirrored piece and
 * drops it when it coincides with the original, so a pentagon sitting on the
 * axis is drawn once and a pair either side of it is drawn twice, with nothing
 * to declare. Say `mirror: false` to suppress the twin of a piece that crosses
 * the axis without being symmetric — the ammann chain is the case: its
 * endpoints are a mirror pair and its zigzag between them is not.
 */
export type Shape =
    /** A closed polygon through these points. */
    | { kind: "poly"; points: readonly Pt[]; role: Role; mirror?: boolean }
    /** An open polyline — the ammann chords, a next-gen edge set. */
    | { kind: "path"; points: readonly Pt[]; role: Role; mirror?: boolean }
    /** A regular n-gon: `r` is the circumradius, `angle` puts corner 0. */
    | { kind: "ngon"; at: Pt; r: number; n?: number; angle?: number;
        role: Role; mirror?: boolean }
    /**
     * The wedge at one CORNER, between that corner's own two edges, from
     * radius `r0` to `r1`. `at` must be a corner — (0,0), (1,0), (0,1) or
     * (1,1) — since the wedge is the corner's interior angle; `r0` 0 makes it
     * a solid sector rather than a band.
     */
    | { kind: "sector"; at: Pt; r0: number; r1: number; role: Role; mirror?: boolean };

/** A figure: one dressing, one name, and the half-tile for each shape. */
export interface Figure {
    /** Format version. Stored figures carry it; the loader refuses others. */
    version: 1;
    /** What the dropdown shows, and what a share link names. */
    name: string;
    /** Which dressing this is a figure FOR. */
    dressing: "pentaplex" | "curves" | "nextgen" | "kites" | "ammann";
    /** The pieces on a thick rhomb, and on a thin. */
    thick: readonly Shape[];
    thin: readonly Shape[];
    /**
     * THE KP RHOMBS, AUTHORED — PLAN §32 phase 5. Absent on nearly every
     * figure, and absent is the point: a KP rhomb then wears the CROSS-CUT of
     * the halves above, which is what "derived first" means (§32.4) and what
     * every figure did until a reader asked for something else.
     *
     * Present, they are geometry of their own, and they are a half-tile like
     * the others — about the OTHER DIAGONAL. Measured: each reading is
     * symmetric about the axis through the extreme corner (`Mx(F0) = F0`,
     * §32.2) and the other diagonal carries one reading onto the other
     * (`My(F0) = F2`), so the cross-cut — quarter q from reading 0 or 2
     * alternately — comes back to itself under `My`, which maps quarter q to
     * quarter q^1. So a KP figure has a mirror too; it is the diagonal through
     * the corner where the doubles meet, and in edge coordinates it is
     * `(a,b) → (1−b, 1−a)`.
     */
    thickKp?: readonly Shape[];
    thinKp?: readonly Shape[];
    /** Free text the designer keeps; never read by the interpreter. */
    note?: string;
}

/** One piece of a figure, placed in tiling coordinates and ready to paint. */
export interface RenderedShape {
    role: Role;
    closed: boolean;
    points: Vec2[];
}

/** How many segments an arc is drawn with — `drawCurveReading`'s own count. */
const ARC_N = 10;

/**
 * Place a figure on one tile, for one reading.
 *
 * Returns null exactly where the hand-written dressings return nothing: when
 * the tile has no extreme corner at this index window, which is the off-Penrose
 * middle (PLAN §26) — so a caller can keep treating "no reading" as "draw
 * nothing" and the KP variants (§30.29) still come from `dressings`, which
 * calls this once per reading or once per quarter and clips.
 */
export function renderFigure(
    fig: Figure, r: Rhomb, lo: number, levels = 4, extAt?: 0 | 2, kp = false,
): RenderedShape[] | null {
    // An authored KP half, when one is asked for AND the figure has one. Ask
    // `hasKp` first: null here means "no extreme corner" everywhere else, and
    // a caller that cannot tell the two apart would silently draw nothing.
    const shapes = kp ? kpHalf(fig, r.thick) : (r.thick ? fig.thick : fig.thin);
    if (!shapes) return null;
    const ext = extremeCorner(r, lo, levels, extAt);
    if (ext === null) return null;
    const V = r.vertices;
    const E = V[ext];
    const e1: Vec2 = [V[(ext + 1) % 4][0] - E[0], V[(ext + 1) % 4][1] - E[1]];
    const e2: Vec2 = [V[(ext + 3) % 4][0] - E[0], V[(ext + 3) % 4][1] - E[1]];
    const out: RenderedShape[] = [];
    for (const shape of shapes) {
        const self = place(shape, E, e1, e2, "none");
        out.push(self);
        if (shape.mirror === false) continue;
        // AUTO: the twin, unless it is the same piece. Compared as a point
        // SET so a path and its reverse count as one — the mirror of a chain
        // across the axis is that chain walked backwards.
        const twin = place(shape, E, e1, e2, kp ? "kp" : "penrose");
        if (!same(self.points, twin.points)) out.push(twin);
    }
    return out;
}

/** The authored KP half for this shape, or undefined — §32 phase 5. */
export function kpHalf(fig: Figure, thick: boolean): readonly Shape[] | undefined {
    const half = thick ? fig.thickKp : fig.thinKp;
    return half && half.length ? half : undefined;
}

/** Does this figure say what a KP rhomb of that shape wears? */
export function hasKp(fig: Figure, thick: boolean): boolean {
    return kpHalf(fig, thick) !== undefined;
}

/**
 * One shape in tiling coordinates, mirrored or not.
 *
 * TWO MIRRORS, one per kind of tile:
 *
 * - **penrose** — `(a,b) → (b,a)`, the reflection across the axis through the
 *   extreme corner. Applied by handing `place` the two edges the other way
 *   round, so there is one expansion and not two.
 * - **kp** — `(a,b) → (1−b, 1−a)`, the reflection across the OTHER diagonal,
 *   the one through the corner where a KP rhomb's doubles meet (§32 phase 5).
 *   It fixes (1,0) and (0,1) and swaps the other two corners.
 *
 * An n-gon's angle follows: negated by the first, since the axis is fixed and
 * the perpendicular turns over; `180 − angle` by the second, which turns the
 * axis itself over and leaves the perpendicular alone.
 */
function place(
    shape: Shape, E: Vec2, e1: Vec2, e2: Vec2, flip: "none" | "penrose" | "kp",
): RenderedShape {
    const [f1, f2] = flip === "penrose" ? [e2, e1] : [e1, e2];
    const map = (p: Pt): Pt =>
        (flip === "kp" ? [1 - p[1], 1 - p[0]] as Pt : p);
    const at = (raw: Pt): Vec2 => {
        const p = map(raw);
        return [E[0] + p[0] * f1[0] + p[1] * f2[0], E[1] + p[0] * f1[1] + p[1] * f2[1]];
    };
    // The axis and the perpendicular on the e2 side, as unit vectors. Both are
    // read off the two edges, so neither depends on the order the tile's
    // vertices were listed in.
    const u = unit([f1[0] + f2[0], f1[1] + f2[1]]);
    const dot = f2[0] * u[0] + f2[1] * u[1];
    const w = unit([f2[0] - dot * u[0], f2[1] - dot * u[1]]);
    /** A point `d` away from `c` at `deg` from the axis, turning toward e2. */
    const polar = (c: Vec2, d: number, deg: number): Vec2 => {
        const t = deg * Math.PI / 180;
        const cs = Math.cos(t), sn = Math.sin(t);
        return [c[0] + d * (cs * u[0] + sn * w[0]), c[1] + d * (cs * u[1] + sn * w[1])];
    };
    switch (shape.kind) {
        case "poly":
            return { role: shape.role, closed: true, points: shape.points.map(at) };
        case "path":
            return { role: shape.role, closed: false, points: shape.points.map(at) };
        case "ngon": {
            const n = shape.n ?? 5;
            const c = at(shape.at);
            const raw = shape.angle ?? 0;
            const a0 = flip === "penrose" ? -raw : flip === "kp" ? 180 - raw : raw;
            const pts: Vec2[] = [];
            for (let k = 0; k < n; k++) pts.push(polar(c, shape.r, a0 + k * 360 / n));
            return { role: shape.role, closed: true, points: pts };
        }
        case "sector": {
            // The corner's own wedge: from one of its edges round to the other,
            // which in this frame is from the direction of one neighbor to the
            // direction of the other.
            const c = at(shape.at);
            const [p, q] = cornerArms(map(shape.at), E, f1, f2);
            const a0 = Math.atan2(p[1], p[0]);
            let d = Math.atan2(q[1], q[0]) - a0;
            while (d > Math.PI) d -= 2 * Math.PI;
            while (d < -Math.PI) d += 2 * Math.PI;
            const pts: Vec2[] = [];
            for (let i = 0; i <= ARC_N; i++) {
                const t = a0 + d * i / ARC_N;
                pts.push([c[0] + shape.r1 * Math.cos(t), c[1] + shape.r1 * Math.sin(t)]);
            }
            if (shape.r0 > 0) {
                for (let i = ARC_N; i >= 0; i--) {
                    const t = a0 + d * i / ARC_N;
                    pts.push([c[0] + shape.r0 * Math.cos(t), c[1] + shape.r0 * Math.sin(t)]);
                }
            } else {
                pts.push([c[0], c[1]]);
            }
            return { role: shape.role, closed: true, points: pts };
        }
    }
}

/** The two edge directions leaving a corner, as unit vectors. */
function cornerArms(at: Pt, _E: Vec2, e1: Vec2, e2: Vec2): [Vec2, Vec2] {
    const [a, b] = at;
    const s1 = a === 0 ? 1 : -1;            // toward (1,b) or back toward (0,b)
    const s2 = b === 0 ? 1 : -1;
    return [unit([s1 * e1[0], s1 * e1[1]]), unit([s2 * e2[0], s2 * e2[1]])];
}

function unit(v: Vec2): Vec2 {
    const L = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / L, v[1] / L];
}

/** The same points, in any order and either direction, within a hair. */
function same(a: readonly Vec2[], b: readonly Vec2[], tol = 1e-9): boolean {
    if (a.length !== b.length) return false;
    const used = new Array(b.length).fill(false);
    for (const p of a) {
        let hit = -1;
        for (let i = 0; i < b.length && hit < 0; i++) {
            if (!used[i] && Math.hypot(b[i][0] - p[0], b[i][1] - p[1]) <= tol) hit = i;
        }
        if (hit < 0) return false;
        used[hit] = true;
    }
    return true;
}

/**
 * THE FIGURES THEMSELVES live in `figures/*.json` and are compiled into
 * `geometry/builtins.ts` by `tools/figgen.mjs` — PLAN §32 phase 3.
 *
 * They were literals here while phase 1 settled the format. They are data now
 * for the reason the format exists: a figure in the repo and the same figure in
 * a reader's browser have to be one thing, so promotion from the designer is a
 * file copy and not a translation into code (§32.5).
 *
 * This module is the FORMAT and the interpreter. It knows no figures.
 */

// ── Does it assemble? — PLAN §32.3, built in phase 4 ─────────────────
//
// A figure is legal only if two tiles sharing an edge put the same marks on it.
// That is the whole of what "edge aware" means (Jake: *"It will be very edge
// aware (or should I say arrow aware). common points like dressing edge
// crossing and fill crossings"*), and it is why every crossing the existing
// figures make sits at a φ-ladder fraction from the tail of that edge's single
// arrow: both tiles read the same arrow, so both place the same point.
//
// Rather than restate that rule and check a figure against it, this MEASURES —
// lay the figure over a real patch and compare what the two tiles on each shared
// edge actually drew. The same thing `tools/kp.test.mjs` does for the coded
// figures, turned into something the designer can run on every drag.

/** Where a figure's pieces cross one edge of a tile, as fractions along it. */
export function edgeCrossings(
    shapes: readonly RenderedShape[], a: Vec2, b: Vec2, tol = 1e-9,
): number[] {
    const ex = b[0] - a[0], ey = b[1] - a[1];
    const len2 = ex * ex + ey * ey;
    if (len2 < tol) return [];
    const out: number[] = [];
    const add = (t: number) => {
        if (t < -tol || t > 1 + tol) return;
        const v = Math.min(1, Math.max(0, t));
        if (!out.some((u) => Math.abs(u - v) <= 1e-7)) out.push(v);
    };
    for (const shape of shapes) {
        const pts = shape.points;
        const n = pts.length;
        const last = shape.closed ? n : n - 1;
        for (let i = 0; i < last; i++) {
            const p = pts[i], q = pts[(i + 1) % n];
            // Where this segment meets the edge's line, and the edge the
            // segment's — both parameters, so a touch at an endpoint counts
            // and a parallel miss does not.
            const dx = q[0] - p[0], dy = q[1] - p[1];
            const den = ex * dy - ey * dx;
            const px = p[0] - a[0], py = p[1] - a[1];
            if (Math.abs(den) < 1e-12) {
                // Parallel. It still crosses if it LIES on the edge, which is
                // what a piece drawn along an edge does.
                if (Math.abs(px * ey - py * ex) > 1e-9) continue;
                add((px * ex + py * ey) / len2);
                add(((q[0] - a[0]) * ex + (q[1] - a[1]) * ey) / len2);
                continue;
            }
            const s = (px * dy - py * dx) / den;        // along the edge
            const u = (px * ey - py * ex) / den;        // along the segment
            if (u < -1e-9 || u > 1 + 1e-9) continue;
            add(s);
        }
    }
    return out.sort((x, y) => x - y);
}

/** One tile-local edge, named by where it sits relative to the extreme corner. */
export const EDGE_NAMES = ["near 1", "far 1", "far 2", "near 2"] as const;

export interface Agreement {
    /** Shared edges examined, and how many of them disagreed. */
    shared: number;
    bad: number;
    /** Per tile-local edge: did every instance of it agree, and an example. */
    edges: {
        name: string;
        ok: boolean;
        /** A fraction one tile drew and its neighbor did not. */
        at: number | null;
    }[];
}

/**
 * Lay a figure over a patch and ask whether it assembles.
 *
 * Every shared edge is looked at from both sides, with the crossings measured
 * from the SAME end of it, so what is compared is points in the plane and not
 * two tiles' bookkeeping. A disagreement is attributed to the tile-local edge
 * it was found on — near or far of the extreme corner — because that is what
 * the designer can do something about: the ruler mark a node is sitting on.
 */
export function figureAgreement(
    fig: Figure, rhombs: readonly Rhomb[], lo: number, levels = 4,
    opts: {
        tol?: number;
        /**
         * Which tiles wear the figure's AUTHORED KP half — §32 phase 5. Off a
         * Penrose patch this is the solver's answer, and the caller is the one
         * who has it; on Penrose nothing is KP and the default is right.
         */
        kpOf?: (r: Rhomb) => boolean;
        /**
         * Which reading a tile was decided to have. Off the class the index
         * spans five levels and the middle tiles have no extreme corner of
         * their own — the solver is what gives them one, and without its answer
         * those tiles would be skipped and the measurement would be of the easy
         * ones only.
         */
        readingOf?: (r: Rhomb) => 0 | 2 | undefined;
    } = {},
): Agreement {
    const tol = opts.tol ?? 1e-6;
    const key = (p: Vec2) => `${Math.round(p[0] * 1e6)},${Math.round(p[1] * 1e6)}`;
    /** Every tile's crossings, by shared-edge key, measured from the LOW key. */
    const seen = new Map<string, { at: number[]; local: number }[]>();
    for (const r of rhombs) {
        const kp = opts.kpOf?.(r) ?? false;
        const extAt = opts.readingOf?.(r);
        const shapes = renderFigure(fig, r, lo, levels, extAt, kp);
        if (!shapes) continue;
        const ext = extremeCorner(r, lo, levels, extAt);
        if (ext === null) continue;
        for (let k = 0; k < 4; k++) {
            const p = r.vertices[(ext + k) % 4], q = r.vertices[(ext + k + 1) % 4];
            const kp = key(p), kq = key(q);
            const flip = kp > kq;
            const id = flip ? `${kq}|${kp}` : `${kp}|${kq}`;
            // The INTERIOR of the edge only. A piece that passes exactly
            // through a corner — the curve marking's outer arc does, its
            // radius being 1 from the corner opposite — is not an edge
            // crossing two tiles have to agree about: that point belongs to
            // the three to five tiles around the vertex, and a pairwise edge
            // test is the wrong instrument for it. Measured: without this the
            // shipped curve figure "disagrees" on 148 of 623 shared edges, all
            // of them at a fraction of 0 or 1, and nothing is wrong with it.
            const at = edgeCrossings(shapes, p, q)
                .filter((t) => t > 1e-6 && t < 1 - 1e-6)
                .map((t) => (flip ? 1 - t : t));
            const list = seen.get(id) ?? [];
            list.push({ at: at.sort((x, y) => x - y), local: k });
            seen.set(id, list);
        }
    }
    const edges = EDGE_NAMES.map((name) => ({ name, ok: true, at: null as number | null }));
    let shared = 0, bad = 0;
    for (const list of seen.values()) {
        if (list.length !== 2) continue;              // the patch's own rim
        shared++;
        const [x, y] = list;
        const same = x.at.length === y.at.length
            && x.at.every((t, i) => Math.abs(t - y.at[i]) <= tol);
        if (same) continue;
        bad++;
        // Name the fraction one side drew that the other did not, which is the
        // thing a reader has just dragged.
        const odd = x.at.find((t) => !y.at.some((u) => Math.abs(t - u) <= tol))
            ?? y.at.find((t) => !x.at.some((u) => Math.abs(t - u) <= tol))
            ?? null;
        for (const side of list) {
            const e = edges[side.local];
            e.ok = false;
            if (e.at === null && odd !== null) e.at = odd;
        }
    }
    return { shared, bad, edges };
}


// ── The cross-cut, flattened — PLAN §32 phase 5 ──────────────────────
//
// Authoring a KP half has to start from something that WORKS, and the obvious
// seed — the Penrose half, placed in the KP frame — does not: measured, it
// disagrees with its neighbors on 334 of 621 shared edges off the class, which
// is a trap rather than a starting point.
//
// The cross-cut does work (§30.25 measured it on the coded drawers), and though
// it is a CLIP rather than a figure, what a clip leaves is a polygon. So this
// flattens it: each quarter's pieces, cut to that quarter, as ordinary `poly`
// and `path` pieces in edge coordinates. The result draws exactly what the
// derived cross-cut draws — and is editable, which the clip was not.

/** Where a point in the tile's plane lands in edge coordinates. */
export function edgeOf(p: Vec2, r: Rhomb, ext: number): Pt {
    const V = r.vertices;
    const E = V[ext];
    const e1 = [V[(ext + 1) % 4][0] - E[0], V[(ext + 1) % 4][1] - E[1]];
    const e2 = [V[(ext + 3) % 4][0] - E[0], V[(ext + 3) % 4][1] - E[1]];
    const px = p[0] - E[0], py = p[1] - E[1];
    const det = e1[0] * e2[1] - e1[1] * e2[0];
    return [(px * e2[1] - py * e2[0]) / det, (e1[0] * py - e1[1] * px) / det];
}

/** One quarter of a tile, as a triangle: its center and two corners. */
function quarterOf(r: Rhomb, ext: number, q: number): Vec2[] {
    const V = r.vertices;
    const mid: Vec2 = [(V[0][0] + V[2][0]) / 2, (V[0][1] + V[2][1]) / 2];
    return [mid, V[(ext + q) % 4], V[(ext + q + 1) % 4]];
}

/** The part of an open chain inside a convex hull, as runs. */
function clipPath(pts: readonly Vec2[], hull: readonly Vec2[]): Vec2[][] {
    const inside = (p: Vec2) => {
        let area = 0;
        for (let i = 0; i < hull.length; i++) {
            const [x1, y1] = hull[i], [x2, y2] = hull[(i + 1) % hull.length];
            area += x1 * y2 - x2 * y1;
        }
        const s = area >= 0 ? 1 : -1;
        for (let i = 0; i < hull.length; i++) {
            const [x1, y1] = hull[i], [x2, y2] = hull[(i + 1) % hull.length];
            if (s * ((x2 - x1) * (p[1] - y1) - (y2 - y1) * (p[0] - x1)) < -1e-9) return false;
        }
        return true;
    };
    const runs: Vec2[][] = [];
    let run: Vec2[] = [];
    // Sampled rather than solved: a chain is cut at the hull's edges, and
    // walking it in short steps finds those crossings to within a pixel at any
    // size this is drawn, without a second intersection routine.
    const STEPS = 24;
    for (let i = 0; i < pts.length - 1; i++) {
        for (let k = 0; k <= STEPS; k++) {
            const t = k / STEPS;
            const p: Vec2 = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t,
                             pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
            if (inside(p)) run.push(p);
            else if (run.length) { runs.push(run); run = []; }
        }
    }
    if (run.length) runs.push(run);
    return runs.filter((x) => x.length >= 2);
}

/**
 * The cross-cut of a figure's half, as pieces — the seed for an authored KP
 * half (§32 phase 5).
 *
 * `extsOf` names the reading each quarter takes, which is the solver's own
 * answer: `[0, 2, 0, 2]` is the swap this project draws (§30.13).
 */
export function crossCutHalf(
    fig: Figure, thick: boolean, exts: readonly (0 | 2)[] = [0, 2, 0, 2],
): Shape[] {
    const h = thick ? Math.PI / 5 : 2 * Math.PI / 5;
    const dx = Math.sin(h), dy = Math.cos(h);
    const r = {
        vertices: [[0, -dy], [dx, 0], [0, dy], [-dx, 0]] as Vec2[],
        kTuples: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]],
        cls: thick ? 2 : 1, thick, j: 0, k: thick ? 2 : 1, nj: 0, nk: 0, x0: 0, y0: 0,
    } as Rhomb;
    const out: Shape[] = [];
    for (let q = 0; q < 4; q++) {
        const hull = quarterOf(r, 0, q);
        for (const piece of renderFigure(fig, r, 1, 4, exts[q]) ?? []) {
            if (piece.closed) {
                const cut = clipToConvex(piece.points.map((p) => [...p] as Vec2), hull);
                if (cut.length >= 3) {
                    out.push({ kind: "poly", role: piece.role, mirror: false,
                               points: cut.map((p) => edgeOf(p, r, 0)) });
                }
            } else {
                for (const run of clipPath(piece.points, hull)) {
                    out.push({ kind: "path", role: piece.role, mirror: false,
                               points: run.map((p) => edgeOf(p, r, 0)) });
                }
            }
        }
    }
    return out;
}
