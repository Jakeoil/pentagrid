// The arc decoration, as geometry. Drawing is somebody else's problem.
//
// Every edge of every rhomb is +v_j from one of its endpoints, and that
// orientation is global, so putting the crossing point at the same fraction ARC_T
// along every edge makes the curves join across every shared edge automatically.
// No matching rules to enforce — they fall out of the construction.
//
// A rhomb f, f+v_j, f+v_j+v_k, f+v_k then carries exactly two arcs: one centered
// at f of radius ARC_T (both its edges leave f in a + direction), and one at the
// opposite corner of radius 1-ARC_T. The radii sum to 1, which is what makes them
// meet. 1/φ² and 1/φ are the golden choice.

import type { Pentagrid, Rhomb, Vec2 } from "./types.js";

export const PHI = (1 + Math.sqrt(5)) / 2;
export const ARC_T = 1 / (PHI * PHI);

export interface Arc {
    x: number; y: number;   // center, in tiling coordinates
    r: number;              // radius, in tiling units
    a1: number; a2: number; // from angle a1 to a2, the short way
    family: 0 | 1;          // which of the two loop families
}

/** The two arcs of one rhomb. */
export function rhombArcs(pg: Pentagrid, r: Rhomb): [Arc, Arc] {
    const [vjx, vjy] = pg.directions[r.j];
    const [vkx, vky] = pg.directions[r.k];
    const aj = Math.atan2(vjy, vjx);
    const ak = Math.atan2(vky, vkx);
    const [fx, fy] = r.vertices[0];
    const [gx, gy] = r.vertices[2];
    return [
        { x: fx, y: fy, r: ARC_T, a1: aj, a2: ak, family: 0 },
        { x: gx, y: gy, r: 1 - ARC_T, a1: aj + Math.PI, a2: ak + Math.PI, family: 1 },
    ];
}

/** Where the arcs cross one edge: the tail vertex plus ARC_T along it. Shared by
 *  both rhombs on that edge, which is why the curves join. */
export function edgeCrossing(pg: Pentagrid, tail: readonly [number, number], family: number) {
    const [vx, vy] = pg.directions[family];
    return [tail[0] + ARC_T * vx, tail[1] + ARC_T * vy] as [number, number];
}

/** Penrose's arrow on one edge: where, which way, and whether it is doubled. */
export interface EdgeArrow {
    /** The edge's midpoint. */
    x: number; y: number;
    /** Unit vector the arrow points along. */
    dx: number; dy: number;
    double: boolean;
}

/**
 * The AR-pattern — de Bruijn's Arrowed Rhombs, Penrose's matching rule — read
 * off the vertex indices.
 *
 * On a Penrose patch the index takes four values, 1..4 with `lo` as 1, and an
 * edge joins indices one apart. De Bruijn (1981) Fig. 1 gives the two prototiles:
 * green (double) arrows meet at one corner — a 72° corner of the thick rhomb, a
 * 144° corner of the thin — pointing INTO it; red (single) arrows sit on the two
 * edges at the opposite corner, and here the two tiles differ:
 *
 *     thick   singles point OUT of that corner
 *     thin    singles point INTO it
 *
 * In index terms the green corner is the extreme, 1 or 4, so the doubles are the
 * 1-2 and 3-4 edges pointing into the 1 and into the 4 — Jake's "the center of
 * the rhomb groups determine the AR pattern", the centers being the extremes.
 * The red corner is the other end of that diagonal, index 3 on a (1,2,3,2) tile
 * and 2 on a (2,3,4,3) tile, and the singles point out of it on a thick and into
 * it on a thin.
 *
 * The thick/thin difference is not decoration: most 2-3 edges are shared by a
 * thick and a thin of different m, and only the opposite senses make them agree.
 * Verified over 773 shared edges on three gammas: no disagreement, and exactly
 * two marked prototiles. Every rule that directed the singles by index alone
 * gave four.
 *
 * Off a Penrose patch the index spans five values and the rule does not apply.
 */
/**
 * Which corner of a rhomb is its extreme — the one the doubles point into, the
 * rhomb-group center, where every index-placed dressing hangs from. A rhomb's
 * corners are (m, m+1, m+2, m+1) with the candidates at v0 and v2; the extreme
 * is the one at the patch's minimum or maximum level (1 or `levels` after
 * normalizing the minimum to 1). On a Penrose patch, four levels, every tile
 * has exactly one. With five levels the middle tiles (2,3,4,3) have none:
 * null, and the caller may draw BOTH candidates on top of each other — Jake's
 * "in those spots draw both" — by asking for each with `extAt`.
 *
 * `extAt` forces the choice, 0 or 2. It is the caller's business to know that
 * a forced choice is one of two.
 */
