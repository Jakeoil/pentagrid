// Circular cut lines — PLAN §11.16.
//
// An alternative way of drawing the outline fold's edges, from Figure 6 of
// Ulrich Reitebuch, "Linked Penrose Tilings", Bridges 2025, pp. 263–270:
// https://archive.bridgesmathart.org/2025/bridges2025-263.pdf
//
// The reduced tiling there — the starfish / ivy leaf / hexagon tiling, named by
// E. A. Lord — is this project's outline fold at 2 and 3, reached the same way:
// "removing all vertices with index sums 1 and 4 from the rhombus tiling,
// keeping only edges between vertices with index sums 2 and 3". The cut lines
// are physical: five linked tilings made of paper, a hole cut in each tile so
// the other four can pass through it, the holes cut "along circular arcs". The
// band this module computes is the material left behind.
//
// Jake, 2026-11-28: *"An edge will actually be a shape consisting of two
// opposing arcs, each centered on a respective circle of a radius of the
// obvious decagon."*
//
// THE CIRCLES ARE THE TILING'S, NOT THE EDGE'S. Every selected edge is a unit
// chord, and a unit chord is a side of a decagon of edge 1 — so it lies on two
// circles of circumradius φ, centered at the decagon centers, one each side at
// the apothem. Measured on a Penrose patch (±9, 623 edges):
//
//   a chord subtends exactly 36° at its own center      (ten tile a circle)
//   its center is exactly φ from both of its endpoints
//   794 of 804 neighbor pairs at 144° SHARE a circle
//   0 of 449 neighbor pairs at 72° share one
//   40 of 339 centers carry a full ten chords           (a drawn decagon)
//
// That is the figure's whole behavior, and it is the tiling's, not a choice.
// The one free parameter is the radius, and the shape it gives has a name at
// each end of its range:
//
//   R < a            the circles are disjoint   → a NEGATIVE lens, width 2(a−R)
//   R = a  (inscribed, 1.538842)                → tangent, pinched to a point
//   a < R ≤ φ        the circles overlap        → a POSITIVE lens, width 2(R−a)
//   R = φ  (circumscribed)                      → the arc tips reach the vertices
//
// And the sign change is the same number from two directions: an edge's own two
// centers are 2a apart, so its two circles begin to overlap at exactly R > a.
import type { Rhomb } from "./types.js";

/** The unit-edge decagon's apothem: center to the middle of a side. */
export const CUT_APOTHEM = 0.5 / Math.tan(Math.PI / 10);      // 1.538842
/** Its circumradius, which is the largest useful radius. */
export const CUT_RMAX = (1 + Math.sqrt(5)) / 2;               // φ
/**
 * Where the lens's tips land exactly on the two vertices — the circumscribed
 * circle, and the end of the three-piece regime rather than of the control.
 */
export const CUT_WIDTH_LENS = 2 * (CUT_RMAX - CUT_APOTHEM);   // 0.158384
/**
 * The ends of the control, symmetric about the pinch.
 *
 * φ is where the construction's own story ends — past it the crossings run
 * outside the edge and the band is one piece again, the two arcs simply
 * swapped — but nothing breaks, so the box keeps going. Jake, 2026-11-28: *"Is
 * it possible to gracefully go higher than that? and take the number to the
 * bitter end."* It is: the arcs flatten, the bands fatten, and somewhere around
 * a width of 1 the green closes over and the picture goes solid. The ends are
 * ±2a, which is R = 0 at one and R = 2a at the other.
 */
export const CUT_WIDTH_MAX = 2 * CUT_APOTHEM;                 // 3.077684
export const CUT_WIDTH_MIN = -2 * CUT_APOTHEM;                // −3.077684

/**
 * The radius a signed width asks for — §11.16's control.
 *
 * R is a bad thing to scroll: the whole positive-lens range is the top 4.8% of
 * it, so the sign change would be a sliver at one end of the box. The width is
 * the thing on screen, and it is signed through the pinch.
 */
