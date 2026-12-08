// What a singularity resolves into.
//
// A crossing of two lines dualises to one rhomb. When k lines meet at a point it
// dualises to a **2k-gon with unit sides** — Lutfalla states exactly this and his
// Figure 3 draws the rhomb, the hexagon and the octagon. So a concurrency is not
// a hole in the tiling: it is C(k,2) rhombs, one per pair of lines, stacked into a
// space that would hold them side by side if the lines were pulled apart.
//
//     3 lines -> hexagon,   3 rhombs
//     4 lines -> octagon,   6 rhombs
//     5 lines -> decagon,  10 rhombs
//
// The outline is not synthesized from the directions and hoped over: the 2k
// sectors around the point are sampled, each one's K-tuple taken, and each mapped
// through f to give a corner. The zonogon decomposition is then laid inside it, so
// the drawing and the construction cannot disagree.

import type { Concurrency, Pentagrid, Vec2 } from "./types.js";
import { computeKTuple, dualVertex } from "./pentagrid.js";

export interface ResolutionRhomb {
    corners: Vec2[];
    /** The two families whose lines make it. */
    a: number;
    b: number;
    /** Their separation, 1..floor(n/2) — the rhomb's shape. */
    cls: number;
    /** The n = 5 reading of cls. */
    thick: boolean;
}

/**
 * The angle code, which is the real name of one of these shapes (Jake's scheme).
 *
 * A digit d is a vertex whose interior angle is 180 - d*(180/n) — the supplement
 * of the gap between two consecutive generators, in units of 180/n. Sorted, the
 * digits of a 2k-gon are a partition of **n** into k parts, always, because the
 * gaps around a half turn must add to 180.
 *
 * So the shapes available at a given n are exactly the partitions of n into two
 * or more parts — six at n = 5, fourteen at n = 7 — and the code names them
 * without a lookup table and without changing when n does:
 *
 *     14     thin rhomb        113    thin hexagon
 *     23     thick rhomb       1112   octagon
 *     122    thick hexagon     11111  decagon
 */
export type AngleCode = string;

export interface Resolution {
    /** Where it sits, in TILING coordinates. */
    x: number;
    y: number;
    /** The 2k-gon, in tiling coordinates. */
    outline: Vec2[];
    /**
     * The K-tuple behind each corner, in the same order.
     *
     * A corner is a dual vertex like any other, so it has a Wieringa index — which
     * is what a lifted 2k-gon needs to sit at the right heights. Kept rather than
     * recomputed because the sector sample that found it is the only place the
     * tie-break is resolved consistently.
     */
    outlineK: number[][];
    /** The C(k,2) rhombs superposed there. */
    rhombs: ResolutionRhomb[];
    /** hexagon, octagon, decagon, or "2k-gon" past that. */
    name: string;
    /** The angle code: sorted gaps in units of 180/n, a partition of n. */
    code: AngleCode;
    /** Which families meet. */
    families: number[];
    thick: number;
    thin: number;
}

const NAMES: Record<number, string> = {
    4: "rhomb", 6: "hexagon", 8: "octagon", 10: "decagon", 12: "dodecagon", 14: "tetradecagon",
};

/** Friendly names where a shape is common enough to have earned one (n = 5). */
const FAMILIAR: Record<string, string> = {
    "14": "thin rhomb",
    "23": "thick rhomb",
    "122": "thick hexagon",
    "113": "thin hexagon",
    "1112": "octagon",
    "11111": "decagon",
};

/**
 * The angle code for a set of families: the gaps between consecutive generator
 * directions, taken modulo a half turn, in units of 180/n.
 */
export function angleCode(pg: Pentagrid, families: readonly number[]): AngleCode {
    const unit = 180 / pg.n;
    const at = families
        .map((j) => {
            const [x, y] = pg.directions[j];
            const deg = (Math.atan2(y, x) * 180) / Math.PI;
            return ((deg % 180) + 180) % 180;          // a generator has no sign
        })
        .sort((p, q) => p - q);
    const gaps: number[] = [];
    for (let i = 0; i < at.length; i++) {
        gaps.push(i + 1 < at.length ? at[i + 1] - at[i] : 180 - at[at.length - 1] + at[0]);
    }
    return gaps.map((g) => Math.round(g / unit)).sort((p, q) => p - q).join("");
}

