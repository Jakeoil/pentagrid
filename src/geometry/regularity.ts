// Regularity: decided exactly, and the float scan for how small things get.
//
// Three lines x·v_j = n - γ_j =: c_j are concurrent iff the 3x3 determinant
// vanishes, which expands to
//
//     c_a·sin(θ_c-θ_b) + c_b·sin(θ_a-θ_c) + c_c·sin(θ_b-θ_a) = 0
//
// For the pentagrid the θ are multiples of 72°, so dividing by sin 144° leaves
// every coefficient in {±1, ±φ} — and for all ten triples the split has the same
// shape: one c_j alone on one side, the other two together. Each condition is
// therefore u + φ·v = 0 with u, v rational, and since φ is irrational BOTH must
// vanish. The lone term gives γ_L ∈ Z, the pair gives γ_P + γ_Q ∈ Z. Hence
//
//     triple is singular  <=>  γ_L ∈ Z  AND  γ_P + γ_Q ∈ Z
//
// and therefore: if no γ_j is an integer, the pentagrid is regular EVERYWHERE.
// Ten integer comparisons, no tolerance and no window. This decides regularity,
// it does not test it — which is why γ has to be carried as exact rationals.

import type { Concurrency, Pentagrid, SmallRegion, Vec2, ViewRect } from "./types.js";
import { lineRange, solveIntersection } from "./pentagrid.js";

/**
 * [key, lone family, the other two] for each triple, from the coefficients.
 *
 * PENTAGRID ONLY. The split exists because dividing by sin 144 leaves the
 * coefficients in Z[phi], a quadratic field, so one equation over the reals
 * forces two over the rationals. At n = 7 the field is cubic and there are 35
 * triples; Lutfalla remarks that de Bruijn's characterization "is not easily
 * generalized". Ask `noIntegerGamma` for a sufficient condition that is.
 */
export const TRIPLES: readonly [string, number, [number, number]][] = [
    ["012", 1, [0, 2]], ["013", 3, [0, 1]], ["014", 0, [1, 4]], ["023", 0, [2, 3]],
    ["024", 2, [0, 4]], ["034", 4, [0, 3]], ["123", 2, [1, 3]], ["124", 4, [1, 2]],
    ["134", 1, [3, 4]], ["234", 3, [2, 4]],
];

/**
 * Exactly which triples are singular. Empty means provably regular, everywhere.
 *
 * gammaQ holds integer numerators over den, so "is an integer" is an exact
 * comparison rather than a tolerance. Negative numerators are fine: JS keeps the
 * sign on %, and only equality with zero is asked.
 */
export function singularTriples(gammaQ: readonly number[], den: number): string[] {
    const out: string[] = [];
    for (const [key, L, [P, Q]] of TRIPLES) {
        if (gammaQ[L] % den === 0 && (gammaQ[P] + gammaQ[Q]) % den === 0) out.push(key);
    }
    return out;
}

/** True when no γ is an integer, the sufficient condition for regularity. */
export function noIntegerGamma(gammaQ: readonly number[], den: number): boolean {
    return gammaQ.every((q) => q % den !== 0);
}

export interface ScanOptions {
    /** Only triples this close to concurrent get measured exactly. In the same
     *  units as `scale` multiplies into. */
    candidate?: number;
    /** Below this inradius (in MATH units) it is not a small triangle, it is a
     *  concurrency. No zoom makes a degenerate region hoverable. */
    concurrentTol?: number;
    /** Multiplies reported sizes. Pass the pixels-per-unit to get pixels. */
    scale?: number;
    /** Positions within this distance are the same concurrency. */
    cluster?: number;
}

export interface ScanResult {
    small: SmallRegion[];
    concurrencies: Concurrency[];
}

/**
 * Every region in vis small enough to be hard to hit, plus the concurrencies.
 *
 * The candidate filter is exact because the direction vectors are unit: the
 * perpendicular distance from a crossing P to the nearest line of family c is
 * exactly |d - round(d)| for d = P·v_c + γ_c. No square roots, and it is a real
 * distance rather than an estimate. Only survivors get a triangle measured.
 *
 * Caveat worth knowing: a fourth line can cut the triangle, in which case the
 * true region is smaller than reported. Rare at the sizes that matter — the lines
 * are one unit apart and these triangles are tiny — but the result is optimistic,
 * not conservative, when it happens.
 *
 * vis is in GRID coordinates.
 */