export function cutRadius(width: number): number {
    const w = Math.max(CUT_WIDTH_MIN, Math.min(CUT_WIDTH_MAX, width));
    return Math.max(0, CUT_APOTHEM + w / 2);
}

export type CutPoint = readonly [number, number];
export interface CutChord { a: CutPoint; b: CutPoint }
export interface CutArc {
    /** Which circle, by index into `circles`. */
    ci: number;
    /** Math angles; a0 → a1 is the direction the arc is drawn. */
    a0: number;
    a1: number;
}
/** One edge's shape: the two arcs that bound it, left and right of A→B. */
export interface CutBand {
    left: CutArc;
    right: CutArc;
    /**
     * Where the two arcs cross, when they do — past the apothem.
     *
     * The angles of the two crossing points on each circle, in the arcs' own
     * direction. The band is then THREE pieces, not one: a lobe at each end
     * where the arcs are still the way round they were, and the lens between
     * where they have swapped. Jake, 2026-11-28: *"going positive from negative
     * we don't need that discontinuity, full curves should overlap and filled
     * in. There are the two negative portions and the lens."*
     */
    tips?: { lA: number; lB: number; rA: number; rB: number };
}


export interface CutGeometry {
    /** The radius every circle is drawn at. */
    r: number;
    /** Every distinct decagon center in play. */
    circles: CutPoint[];
    /** The chords, deduplicated — the rhomb loop finds most of them twice. */
    chords: CutChord[];
    /** One band per chord, in the same order. */
    bands: CutBand[];
    /**
     * The TERRACES: one polygon per vertex, in order around it.
     *
     * Jake's name. First *plateau*, 2026-12-04 — *"We are drawing a rhomb
     * group edge. The place where three or five rhomb groups meet is a
     * plateau"* — and then **terrace** the next day, because *"it doesn't fit
     * the low point (basin was better)."* Right: a plateau is high ground by
     * definition and half of these are the low end of the ramp. A terrace is
     * level ground at **any** height, which is what they are — and the figure
     * is a flight of them, two levels deep.
     *
     * They earn the word twice over. These are where the rhomb groups meet —
     * Lord's starfish, ivy leaf and hexagon — and they are the only part of
     * the figure that is **level**: a band ramps from the 2 at one end of its
     * chord to the 3 at the other, while a k-gon belongs to a single vertex
     * and so to a single height. Level ground among slopes.
     *
     * The shape is the vertex's degree, which makes the name load-bearing: a
     * degree-k vertex gives a k-gon. On the Penrose class that is triangles
     * and pentagons and nothing else; off it, squares appear at once. PLAN
     * §17.13.
     *
     * Every gap between two edges meeting at a vertex yields ONE point, shared
     * by the two bands either side of it — so k edges give a k-gon, and the
     * bands' own end lines are its sides. Left out, that k-gon is a hole: the
     * blank triangles and pentagons at the junctions. Jake: *"Intersections
     * should be filled… preferably by a logical rule on their interactions."*
     * This is the rule, and it is exact: nothing is estimated or overdrawn.
     *
     * Two edges at a vertex give two points and no area, which is correct —
     * their end lines coincide and the bands already abut.
     */
    terraces: CutPoint[][];
    /**
     * The vertex each terrace closes around, in the same order as `terraces`.
     *
     * The weave needs it: a terrace's whole k-gon sits at one vertex, so it is
     * all at that vertex's height — 2 or 3 and nothing between — and it has to
     * be painted in the slab that height falls in rather than with the bands
     * that ramp away from it. §17.7.
     */
    terraceVerts: CutPoint[];
}

const TAU = 2 * Math.PI;
/** What one chord claims on its circle: 36°, exactly ten to a turn. */
export const CUT_SECTOR = TAU / 10;

/** θ wrapped into [0, 2π). */
function norm(t: number): number {
    const x = t % TAU;
    return x < 0 ? x + TAU : x;
}


