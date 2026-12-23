// geometry/figures.ts: a figure as DATA — PLAN §32, phase 1.
//
// The claim the format makes is that a dressing's figure is not code. The test
// of that claim is the pentaplex: expressed as four numbers in edge
// coordinates, interpreted by `renderFigure`, it must come out as the same
// pentagons `rhombPentagons` builds — point for point, on both shapes, both
// readings, and on every tile of a real patch rather than on one tile in a jig.
import test from "node:test";
import assert from "node:assert/strict";
import { renderFigure, crossCutHalf, hasKp, RULER, onRuler, PHI }
    from "../dist/geometry/figures.js";
// The figures that ship are DATA now — `figures/*.json`, compiled by
// tools/figgen.mjs (PLAN §32 phase 3). Named here by the same lookup the
// page uses, so a test cannot be checking a literal the page does not draw.
import { BUILT_IN } from "../dist/geometry/builtins.js";
const byName = (name) => BUILT_IN.find((f) => f.name === name);
const PENTAPLEX = byName("penta");
const CURVES = byName("curve");
import { rhombPentagons, PENTA_R } from "../dist/geometry/decor.js";
import { makeDirections, collectRhombs } from "../dist/geometry/pentagrid.js";

/** A rhomb with v0 at the bottom, v1 right, v2 top, v3 left — unit edges. */
const upright = (thick) => {
    const h = thick ? Math.PI / 5 : 2 * Math.PI / 5;
    const dx = Math.sin(h), dy = Math.cos(h);
    return {
        vertices: [[0, -dy], [dx, 0], [0, dy], [-dx, 0]],
        kTuples: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]],
        cls: thick ? 2 : 1, thick, j: 0, k: thick ? 2 : 1, nj: 0, nk: 0, x0: 0, y0: 0,
    };
};

/**
 * Every point of every polygon, as one bag, rounded for comparison.
 *
 * Zero is normalized, since `-0` and `0` print differently and the two routines
 * reach a point on the axis by different arithmetic — a difference in the sign
 * of nothing is not a difference in the figure.
 */
const n9 = (v) => (Math.abs(v) < 5e-10 ? 0 : v).toFixed(9);
const bag = (polys) => polys.flat().map(([x, y]) => `${n9(x)},${n9(y)}`).sort();

/** What `rhombPentagons` gives, as that bag. */
const fromCode = (r, lo, levels, extAt) => {
    const p = rhombPentagons(r, lo, levels, extAt);
    return bag([...(p.yellow ? [p.yellow] : []), ...p.orange]);
};
/** What the DATA figure gives, as that bag. */
const fromData = (r, lo, levels, extAt) => {
    const shapes = renderFigure(PENTAPLEX, r, lo, levels, extAt);
    return shapes === null ? null : bag(shapes.map((s) => s.points));
};

test("the data pentaplex IS the coded one, on both shapes and both readings", () => {
    for (const thick of [true, false]) {
        const r = upright(thick);
        for (const extAt of [0, 2]) {
            const code = fromCode(r, 1, 4, extAt);
            const data = fromData(r, 1, 4, extAt);
            assert.equal(code.length, thick ? 15 : 10,
                         `${thick ? "thick" : "thin"}: ${code.length} points from the code`);
            assert.deepEqual(data, code,
                             `${thick ? "thick" : "thin"} reading ${extAt}: the data figure `
                             + "and rhombPentagons disagree");
        }
    }
});

test("and on every tile of a real patch, not just the jig", () => {
    // The jig is an upright rhomb at the origin with a zero K-tuple. A real
    // patch has tiles at ten orientations, at every index, placed wherever γ
    // put them — and `extremeCorner` answers differently on each. If the frame
    // were secretly relying on the tile being axis-aligned or listed
    // counter-clockwise, this is where it would show.
    const gamma = [0.2, 0.2, 0.2, 0.2, 0.2];
    const pg = { n: 5, directions: makeDirections(true), gamma };
    const rhombs = collectRhombs(pg, { xMin: -8, xMax: 8, yMin: -8, yMax: 8 });
    assert.ok(rhombs.length > 400, `only ${rhombs.length} tiles in the patch`);
    // The window comes from the CLASS, not from the patch — PLAN §30.26. On
    // Penrose that is four levels starting at floor(Σγ) + 1.
    const lo = Math.floor(gamma.reduce((a, b) => a + b, 0)) + 1;
    let checked = 0, empty = 0;
    for (const r of rhombs) {
        for (const extAt of [undefined, 0, 2]) {
            const code = fromCode(r, lo, 4, extAt);
            const data = fromData(r, lo, 4, extAt);
            if (data === null) { empty++; assert.equal(code.length, 0); continue; }
            assert.deepEqual(data, code,
                             `tile at ${r.vertices[0]} reading ${extAt}: data and code differ`);
            checked++;
        }
    }
    assert.equal(checked, 1494, `${checked} readings compared, not 1494`);
    assert.equal(empty, 0, `${empty} readings came back empty on a Penrose patch`);
});