export function scanRegions(pg: Pentagrid, vis: ViewRect, opts: ScanOptions = {}): ScanResult {
    const candidate = opts.candidate ?? 24;
    const tol = opts.concurrentTol ?? 1e-9;
    const scale = opts.scale ?? 1;
    const cluster = opts.cluster ?? 1e-7;

    const small: SmallRegion[] = [];
    const degenerate: Vec2[] = [];
    const ranges: [number, number][] = [];
    for (let j = 0; j < pg.n; j++) ranges.push(lineRange(pg, j, vis));

    for (let a = 0; a < pg.n; a++) {
        for (let b = a + 1; b < pg.n; b++) {
            for (let c = b + 1; c < pg.n; c++) {
                for (let na = ranges[a][0]; na <= ranges[a][1]; na++) {
                    for (let nb = ranges[b][0]; nb <= ranges[b][1]; nb++) {
                        const P = solveIntersection(pg, a, b, na, nb);
                        if (!P) continue;
                        if (P[0] < vis.xMin || P[0] > vis.xMax ||
                            P[1] < vis.yMin || P[1] > vis.yMax) continue;

                        const d = pg.directions[c][0] * P[0] + pg.directions[c][1] * P[1] + pg.gamma[c];
                        const nc = Math.round(d);
                        if (Math.abs(d - nc) * scale > candidate) continue;

                        const Q = solveIntersection(pg, b, c, nb, nc);
                        const R = solveIntersection(pg, a, c, na, nc);
                        if (!Q || !R) continue;

                        const area = Math.abs(
                            (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0])
                        ) / 2;
                        const sP = Math.hypot(R[0] - Q[0], R[1] - Q[1]); // opposite P
                        const sQ = Math.hypot(R[0] - P[0], R[1] - P[1]); // opposite Q
                        const sR = Math.hypot(Q[0] - P[0], Q[1] - P[1]); // opposite R
                        const perim = sP + sQ + sR;
                        if (perim < 1e-15) { degenerate.push([P[0], P[1]]); continue; }

                        const inradius = 2 * area / perim;
                        if (inradius < tol) {
                            // The triangle has collapsed: concurrent, not close.
                            degenerate.push([P[0], P[1]]);
                            continue;
                        }
                        // The incenter, not the centroid: on a sliver the centroid
                        // can sit hard against an edge, while the incenter is
                        // furthest from all three.
                        small.push({
                            size: 2 * inradius * scale,
                            x: (sP * P[0] + sQ * Q[0] + sR * R[0]) / perim,
                            y: (sP * P[1] + sQ * Q[1] + sR * R[1]) / perim,
                        });
                    }
                }
            }
        }
    }

    // Every triple through the same point reports it, so cluster by position and
    // then count how many families actually pass through — that count, not the
    // number of triples, is the multiplicity worth reporting.
    //
    // THE REPRESENTATIVE IS THE MEAN, not the first one seen. With an exact
    // concurrency every report is the same point and the choice cannot matter.
    // With a near-concurrency — a γ snapped onto one, where the lines miss by
    // the rounding — the reports are the corners of a tiny triangle, and the
    // first corner found can sit a whole residual away from the crossing. The
    // family census is then measured from a corner and loses the third family,
    // which `resolveConcurrency` builds a rhomb from instead of a hexagon.
    // Averaging is what a centroid is for: it cancels the corners' offsets
    // instead of inheriting one of them.
    const groups: { x: number; y: number; n: number }[] = [];
    for (const [x, y] of degenerate) {
        const at = groups.find((g) => Math.hypot(g.x / g.n - x, g.y / g.n - y) < cluster);
        if (at) { at.x += x; at.y += y; at.n++; } else { groups.push({ x, y, n: 1 }); }
    }
    const concurrencies: Concurrency[] = [];
    for (const g of groups) {
        const x = g.x / g.n, y = g.y / g.n;
        const families: number[] = [];
        for (let j = 0; j < pg.n; j++) {
            const d = pg.directions[j][0] * x + pg.directions[j][1] * y + pg.gamma[j];
            if (Math.abs(d - Math.round(d)) < cluster) families.push(j);
        }
        concurrencies.push({ x, y, lines: families.length, families });
    }

    return { small, concurrencies };
}

/** A concurrency a straight path through γ-space runs into. */
export interface SnapHit {
    /** How far along the path it lies, signed. The path parameter, not a distance. */
    t: number;
    x: number;
    y: number;
    /** The three families that meet there. */
    families: [number, number, number];
}