/**
 * Points identified within a tolerance.
 *
 * Not a rounded string key, which is what the first measurement used: eight
 * pairs of centers came out 0.0000 apart under a 1e-5 key and were counted as
 * two circles, because the rounding fell between them. A circle split in two is
 * a seam down the middle of an arc that should be continuous.
 */
class PointIndex {
    private cells = new Map<string, number[]>();
    readonly pts: CutPoint[] = [];
    private static readonly CELL = 1e-3;
    private static readonly EPS2 = 1e-12;
    /** The index of this point, reusing one already here if it coincides. */
    add(x: number, y: number): number {
        const cx = Math.round(x / PointIndex.CELL);
        const cy = Math.round(y / PointIndex.CELL);
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                for (const k of this.cells.get(`${cx + i},${cy + j}`) ?? []) {
                    const p = this.pts[k];
                    const dx = p[0] - x, dy = p[1] - y;
                    if (dx * dx + dy * dy < PointIndex.EPS2) return k;
                }
            }
        }
        const k = this.pts.length;
        this.pts.push([x, y]);
        const key = `${cx},${cy}`;
        const bucket = this.cells.get(key);
        if (bucket) bucket.push(k); else this.cells.set(key, [k]);
        return k;
    }
}

/**
 * The chords and the circles they lie on.
 *
 * `edges` may repeat: a shared edge is reached from both of its rhombs, and 557
 * of 623 were on the measured patch. Harmless for a stroke and fatal for a
 * fill, so the deduplication is here rather than left to the caller.
 */