export function extremeCorner(r: Rhomb, lo: number, levels = 4, extAt?: 0 | 2): 0 | 2 | null {
    if (extAt !== undefined) return extAt;
    const m = r.kTuples[0].reduce((a, b) => a + b, 0) - lo + 1;    // v0's level; v2 is m + 2
    if (m < 1 || m + 2 > levels) return null;                       // outside the patch's range
    if (m === 1) return 0;
    if (m + 2 === levels) return 2;
    return null;
}

/**
 * How to dress one tile: which corner is its extreme, at what strength. One
 * reading at full strength on a tile that has an extreme; on an ambiguous
 * tile — the (2,3,4,3) middle off Penrose — BOTH candidates at half, one over
 * the other, so what is drawn is the union of the alternatives and the
 * overlap reads as the blend. Jake: "in those spots draw both". Shared by the
 * view and the growth pages so the policy cannot drift.
 */
export function dressingReadings(r: Rhomb, lo: number, levels: number): { extAt: 0 | 2; alpha: number }[] {
    const e = extremeCorner(r, lo, levels);
    if (e !== null) return [{ extAt: e, alpha: 1 }];
    const m = r.kTuples[0].reduce((a, b) => a + b, 0) - lo + 1;
    if (m < 1 || m + 2 > levels) return [];
    return [{ extAt: 0, alpha: 0.5 }, { extAt: 2, alpha: 0.5 }];
}

export function rhombArrows(_pg: Pentagrid, r: Rhomb, lo: number, levels = 4, extAt?: 0 | 2): EdgeArrow[] {
    const E = extremeCorner(r, lo, levels, extAt);
    if (E === null) return [];
    const R = (E + 2) % 4;                               // the red corner, opposite
    const out: EdgeArrow[] = [];
    for (let i = 0; i < 4; i++) {
        const A = r.vertices[i], B = r.vertices[(i + 1) % 4];
        // Edge i runs V[i] -> V[i+1]. The two edges at the extreme corner are
        // doubles and point into it; the two at the red corner are singles,
        // out of it on a thick and into it on a thin.
        const touchesE = i === E || (i + 1) % 4 === E;
        const dbl = touchesE;
        let toward: number;                              // the corner the arrow points at
        if (dbl) toward = E;
        else toward = r.thick ? ((i === R) ? (i + 1) % 4 : i) : R;
        const [from, to] = toward === i ? [B, A] : [A, B];   // toward V[i] means B -> A
        const dx = to[0] - from[0], dy = to[1] - from[1];
        const len = Math.hypot(dx, dy) || 1;
        out.push({ x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2,
                   dx: dx / len, dy: dy / len, double: dbl });
    }
    return out;
}

// ── P1 at the big-rhomb scale ────────────────────────────────────────

/** A pentagon's five corners, in tiling coordinates. */
export type Pentagon = Vec2[];

export interface RhombPentagons {
    /** The whole Pe3 pentagon a thick rhomb carries; null on a thin. */
    yellow: Pentagon | null;
    /** The two Pe1 pentagons that cross into this tile, unclipped. */
    orange: Pentagon[];
}

/** Circumradius of a P1 pentagon against a unit rhomb edge: 1/φ². */
export const PENTA_R = 1 / (PHI * PHI);

function regularPentagon(cx: number, cy: number, ang: number): Pentagon {
    const out: Pentagon = [];
    for (let k = 0; k < 5; k++) {
        const t = ang + k * 2 * Math.PI / 5;
        out.push([cx + PENTA_R * Math.cos(t), cy + PENTA_R * Math.sin(t)]);
    }
    return out;
}

