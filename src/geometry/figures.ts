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
    fig: Figure, r: Rhomb, lo: number, levels = 4, extAt?: 0 | 2,
): RenderedShape[] | null {
    const ext = extremeCorner(r, lo, levels, extAt);
    if (ext === null) return null;
    const V = r.vertices;
    const E = V[ext];
    const e1: Vec2 = [V[(ext + 1) % 4][0] - E[0], V[(ext + 1) % 4][1] - E[1]];
    const e2: Vec2 = [V[(ext + 3) % 4][0] - E[0], V[(ext + 3) % 4][1] - E[1]];
    const out: RenderedShape[] = [];
    for (const shape of (r.thick ? fig.thick : fig.thin)) {
        const self = place(shape, E, e1, e2, false);
        out.push(self);
        if (shape.mirror === false) continue;
        // AUTO: the twin, unless it is the same piece. Compared as a point
        // SET so a path and its reverse count as one — the mirror of a chain
        // across the axis is that chain walked backwards.
        const twin = place(shape, E, e1, e2, true);
        if (!same(self.points, twin.points)) out.push(twin);
    }
    return out;
}

/**
 * One shape in tiling coordinates, mirrored or not.
 *
 * The mirror is the swap `(a,b) → (b,a)`, which is the reflection across the
 * axis — applied by handing `place` the two edges the other way round, so
 * there is one expansion and not two. An n-gon's angle negates with it.
 */
function place(
    shape: Shape, E: Vec2, e1: Vec2, e2: Vec2, flip: boolean,
): RenderedShape {
    const [f1, f2] = flip ? [e2, e1] : [e1, e2];
    const at = (p: Pt): Vec2 =>
        [E[0] + p[0] * f1[0] + p[1] * f2[0], E[1] + p[0] * f1[1] + p[1] * f2[1]];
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
            const a0 = (shape.angle ?? 0) * (flip ? -1 : 1);
            const pts: Vec2[] = [];
            for (let k = 0; k < n; k++) pts.push(polar(c, shape.r, a0 + k * 360 / n));
            return { role: shape.role, closed: true, points: pts };
        }
        case "sector": {
            // The corner's own wedge: from one of its edges round to the other,
            // which in this frame is from the direction of one neighbor to the
            // direction of the other.
            const c = at(shape.at);
            const [p, q] = cornerArms(shape.at, E, f1, f2);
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

const R = 1 / (PHI * PHI);          // a P1 pentagon's circumradius: PENTA_R

/**
 * THE PENTAPLEX, AS DATA — the proof that the format is the right one.
 *
 * `rhombPentagons` is forty lines of vectors and bisectors; in edge
 * coordinates it is four numbers, because every center lands on the ruler:
 *
 *   thick  a Pe3 on the axis at (1/φ², 1/φ²) — its rear corners falling on the
 *          two near edges at 1/φ² exactly, which is the rule the figure obeys —
 *          and a Pe1 pair whose centers sit ON the far edges at (1, 1/φ²) and
 *          its mirror, one corner pointing back down the axis
 *   thin   a Pe1 pair centered on the far edges at (1, 1/φ) and its mirror,
 *          which is 1/φ² from the far corner: the same rule, read from the
 *          144° corner the thin places its figure from
 *
 * The Pe3 is its own mirror and is drawn once; each Pe1 is authored once and
 * the swap gives its twin. `tools/figures.test.mjs` measures this against
 * `rhombPentagons` point for point, on both shapes, both readings, and over
 * every tile of a real patch.
 */
export const PENTAPLEX: Figure = {
    version: 1,
    name: "penta",
    dressing: "pentaplex",
    thick: [
        { kind: "ngon", at: [R, R], r: R, angle: 0, role: "Pe3" },
        { kind: "ngon", at: [1, R], r: R, angle: 180, role: "Pe1" },
    ],
    thin: [
        { kind: "ngon", at: [1, 1 / PHI], r: R, angle: 180, role: "Pe1" },
    ],
};

/**
 * THE CURVE MARKING, AS DATA — the second figure, and the one that says why
 * `sector` is a primitive rather than a polygon with ten points in it.
 *
 * `drawCurveReading` fills two wedges: the dark one at the extreme corner out
 * to 1/4 of an edge, and the blue one at the corner opposite — a BAND from 3/4
 * to 1 on a thick, a solid wedge to 1/4 on a thin. Both are centered on the
 * tile's axis and both are therefore their own mirror, so each is authored once
 * and the interpreter draws it once.
 *
 * The radii are quarters rather than ruler marks: the curves are the one
 * dressing whose geometry is a RADIUS and not a crossing, and 1/4 and 3/4 are
 * what the view has drawn since §17. The arcs still meet across a shared edge
 * because the radii of the two corners sum to 1 — `decor.ts`'s ARC_T argument,
 * one ladder up.
 */
export const CURVES: Figure = {
    version: 1,
    name: "curve",
    dressing: "curves",
    thick: [
        { kind: "sector", at: [0, 0], r0: 0, r1: 0.25, role: "dark" },
        { kind: "sector", at: [1, 1], r0: 0.75, r1: 1, role: "blue" },
    ],
    thin: [
        { kind: "sector", at: [0, 0], r0: 0, r1: 0.25, role: "dark" },
        { kind: "sector", at: [1, 1], r0: 0, r1: 0.25, role: "blue" },
    ],
};

/**
 * The figures that ship with the page — PLAN §32.7 phase 2 reads them by name.
 *
 * Two so far. The deflation, P2 and the ammann bars follow with the registry;
 * what phase 1 had to settle was the FORMAT, and the two here between them
 * exercise every primitive it has.
 */
export const BUILT_IN: readonly Figure[] = [PENTAPLEX, CURVES];