test("the mirror is a swap, and a piece on the axis is drawn once", () => {
    // §32.2: every figure the view draws is mirror-symmetric about the axis
    // through the extreme corner, measured to machine epsilon. So the format
    // authors a HALF tile — and the interpreter must decide for itself which
    // pieces have a twin, or the Pe3 would be painted twice at half the
    // opacity it should be.
    const r = upright(true);
    const shapes = renderFigure(PENTAPLEX, r, 1, 4, 0);
    // Two shapes authored, three drawn: the Pe3 is its own mirror.
    assert.equal(PENTAPLEX.thick.length, 2, "the thick half-tile is not two pieces");
    assert.equal(shapes.length, 3, `${shapes.length} pieces drawn, not three`);
    assert.equal(shapes.filter((s) => s.role === "Pe3").length, 1,
                 "the Pe3 sits on the axis and should be drawn once");
    assert.equal(shapes.filter((s) => s.role === "Pe1").length, 2,
                 "the Pe1 pair is one authored piece and its swap");
    // And the two Pe1 really are each other's reflection: the axis through an
    // upright rhomb is x = 0, so the mirror is x -> -x.
    const [p, q] = shapes.filter((s) => s.role === "Pe1").map((s) => s.points);
    for (const [x, y] of p) {
        const hit = q.some(([qx, qy]) => Math.abs(qx + x) < 1e-12 && Math.abs(qy - y) < 1e-12);
        assert.ok(hit, `(${x}, ${y}) has no mirror in the twin`);
    }
    // The thin authors ONE piece and gets its pair the same way.
    const thin = renderFigure(PENTAPLEX, upright(false), 1, 4, 0);
    assert.equal(PENTAPLEX.thin.length, 1);
    assert.equal(thin.length, 2, "the thin's Pe1 pair did not come from the swap");
});

test("the figure's numbers are ruler marks, and the ruler is the φ ladder", () => {
    // PLAN §32.3, measured. The pentaplex's centers land on the ladder, which
    // is what makes the edge crossings land on it too — and the crossings are
    // what two tiles have to agree about.
    const marks = PENTAPLEX.thick.flatMap((s) => s.at).concat(
        PENTAPLEX.thin.flatMap((s) => s.at));
    for (const m of marks) {
        assert.ok(onRuler(m), `${m} is not a ruler mark`);
    }
    assert.deepEqual(PENTAPLEX.thick.map((s) => s.at.map((v) => onRuler(v))),
                     [["1/φ²", "1/φ²"], ["1", "1/φ²"]],
                     "the thick's pieces are not where §32.3 says");
    assert.deepEqual(PENTAPLEX.thin.map((s) => s.at.map((v) => onRuler(v))),
                     [["1", "1/φ"]],
                     "the thin's piece is not where §32.3 says");
    // The radius is the pentagon's own, which the code already names.
    for (const s of [...PENTAPLEX.thick, ...PENTAPLEX.thin]) {
        assert.equal(s.r, PENTA_R, "a piece is not at the P1 pentagon's radius");
    }
    // The ladder itself: nine marks, ascending, each one a φ expression and
    // each one symmetric about 1/2 in the sense the far edges need.
    assert.equal(RULER.length, 9);
    for (let i = 1; i < RULER.length; i++) {
        assert.ok(RULER[i].at > RULER[i - 1].at, "the ruler is out of order");
    }
    assert.ok(Math.abs(RULER[2].at - (Math.sqrt(5) - 2)) < 1e-12, "1/φ³ is not √5−2");
    assert.ok(Math.abs(RULER[5].at - (PHI - 1)) < 1e-12, "1/φ is not φ−1");
    assert.equal(onRuler(0.3), null, "the ruler is matching things that are off it");
});