/**
 * The nearest concurrency along a straight path through γ-space — PLAN §20.
 *
 * Jake: *"I would like a setting on the reticulum that would jump to that
 * setting while moving, and show the singularities in the current manner."* A
 * drag moves γ along a ray, γ(t) = γ + t·dir, and this says where on that ray
 * three gridlines meet.
 *
 * WHY IT IS EXACT. For a fixed triple of LINES — families a, b, c at indices
 * na, nb, nc — the (a,b) crossing P(t) moves affinely in t, because both lines
 * translate at a constant rate. So does γ_c(t). The condition that the third
 * line passes through the crossing,
 *
 *     h(t) = v_c · P(t) + γ_c(t) − nc = 0,
 *
 * is therefore affine, and two evaluations determine it: h is read at t = 0 and
 * t = 1 and the root is −h0 / (h1 − h0). No search, no tolerance, no iteration.
 * The determinant could be expanded by hand instead; sampling the same solver
 * the scan uses means the two cannot disagree about where a line is.
 *
 * WHY THE WINDOW IS NOT OPTIONAL. The roots are dense: they lie on the rank-3
 * lattice generated by the three cross products, whose ratios are irrational,
 * so without a bound on which lines count there is always a root arbitrarily
 * close and the drag would seize. `vis` is that bound, and it is the honest
 * one — a concurrency off screen shows nothing, so it is not a place to stop.
 * Only crossings that land inside it are offered.
 *
 * `window` is how far the path may be pulled, in turns — a number for the
 * symmetric ±n a drag wants, or `{lo, hi}` for a ONE-SIDED search, which is
 * what a wheel notch wants: the root nearest zero inside a window that starts
 * just ahead of here is the FIRST root ahead, so one mechanism serves both.
 * Nothing in the window is a null, and the caller leaves γ where it was put.
 *
 * Pure: `pg` is read, never written, and `gamma` overrides `pg.gamma` so a
 * proposed position can be asked about before it is committed.
 */
export interface SnapWindow { lo: number; hi: number }

export function nearestConcurrency(
    pg: Pentagrid,
    gamma: readonly number[],
    dir: readonly number[],
    vis: ViewRect,
    window: number | SnapWindow = 0.05,
): SnapHit | null {
    const { lo, hi } = typeof window === "number"
        ? { lo: -window, hi: window } : window;
    const at = (t: number): Pentagrid => ({
        ...pg,
        gamma: gamma.map((g, j) => g + t * (dir[j] ?? 0)),
    });
    const g0 = at(0);
    const g1 = at(1);
    const ranges: [number, number][] = [];
    for (let j = 0; j < pg.n; j++) ranges.push(lineRange(g0, j, vis));

    let best: SnapHit | null = null;
    for (let a = 0; a < pg.n; a++) {
        for (let b = a + 1; b < pg.n; b++) {
            for (let c = b + 1; c < pg.n; c++) {
                const [cx, cy] = pg.directions[c];
                for (let na = ranges[a][0]; na <= ranges[a][1]; na++) {
                    for (let nb = ranges[b][0]; nb <= ranges[b][1]; nb++) {
                        const P0 = solveIntersection(g0, a, b, na, nb);
                        const P1 = solveIntersection(g1, a, b, na, nb);
                        if (!P0 || !P1) continue;
                        const d0 = cx * P0[0] + cy * P0[1] + g0.gamma[c];
                        const d1 = cx * P1[0] + cy * P1[1] + g1.gamma[c];
                        const slope = d1 - d0;
                        // The third family is carried along by the path exactly
                        // as fast as the crossing is: nothing sweeps past.
                        if (Math.abs(slope) < 1e-12) continue;
                        // The two lines of c that bracket the crossing now. Any
                        // other is further along the path by a whole line.
                        for (const nc of [Math.floor(d0), Math.ceil(d0)]) {
                            const t = (nc - d0) / slope;
                            if (t < lo || t > hi) continue;
                            if (best && Math.abs(t) >= Math.abs(best.t)) continue;
                            const Pt = solveIntersection(at(t), a, b, na, nb);
                            if (!Pt) continue;
                            if (Pt[0] < vis.xMin || Pt[0] > vis.xMax ||
                                Pt[1] < vis.yMin || Pt[1] > vis.yMax) continue;
                            best = { t, x: Pt[0], y: Pt[1], families: [a, b, c] };
                        }
                    }
                }
            }
        }
    }
    return best;
}