/**
 * The P1 tiling drawn on the rhombs it is MLD with at the SAME scale — Jake's
 * "big rhombs" overlay in penrose-mosaic, where every thick rhomb contains a
 * whole pentagon. Read off jake/pentas-bigrhombs.png (99.9% pixel agreement on
 * the thick, 99% on the thin) and then checked to assemble: on three gammas
 * every orange pentagon is emitted, identically, by both tiles it overlaps.
 *
 * In units of the rhomb edge, with R = 1/φ² the pentagon's circumradius:
 *
 *   thick, corner C the index extreme (where the double arrows meet), edges
 *   e1, e2 from C, d their bisector:
 *     yellow  a Pe3 centered at C + (e1 + e2)/φ², one corner along +d, so its
 *             rear corners sit on the two edges at e1/φ² and e2/φ² exactly
 *     orange  the two Pe1 across the yellow's front edges, centers
 *             Yc + (2R cos 36°)·(d ± 36°), corners along −d
 *     blue    the rest — the triangle C, e1/φ², e2/φ² is a fifth of the Pe5
 *             or star at C, and the flanks are star family
 *
 *   thin, corner V the 144° corner at the OTHER end from the extreme:
 *     orange  two Pe1 centered on its edges at V + e1/φ² and V + e2/φ², corners
 *             along the short diagonal into the tile; they touch at a point
 *     blue    the rest, the extreme corner included
 *
 * The thin's two 144° corners differ by two in index (the short diagonal is
 * e1 + e2), which is what lets the tile tell them apart; nothing else does.
 * The other three corner rules fail to assemble on 350–490 tile overlaps.
 *
 * Off a Penrose patch the index spans five values and nothing is emitted.
 */
export function rhombPentagons(r: Rhomb, lo: number, levels = 4, extAt?: 0 | 2): RhombPentagons {
    const none: RhombPentagons = { yellow: null, orange: [] };
    const ext = extremeCorner(r, lo, levels, extAt);
    if (ext === null) return none;
    const V = r.vertices;
    const c = r.thick ? ext : (ext + 2) % 4;
    const C = V[c], A = V[(c + 1) % 4], B = V[(c + 3) % 4];
    const e1: Vec2 = [A[0] - C[0], A[1] - C[1]];
    const e2: Vec2 = [B[0] - C[0], B[1] - C[1]];
    const d = Math.atan2(e1[1] + e2[1], e1[0] + e2[0]);
    if (!r.thick) {
        return {
            yellow: null,
            orange: [e1, e2].map((e) =>
                regularPentagon(C[0] + PENTA_R * e[0], C[1] + PENTA_R * e[1], d)),
        };
    }
    const yx = C[0] + (e1[0] + e2[0]) * PENTA_R;
    const yy = C[1] + (e1[1] + e2[1]) * PENTA_R;
    const across = 2 * PENTA_R * Math.cos(Math.PI / 5);
    return {
        yellow: regularPentagon(yx, yy, d),
        orange: [1, -1].map((sg) => regularPentagon(
            yx + across * Math.cos(d + sg * Math.PI / 5),
            yy + across * Math.sin(d + sg * Math.PI / 5), d + Math.PI)),
    };
}

// ── Next generation: the deflation, one step ─────────────────────────

/**
 * THE FIGURE, BUILT FROM THE ARROWS — PLAN §30.8. Jake, 2026-12-20: *"can you
 * make an alternative off-penrose tile for pentaplex. One that will place the
 * T′ and t′ tiles. Is it possible to make sure the arrow tiles line up."*
 *
 * It is, and the Penrose decoration already works this way — which is the
 * finding this routine is built on. Measured on all four Penrose readings
 * (thick and thin, both extreme corners), the pentagons of `rhombPentagons`
 * are EXACTLY:
 *
 * - **one Pe1 on each single edge**, centered 1/φ² along the edge from the
 *   vertex its arrow points at, with one corner pointing back down the edge
 *   away from that vertex;
 * - **nothing at all on a double edge** — the figure clears it by 0.054;
 * - **one Pe3 inside a thick**, in the corner where the two doubles meet,
 *   tangent to both Pe1s.
 *
 * Every one of those is a function of ONE EDGE's arrow, or of the tile's own
 * interior. So two tiles that agree about an edge place the same pentagon on
 * it, whatever tiles they are — and `tools/defect.test.mjs` measures that on
 * patches carrying up to 363 defects: 1418 of 1418 shared edges, 1415 of 1415,
 * and so on, every one agreeing.
 *
 * What the defects need beyond the rule is a decision INSIDE the tile, where
 * the rule puts two pentagons closer than they can both be:
 *
 * - **T′** carries its Pe1 pair at the 108° corner and its Pe3 opposite, and
 *   they fit.
 * - **t′** has its two single edges pointing at opposite corners, which puts
 *   its two Pe1s 1/φ² apart where they need 1/φ to touch. They are cut along
 *   the bisector between their centers — the only line that gives each edge
 *   its own pentagon whole on the outside, where the neighbor has to match it.
 */