test("a sector is the corner's own wedge, out to a radius on both edges", () => {
    // The curve marking, as data. `sector` is a primitive rather than a
    // ten-point polygon because what the figure MEANS is a wedge at a corner —
    // and the thing to check is not a restatement of the view's sampling but
    // the geometry: the outer arc has to start and finish ON the tile's two
    // edges, at exactly r1 from that corner, and sweep the corner's own angle.
    for (const thick of [true, false]) {
        const r = upright(thick);
        const shapes = renderFigure(CURVES, r, 1, 4, 0);
        // Both wedges sit on the axis, so each is its own mirror and is drawn
        // once: two authored, two drawn.
        assert.equal(shapes.length, 2,
                     `${shapes.length} pieces for the curves, not two`);
        const dark = shapes.find((x) => x.role === "dark");
        const ext = r.vertices[0];                      // extAt 0, so v0
        const near = [r.vertices[1], r.vertices[3]];
        // The dark wedge: r0 = 0, so the last point is the corner itself and
        // the first and last of the arc lie along the two edges at 1/4.
        const last = dark.points[dark.points.length - 1];
        assert.ok(Math.hypot(last[0] - ext[0], last[1] - ext[1]) < 1e-12,
                  "a solid sector does not close on its corner");
        for (const end of [dark.points[0], dark.points[dark.points.length - 2]]) {
            const d = Math.hypot(end[0] - ext[0], end[1] - ext[1]);
            assert.ok(Math.abs(d - 0.25) < 1e-12, `an arc end is ${d} from the corner`);
            // ...and on one of the two edges leaving it.
            const along = near.some((n) => {
                const t = ((end[0] - ext[0]) * (n[0] - ext[0])
                           + (end[1] - ext[1]) * (n[1] - ext[1]));
                const px = ext[0] + t * (n[0] - ext[0]), py = ext[1] + t * (n[1] - ext[1]);
                return Math.hypot(end[0] - px, end[1] - py) < 1e-12;
            });
            assert.ok(along, "an arc end is not on one of the corner's edges");
        }
        // The sweep IS the corner's interior angle: 72° into a thick's extreme
        // corner, 144° into a thin's.
        const ang = (p) => Math.atan2(p[1] - ext[1], p[0] - ext[0]);
        let sweep = Math.abs(ang(dark.points[ARC_END(dark)]) - ang(dark.points[0]));
        if (sweep > Math.PI) sweep = 2 * Math.PI - sweep;
        assert.ok(Math.abs(sweep - (thick ? 2 : 4) * Math.PI / 5) < 1e-12,
                  `the wedge sweeps ${(sweep * 180 / Math.PI).toFixed(3)}°`);
        // And the blue one is a BAND on a thick (3/4 to 1) and a solid wedge on
        // a thin — the far corner's radius completing the near one's to 1.
        const blue = shapes.find((x) => x.role === "blue");
        const far = r.vertices[2];
        const radii = blue.points.map((q) => Math.hypot(q[0] - far[0], q[1] - far[1]));
        const lo2 = Math.min(...radii), hi2 = Math.max(...radii);
        assert.ok(Math.abs(hi2 - (thick ? 1 : 0.25)) < 1e-12, `outer radius ${hi2}`);
        assert.ok(Math.abs(lo2 - (thick ? 0.75 : 0)) < 1e-12, `inner radius ${lo2}`);
    }
});
/** The last point of the OUTER arc: one before the closing point of a wedge. */
const ARC_END = (s) => s.points.length - 2;