export function buildCuts(
    edges: readonly CutChord[], width: number,
): CutGeometry {
    const r = cutRadius(width);
    const verts = new PointIndex();
    const centers = new PointIndex();
    const seen = new Set<string>();
    const chords: CutChord[] = [];
    /** Per chord: its two end vertices, and its left/right circle. */
    const meta: { va: number; vb: number; left: number; right: number }[] = [];

    for (const { a, b } of edges) {
        const ia = verts.add(a[0], a[1]), ib = verts.add(b[0], b[1]);
        if (ia === ib) continue;
        const key = ia < ib ? `${ia}|${ib}` : `${ib}|${ia}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const A = verts.pts[ia], B = verts.pts[ib];
        chords.push({ a: A, b: B });
        // The two centers: along the edge's normal, at the apothem. Two edges
        // meeting at 144° land on the SAME point here, which is what makes
        // their arcs one arc instead of two that happen to meet.
        const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
        const dx = B[0] - A[0], dy = B[1] - A[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;          // left of A→B
        meta.push({
            va: ia, vb: ib,
            left: centers.add(mx + CUT_APOTHEM * nx, my + CUT_APOTHEM * ny),
            right: centers.add(mx - CUT_APOTHEM * nx, my - CUT_APOTHEM * ny),
        });
    }

    // ── where each arc ends ───────────────────────────────────────────
    //
    // An arc's natural extent is its 36° sector, which ends at the radial
    // projection of the vertex onto its circle. That is the right answer at a
    // 144° junction, where the neighbor is a chord of the SAME circle and the
    // two sectors are adjacent — there is no terrace to draw, the arc simply
    // continues. At any other junction the neighbor's circle cuts in first,
    // and the arc has to stop there: Jake, 2026-11-28, "the other side's edge
    // must end when it reaches its neighbor's circle."
    //
    // Both arcs of a cut junction stop at the SAME point, so the two bands abut
    // exactly rather than leaving a notch or overlapping into a blob.
    const ends = new Map<string, number>();           // "chord|side|vertex" → angle
    const endKey = (ci: number, side: "l" | "r", v: number) => `${ci}|${side}|${v}`;
    const angleAt = (c: CutPoint, p: CutPoint) => Math.atan2(p[1] - c[1], p[0] - c[0]);
    const terraces: CutPoint[][] = [];
    const terraceVerts: CutPoint[] = [];

    /** Incident (chord, which end) at every vertex. */
    const around = new Map<number, { ci: number; at: number; dir: number }[]>();
    for (let ci = 0; ci < chords.length; ci++) {
        const { va, vb } = meta[ci];
        const A = verts.pts[va], B = verts.pts[vb];
        (around.get(va) ?? around.set(va, []).get(va)!)
            .push({ ci, at: va, dir: Math.atan2(B[1] - A[1], B[0] - A[0]) });
        (around.get(vb) ?? around.set(vb, []).get(vb)!)
            .push({ ci, at: vb, dir: Math.atan2(A[1] - B[1], A[0] - B[0]) });
    }

    for (const [v, list] of around) {
        const V = verts.pts[v];
        list.sort((x, y) => norm(x.dir) - norm(y.dir));
        const poly: CutPoint[] = [];
        for (let i = 0; i < list.length; i++) {
            const e = list[i], f = list[(i + 1) % list.length];
            if (list.length === 1) {
                // A loose end at the edge of the patch: nothing to meet, so
                // both of its arcs stop at the sector boundary.
                for (const side of ["l", "r"] as const) {
                    const ci = side === "l" ? meta[e.ci].left : meta[e.ci].right;
                    ends.set(endKey(e.ci, side, v), angleAt(centers.pts[ci], V));
                }
                continue;
            }
            // Going counterclockwise, the gap between e and f is on e's LEFT
            // and on f's RIGHT — so those are the two circles that face it.
            const eSide = e.at === meta[e.ci].va ? "l" : "r";
            const fSide = f.at === meta[f.ci].va ? "r" : "l";
            const eC = eSide === "l" ? meta[e.ci].left : meta[e.ci].right;
            const fC = fSide === "l" ? meta[f.ci].left : meta[f.ci].right;
            if (eC === fC) {
                // The same circle: adjacent sectors, one continuous arc.
                const C = centers.pts[eC];
                const t = angleAt(C, V);
                ends.set(endKey(e.ci, eSide, v), t);
                ends.set(endKey(f.ci, fSide, v), t);
                poly.push([C[0] + r * Math.cos(t), C[1] + r * Math.sin(t)]);
                continue;
            }
            const P = meetNearest(centers.pts[eC], centers.pts[fC], r, V);
            ends.set(endKey(e.ci, eSide, v),
                     P ? angleAt(centers.pts[eC], P) : angleAt(centers.pts[eC], V));
            ends.set(endKey(f.ci, fSide, v),
                     P ? angleAt(centers.pts[fC], P) : angleAt(centers.pts[fC], V));
            // The gap's own point, which the two bands either side of it both
            // stop at — so it is a corner of the polygon that closes the terrace.
            if (P) poly.push(P);
            else {
                const C = centers.pts[eC];
                const t = angleAt(C, V);
                poly.push([C[0] + r * Math.cos(t), C[1] + r * Math.sin(t)]);
            }
        }
        if (poly.length >= 3) { terraces.push(poly); terraceVerts.push(V); }
    }

    // ── past the apothem the two arcs CROSS ───────────────────────────
    //
    // An edge's own two circles overlap once R > a, and they meet on the edge
    // line at ±√(R² − a²) from its middle — 0.279 at w = 0.05 and exactly ±0.5,
    // the vertices themselves, at R = φ, which is what makes the circumscribed
    // circle the maximum.
    //
    // The first version swapped to the lens alone there, which put a
    // discontinuity at 0: the band vanished and a smaller shape appeared.
    // Jake: "going positive from negative we don't need that discontinuity,
    // full curves should overlap and filled in. There are the two negative
    // portions and the lens." So the arcs are the same arcs on both sides of
    // the pinch — they simply cross — and the band becomes three pieces: a
    // lobe at each end, still the way round it was, and the lens between.
    const crossing = r > CUT_APOTHEM;
    const half = crossing ? Math.sqrt(Math.max(0, r * r - CUT_APOTHEM * CUT_APOTHEM)) : 0;

    const bands: CutBand[] = chords.map((_, ci) => {
        const { va, vb, left, right } = meta[ci];
        const arc = (c: number, side: "l" | "r"): CutArc => {
            const t0 = ends.get(endKey(ci, side, va))
                ?? angleAt(centers.pts[c], verts.pts[va]);
            const t1 = ends.get(endKey(ci, side, vb))
                ?? angleAt(centers.pts[c], verts.pts[vb]);
            // The short way round: a sector is 36°, never the other 324°.
            let d = norm(t1 - t0);
            if (d > Math.PI) d -= TAU;
            return { ci: c, a0: t0, a1: t0 + d };
        };
        const band: CutBand = { left: arc(left, "l"), right: arc(right, "r") };
        if (crossing && half > 0 && half < 1) {
            const A = verts.pts[va], B = verts.pts[vb];
            const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
            const dx = B[0] - A[0], dy = B[1] - A[1];
            const len = Math.hypot(dx, dy) || 1;
            const tipA: CutPoint = [mx - half * dx / len, my - half * dy / len];
            const tipB: CutPoint = [mx + half * dx / len, my + half * dy / len];
            /** A crossing's angle on one circle, in that arc's own direction. */
            const on = (a: CutArc, p: CutPoint) => {
                const C = centers.pts[a.ci];
                const t = Math.atan2(p[1] - C[1], p[0] - C[0]);
                let d = norm(t - a.a0);
                if (a.a1 < a.a0) d -= TAU;            // the arc runs the other way
                return a.a0 + d;
            };
            const tips = {
                lA: on(band.left, tipA), lB: on(band.left, tipB),
                rA: on(band.right, tipA), rB: on(band.right, tipB),
            };
            // Only if the crossings are actually ON the arcs. Past the
            // circumscribed circle they run outside the edge's own ends, and
            // the band is one piece again — the same two arcs, swapped — which
            // is what lets the control carry on past φ without a seam. The
            // test is on the angles rather than on R, so the slight overshoot
            // an arc gets at a 72° terrace is accounted for rather than guessed.
            const inside = (a: CutArc, t: number) =>
                t >= Math.min(a.a0, a.a1) - 1e-12
                && t <= Math.max(a.a0, a.a1) + 1e-12;
            if (inside(band.left, tips.lA) && inside(band.left, tips.lB)
                && inside(band.right, tips.rA) && inside(band.right, tips.rB)) {
                band.tips = tips;
            }
        }
        return band;
    });

    return { r, circles: centers.pts, chords, bands, terraces, terraceVerts };
}

/**
 * Where two circles of the same radius meet, nearest to `V`.
 *
 * Null when they do not reach each other, which is the underlap Jake named:
 * the band then simply ends at its own sector boundary and there is a gap at
 * the terrace, which is the honest picture rather than a papered-over one.
 */
function meetNearest(
    c1: CutPoint, c2: CutPoint, r: number, V: CutPoint,
): CutPoint | null {
    const dx = c2[0] - c1[0], dy = c2[1] - c1[1];
    const d = Math.hypot(dx, dy);
    if (d < 1e-12 || d > 2 * r) return null;
    const h = Math.sqrt(Math.max(0, r * r - (d / 2) * (d / 2)));
    const mx = c1[0] + dx / 2, my = c1[1] + dy / 2;
    const ux = -dy / d, uy = dx / d;
    const p1: CutPoint = [mx + h * ux, my + h * uy];
    const p2: CutPoint = [mx - h * ux, my - h * uy];
    return Math.hypot(p1[0] - V[0], p1[1] - V[1])
         < Math.hypot(p2[0] - V[0], p2[1] - V[1]) ? p1 : p2;
}

/** Every edge of a rhomb whose two ends both pass `keep`, undeduplicated. */
export function outlineChords(
    rhombs: readonly Rhomb[], keep: (kTuple: readonly number[]) => boolean,
): CutChord[] {
    const out: CutChord[] = [];
    for (const r of rhombs) {
        for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            if (!keep(r.kTuples[i]) || !keep(r.kTuples[j])) continue;
            out.push({ a: r.vertices[i] as CutPoint, b: r.vertices[j] as CutPoint });
        }
    }
    return out;
}

/** Where a slab cuts one band: the four arc angles its outline runs between. */
export interface CutSlice { l0: number; l1: number; r0: number; r1: number }

/**
 * The part of one band between two points along its chord — PLAN §17.7.
 *
 * The weave paints by height, and a band's height is a straight ramp from the
 * level-2 vertex at one end to the level-3 vertex at the other. So the
 * material at heights [2+t0, 2+t1] is the part of the band between the two
 * lines perpendicular to its chord at `t0` and `t1`, and this finds where
 * those lines cross each of the band's two arcs.
 *
 * Solved rather than approximated, so the arcs stay arcs: a line perpendicular
 * to the chord at distance d from the circle's center along the chord meets a
 * circle of radius R where cos(θ − φ) = d/R, φ being the chord's own
 * direction. Of the two roots the one lying on the 36° arc is taken.
 *
 * `t` runs from `chords[ci].a` to `chords[ci].b`; a caller whose level-2 end
 * is `b` passes the complementary range. Returns null for a band past the
 * pinch, where the two arcs cross and the band is three pieces rather than a
 * strip — that is beyond the width any weave is readable at.
 */
export function bandSlice(
    g: CutGeometry, ci: number, t0: number, t1: number,
): CutSlice | null {
    const b = g.bands[ci], c = g.chords[ci];
    if (!b || !c || b.tips) return null;
    const ax = c.a[0], ay = c.a[1];
    const dx = c.b[0] - ax, dy = c.b[1] - ay;
    const len = Math.hypot(dx, dy);
    if (!(len > 0) || !(g.r > 0)) return null;
    const ux = dx / len, uy = dy / len;
    const phi = Math.atan2(uy, ux);

    /** Where along the chord an angle on `arc` sits — 0 at `a`, 1 at `b`. */
    const along = (arc: CutArc, th: number): number => {
        const C = g.circles[arc.ci];
        const px = C[0] + g.r * Math.cos(th), py = C[1] + g.r * Math.sin(th);
        return ((px - ax) * ux + (py - ay) * uy) / len;
    };

    /** The angle on `arc` where the perpendicular at `t` crosses it. */
    const cut = (arc: CutArc, t: number): number => {
        // The ends of the band are the ends of its arcs, whatever `t` they
        // fall at — the first and last slabs must reach them exactly or the
        // sweep leaves a gap where the band meets its terrace.
        if (t <= 0) return arc.a0;
        if (t >= 1) return arc.a1;
        // An arc does NOT span the whole chord: it is trimmed where the
        // neighbor's circle cuts in, so it starts a little past the vertex at
        // one end and can overshoot it at the other. Outside its own range
        // the answer is the end it ran out at, not a guess.
        const tA = along(arc, arc.a0), tB = along(arc, arc.a1);
        if (t <= Math.min(tA, tB)) return tA <= tB ? arc.a0 : arc.a1;
        if (t >= Math.max(tA, tB)) return tA <= tB ? arc.a1 : arc.a0;
        const C = g.circles[arc.ci];
        const px = ax + t * dx, py = ay + t * dy;
        const rhs = ((px - C[0]) * ux + (py - C[1]) * uy) / g.r;
        if (!(rhs >= -1 && rhs <= 1)) return arc.a0 + (arc.a1 - arc.a0) * t;
        const d = Math.acos(rhs);
        // Both roots, each unrolled onto the arc's own direction of travel;
        // the one that lands inside its span is the crossing.
        const lo = Math.min(arc.a0, arc.a1), hi = Math.max(arc.a0, arc.a1);
        for (const cand of [phi + d, phi - d]) {
            let s = arc.a0 + norm(cand - arc.a0);
            if (s > hi + 1e-9) s -= TAU;
            if (s >= lo - 1e-9 && s <= hi + 1e-9) return s;
        }
        return arc.a0 + (arc.a1 - arc.a0) * t;        // numerically off the arc
    };
    return {
        l0: cut(b.left, t0), l1: cut(b.left, t1),
        r0: cut(b.right, t0), r1: cut(b.right, t1),
    };
}