export function arrowPentagons(r: Rhomb, arrows: EdgeArrow[]): RhombPentagons {
    const V = r.vertices;
    const orange: Pentagon[] = [];
    const doubles: number[] = [];
    for (let i = 0; i < 4; i++) {
        const a = arrows[i];
        if (!a) continue;
        const A = V[i], B = V[(i + 1) % 4];
        const ux = B[0] - A[0], uy = B[1] - A[1];
        const L = Math.hypot(ux, uy) || 1;
        if (a.double) { doubles.push(i); continue; }
        // The arrowhead, and the way back down the edge from it.
        const toB = a.dx * ux + a.dy * uy > 0;
        const head = toB ? B : A;
        const ax = (toB ? -ux : ux) / L, ay = (toB ? -uy : uy) / L;
        orange.push(regularPentagon(head[0] + PENTA_R * ax, head[1] + PENTA_R * ay,
                                    Math.atan2(ay, ax)));
    }
    let yellow: Pentagon | null = null;
    if (r.thick && doubles.length === 2 && orange.length === 2) {
        // The corner the two doubles share, and the bisector into the tile.
        const share = [0, 1, 2, 3].find((v) =>
            doubles.every((i) => i === v || (i + 1) % 4 === v));
        if (share !== undefined) {
            const C = V[share];
            const arms = [(share + 1) % 4, (share + 3) % 4].map((k) => {
                const dx = V[k][0] - C[0], dy = V[k][1] - C[1];
                const L = Math.hypot(dx, dy) || 1;
                return [dx / L, dy / L] as Vec2;
            });
            let bx = arms[0][0] + arms[1][0], by = arms[0][1] + arms[1][1];
            const bl = Math.hypot(bx, by) || 1;
            bx /= bl; by /= bl;
            // Tangent to both Pe1s: the distance along the bisector at which a
            // pentagon of this size sits side-to-side against them, which is
            // what the Penrose figure does and the reason it is 1/φ out.
            const across = 2 * PENTA_R * Math.cos(Math.PI / 5);
            const [m] = [centerOf(orange[0]), centerOf(orange[1])];
            const px = m[0] - C[0], py = m[1] - C[1];
            const along = px * bx + py * by;
            const off2 = px * px + py * py - along * along;
            const disc = across * across - off2;
            if (disc >= 0) {
                // Tangency, and no further: pushing it out to clear the two
                // double edges — T′'s Pe3 falls 0.046 past them — would push it
                // INTO the two Pe1s instead, and two pentagons of different
                // colors overlapping is a worse picture than one cut off at the
                // tile's own boundary. Nothing crosses a double edge from the
                // other side (that is the rule), so the sliver is simply not
                // drawn: the figure is clipped to the tile, as it always was.
                const t = along - Math.sqrt(disc);
                if (t > 0) yellow = regularPentagon(C[0] + t * bx, C[1] + t * by,
                                                    Math.atan2(by, bx));
            }
        }
    }
    // TWO Pe1s TOO CLOSE TO BOTH STAND, which is t′: its single edges point at
    // opposite corners, so the rule puts its pentagons 1/φ² apart where they
    // need 1/φ to touch. Their UNION is drawn, as one piece.
    //
    // Not a cut, and the difference matters: a cut would take back part of what
    // the rule put across an edge, and the neighbor — which knows only the edge
    // — would draw the whole half and leave a step at the boundary. The union
    // contains both pentagons entire, so every edge still carries exactly what
    // the rule says, and the inside has no crossing lines in it.
    let pieces = orange;
    if (orange.length === 2) {
        const a = centerOf(orange[0]), b = centerOf(orange[1]);
        const gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
        const touch = 2 * PENTA_R * Math.cos(Math.PI / 5);
        if (gap > 1e-9 && gap < touch - 1e-9) {
            const merged = unionOf(orange[0], orange[1]);
            if (merged) pieces = [merged];
        }
    }
    // NOTHING CROSSES A DOUBLE EDGE. On the Penrose tiles nothing wants to —
    // the figure clears a double by 0.054, which is the rule's other half. The
    // defects do want to: T′'s Pe3 falls 0.046 past its two doubles and t′'s
    // union 0.139 past its own, and a figure that crosses an edge the neighbor
    // decorates with nothing is a figure with a step in it at the boundary.
    // Clipped here rather than at the canvas, so the model says what is true
    // and `tools/defect.test.mjs` can measure it along every shared edge.
    for (const i of doubles) {
        const A = V[i], B = V[(i + 1) % 4];
        const ex = B[0] - A[0], ey = B[1] - A[1];
        const el = Math.hypot(ex, ey) || 1;
        let nx = -ey / el, ny = ex / el;
        const mid: Vec2 = [(V[0][0] + V[2][0]) / 2, (V[0][1] + V[2][1]) / 2];
        if ((mid[0] - A[0]) * nx + (mid[1] - A[1]) * ny < 0) { nx = -nx; ny = -ny; }
        const keep = (p: Pentagon) => halfPlane(p, A[0], A[1], -nx, -ny);
        pieces = pieces.map(keep).filter((p) => p.length >= 3);
        if (yellow) {
            const cut = keep(yellow);
            yellow = cut.length >= 3 ? cut : null;
        }
    }
    return { yellow, orange: pieces };
}