test("poly, path and the mirror: a hand-made figure places where it says", () => {
    // The two other primitives, on a figure made for the purpose — the
    // designer's output is exactly this shape of thing, and nothing else in
    // the suite would notice if `poly` placed its points in the wrong frame.
    const fig = {
        version: 1, name: "jig", dressing: "kites",
        thick: [
            // A triangle on the near edge, the axis and the far edge: the three
            // kinds of node the designer has.
            { kind: "poly", points: [[0, 0], [1 / PHI, 0], [0.5, 0.5]], role: "a" },
            // An open chain that crosses the axis and is NOT symmetric: its
            // mirror is itself reversed, so the interpreter must draw it once.
            { kind: "path", points: [[1, 0.5], [0.5, 0.5], [0.5, 1]], role: "b" },
        ],
        thin: [],
    };
    const r = upright(true);
    const shapes = renderFigure(fig, r, 1, 4, 0);
    const V = r.vertices;
    const at = (a, b) => [V[0][0] + a * (V[1][0] - V[0][0]) + b * (V[3][0] - V[0][0]),
                          V[0][1] + a * (V[1][1] - V[0][1]) + b * (V[3][1] - V[0][1])];
    const poly = shapes.filter((x) => x.role === "a");
    assert.equal(poly.length, 2, "the triangle has a mirror and should be drawn twice");
    assert.ok(poly[0].closed, "a poly came back open");
    assert.deepEqual(bag([poly[0].points]), bag([[at(0, 0), at(1 / PHI, 0), at(0.5, 0.5)]]),
                     "the triangle is not where its edge coordinates put it");
    // The mirror is the swap, so (1/φ, 0) becomes (0, 1/φ) — on the OTHER edge.
    assert.deepEqual(bag([poly[1].points]), bag([[at(0, 0), at(0, 1 / PHI), at(0.5, 0.5)]]),
                     "the mirrored triangle is not the swap");
    const path = shapes.filter((x) => x.role === "b");
    assert.equal(path.length, 1, "a chain that is its own reverse was drawn twice");
    assert.equal(path[0].closed, false, "a path came back closed");
    // A point ON the axis is its own mirror, which is why it may only slide
    // along the axis in the designer (§32.2).
    assert.deepEqual(at(0.5, 0.5).map((v) => +v.toFixed(12)),
                     [0, +((V[0][1] + V[2][1]) / 2).toFixed(12)],
                     "the center of an upright rhomb is not on x = 0");
});

test("every built-in figure is one of the five dressings, and names itself", () => {
    assert.ok(BUILT_IN.length >= 2, "the format ships with only one figure to try it on");
    const names = new Set();
    for (const f of BUILT_IN) {
        assert.equal(f.version, 1, `${f.name} carries no format version`);
        assert.ok(["pentaplex", "curves", "nextgen", "kites", "ammann"].includes(f.dressing),
                  `${f.name} is for "${f.dressing}", which is not a dressing`);
        assert.ok(f.name && !names.has(`${f.dressing}/${f.name}`),
                  `two figures called ${f.dressing}/${f.name}`);
        names.add(`${f.dressing}/${f.name}`);
        // Every piece places somewhere, on both shapes, for both readings.
        for (const thick of [true, false]) {
            for (const extAt of [0, 2]) {
                const out = renderFigure(f, upright(thick), 1, 4, extAt);
                assert.ok(out !== null, `${f.name} placed nothing on a ${thick ? "T" : "t"}`);
                for (const s of out) {
                    assert.ok(s.points.length >= 2, `${f.name} drew a piece with no extent`);
                    for (const [x, y] of s.points) {
                        assert.ok(Number.isFinite(x) && Number.isFinite(y),
                                  `${f.name} placed a point at (${x}, ${y})`);
                    }
                }
            }
        }
    }
});

test("a figure is JSON: it survives a round trip unchanged", () => {
    // The whole point of the format — PLAN §32.5. A figure goes to
    // localStorage, to a file the reader owns, and into the repo as a named
    // figure, and all three are this same text. If the round trip lost
    // anything, promotion would mean hand-translating geometry again.
    const text = JSON.stringify(PENTAPLEX);
    const back = JSON.parse(text);
    assert.deepEqual(back, JSON.parse(JSON.stringify(PENTAPLEX)));
    const r = upright(true);
    assert.deepEqual(bag(renderFigure(back, r, 1, 4, 0).map((s) => s.points)),
                     bag(renderFigure(PENTAPLEX, r, 1, 4, 0).map((s) => s.points)),
                     "a figure parsed from text draws something else");
    assert.equal(back.version, 1, "the stored figure carries no format version");
    // Small enough to keep hundreds of them in localStorage (§32.5).
    assert.ok(text.length < 1024, `${text.length} bytes for one figure`);
});

test("off the class, a figure draws nothing — the same as the code does", () => {
    // Five index levels and no extreme corner is the off-Penrose middle (PLAN
    // §26). The hand-written dressings return an empty figure there; this must
    // return null, so a caller can go on treating "no reading" as "draw
    // nothing" and the KP variants keep coming from `dressings` (§30.29).
    const r = upright(true);
    const shapes = renderFigure(PENTAPLEX, r, 1, 5);
    const code = rhombPentagons(r, 1, 5);
    if (shapes === null) {
        assert.equal(code.orange.length, 0, "the code placed a figure where the data could not");
    } else {
        assert.deepEqual(bag(shapes.map((s) => s.points)), fromCode(r, 1, 5, undefined));
    }
    // With a reading named, both of them place it again.
    assert.ok(renderFigure(PENTAPLEX, r, 1, 5, 0), "a named reading still draws nothing");
});