/**
 * How far into a sector to sample. Small against the line spacing of 1.
 *
 * AND LARGE AGAINST THE RESIDUAL, which is the half of it that was missing —
 * PLAN §20.13. At an exact concurrency the three lines meet at a point and any
 * probe inside the sector reads the same K-tuple. At a NEAR one — a γ snapped
 * onto a concurrency it cannot represent — the lines are displaced by up to
 * ~5e-5, and a probe at radius d sees that as an angular error of about ε/d.
 * At 1e-4 that is half a radian, 29°, against an 18° half-sector: the probe
 * crosses into the next sector, reads a K off by one in one family, and the
 * corner lands one whole generator away.
 *
 * Measured before the fix: 162 of 750 K-gons had a corner off by exactly
 * 1.0000, every one of them a `113` — the thin hexagon has the narrowest
 * sectors and so the least margin. Jake saw precisely that: *"White isoceles
 * triangle… Like a side was missed on. The hexagon leaving a blank triangle"*,
 * on green hexes.
 *
 * So the caller says how far out to go when it knows γ is only near. 1e-2
 * against a 5e-5 residual is 0.3° of error, and still a hundredth of the line
 * spacing.
 */
const PROBE = 1e-4;

/**
 * The 2k-gon a concurrency stands for, and the rhombs stacked inside it.
 *
 * `c.families` says which lines meet; everything else follows from the pentagrid.
 */
export function resolveConcurrency(
    pg: Pentagrid, c: Concurrency, probe: number = PROBE,
): Resolution | null {
    const fams = [...c.families].sort((p, q) => p - q);
    const k = fams.length;
    if (k < 2) return null;

    // The k lines cut the neighborhood into 2k sectors. Their boundaries run
    // along the lines, so the boundary directions are the normals turned a
    // quarter turn — 2k of them once both ways are counted.
    const TAU = 2 * Math.PI;
    // Normalized into one turn before sorting. atan2 returns negatives and the
    // opposite ray can land past 2pi, so an unnormalized sort interleaves the rays
    // wrongly and the "sectors" straddle the lines instead of lying between them.
    const norm = (a: number) => ((a % TAU) + TAU) % TAU;
    const bounds: number[] = [];
    for (const j of fams) {
        const [vx, vy] = pg.directions[j];
        const a = Math.atan2(vx, -vy);            // along the line
        bounds.push(norm(a), norm(a + Math.PI));
    }
    bounds.sort((p, q) => p - q);

    // One corner per sector: sample just inside it, read the K-tuple, map it.
    const outline: Vec2[] = [];
    const outlineK: number[][] = [];
    for (let i = 0; i < bounds.length; i++) {
        const lo = bounds[i];
        const hi = i + 1 < bounds.length ? bounds[i + 1] : bounds[0] + TAU;
        const mid = (lo + hi) / 2;
        const px = c.x + probe * Math.cos(mid);
        const py = c.y + probe * Math.sin(mid);
        const K = computeKTuple(pg, px, py);
        outlineK.push(K);
        outline.push(dualVertex(pg, K));
    }

    let cxs = 0, cys = 0;
    for (const [x, y] of outline) { cxs += x; cys += y; }
    const cx = cxs / outline.length, cy = cys / outline.length;

    // The zonogon tiling, laid inside that outline. Generators sorted by angle;
    // the tile for pair (i, j) sits at the sum of the generators before j other
    // than i, measured from the corner where the walk starts.
    const gens = fams
        .map((j) => ({ j, v: pg.directions[j] as Vec2 }))
        .sort((p, q) => Math.atan2(p.v[1], p.v[0]) - Math.atan2(q.v[1], q.v[0]));

    let sx = 0, sy = 0;
    for (const g of gens) { sx += g.v[0]; sy += g.v[1]; }
    const startX = cx - sx / 2, startY = cy - sy / 2;

    const rhombs: ResolutionRhomb[] = [];
    let thick = 0, thin = 0;
    for (let i = 0; i < k; i++) {
        for (let j = i + 1; j < k; j++) {
            let bx = startX, by = startY;
            for (let m = 0; m < j; m++) {
                if (m === i) continue;
                bx += gens[m].v[0];
                by += gens[m].v[1];
            }
            const [ax, ay] = gens[i].v;
            const [dx, dy] = gens[j].v;
            const sep = Math.abs(gens[i].j - gens[j].j);
            const cls = Math.min(sep, pg.n - sep);
            const isThick = cls === 1;
            if (isThick) thick++; else thin++;
            rhombs.push({
                a: gens[i].j, b: gens[j].j, cls, thick: isThick,
                corners: [
                    [bx, by], [bx + ax, by + ay],
                    [bx + ax + dx, by + ay + dy], [bx + dx, by + dy],
                ],
            });
        }
    }

    const code = angleCode(pg, fams);
    return {
        x: cx, y: cy, outline, outlineK, rhombs, code,
        name: FAMILIAR[code] ?? NAMES[2 * k] ?? `${2 * k}-gon`,
        families: fams, thick, thin,
    };
}

/** "K122 thick hexagon · 2 thick + 1 thin" — rather than "3 lines concurrent". */
export function describeResolution(r: Resolution): string {
    return `K${r.code} ${r.name} · ${r.thick} thick + ${r.thin} thin`;
}