/** The centroid of a polygon's corners. */
function centerOf(p: Pentagon): Vec2 {
    let x = 0, y = 0;
    for (const q of p) { x += q[0]; y += q[1]; }
    return [x / p.length, y / p.length];
}

/**
 * A polygon clipped to one side of a line — Sutherland–Hodgman against a single
 * half-plane, which is all this file needs. `(nx, ny)` points at the side that
 * is DISCARDED.
 */
function halfPlane(poly: Pentagon, mx: number, my: number, nx: number, ny: number): Pentagon {
    const side = (q: Vec2) => (q[0] - mx) * nx + (q[1] - my) * ny;
    const out: Pentagon = [];
    for (let i = 0; i < poly.length; i++) {
        const A = poly[i], B = poly[(i + 1) % poly.length];
        const da = side(A), db = side(B);
        if (da <= 1e-12) out.push(A);
        if ((da > 1e-12) !== (db > 1e-12)) {
            const t = da / (da - db);
            out.push([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]);
        }
    }
    return out;
}

/** Is q inside the convex polygon p (wound either way)? */
function inConvex(p: Pentagon, q: Vec2, tol = 1e-12): boolean {
    let pos = 0, neg = 0;
    for (let i = 0; i < p.length; i++) {
        const A = p[i], B = p[(i + 1) % p.length];
        const cr = (B[0] - A[0]) * (q[1] - A[1]) - (B[1] - A[1]) * (q[0] - A[0]);
        if (cr > tol) pos++;
        else if (cr < -tol) neg++;
    }
    return pos === 0 || neg === 0;
}

/**
 * The outline of two overlapping convex polygons, as one polygon — the two
 * boundaries stitched at the two points where they cross.
 *
 * Only the two-crossing case, which is the only one that arises: one pentagon
 * of a pair whose centers are closer than a side's width apart. Anything else
 * (nested, disjoint, tangent) returns null and the caller keeps both pieces.
 */
function unionOf(a: Pentagon, b: Pentagon): Pentagon | null {
    const cross = (p: Vec2, q: Vec2, r: Vec2, s: Vec2): { at: Vec2; t: number } | null => {
        const dx1 = q[0] - p[0], dy1 = q[1] - p[1];
        const dx2 = s[0] - r[0], dy2 = s[1] - r[1];
        const den = dx1 * dy2 - dy1 * dx2;
        if (Math.abs(den) < 1e-12) return null;
        const t = ((r[0] - p[0]) * dy2 - (r[1] - p[1]) * dx2) / den;
        const u = ((r[0] - p[0]) * dy1 - (r[1] - p[1]) * dx1) / den;
        if (t < -1e-12 || t > 1 + 1e-12 || u < -1e-12 || u > 1 + 1e-12) return null;
        return { at: [p[0] + t * dx1, p[1] + t * dy1], t };
    };
    // Walk a's edges; at each crossing, switch to b, and vice versa.
    const out: Pentagon = [];
    let poly = a, other = b;
    let i = 0;
    // Start at a corner of a that is OUTSIDE b, so the walk begins on the hull.
    const first = a.findIndex((q) => !inConvex(b, q));
    if (first < 0) return null;
    i = first;
    for (let step = 0; step < 2 * (a.length + b.length) + 4; step++) {
        const A = poly[i % poly.length], B = poly[(i + 1) % poly.length];
        out.push(A);
        // The nearest crossing along A→B, if any.
        let best: { at: Vec2; t: number; j: number } | null = null;
        for (let j = 0; j < other.length; j++) {
            const hit = cross(A, B, other[j], other[(j + 1) % other.length]);
            if (hit && hit.t > 1e-9 && (!best || hit.t < best.t)) best = { ...hit, j };
        }
        if (best) {
            out.push(best.at);
            // Continue along the other polygon, from the end of the edge we hit.
            const tmp = poly; poly = other; other = tmp;
            i = best.j + 1;
        } else {
            i = i + 1;
        }
        const head = out[0];
        const tail = out[out.length - 1];
        if (out.length > 2 && Math.hypot(tail[0] - head[0], tail[1] - head[1]) < 1e-9) {
            out.pop();
            return out.length >= 6 ? out : null;
        }
        if (poly === a && i % a.length === first && out.length > 2) return out;
    }
    return null;
}