test("a KP half is a half-tile too — about the OTHER diagonal", () => {
    // PLAN §32 phase 5, and the measurement that settled the frame. Each
    // reading is symmetric about the axis through the extreme corner (§32.2);
    // the OTHER diagonal carries one reading onto the other. So the cross-cut —
    // quarter q from reading 0 or 2 alternately — comes back to itself under
    // that second mirror, which maps quarter q to quarter q^1. A KP figure
    // therefore has a mirror as well, and it is `(a,b) → (1−b, 1−a)`.
    for (const fig of BUILT_IN) {
        for (const thick of [true, false]) {
            const r = upright(thick);
            const F0 = (renderFigure(fig, r, 1, 4, 0) ?? []).flatMap((s) => s.points);
            const F2 = (renderFigure(fig, r, 1, 4, 2) ?? []).flatMap((s) => s.points);
            // An upright rhomb puts the extreme-corner axis on x = 0 and the
            // other diagonal on y = 0, so the two mirrors are the two negations.
            const has = (pts, q) => pts.every(([x, y]) =>
                q.some(([u, v]) => Math.abs(u - x) < 1e-9 && Math.abs(v - y) < 1e-9));
            assert.ok(has(F0.map(([x, y]) => [-x, y]), F0),
                      `${fig.name}/${thick ? "T" : "t"}: Mx(F0) is not F0`);
            assert.ok(has(F0.map(([x, y]) => [x, -y]), F2),
                      `${fig.name}/${thick ? "T" : "t"}: My(F0) is not F2`);
        }
    }
});

test("an authored KP half draws in its own frame, and only when it exists", () => {
    const fig = BUILT_IN.find((f) => f.name === "penta");
    const r = upright(true);
    // Absent by default — "derived first" (§32.4).
    assert.equal(hasKp(fig, true), false);
    assert.equal(renderFigure(fig, r, 1, 4, 0, true), null,
                 "a KP request on a figure with no KP half drew something");

    const authored = {
        ...JSON.parse(JSON.stringify(fig)), name: "authored",
        thickKp: [{ kind: "ngon", at: [0.3, 0.1], r: 0.2, angle: 0, role: "Pe1" }],
    };
    assert.equal(hasKp(authored, true), true);
    assert.equal(hasKp(authored, false), false, "the thin half was authored by accident");
    const shapes = renderFigure(authored, r, 1, 4, 0, true);
    assert.equal(shapes.length, 2, "the authored piece has no twin");
    // The twin is the OTHER diagonal's mirror — y -> -y on an upright rhomb.
    const [a, b] = shapes.map((s) => s.points);
    for (const [x, y] of a) {
        assert.ok(b.some(([u, v]) => Math.abs(u - x) < 1e-12 && Math.abs(v + y) < 1e-12),
                  `(${x}, ${y}) has no mirror about the other diagonal`);
    }
    // And the Penrose halves are untouched by any of it.
    assert.equal(renderFigure(authored, r, 1, 4, 0).length, 3);
});

test("the cross-cut flattens into pieces that draw the same thing", () => {
    // The seed for an authored half: what a clip leaves is a polygon, so the
    // cross-cut can be written as pieces — and must draw what the clip drew.
    for (const fig of BUILT_IN) {
        for (const thick of [true, false]) {
            const pieces = crossCutHalf(fig, thick);
            assert.ok(pieces.length >= 2, `${fig.name}/${thick}: ${pieces.length} pieces`);
            for (const p of pieces) {
                assert.ok(p.kind === "poly" || p.kind === "path");
                assert.equal(p.mirror, false,
                             "a flattened quarter must not be mirrored again — it IS "
                             + "the whole figure, quarter by quarter");
                assert.ok(p.points.length >= 2);
                for (const [a, b] of p.points) {
                    assert.ok(Number.isFinite(a) && Number.isFinite(b));
                    // Inside the tile, which is what a clip to a quarter gives.
                    assert.ok(a > -1e-6 && a < 1 + 1e-6 && b > -1e-6 && b < 1 + 1e-6,
                              `(${a}, ${b}) is outside the tile`);
                }
            }
        }
    }
});