export interface RhombDeflation {
    /** Half-rhombs of the next generation's THICK tiles, as triangles. */
    gold: Vec2[][];
    /**
     * Half-rhombs of the next generation's THIN tiles, as triangles: two on
     * either prototile. On a thin they share the side B–T, which is a thin'
     * EDGE — each belongs to a different thin', completed across a different
     * neighbor — so the pair is a kite, not a rhomb, and stays two pieces.
     */
    gray: Vec2[][];
    /**
     * Every edge of the next generation on this tile, each of length 1/φ: the
     * figure's thin arrows inside (five on a thick, three on a thin) plus the
     * ones hiding under the tile's own edges — the green heads peeking out at
     * the thick's red corner and the thin's acute corners: the 1/φ of each of
     * those edges nearest that corner. The rest of a tile's edge is a thin'
     * short diagonal, and its double edges are thick' long diagonals — not
     * next-gen edges at all. Seven on a thick, five on a thin, and together
     * over a patch they are exactly the deflated tiling's edge set.
     */
    edges: [Vec2, Vec2][];
}

/**
 * De Bruijn's deflation, drawn on the tile it came from: each rhomb cut into
 * the next generation's rhombs at scale 1/φ, thick (gold) and thin (gray), the
 * halves on a tile's edge meeting their other halves in the neighbor. Without
 * the edges layer the picture IS the next generation. Read off Jake's
 * jake/Inflation_1.png and derived from the Robinson triangles:
 *
 *   obtuse (half thick, apex 108°, base P–Q = φ)
 *       → obtuse'(M; O, Q) + obtuse'(N; P, M) + acute'(M; N, O)
 *         with M on the base at |PM| = 1 and N on the leg P–O at |PN| = 1/φ
 *   acute (half thin, apex 36°, base O–M = 1/φ)
 *       → obtuse'(N; P, M) + acute'(M; N, O),  N on P–O at |PN| = 1/φ
 *
 * so a thick makes 2 thick' + 1 thin' and a thin makes 1 + 1, which is the
 * substitution matrix. The arrows say which corner is which. Thick: A the red
 * corner (singles out of it), C the extreme (doubles into it), X on the long
 * diagonal at |AX| = 1; the two edges out of A split at 1/φ; the gray halves sit
 * against the obtuse corners. Thin: T the red corner (singles into it), B the
 * extreme; the two edges into T split at 1/φ from the acute corners; the gray
 * halves lean on T either side of the short diagonal T–B. Of a tile's own
 * edges only the 1/φ nearest the red corner (thick) or the acute corners (thin)
 * survives as a next-gen edge; the double edges become thick' diagonals. Assembly across every shared edge is
 * what the test checks; it holds because the split point of an edge is 1/φ
 * from the tail of its single arrow on either tile.
 *
 * Off a Penrose patch the index spans five values and nothing is emitted.
 */
export function rhombDeflation(r: Rhomb, lo: number, levels = 4, extAt?: 0 | 2): RhombDeflation {
    const none: RhombDeflation = { gold: [], gray: [], edges: [] };
    const ext = extremeCorner(r, lo, levels, extAt);
    if (ext === null) return none;
    const V = r.vertices;
    const lerp = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const t = 1 / PHI;
    const E = V[ext], R = V[(ext + 2) % 4], S1 = V[(ext + 1) % 4], S2 = V[(ext + 3) % 4];
    if (r.thick) {
        const A = R, C = E, D = S1, B = S2;
        const X = lerp(A, C, t), L = lerp(A, D, t), Bp = lerp(A, B, t);
        return {
            gold: [[D, X, C], [A, L, X], [A, X, Bp], [X, B, C]],
            gray: [[D, L, X], [X, Bp, B]],
            edges: [[X, D], [C, X], [X, L], [X, Bp], [X, B], [A, L], [A, Bp]],
        };
    }
    const T = R, B = E, L = S1, Rt = S2;
    const P1 = lerp(L, T, t), P2 = lerp(Rt, T, t);
    return {
        gold: [[L, P1, B], [Rt, P2, B]],
        gray: [[P1, T, B], [P2, T, B]],
        edges: [[B, T], [B, P1], [B, P2], [L, P1], [Rt, P2]],
    };
}

// ── Kites and darts: P2 on the rhombs, at the same scale ─────────────

export interface RhombKitesDarts {
    /** Half-kites, as triangles: tip, side, back. Two on either prototile. */
    kites: Vec2[][];
    /** The whole dart a thick rhomb carries: tip, the two wings, the notch. */
    darts: Vec2[][];
    /**
     * P2's edges on this tile: the dart's two long edges (on the rhomb's double
     * edges) and its two short, the kite's long edge inside the thick, the
     * kites' short edge on the thin's short diagonal and their long edges on
     * its double edges. A kite's AXIS is not an edge and is not here: it lies
     * along a single-arrow rhomb edge, and the kite's other half is across it.
     */
    edges: [Vec2, Vec2][];
}

/**
 * De Bruijn's Fig. 4, "from rhombuses to kites and darts": P2 read off P3 at
 * the same scale, per tile, the halves on a rhomb's edges meeting their other
 * halves in the neighbor. The pieces are the Robinson triangles again, at
 * scale 1 this time: a half-kite is the acute triangle (legs 1, base 1/φ), a
 * half-dart the obtuse (legs 1/φ, base 1).
 *
 *   thick, A the extreme corner (doubles into it), P the red corner opposite,
 *   D and B the obtuse corners, X on the long diagonal at |PX| = 1:
 *     dart   D, A, B, X — tip A, notch X; whole, inside the tile
 *     kites  P, D, X and P, X, B — half each, axes P–D and P–B, long edge P–X
 *   thin, E the extreme (144°), T the red corner, L and R the acute:
 *     kites  L, E, T and R, E, T — half each, split by the short diagonal E–T
 *            (their short edge), axes L–T and R–T, long edges L–E and R–E
 *
 * So the single-arrow rhomb edges are kite axes on both prototiles and the
 * double-arrow edges are P2 edges on both, which is what makes the halves
 * meet: a shared edge is the same kind on either side. Assembly is tested.
 * Area: thick = kite + dart, thin = kite, and #kites = #thick + #thin,
 * #darts = #thick — the φ : 1 of P2 from the φ : 1 of P3.
 *
 * Off a Penrose patch the index spans five values and nothing is emitted.
 */
export function rhombKitesDarts(r: Rhomb, lo: number, levels = 4, extAt?: 0 | 2): RhombKitesDarts {
    const none: RhombKitesDarts = { kites: [], darts: [], edges: [] };
    const ext = extremeCorner(r, lo, levels, extAt);
    if (ext === null) return none;
    const V = r.vertices;
    const E = V[ext], Rd = V[(ext + 2) % 4], S1 = V[(ext + 1) % 4], S2 = V[(ext + 3) % 4];
    if (r.thick) {
        const A = E, P = Rd, D = S1, B = S2;
        const X: Vec2 = [P[0] + (A[0] - P[0]) / PHI, P[1] + (A[1] - P[1]) / PHI];
        return {
            kites: [[P, D, X], [P, X, B]],
            darts: [[D, A, B, X]],
            edges: [[D, X], [X, B], [P, X], [D, A], [A, B]],
        };
    }
    const T = Rd, L = S1, Rt = S2;
    return {
        kites: [[L, E, T], [Rt, E, T]],
        darts: [],
        edges: [[E, T], [L, E], [Rt, E]],
    };
}
