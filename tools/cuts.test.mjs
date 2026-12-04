// Circular cut lines — PLAN §11.16.
//
// From Figure 6 of the starfish / ivy-leaf / hexagon paper, fourth panel. The
// claim the whole feature rests on is that the circles are the TILING's and not
// the edge's: every selected edge is a unit chord of two decagon circles, one
// each side, centered at the decagon centers. These are the measurements that
// say so, and they are exact rather than approximate — which is why the drawing
// needs no terrace arithmetic at all.
import test from "node:test";
import assert from "node:assert/strict";
import { makeDirections, collectRhombs } from "../dist/geometry/pentagrid.js";
import { vertexIndex } from "../dist/geometry/roof.js";
import {
    buildCuts, bandSlice, cutRadius, outlineChords, CUT_SECTOR,
    CUT_APOTHEM, CUT_RMAX, CUT_WIDTH_MIN, CUT_WIDTH_MAX, CUT_WIDTH_LENS,
} from "../dist/geometry/cuts.js";

const PHI = (1 + Math.sqrt(5)) / 2;
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

/** A Penrose patch, and the 2-3 chords the outline fold would select. */
function patch(pair = [2, 3], half = 9) {
    const model = {
        n: 5, directions: makeDirections(true),
        gamma: [0.0817, 0.3391, -0.2234, 0.1109, -0.3083],
    };
    const rhombs = collectRhombs(model, { xMin: -half, xMax: half, yMin: -half, yMax: half });
    let lo = Infinity;
    for (const r of rhombs) for (const K of r.kTuples) lo = Math.min(lo, vertexIndex(K));
    const keep = (K) => pair.includes(vertexIndex(K) - lo + 1);
    return { rhombs, raw: outlineChords(rhombs, keep) };
}

test("the decagon fixes everything but the radius", () => {
    // The unit-edge decagon: a chord of length 1 on a circle of circumradius φ.
    assert.ok(near(CUT_RMAX, PHI));
    assert.ok(near(CUT_APOTHEM, Math.sqrt(PHI * PHI - 0.25)),
              "the apothem is not sqrt(phi^2 - 1/4)");
    assert.ok(near(CUT_APOTHEM, 1.538842, 1e-6));
    // A chord subtends exactly 36 degrees at its own center, so ten tile the
    // circle -- which is what makes two edges at 144 degrees ONE arc rather
    // than two that happen to meet.
    assert.ok(near(CUT_SECTOR, Math.PI / 5));
    assert.ok(near(CUT_SECTOR * 180 / Math.PI, 36));
    assert.ok(near(2 * Math.asin(0.5 / PHI), CUT_SECTOR),
              "a unit chord does not subtend 36 degrees at distance phi");
    // And the center is exactly phi from both ends of its chord.
    assert.ok(near(Math.hypot(CUT_APOTHEM, 0.5), PHI));
});

test("the width is signed through the pinch, and the radius follows", () => {
    // Jake, 2026-11-28: "if the R is the inscribed circle it is tangent to its
    // other circle... circumscribed circle. This is the maximum size R."
    assert.ok(near(cutRadius(0), CUT_APOTHEM), "0 is not the tangent point");
    assert.ok(near(cutRadius(CUT_WIDTH_LENS), CUT_RMAX),
              "the lens width is not the circumscribed circle");
    assert.ok(near(CUT_WIDTH_LENS, 2 * (PHI - CUT_APOTHEM)));
    assert.ok(near(CUT_WIDTH_LENS, 0.158384, 1e-6));
    // The control runs past it, symmetric about the pinch: R = 0 at one end
    // and R = 2a at the other. Jake: "Is it possible to gracefully go higher
    // than that? and take the number to the bitter end."
    assert.ok(near(CUT_WIDTH_MAX, -CUT_WIDTH_MIN), "the control is lopsided");
    assert.ok(near(cutRadius(CUT_WIDTH_MAX), 2 * CUT_APOTHEM));
    assert.ok(CUT_WIDTH_MAX > CUT_WIDTH_LENS * 19,
              "the control stops at the lens instead of carrying on");
    // Negative is the concave band: the two circles of one edge are 2a apart,
    // so they are disjoint below the apothem and overlap above it. The sign
    // change is the same number from both directions.
    assert.ok(cutRadius(-0.12) < CUT_APOTHEM);
    assert.ok(near(2 * (CUT_APOTHEM - cutRadius(-0.12)), 0.12),
              "a width of -0.12 does not give a band 0.12 wide");
    assert.ok(cutRadius(+0.1) > CUT_APOTHEM);
    // Clamped at both ends, and never negative.
    assert.ok(near(cutRadius(99), 2 * CUT_APOTHEM), "the radius ran past the top");
    assert.equal(cutRadius(CUT_WIDTH_MIN - 5), 0);
    assert.ok(near(CUT_WIDTH_MIN, -2 * CUT_APOTHEM));
});

test("the chords are deduplicated and the centers are shared", () => {
    // The rhomb loop reaches a shared edge from both of its rhombs. Harmless
    // for a stroke and fatal for a fill, and fatal twice over for the span
    // bookkeeping, which would claim the same sector again.
    const { raw } = patch();
    const cuts = buildCuts(raw, -0.12);
    assert.equal(raw.length, 1180, "the patch moved");
    assert.equal(cuts.chords.length, 623, "the chords were not deduplicated");
    assert.ok(near(cuts.r, CUT_APOTHEM - 0.06));

    // Two circles per chord, 1246 in all if nothing were shared. 334 says
    // almost every one is shared, which is the figure's long smooth arcs.
    assert.equal(cuts.circles.length, 334, "the center count moved");
    assert.ok(cuts.circles.length < cuts.chords.length,
              "there are more centers than chords, so nothing is being shared");
});

test("a center is identified by distance, not by a rounded key", () => {
    // Eight pairs of computed centers came out 0.0000 apart under a 1e-5
    // string key and were counted as two circles, because the rounding fell
    // between them. A circle split in two is a seam down the middle of an arc
    // that is supposed to be continuous.
    const a = { a: [0, 0], b: [1, 0] };
    const b = { a: [1 + 1e-12, 1e-12], b: [1 + Math.cos(Math.PI / 5), Math.sin(Math.PI / 5)] };
    const cuts = buildCuts([a, b], -0.12);
    assert.equal(cuts.chords.length, 2, "the two chords were merged");
    // Two edges meeting at 144°: three circles, not four, because one is
    // shared — and that shared one is what makes their arcs one arc.
    assert.equal(cuts.circles.length, 3,
                 `${cuts.circles.length} centers for two edges at 144 degrees`);
    const [p, q] = cuts.bands;
    const shared = [p.left, p.right].find(
        (x) => [q.left, q.right].some((y) => y.ci === x.ci));
    assert.ok(shared, "the two bands share no circle");
    const mate = [q.left, q.right].find((y) => y.ci === shared.ci);
    // Contiguous: one arc ends where the other begins, to the last place.
    const meet = Math.min(
        Math.abs(shared.a1 - mate.a0), Math.abs(shared.a0 - mate.a1),
        Math.abs(shared.a1 - mate.a1), Math.abs(shared.a0 - mate.a0));
    assert.ok(meet < 1e-9,
              `the shared arcs do not meet: closest ends are ${meet} apart`);
});

test("a chord claims a 36 degree sector, and ten of them close a circle", () => {
    // 43 of the 334 centers carry all ten -- the decagon in Jake's second
    // picture. The rest are partial, where no decagon is there but the
    // curvature still is: "the center of the circle/decagon's point is not
    // defined here, but is obviously the same curvature."
    const cuts = buildCuts(patch().raw, -0.12);
    const per = new Map();
    for (const b of cuts.bands) {
        for (const arc of [b.left, b.right]) per.set(arc.ci, (per.get(arc.ci) ?? 0) + 1);
    }
    assert.equal(per.size, cuts.circles.length, "a circle carries no chord");
    const ten = [...per.values()].filter((n) => n === 10).length;
    assert.equal(ten, 43, `${ten} full decagons, not 43`);
    for (const n of per.values()) {
        assert.ok(n >= 1 && n <= 10, `a circle carries ${n} chords, which is not 1..10`);
    }
    // An arc runs a sector where its neighbor shares the circle, and PAST one
    // where it does not: at a 72 degree terrace the two bands overlap, so the
    // boundary of what you see carries on to where the neighbor's circle cuts
    // in. Measured, the longest is a little over 40 degrees. What it may never
    // do is run away round the circle.
    let longest = 0;
    for (const b of cuts.bands) {
        for (const arc of [b.left, b.right]) {
            longest = Math.max(longest, Math.abs(arc.a1 - arc.a0));
        }
    }
    assert.ok(longest > CUT_SECTOR,
              "no arc passes its sector, so nothing is meeting its neighbor");
    assert.ok(longest < 2 * CUT_SECTOR,
              `an arc spans ${(longest * 180 / Math.PI).toFixed(1)} degrees`);
});

test("past the apothem the arcs cross rather than being replaced", () => {
    // The first version swapped to the lens alone there, which put a
    // discontinuity at 0: the band vanished and a smaller shape appeared in
    // its place. Jake: "going positive from negative we don't need that
    // discontinuity, full curves should overlap and filled in. There are the
    // two negative portions and the lens."
    //
    // So the arcs are the same arcs either side of the pinch. What changes is
    // that they CROSS, at ±sqrt(R² − a²) along the edge -- exactly ±0.5, the
    // vertices, at R = phi, which is what makes the circumscribed circle the
    // maximum.
    for (const [w, want] of [[0.05, 0.279], [0.1, 0.395], [CUT_WIDTH_LENS, 0.5]]) {
        const r = cutRadius(w);
        const half = Math.sqrt(r * r - CUT_APOTHEM * CUT_APOTHEM);
        assert.ok(near(half, want, 1e-3), `crossings at ${half}, not ${want}`);
        assert.ok(half <= 0.5 + 1e-9, "the crossings are past the edge's own ends");
    }

    // Below the pinch there are no crossings at all, and the band is one piece.
    for (const b of buildCuts(patch([2, 3], 5).raw, -0.12).bands) {
        assert.equal(b.tips, undefined, "a negative band reports a crossing");
    }

    // Above it every band has them, they lie inside both arcs, and the two
    // circles agree about where they are -- which is what lets the three
    // pieces close without a gap.
    const cuts = buildCuts(patch([2, 3], 5).raw, 0.1);
    const r = cuts.r;
    const span = (a) => [Math.min(a.a0, a.a1), Math.max(a.a0, a.a1)];
    for (const b of cuts.bands) {
        assert.ok(b.tips, "a positive band reports no crossing");
        const { lA, lB, rA, rB } = b.tips;
        for (const [arc, t] of [[b.left, lA], [b.left, lB], [b.right, rA], [b.right, rB]]) {
            const [lo, hi] = span(arc);
            assert.ok(t >= lo - 1e-9 && t <= hi + 1e-9,
                      "a crossing is outside the arc that should contain it");
        }
        // The same point, reached from either circle.
        const pt = (arc, t) => {
            const c = cuts.circles[arc.ci];
            return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
        };
        for (const [p, q] of [[pt(b.left, lA), pt(b.right, rA)],
                              [pt(b.left, lB), pt(b.right, rB)]]) {
            assert.ok(near(Math.hypot(p[0] - q[0], p[1] - q[1]), 0, 1e-9),
                      "the two circles disagree about where they cross");
        }
    }
});

test("every terrace is filled, by the k-gon between the bands that meet there", () => {
    // The blank triangles and pentagons Jake saw at the junctions. Each gap
    // between two edges at a vertex yields ONE point, shared by the bands
    // either side of it -- so k edges give a k-gon, and the bands' own end
    // lines are its sides. The degrees on a Penrose patch are 1, 2, 3 and 5:
    // a 2 needs no polygon, since its two end lines already coincide.
    const { raw, rhombs } = patch();
    const cuts = buildCuts(raw, -0.12);
    const deg = new Map();
    const key = (p) => `${p[0].toFixed(5)},${p[1].toFixed(5)}`;
    for (const c of cuts.chords) for (const p of [c.a, c.b]) {
        deg.set(key(p), (deg.get(key(p)) ?? 0) + 1);
    }
    const counts = {};
    for (const d of deg.values()) counts[d] = (counts[d] ?? 0) + 1;
    assert.deepEqual(counts, { 1: 12, 2: 256, 3: 149, 5: 55 }, "the patch moved");

    // One polygon per vertex of degree 3 or more, with as many corners.
    assert.equal(cuts.terraces.length, 149 + 55,
                 `${cuts.terraces.length} terraces, not ${149 + 55}`);
    const sizes = {};
    for (const poly of cuts.terraces) sizes[poly.length] = (sizes[poly.length] ?? 0) + 1;
    assert.deepEqual(sizes, { 3: 149, 5: 55 },
                     "the terrace polygons do not match the vertex degrees");
    // Every corner is on a circle, which is what makes them meet the arcs.
    for (const poly of cuts.terraces) {
        for (const p of poly) {
            const d = Math.min(...cuts.circles.map(
                (c) => Math.abs(Math.hypot(c[0] - p[0], c[1] - p[1]) - cuts.r)));
            assert.ok(d < 1e-9, "a terrace corner is not on any circle");
        }
    }
    assert.ok(rhombs.length > 0);
});

test("off the Penrose class it still works, which is the point of generalizing", () => {
    // Jake: "This is a general edge treatment, but we are only using this
    // target 2,3 at the moment." A class other than 0 has a fifth index level,
    // and the chords there are still unit chords of the same circles.
    const model = {
        n: 5, directions: makeDirections(true),
        gamma: [0.0817, 0.3391, -0.2234, 0.1109, -0.3083 + 0.5],   // class 1/2
    };
    const rhombs = collectRhombs(model, { xMin: -7, xMax: 7, yMin: -7, yMax: 7 });
    let lo = Infinity;
    for (const r of rhombs) for (const K of r.kTuples) lo = Math.min(lo, vertexIndex(K));
    const raw = outlineChords(rhombs, (K) => [2, 3].includes(vertexIndex(K) - lo + 1));
    const cuts = buildCuts(raw, -0.12);
    assert.ok(cuts.chords.length > 100, "no chords off the Penrose class");
    for (const c of cuts.chords) {
        assert.ok(near(Math.hypot(c.b[0] - c.a[0], c.b[1] - c.a[1]), 1),
                  "a chord off the class is not a unit edge");
    }
});

// ── and through the view, which is where it has to actually draw ──────

import { makeStub } from "./domstub.mjs";
import { createPentagrid } from "../dist/view/pentagrid.js";
import { TILE_DEFAULTS } from "../dist/state/defaults.js";

const host = (id) => {
    const el = makeStub({
        children: [], id,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 800 }),
        getAttribute: () => null, getAttributeNames: () => [],
    });
    el.appendChild = (c) => { el.children.push(c); return c; };
    return el;
};

test("the layer draws cut lines instead of heavy ones, and exports them", () => {
    const h = createPentagrid({ container: host("cut-c"), panel: host("cut-p") });
    h.setTileStyle({ outline2: true, outline3: true });
    h.redraw();
    const layerOf = (svg) => {
        const at = svg.indexOf('id="penrose-outlines"');
        return at < 0 ? "" : svg.slice(at, svg.indexOf("</g>", at));
    };
    const lines = layerOf(h.svg()[0].svg);
    assert.ok(lines.length > 0, "the outline layer did not draw at all");
    assert.ok(!/A[\d.-]/.test(lines), "the line style drew arcs");

    h.setTileStyle({ outlineCut: true, cutWidth: -0.12 });
    h.redraw();
    const body = layerOf(h.svg()[0].svg);
    assert.ok(/A[\d.-]/.test(body), "the cut style drew no arcs");
    assert.ok(body.includes("#2f8268"), "no green fill");
    assert.ok(body.includes('stroke-width="1.4"'), "the arcs are not stroked at 1.4");
    // Two passes, and no clipping: the first version clipped to the complement
    // of every disk, which is wrong -- the centers are dense enough that
    // foreign circles run through the band. A band is bounded by its OWN two
    // circles. PLAN §11.16.
    assert.ok(!/clip-path="url/.test(body), "the cut layer is clipped again");
});

test("with no index switched on the cut style draws nothing", () => {
    // The same silence the line style keeps. All six switches off is the
    // visibility test for the layer, but the draw must be safe anyway.
    const h = createPentagrid({ container: host("cut-q"), panel: host("cut-qp") });
    h.setTileStyle({ outlineCut: true });
    h.redraw();
    const svg = h.svg()[0].svg;
    const at = svg.indexOf('id="penrose-outlines"');
    const body = at < 0 ? "" : svg.slice(at, svg.indexOf("</g>", at));
    assert.ok(!body.includes("#2f8268"), "green with nothing switched on");
});

test("the fold carries the switch and the width, and they travel in a link", () => {
    const panel = host("cut-panel");
    const h = createPentagrid({ container: host("cut-s"), panel });
    // The checkbox IS the label: no separate name span, and no redundant "on"
    // beside it. Jake: "circular-cut checkbox should be right before the
    // circular-cut text, on is redundant."
    let line = null;
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (String(c.className).includes("cut-line")) line = c;
            walk(c);
        }
    };
    walk(panel);
    assert.ok(line, "the outlines fold has no cut line");
    // Deep: `checkbox` puts the label in a text NODE inside its <label>, so
    // the line's own children carry none of it.
    const texts = [];
    const gather = (el) => {
        for (const c of el.children ?? []) {
            if (c.textContent) texts.push(String(c.textContent));
            gather(c);
        }
    };
    gather(line);
    assert.ok(texts.some((t) => String(t).includes("circular cut")),
              `the line reads ${JSON.stringify(texts)}`);
    assert.ok(!texts.some((t) => String(t).trim() === "on"), 'the redundant "on" is back');

    h.markBaseline();
    h.setTileStyle({ outline2: true, outline3: true, outlineCut: true, cutWidth: -0.2 });
    const url = h.link();
    assert.ok(url.includes("outline-cut"), `the style is not in the link: ${url}`);
    assert.ok(url.includes("cut-width=-0.2"), `the width is not in the link: ${url}`);
});

test("past the circumscribed circle it carries on, one piece again", () => {
    // Jake: "Is it possible to gracefully go higher than that? and take the
    // number to the bitter end." It is, and nothing special has to happen at
    // the boundary: the crossings simply run outside the edge's own ends, so
    // they are no longer on the arcs, and the band is one piece -- the same
    // two arcs, swapped over. The test is on the angles rather than on R, so
    // the slight overshoot an arc gets at a 72 degree terrace is accounted for.
    const raw = patch([2, 3], 6).raw;
    const pieces = (w) => {
        const cuts = buildCuts(raw, w);
        return cuts.bands.filter((b) => b.tips).length;
    };
    const n = buildCuts(raw, 0.05).bands.length;
    assert.equal(pieces(-0.12), 0, "a negative band crosses");
    assert.equal(pieces(0.05), n, "a lens band does not cross");
    // Just under the circumscribed circle every band still crosses; just over
    // it, none does. The exact value is a knife edge -- the crossings land ON
    // the vertices, so whether a given band comes out as one piece or three is
    // decided by the last bit of a float. It does not matter: the two end
    // lobes have zero area there, so both answers draw the same picture.
    assert.equal(pieces(CUT_WIDTH_LENS - 1e-4), n, "the widest lens does not cross");
    assert.equal(pieces(CUT_WIDTH_LENS + 1e-5), 0, "past phi a band still crosses");
    for (const w of [0.2, 0.5, 1, 2, CUT_WIDTH_MAX]) {
        assert.equal(pieces(w), 0, `at ${w} the band still reports a crossing`);
    }
    // And the shape is continuous through it: at the circumscribed circle the
    // two end lobes have shrunk to nothing, because the tips ARE the vertices.
    const r = cutRadius(CUT_WIDTH_LENS);
    assert.ok(near(Math.sqrt(r * r - CUT_APOTHEM * CUT_APOTHEM), 0.5, 1e-9));

    // The band keeps widening all the way out -- 2|R − a| by construction.
    for (const w of [0.5, 1, 2, CUT_WIDTH_MAX]) {
        assert.ok(near(2 * Math.abs(cutRadius(w) - CUT_APOTHEM), w, 1e-9),
                  `the width is not ${w} at the far end`);
    }
});

test("the band takes one of Figure 7's five colors, with fill and outline apart", () => {
    // Jake, 2026-11-29: "dropdown for color and checkboxes for fill and
    // outline." The five are the paper's own, sampled from Figure 7 rather
    // than guessed -- one per friend, so a page that draws all five at once
    // (PLAN section 17.3) already has them in his order.
    const h = createPentagrid({ container: host("cut-k"), panel: host("cut-kp") });
    h.setTileStyle({ outline2: true, outline3: true, outlineCut: true });
    const layerOf = () => {
        const svg = h.svg()[0].svg;
        const at = svg.indexOf('id="penrose-outlines"');
        return at < 0 ? "" : svg.slice(at, svg.indexOf("</g>", at));
    };
    const SAMPLED = {
        green: "#2f8268", indigo: "#3737b4", blue: "#4293e4",
        mint: "#84dec0", yellow: "#fcf084",
    };
    for (const [name, hex] of Object.entries(SAMPLED)) {
        h.setTileStyle({ cutColor: name });
        h.redraw();
        assert.ok(layerOf().includes(hex), `${name} did not paint ${hex}`);
    }

    // The two switches are independent, and each combination is a picture the
    // paper actually shows: both is Figure 6's fourth panel, fill alone is
    // Figure 7, outline alone is the cut lines with nothing between them.
    h.setTileStyle({ cutColor: "green" });
    const look = (fill, outline) => {
        h.setTileStyle({ cutFill: fill, cutOutline: outline });
        h.redraw();
        const b = layerOf();
        return [b.includes("#2f8268"), b.includes('stroke-width="1.4"')];
    };
    assert.deepEqual(look(true, true), [true, true], "both on drew less than both");
    assert.deepEqual(look(true, false), [true, false], "the outline survived being off");
    assert.deepEqual(look(false, true), [false, true], "the fill survived being off");
    assert.deepEqual(look(false, false), [false, false], "something drew with both off");

    // And it travels, like every other field. The baseline has to be taken
    // with the switches ON -- `look` left them both off, and a field equal to
    // its baseline is not written, which is the whole point of `embedAttrs`.
    h.setTileStyle({ cutFill: true, cutOutline: true });
    h.markBaseline();
    h.setTileStyle({ cutColor: "mint", cutOutline: false });
    const url = h.link();
    assert.ok(url.includes("cut-color=mint"), `no color in the link: ${url}`);
    assert.ok(url.includes("cut-outline=false"), `no outline switch: ${url}`);
});

test("the cut line carries the dropdown and both switches", () => {
    const panel = host("cut-ui");
    createPentagrid({ container: host("cut-uic"), panel });
    let line = null;
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (String(c.className).includes("cut-line")) line = c;
            walk(c);
        }
    };
    walk(panel);
    assert.ok(line, "no cut line");
    const texts = [];
    const gather = (el) => {
        for (const c of el.children ?? []) {
            if (c.textContent) texts.push(String(c.textContent));
            gather(c);
        }
    };
    gather(line);
    for (const want of ["circular cut", "fill", "outline"]) {
        assert.ok(texts.some((t) => t.includes(want)), `no "${want}": ${texts.join(" | ")}`);
    }
    const pick = (line.children ?? []).find((c) => c.tagName === "select");
    assert.ok(pick, "no color dropdown");
    const opts = (pick.children ?? []).map((o) => o.textContent);
    assert.deepEqual(opts, ["green", "indigo", "blue", "mint", "yellow"],
                     `the dropdown offers ${opts.join(", ")}`);
});

test("all five friends draw at once, each in its own color — Figure 9", () => {
    // PLAN section 17.7. Reitebuch's Figure 9, "all cut lines for all five
    // friend tilings". The friends are gamma + k/5 in every component, so one
    // phase vector gives the five and the one on screen is k = 0.
    const h = createPentagrid({ container: host("f5"), panel: host("f5p") });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
    const layerOf = () => {
        const svg = h.svg()[0].svg;
        const at = svg.indexOf('id="penrose-friends"');
        return at < 0 ? "" : svg.slice(at, svg.indexOf("</g>", at));
    };
    // Figure 7's colors, by FIGURE: deca indigo, sun blue, star mint,
    // star' yellow, sun' green. At sum(gamma) = 0 the friend offset and the
    // figure coincide, so this doubles as the offset order here.
    const FIVE = ["#3737b4", "#4293e4", "#84dec0", "#fcf084", "#2f8268"];

    const ALL = { friend0: true, friend1: true, friend2: true,
                  friend3: true, friend4: true };
    const NONE = { friend0: false, friend1: false, friend2: false,
                   friend3: false, friend4: false };

    // Off, and with no index switched on, it draws nothing.
    h.setTileStyle({ outline2: true, outline3: true, outlineCut: true, ...NONE });
    h.redraw();
    assert.equal(layerOf(), "", "the friends layer drew with every switch off");
    h.setTileStyle({ ...ALL, outline2: false, outline3: false });
    h.redraw();
    assert.equal(layerOf(), "", "it drew with no index switched on");

    // One switch each: only what is on is drawn. Jake, 2026-11-30: "make the 5
    // friends into 5 off on buttons with their name."
    h.setTileStyle({ outline2: true, outline3: true, ...NONE, friend2: true });
    h.redraw();
    const one = layerOf();
    assert.ok(one.includes(FIVE[2]), "friend 2 did not draw when switched on");
    for (const k of [0, 1, 3, 4]) {
        assert.ok(!one.includes(FIVE[k]),
                  `friend ${k} drew while switched off`);
    }

    // On, all five colors are there -- five tilings, not one repeated.
    h.setTileStyle({ ...ALL });
    h.redraw();
    const body = layerOf();
    for (const c of FIVE) assert.ok(body.includes(c), `friend color ${c} is missing`);
    assert.ok(/A[\d.-]/.test(body), "the friends drew no arcs");
    assert.ok(body.includes('stroke-width="1.4"'), "not at the literal width");

    // The five are DIFFERENT tilings. Each is reduced by its own index window,
    // which slides with the sum -- so taking this tiling's range for all five
    // would give the same curves five times. Compare the arc counts per color.
    // One <path> per friend: the d comes before the stroke, so count per path
    // rather than searching forward from the color.
    const byColor = new Map();
    for (const m of body.matchAll(/<path d="([^"]*)"[^>]*stroke="(#[0-9a-f]{6})"/g)) {
        const arcs = (m[1].match(/A[\d.-]/g) || []).length;
        byColor.set(m[2], (byColor.get(m[2]) ?? 0) + arcs);
    }
    const per = FIVE.map((c) => byColor.get(c) ?? 0);
    assert.ok(per.every((n) => n > 0), `some friend drew nothing: ${per.join(",")}`);
    assert.ok(new Set(per).size > 1,
              `all five drew the same number of arcs (${per[0]}), so they are `
              + "probably one tiling five times");
});

test("the edge graphs cross only at gap 2, always at the golden section", () => {
    // Found 2026-11-30, walking every crossing of all ten pairs. Three facts,
    // all exact rather than statistical, and all holding off the Penrose class
    // as well as on it:
    //
    //   1. neighbors {k, k+1} never cross at all -- five pairs, no crossings;
    //   2. each other pair {k, k+2} crosses, and k+2 is over k at EVERY one;
    //   3. a crossing always cuts both edges in the golden ratio, so the
    //      interpolated heights are always 2 + 1/phi^2 and 2 + 1/phi.
    //
    // All true, and all beside the point for the picture, which is the trap
    // this test is kept to mark. The crossings are where the two edge GRAPHS
    // meet -- a measure-zero set. The figure is made of BANDS, and they
    // overlap over areas, where the comparison is mixed in every one of the
    // ten pairs (the next test). A weave built on these verdicts alone drew
    // eight of the ten pairs with no weave at all. PLAN section 17.7.
    const friend = (k, gamma) => {
        const model = {
            n: 5, directions: makeDirections(true),
            gamma: gamma.map((g) => g + k / 5),
        };
        const rhombs = collectRhombs(model, { xMin: -6, xMax: 6, yMin: -6, yMax: 6 });
        // Its own window, off the single-crossing tiles -- the same reduction
        // the view makes, so the five sets of levels are comparable.
        const crowd = new Map();
        for (const r of rhombs) {
            const kk = `${r.x0.toFixed(6)},${r.y0.toFixed(6)}`;
            crowd.set(kk, (crowd.get(kk) ?? 0) + 1);
        }
        let lo = Infinity;
        for (const r of rhombs) {
            if ((crowd.get(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`) ?? 0) > 1) continue;
            for (const K of r.kTuples) lo = Math.min(lo, vertexIndex(K));
        }
        const level = new Map();
        for (const r of rhombs) {
            for (let i = 0; i < 4; i++) {
                const v = r.vertices[i];
                level.set(`${v[0].toFixed(5)},${v[1].toFixed(5)}`,
                          vertexIndex(r.kTuples[i]) - lo + 1);
            }
        }
        const keep = (K) => [2, 3].includes(vertexIndex(K) - lo + 1);
        return { k, chords: outlineChords(rhombs, keep), level };
    };
    const vk = (p) => `${p[0].toFixed(5)},${p[1].toFixed(5)}`;

    for (const gamma of [[0.0817, 0.3391, -0.2234, 0.1109, -0.3083],   // Penrose
                         [0.0817, 0.3391, -0.2234, 0.1109, -0.0583]]) { // class 1/4
        const F = [0, 1, 2, 3, 4].map((k) => friend(k, gamma));
        const heights = new Set();
        for (let i = 0; i < 5; i++) {
            for (let j = i + 1; j < 5; j++) {
                const A = F[i], B = F[j];
                let aOver = 0, bOver = 0;
                for (const e of A.chords) {
                    for (const f of B.chords) {
                        const [x1, y1] = e.a, [x2, y2] = e.b;
                        const [x3, y3] = f.a, [x4, y4] = f.b;
                        const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
                        if (Math.abs(d) < 1e-12) continue;
                        const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d;
                        const u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
                        if (t < 1e-9 || t > 1 - 1e-9) continue;
                        if (u < 1e-9 || u > 1 - 1e-9) continue;
                        const la = A.level.get(vk(e.a)), lb = A.level.get(vk(e.b));
                        const lc = B.level.get(vk(f.a)), ld = B.level.get(vk(f.b));
                        assert.ok([la, lb, lc, ld].every((v) => v !== undefined),
                                  "a chord endpoint has no level");
                        // Fact 3's premise: every kept edge ramps 2 to 3.
                        assert.deepEqual([la, lb].slice().sort(), [2, 3]);
                        assert.deepEqual([lc, ld].slice().sort(), [2, 3]);
                        const ha = la + t * (lb - la), hb = lc + u * (ld - lc);
                        heights.add(ha.toFixed(6)).add(hb.toFixed(6));
                        if (ha > hb) aOver++; else bOver++;
                    }
                }
                const gap = (j - i + 5) % 5;
                if (gap === 1 || gap === 4) {
                    // Fact 1.
                    assert.equal(aOver + bOver, 0,
                                 `neighbors ${i}-${j} crossed ${aOver + bOver} times`);
                    continue;
                }
                // Fact 2: one of them takes every crossing, and it is the one
                // two further along.
                assert.ok(aOver + bOver > 100, `${i}-${j} barely crossed`);
                const winner = aOver > bOver ? i : j;
                const swept = Math.max(aOver, bOver);
                assert.equal(swept, aOver + bOver,
                             `${i}-${j} split ${aOver}/${bOver} instead of sweeping`);
                assert.equal(winner, (Math.min(i, j) + 2) % 5 === Math.max(i, j)
                             ? Math.max(i, j) : Math.min(i, j),
                             `${i}-${j}: ${winner} won, which is not k+2`);
            }
        }
        // Fact 3: two heights in the whole patch, both golden.
        assert.deepEqual([...heights].sort(),
                         [(2 + 1 / (PHI * PHI)).toFixed(6), (2 + 1 / PHI).toFixed(6)],
                         `the crossings are not all at the golden section: ${[...heights]}`);
    }

    // And the shape of it: k+2 over k is a single 5-cycle, 0 -> 2 -> 4 -> 1
    // -> 3 -> 0, so even at the crossings alone there is no painting order
    // that satisfies every pair.
    const over = [0, 1, 2, 3, 4].map((k) => (k + 2) % 5);     // over[k] beats k
    const seen = new Set();
    let at = 0;
    for (let i = 0; i < 5; i++) { seen.add(at); at = over[at]; }
    assert.equal(at, 0, "the over relation is not a single cycle");
    assert.equal(seen.size, 5, "the over relation does not reach all five");
});


test("every one of the ten pairs overlaps, and every one is mixed", () => {
    // The regression this whole section turns on. Jake, 2026-12-01: "Looking
    // at combinations with two friends. Many do not show weaving. Shouldn't
    // they all." They should, and Reitebuch says so outright (p. 268): "the
    // edge graphs of all pairs of tilings are linked into each other."
    //
    // The unit is MATERIAL, not crossings. A band is the paper left between
    // two cut arcs, its height ramps 2 to 3 along its chord, and where two
    // friends' bands overlap the higher one is on top. Sampled over a patch,
    // every pair overlaps and every pair is mixed -- so every pair weaves.
    const gamma = [0.0817, 0.3391, -0.2234, 0.1109, -0.3083];
    const half = 5, W = -0.12;
    const friend = (k) => {
        const model = { n: 5, directions: makeDirections(true),
                        gamma: gamma.map((g) => g + k / 5) };
        const rhombs = collectRhombs(model, { xMin: -half, xMax: half,
                                              yMin: -half, yMax: half });
        const crowd = new Map();
        for (const r of rhombs) {
            const kk = `${r.x0.toFixed(6)},${r.y0.toFixed(6)}`;
            crowd.set(kk, (crowd.get(kk) ?? 0) + 1);
        }
        let lo = Infinity;
        for (const r of rhombs) {
            if ((crowd.get(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`) ?? 0) > 1) continue;
            for (const K of r.kTuples) lo = Math.min(lo, vertexIndex(K));
        }
        const level = new Map();
        for (const r of rhombs) {
            for (let i = 0; i < 4; i++) {
                const v = r.vertices[i];
                level.set(`${v[0].toFixed(5)},${v[1].toFixed(5)}`,
                          vertexIndex(r.kTuples[i]) - lo + 1);
            }
        }
        const vkey = (p) => `${p[0].toFixed(5)},${p[1].toFixed(5)}`;
        const g = buildCuts(outlineChords(rhombs,
            (K) => [2, 3].includes(vertexIndex(K) - lo + 1)), W);
        // Each band as a polygon, and the ramp that gives its height.
        const polys = g.bands.map((b) => {
            const pts = [];
            const put = (a, t0, t1) => {
                const c = g.circles[a.ci];
                for (let i = 0; i <= 10; i++) {
                    const t = t0 + (t1 - t0) * i / 10;
                    pts.push([c[0] + g.r * Math.cos(t), c[1] + g.r * Math.sin(t)]);
                }
            };
            put(b.left, b.left.a0, b.left.a1);
            put(b.right, b.right.a1, b.right.a0);
            return pts;
        });
        const ramps = g.chords.map((c) => {
            const la = level.get(vkey(c.a)), lb = level.get(vkey(c.b));
            const dx = c.b[0] - c.a[0], dy = c.b[1] - c.a[1];
            const L2 = dx * dx + dy * dy;
            return (x, y) => la + (lb - la)
                * (((x - c.a[0]) * dx + (y - c.a[1]) * dy) / L2);
        });
        return { k, polys, ramps };
    };
    const inPoly = (p, x, y) => {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const [xi, yi] = p[i], [xj, yj] = p[j];
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) {
                hit = !hit;
            }
        }
        return hit;
    };
    const F = [0, 1, 2, 3, 4].map(friend);
    const tally = new Map();
    let triples = 0;
    for (let x = -3; x < 3; x += 0.05) {
        for (let y = -3; y < 3; y += 0.05) {
            const hit = [];
            for (const f of F) {
                for (let i = 0; i < f.polys.length; i++) {
                    if (inPoly(f.polys[i], x, y)) {
                        hit.push({ k: f.k, h: f.ramps[i](x, y) });
                        break;
                    }
                }
            }
            if (hit.length < 2) continue;
            if (hit.length >= 3) triples++;
            for (let i = 0; i < hit.length; i++) {
                for (let j = i + 1; j < hit.length; j++) {
                    const a = hit[i], b = hit[j];
                    const key = `${Math.min(a.k, b.k)}-${Math.max(a.k, b.k)}`;
                    const t = tally.get(key) ?? { lo: 0, hi: 0 };
                    const first = a.k < b.k ? a : b, second = a.k < b.k ? b : a;
                    if (first.h > second.h) t.lo++; else t.hi++;
                    tally.set(key, t);
                }
            }
        }
    }
    assert.equal(tally.size, 10, `only ${tally.size} of the ten pairs overlap`);
    for (const [key, t] of tally) {
        const n = t.lo + t.hi;
        assert.ok(n > 200, `${key} barely overlaps: ${n} samples`);
        // Mixed, both ways, in every pair -- which is the weave.
        assert.ok(t.lo > 0.05 * n && t.hi > 0.05 * n,
                  `${key} is not woven: ${t.lo}/${t.hi} of ${n}`);
    }
    // And three friends' material does overlap, pace the paper's "not more
    // than two" -- which is about two tilings sharing a VERTEX, not about
    // material. Jake: "there a three levels in one spot. should that happen?"
    assert.ok(triples > 50, `only ${triples} triple-overlap samples`);
});

test("a band's slices tile it: no gap, no overlap, arcs kept", () => {
    // bandSlice is what lets the sweep cut a band by height without turning
    // its arcs into polylines. Two things have to hold or the figure comes
    // apart: consecutive slices meet exactly, and the first and last reach
    // the band's own ends -- which are the ARCS' ends, trimmed at the terraces,
    // and so are NOT at t = 0 and t = 1. Getting that wrong left white spikes
    // at every junction.
    const g = buildCuts(patch().raw, -0.12);
    const K = 24;
    let checked = 0;
    for (let i = 0; i < Math.min(60, g.bands.length); i++) {
        const b = g.bands[i];
        if (b.tips) continue;
        let prev = null;
        for (let s = 0; s < K; s++) {
            const sl = bandSlice(g, i, s / K, (s + 1) / K);
            assert.ok(sl, `band ${i} slab ${s} did not slice`);
            if (prev) {
                // The cut between two slabs is one line, shared.
                assert.ok(near(sl.l0, prev.l1, 1e-9), `band ${i} slab ${s} left gap`);
                assert.ok(near(sl.r0, prev.r1, 1e-9), `band ${i} slab ${s} right gap`);
            }
            prev = sl;
        }
        const first = bandSlice(g, i, 0, 1 / K), last = bandSlice(g, i, 1 - 1 / K, 1);
        assert.ok(near(first.l0, b.left.a0, 1e-12), `band ${i} misses its left start`);
        assert.ok(near(first.r0, b.right.a0, 1e-12), `band ${i} misses its right start`);
        assert.ok(near(last.l1, b.left.a1, 1e-12), `band ${i} misses its left end`);
        assert.ok(near(last.r1, b.right.a1, 1e-12), `band ${i} misses its right end`);
        checked++;
    }
    assert.ok(checked > 40, `only ${checked} bands checked`);
});

test("the weave sweeps by height, and one friend alone does not", () => {
    // PLAN section 17.7. Painted low to high, so whoever is higher at a point
    // lands on top there -- no pairs, no crossings, no order to get right.
    const h = createPentagrid({ container: host("sweep"), panel: host("sweepp") });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
    const NONE = { friend0: false, friend1: false, friend2: false,
                   friend3: false, friend4: false };
    const look = (on, weave = true) => {
        h.setTileStyle({ outline2: true, outline3: true, outlineCut: true,
                         friendWeave: weave, ...NONE, ...on });
        h.redraw();
        const svg = h.svg()[0].svg;
        const at = svg.indexOf('id="penrose-friends"');
        const body = at < 0 ? "" : svg.slice(at, svg.indexOf("</g>", at));
        return [...body.matchAll(/<path d="[^"]*" fill="(#[0-9a-f]{6})"/g)]
            .map((m) => m[1]);
    };
    const DECA = "#3737b4", STAR = "#84dec0";      // friend0, friend2 — Figure 7

    // Two friends: the slabs, each painted for both, interleaved — which is
    // what puts a lower slice of one under a higher slice of the other.
    const two = look({ friend0: true, friend2: true });
    assert.ok(two.length >= 40, `only ${two.length} fills for a woven pair`);
    assert.equal(two.length % 2, 0, "the two friends were not painted alike");
    const slabs = two.length / 2;
    for (let s = 0; s < slabs; s++) {
        assert.equal(two[2 * s], DECA, `slab ${s} did not start with friend 0`);
        assert.equal(two[2 * s + 1], STAR, `slab ${s} did not follow with friend 2`);
    }
    // Interleaved, not one friend's whole figure then the other's: friend 0
    // is painted again AFTER friend 2 has been, many times over.
    assert.ok(two.lastIndexOf(DECA) > two.indexOf(STAR),
              "the friends were painted one after the other, not swept");

    // One friend has nothing to be above or below, so it goes down whole.
    const one = look({ friend2: true });
    assert.deepEqual(one, [STAR], `a lone friend took ${one.length} passes`);

    // And with the weave off it is Figure 9 again: outlines, no fill at all.
    assert.deepEqual(look({ friend0: true, friend2: true }, false), [],
                     "Figure 9 filled something");
});

test("a friend switch names the FIGURE, and the figure slides with the sum", () => {
    // Jake, 2026-12-01, looking at a sum(gamma) = 1 view: "Your c=0 (deca?) is
    // drawn incorrectly." It was drawn correctly and LABELED wrongly.
    //
    // A friend's figure is fixed by its index-sum window -- window {n+1..n+4}
    // is figure n, 0 being the deca -- and the window slides with the whole
    // part of sum(gamma). Measured: friend c shows figure (c + sum) mod 5. All
    // of these are Penrose; the LI class is sum(gamma) mod 1, and it is the
    // INTEGER part that rotates the names. So pinning a name to an offset is
    // right at sum = 0 and wrong everywhere else. PLAN section 17.8.
    const window = (gamma) => {
        const model = { n: 5, directions: makeDirections(true), gamma };
        const rhombs = collectRhombs(model, { xMin: -4, xMax: 4, yMin: -4, yMax: 4 });
        const crowd = new Map();
        for (const r of rhombs) {
            const kk = `${r.x0.toFixed(6)},${r.y0.toFixed(6)}`;
            crowd.set(kk, (crowd.get(kk) ?? 0) + 1);
        }
        let lo = Infinity;
        for (const r of rhombs) {
            if ((crowd.get(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`) ?? 0) > 1) continue;
            for (const K of r.kTuples) lo = Math.min(lo, vertexIndex(K));
        }
        return lo;
    };
    const base = [0.0817, 0.3391, -0.2234, 0.1109, -0.3083];   // sum 0
    for (const bump of [0, 1, 2, -1]) {
        const g = base.slice();
        g[0] += bump;
        for (let c = 0; c < 5; c++) {
            const lo = window(g.map((v) => v + c / 5));
            assert.equal(((lo - 1) % 5 + 5) % 5, ((c + bump) % 5 + 5) % 5,
                         `sum ${bump}: friend ${c} is not figure ${c + bump}`);
        }
    }

    // And the view follows it, exactly. Adding 1/5 to EVERY component
    // re-indexes the same five tilings -- gamma' + c/5 = gamma + (c+1)/5 --
    // and raises the sum by one, so every figure keeps its identity and
    // changes its offset. A switch that names the figure must therefore draw
    // the IDENTICAL path before and after; one pinned to the offset draws its
    // neighbor instead.
    const draw = (gamma, on) => {
        const h = createPentagrid({ container: host("nm" + on), panel: host("np" + on) });
        h.gamma.setLocked(-1);
        h.gamma.setValues(gamma);
        h.setTileStyle({ outline2: true, outline3: true, outlineCut: true,
                         friendWeave: false, friend0: false, friend1: false,
                         friend2: false, friend3: false, friend4: false,
                         [`friend${on}`]: true });
        h.setView({ scale: 60, x: 0, y: 0 });
        h.redraw();
        const svg = h.svg()[0].svg;
        const at = svg.indexOf('id="penrose-friends"');
        assert.ok(at > 0, "the friends layer did not draw");
        return svg.slice(at, svg.indexOf("</g>", at));
    };
    const step = base.map((v) => v + 1 / 5);          // sum 0 -> sum 1
    const deca = draw(base, 0), decaAgain = draw(step, 0);
    assert.equal(decaAgain, deca,
                 "the deca switch drew a different tiling once the sum moved — "
                 + "it is pinned to the offset, not to the figure");
    // Not vacuous: the neighboring figure is a different drawing, and the
    // deca wears Figure 7's indigo rather than a neighbor's color.
    assert.notEqual(draw(base, 1), deca, "deca and sun drew the same thing");
    assert.ok(deca.includes('stroke="#3737b4"'), "the deca is not indigo");
    assert.ok(draw(base, 1).includes('stroke="#4293e4"'), "the sun is not blue");
});

test("the deca is resolved, not left as the collapsed singularity", () => {
    // Jake, 2026-12-01: "Your deca still doesn't look like a valid tiling."
    // It wasn't one. At a uniform gamma exactly ONE friend has every phase on
    // an integer -- the deca -- and there all five line families run through
    // the origin, so the decagon's ten rhombi land on the single point f(K)
    // instead of tiling it. The figure came out with a decagonal hole.
    //
    // The resolution is section 17.2's and the `deca` preset's: a
    // MIRROR-SYMMETRIC nudge, gamma1 = gamma4 and gamma2 = gamma3, summing to
    // zero. Jake: "You have to jiggle the grid stategically. Look at the
    // reticulum preset."
    const lay = (gamma) => {
        const model = { n: 5, directions: makeDirections(true), gamma };
        const rhombs = collectRhombs(model, { xMin: -3, xMax: 3, yMin: -3, yMax: 3 });
        const crowd = new Map();
        for (const r of rhombs) {
            const kk = `${r.x0.toFixed(6)},${r.y0.toFixed(6)}`;
            crowd.set(kk, (crowd.get(kk) ?? 0) + 1);
        }
        let lo = Infinity, stacked = 0;
        for (const r of rhombs) {
            if ((crowd.get(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`) ?? 0) > 1) {
                stacked++;
                continue;
            }
            for (const K of r.kTuples) lo = Math.min(lo, vertexIndex(K));
        }
        return { tiles: rhombs.length, stacked, lo,
                 deepest: Math.max(...crowd.values()) };
    };
    const flat = lay([0, 0, 0, 0, 0]);
    assert.ok(flat.stacked > 0, "the singular gamma laid a clean tiling");
    assert.equal(flat.deepest, 10, `the origin is ${flat.deepest} deep, not ten`);

    // The jiggle: the preset's vector, a thousandth, cycled by two.
    const PRESET = [0, 1, -1, -1, 1];
    const J = [-1, 1, 0, 1, -1].map((v) => v / 1000);
    const fixed = lay(J);
    assert.equal(fixed.stacked, 0, "the jiggle did not resolve the singularity");

    // WHICH of the ten resolutions it picks is set by where the mirror axis
    // sits, and cycling the vector by m turns the figure m * 72 degrees
    // counterclockwise -- exactly, every tile. Jake, 2026-12-01: "you should
    // find a decagon that is 144 degrees counterclockwise to the one you
    // rendered... move it 36 * 4 steps and they match." So the built vector
    // is the preset cycled by two, and this is what that means.
    const tilesNear = (gamma) => {
        const model = { n: 5, directions: makeDirections(true), gamma };
        return collectRhombs(model, { xMin: -4, xMax: 4, yMin: -4, yMax: 4 })
            .filter((r) => Math.hypot(r.x0, r.y0) < 1.3).map((r) => [r.x0, r.y0]);
    };
    const cycle = (a, m) => a.map((_, j) => a[((j - m) % 5 + 5) % 5]);
    const turn = (p, deg) => {
        const t = deg * Math.PI / 180;
        return [p[0] * Math.cos(t) - p[1] * Math.sin(t),
                p[0] * Math.sin(t) + p[1] * Math.cos(t)];
    };
    const from = tilesNear(PRESET.map((v) => v / 1000));
    for (const m of [1, 2, 3, 4]) {
        const to = tilesNear(cycle(PRESET, m).map((v) => v / 1000));
        assert.equal(to.length, from.length, `cycle ${m} changed the tile count`);
        let worst = 0;
        for (const a of from.map((p) => turn(p, m * 72))) {
            let best = Infinity;
            for (const b of to) best = Math.min(best, Math.hypot(a[0] - b[0], a[1] - b[1]));
            worst = Math.max(worst, best);
        }
        assert.ok(worst < 1e-9,
                  `cycle ${m} is not ${m * 72} degrees: off by ${worst}`);
    }
    // And what is built is the preset turned 144 degrees.
    assert.deepEqual(J.map((v) => v * 1000), cycle(PRESET, 2),
                     "the built jiggle is not the preset cycled by two");
    // Sums to zero, so the class and -- what matters for section 17.8 -- the
    // index WINDOW do not move. A guard-style nudge offsets every family
    // differently and would slide both.
    assert.equal(J.reduce((a, b) => a + b, 0), 0, "the jiggle moved the sum");
    assert.equal(fixed.lo, flat.lo, "the jiggle moved the index window");

    // And the view draws it right -- at EVERY uniform gamma, and with the
    // guard either way. The guard is the case that bit: it nudges the base a
    // thirty-thousandth off the integers, so nothing stacks and a
    // stacked-based test never fires, while the deca still comes out with the
    // guard's own asymmetric resolution -- 1.48 units of nothing around the
    // origin and the axis back at 90. Jake, 2026-12-01: "the first one is what
    // I currently see." Detection is off the PHASES for exactly this reason.
    const drawn = (gamma, guard, deca = {}) => {
        const tag = `${gamma[0]}-${guard}-${deca.decaDown}-${deca.decaFifth}`;
        const h = createPentagrid({ container: host("hole" + tag),
                                    panel: host("holep" + tag) });
        h.gamma.setGuard(guard);
        h.gamma.setLocked(-1);
        h.gamma.setValues(gamma);
        h.setTileStyle({ outline2: true, outline3: true, outlineCut: true,
                         friendWeave: false, friend0: true, friend1: false,
                         friend2: false, friend3: false, friend4: false,
                         ...deca });
        h.setView({ scale: 60, x: 0, y: 0 });
        h.redraw();
        const svg = h.svg()[0].svg;
        const at = svg.indexOf('id="penrose-friends"');
        assert.ok(at > 0, `nothing drawn at ${tag}`);
        const body = svg.slice(at, svg.indexOf("</g>", at));
        const P = [];
        for (const m of body.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) {
            const p = [(+m[1] - 400) / 60, -(+m[2] - 400) / 60];
            if (Math.hypot(p[0], p[1]) < 2) P.push(p);
        }
        let closest = Infinity;
        for (const p of P) closest = Math.min(closest, Math.hypot(p[0], p[1]));
        // The mirror axis, which is the orientation Jake picked.
        const mirror = (p, th) => {
            const c = Math.cos(2 * th), sn = Math.sin(2 * th);
            return [p[0] * c + p[1] * sn, p[0] * sn - p[1] * c];
        };
        let axis = -1, bestErr = Infinity;
        for (let d = 0; d < 180; d += 9) {
            const R = P.map((p) => mirror(p, d * Math.PI / 180));
            let worst = 0;
            for (const a of R) {
                let near = Infinity;
                for (const b of P) near = Math.min(near, Math.hypot(a[0] - b[0], a[1] - b[1]));
                worst = Math.max(worst, near);
            }
            if (worst < bestErr) { bestErr = worst; axis = d; }
        }
        return { closest, axis, body };
    };
    // Resolved at every uniform gamma, with the guard either way.
    for (const g of [0, 0.2, 0.4, 0.6, 0.8]) {
        for (const guard of [false, true]) {
            const { closest } = drawn([g, g, g, g, g], guard);
            assert.ok(closest < 1,
                      `gamma ${g} each, guard ${guard}: the deca is empty for `
                      + `${closest.toFixed(2)} units around the origin — `
                      + "the singularity is unresolved");
        }
    }
    // The orientation that matches Reitebuch's Figure 7 is up and 2, which is
    // the axis the figure carried before the chooser existed.
    assert.equal(drawn([0, 0, 0, 0, 0], false,
                       { decaDown: false, decaFifth: 2 }).axis, 54);
});

test("the deca chooser reaches all ten, and starts at up and 0", () => {
    // Jake, 2026-12-02: "two cycles, the first up and down, the second fifths
    // (0-5). two buttons. starts at up and 0. This is the way we've always
    // oriented pieces in penrose mosaic." The two cycles are exactly the two
    // turns the D10 orbit has: the fifth is m * 72 degrees COUNTERCLOCKWISE
    // (Jake, correcting himself: "Never mind, choose counterclockwise"), and
    // up/down is the remaining half-turn -- which is also, measured, what one
    // deflation does to the figure.
    assert.equal(TILE_DEFAULTS.decaDown, false, "the deca does not start up");
    assert.equal(TILE_DEFAULTS.decaFifth, 0, "the deca does not start at 0");

    const h = createPentagrid({ container: host("ten"), panel: host("tenp") });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0, 0, 0, 0, 0]);
    const look = (decaDown, decaFifth) => {
        h.setTileStyle({ outline2: true, outline3: true, outlineCut: true,
                         friendWeave: false, friend0: true, friend1: false,
                         friend2: false, friend3: false, friend4: false,
                         decaDown, decaFifth });
        h.setView({ scale: 60, x: 0, y: 0 });
        h.redraw();
        const svg = h.svg()[0].svg;
        const at = svg.indexOf('id="penrose-friends"');
        assert.ok(at > 0, `nothing drawn at ${decaDown},${decaFifth}`);
        const body = svg.slice(at, svg.indexOf("</g>", at));
        let closest = Infinity;
        for (const m of body.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) {
            closest = Math.min(closest, Math.hypot(+m[1] - 400, +m[2] - 400) / 60);
        }
        return { body, closest };
    };
    const seen = new Map();
    for (const down of [false, true]) {
        for (let f = 0; f < 5; f++) {
            const { body, closest } = look(down, f);
            assert.ok(closest < 1,
                      `${down ? "down" : "up"} ${f} left a hole of ${closest.toFixed(2)}`);
            seen.set(body, `${down ? "down" : "up"} ${f}`);
        }
    }
    assert.equal(seen.size, 10,
                 `the ten settings drew ${seen.size} distinct figures`);
    // The fifth wraps, and out-of-range values are taken mod five rather than
    // drawing nothing — the link can carry anything.
    assert.equal(look(false, 5).body, look(false, 0).body, "the fifth does not wrap");
    assert.equal(look(false, -1).body, look(false, 4).body, "a negative fifth is wrong");
});

test("hills and dales: the friends shade by their own height", () => {
    // Jake, 2026-12-02: "Let's do hills and dales for friends. since we are
    // dealing with values between 2 and 3, the friends can exagerate the light
    // and dark a bit more. Treat yellow and mint a bit different because of
    // the basic brighness, dark can be darker, and with indigo, grean and
    // blue, light can be lighter."
    //
    // The sweep already knows the height of every slice, so the shading is the
    // same number read a second way. The height fold's own slider drives it.
    const h = createPentagrid({ container: host("hd"), panel: host("hdp") });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
    const NONE = { friend0: false, friend1: false, friend2: false,
                   friend3: false, friend4: false };
    const fills = (on, ramp) => {
        h.setTileStyle({ outline2: true, outline3: true, outlineCut: true,
                         friendWeave: true, ramp, ...NONE, ...on });
        h.setView({ scale: 70, x: 0, y: 0 });
        h.redraw();
        const svg = h.svg()[0].svg;
        const at = svg.indexOf('id="penrose-friends"');
        const body = svg.slice(at, svg.indexOf("</g>", at));
        return [...body.matchAll(/fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
    };
    const lum = (hex) => {
        const v = parseInt(hex.slice(1), 16);
        return (0.299 * ((v >> 16) & 255) + 0.587 * ((v >> 8) & 255)
                + 0.114 * (v & 255)) / 255;
    };
    const ALL = { friend0: true, friend1: true, friend2: true,
                  friend3: true, friend4: true };

    // Off by default, and at ramp 0 nothing changes: one flat ink each.
    assert.equal(TILE_DEFAULTS.ramp, 0, "the shading slider does not start at 0");
    assert.equal(new Set(fills(ALL, 0)).size, 5, "ramp 0 shaded something");

    // On, every friend ramps, and a lone friend sweeps so that it can.
    assert.ok(new Set(fills(ALL, 1)).size > 100,
              "the five friends did not shade");
    const lone = fills({ friend0: true }, 1);
    assert.ok(new Set(lone).size > 10,
              `a lone friend drew ${new Set(lone).size} shades, so it did not sweep`);

    // The swing goes the way Jake asked, ink by ink: the dark three lighten
    // much further than they darken, and yellow does the reverse.
    const BASE = { 0: "#3737b4", 1: "#4293e4", 2: "#84dec0",
                   3: "#fcf084", 4: "#2f8268" };
    const swing = (k) => {
        const f = fills({ [`friend${k}`]: true }, 1).map(lum);
        const base = lum(BASE[k]);
        return { up: Math.max(...f) - base, down: base - Math.min(...f) };
    };
    for (const k of [0, 1, 4]) {               // indigo, blue, green
        const { up, down } = swing(k);
        assert.ok(up > 2 * down,
                  `friend ${k} is a dark ink but lightens ${up.toFixed(3)} `
                  + `against darkening ${down.toFixed(3)}`);
    }
    const yellow = swing(3);
    assert.ok(yellow.down > 2 * yellow.up,
              `yellow darkens ${yellow.down.toFixed(3)} against lightening `
              + `${yellow.up.toFixed(3)} — it should go down, not up`);
    const mint = swing(2);
    assert.ok(mint.down > mint.up, "mint should darken further than it lightens");

    // And the slider scales it: half the ramp, less than half the swing away
    // from the ink, but the same direction.
    const halfSpread = (() => {
        const f = fills({ friend0: true }, 0.5).map(lum);
        return Math.max(...f) - Math.min(...f);
    })();
    const fullSpread = (() => {
        const f = fills({ friend0: true }, 1).map(lum);
        return Math.max(...f) - Math.min(...f);
    })();
    assert.ok(halfSpread > 0 && halfSpread < fullSpread,
              `half the slider gave ${halfSpread.toFixed(3)} against `
              + `${fullSpread.toFixed(3)}`);
});

test("hills for dales: one convention, three consequences and one non-consequence", () => {
    // PLAN §17.9. The Wieringa roof has two lifts, s and 5 − s, and both are
    // honest — the index flips with ceiling against floor, or gamma against
    // −gamma. Reitebuch reads it the other way round from us, so which is in
    // force is a convention. Jake asked for it on the reticulum, beside
    // vertical-axis symmetry: one settles where UP is in the plane, the other
    // which way is up in HEIGHT.
    //
    // It must do exactly three things and not a fourth.
    let id = 0;
    const draw = (flip, style, tag, features) => {
        const h = createPentagrid({
            container: host("hd" + id), panel: host("hdp" + id++), features,
        });
        h.gamma.setLocked(-1);
        h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
        h.setTileStyle({ outline2: true, outline3: true, outlineCut: true, ...style });
        h.gamma.setHeightFlip(flip);
        h.setView({ scale: 70, x: 0, y: 0 });
        h.redraw();
        const svg = h.svg()[0].svg;
        const at = svg.indexOf(`id="${tag}"`);
        const body = at < 0 ? "" : svg.slice(at, svg.indexOf("</g>", at));
        // Gradients live in <defs>, outside the layer, so a tile's shading
        // changes without one byte of the layer moving. Compare both.
        const defs = (svg.match(/<defs>[\s\S]*?<\/defs>/) ?? [""])[0];
        return { body, all: defs + "|" + body };
    };
    const palette = (s) =>
        [...new Set([...s.matchAll(/fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]))]
            .sort().join(",");

    assert.equal(createPentagrid({ container: host("hdx"), panel: host("hdxp") })
                 .gamma.getHeightFlip(), false, "it must start off");

    // 1. The weave's over and under reverses.
    const W = { friendWeave: true, friend0: true, friend2: true };
    const w0 = draw(false, W, "penrose-friends"), w1 = draw(true, W, "penrose-friends");
    assert.ok(w0.body.length > 0 && w1.body.length > 0, "the weave did not draw");
    assert.notEqual(w0.body, w1.body, "the weave did not reverse");

    // 2. The friends' shading inverts — same inks, rearranged.
    const S = { friendWeave: true, friend0: true, ramp: 1 };
    const s0 = draw(false, S, "penrose-friends"), s1 = draw(true, S, "penrose-friends");
    assert.notEqual(s0.body, s1.body, "the friend shading did not invert");
    assert.equal(palette(s0.body), palette(s1.body),
                 "it changed which inks are used, not just where they go");

    // 3. The tiles' own height shading inverts too.
    const feat = { penroseTiles: true };
    const t0 = draw(false, { ramp: 1 }, "penrose-tiles", feat);
    const t1 = draw(true, { ramp: 1 }, "penrose-tiles", feat);
    assert.ok(t0.body.length > 0, "the tiles did not draw");
    assert.notEqual(t0.all, t1.all, "the tile shading did not invert");

    // 4. And the NON-consequence, which is the point worth keeping: an
    // isogloss is a CONTOUR, the set where h = c, and under h -> 5 − h that is
    // {5 − h = 5 − c} — the same lines. They must not move.
    const flat0 = draw(false, { ramp: 0 }, "penrose-tiles", feat);
    const flat1 = draw(true, { ramp: 0 }, "penrose-tiles", feat);
    assert.equal(flat0.all, flat1.all, "it moved something with the shading off");
    const i0 = draw(false, { ramp: 0, isogloss: true }, "penrose-tiles", feat);
    const i1 = draw(true, { ramp: 0, isogloss: true }, "penrose-tiles", feat);
    assert.ok(i0.body.length > flat0.body.length, "the isoglosses did not draw");
    assert.equal(i0.all, i1.all,
                 "the isoglosses moved — they are contours and cannot");
});

test("a terrace is domed by the height over it, not flat at its vertex's shade", () => {
    // PLAN section 17.13. Jake, 2026-12-04: "Some figures, mainly pentagons,
    // have a hard edge... gradient current pentagon color to edge (preferred)
    // ... just so long as the center of the pentagon triangle has no angles.
    // (rounded)". And the symptom list: "deca light indigo pentagon visible is
    // too light... star' dark yellow pentagon visible. too dark."
    //
    // The cause was painting the whole k-gon at its vertex's own shade. Every
    // chord at a level-3 vertex runs 2 -> 3, so leaving it in ANY chord
    // direction the height falls at 1 per unit distance: h(p) = 3 - |p - v|.
    // The rim sits 0.177 away, better than four slabs of ramp, so a flat fill
    // was far too light there and far too dark at a level-2 vertex.
    const h = createPentagrid({ container: host("pl"), panel: host("plp") });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
    const SCALE = 95;
    const look = (ramp) => {
        h.setTileStyle({ outline2: true, outline3: true, outlineCut: true,
                         friendWeave: true, ramp, friend0: true, friend1: false,
                         friend2: false, friend3: false, friend4: false });
        h.setView({ scale: SCALE, x: 0, y: 0 });
        h.redraw();
        return h.svg()[0].svg;
    };
    const lum = (hex) => {
        const v = parseInt(hex.slice(1), 16);
        return (0.299 * ((v >> 16) & 255) + 0.587 * ((v >> 8) & 255)
                + 0.114 * (v & 255)) / 255;
    };

    // Ramp off: no gradients at all — one ink, so a terrace rides in the
    // bands' own path and costs nothing.
    assert.equal((look(0).match(/<radialGradient/g) ?? []).length, 0,
                 "a flat figure built gradients");

    // Ramp on: one radial gradient per terrace, centered on its VERTEX, with
    // the radius the rim distance. Both spellings of the stop reference,
    // since the recorder splits stops from geometry.
    const svg = look(1);
    const stops = Object.fromEntries([...svg.matchAll(
        /<radialGradient id="([^"]+)">(.*?)<\/radialGradient>/g)].map((m) => [m[1], m[2]]));
    const geo = [...svg.matchAll(
        /<radialGradient id="[^"]+" gradientUnits="userSpaceOnUse" fx="([^"]+)" fy="([^"]+)"`?/g)];
    const full = [...svg.matchAll(
        /<radialGradient id="[^"]+" gradientUnits="userSpaceOnUse" fx="([^"]+)" fy="([^"]+)" cx="([^"]+)" cy="([^"]+)" r="([^"]+)" href="#([^"]+)"/g)];
    assert.ok(full.length > 40, `only ${full.length} terrace gradients`);

    for (const m of full) {
        const [fx, fy, cx, cy, r] = m.slice(1, 6).map(Number);
        // The focus is the center: a plain dome, no off-center highlight.
        assert.ok(Math.abs(fx - cx) < 1e-6 && Math.abs(fy - cy) < 1e-6,
                  "the dome is lit from off-center");
        // The rim distance, in math units — measured at 0.177 for every
        // pentagon and at most that for a triangle.
        const R = r / SCALE;
        assert.ok(R > 0.05 && R < 0.25, `terrace radius ${R.toFixed(3)} units`);
        const pair = [...(stops[m[6]] ?? "").matchAll(/stop-color="(#[0-9a-f]{6})"/g)]
            .map((s) => s[1]);
        assert.equal(pair.length, 2,
                     "two stops are exact — shade is linear in t and a terrace "
                     + "never crosses t = 0");
        // The vertex is the extreme: the center is further from mid-gray than
        // the rim, whichever end of the ramp this terrace sits at.
        assert.ok(Math.abs(lum(pair[0]) - 0.5) > Math.abs(lum(pair[1]) - 0.5),
                  `center ${pair[0]} is not more extreme than rim ${pair[1]}`);
    }
});

test("the friend palettes: three of them, and the swing is derived not listed", () => {
    // Jake, 2026-12-04: "I want to add two new color schemes in addition to
    // rietebach's, christmas and patriotic", handed over as hex.
    //
    // The interesting part is not the tables, it is that adding them forced
    // FRIEND_SWING to stop being a list of five names. A table keyed by
    // "indigo" has nothing to say about "#c0c0c0". It is three bands on the
    // ink's own luminance now, and they reproduce the hand-tuned five exactly.
    const lum = (hex) => {
        const v = parseInt(hex.slice(1), 16);
        return (0.299 * ((v >> 16) & 255) + 0.587 * ((v >> 8) & 255)
                + 0.114 * (v & 255)) / 255;
    };
    const h = createPentagrid({ container: host("pal"), panel: host("palp") });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
    const inks = (friendPalette, ramp = 0) => {
        h.setTileStyle({ outline2: true, outline3: true, outlineCut: true,
                         friendWeave: true, ramp, friendPalette,
                         friend0: true, friend1: true, friend2: true,
                         friend3: true, friend4: true });
        h.setView({ scale: 70, x: 0, y: 0 });
        h.redraw();
        const svg = h.svg()[0].svg;
        const at = svg.indexOf('id="penrose-friends"');
        const body = svg.slice(at, svg.indexOf("</g>", at));
        return [...new Set([...body.matchAll(/fill="(#[0-9a-f]{6})"/g)]
            .map((m) => m[1]))];
    };

    assert.equal(TILE_DEFAULTS.friendPalette, "reitebuch",
                 "the paper's own is the default");

    // Flat, each palette puts exactly its five on the page.
    const want = {
        reitebuch: ["#3737b4", "#4293e4", "#84dec0", "#fcf084", "#2f8268"],
        christmas: ["#c62828", "#146b3a", "#d4af37", "#c0c0c0", "#ffffff"],
        patriotic: ["#b22234", "#003366", "#ffffff", "#65b5e8", "#d4af37"],
    };
    for (const [name, five] of Object.entries(want)) {
        const got = inks(name).slice().sort();
        // patriotic and christmas share gold, so the DISTINCT count can be 5.
        assert.deepEqual(got, [...new Set(five)].slice().sort(),
                         `${name} drew ${got.join(",")}`);
    }

    // Shaded, every palette ramps — including the ones with white in them.
    for (const name of Object.keys(want)) {
        assert.ok(inks(name, 1).length > 50,
                  `${name} did not shade`);
    }

    // The swing bands reproduce what was hand-tuned for Reitebuch's five.
    const band = (L) => (L < 0.6 ? [1, 0.3] : L < 0.85 ? [0.45, 0.65] : [0.25, 0.8]);
    const HAND = { "#3737b4": [1, 0.3], "#4293e4": [1, 0.3], "#2f8268": [1, 0.3],
                   "#84dec0": [0.45, 0.65], "#fcf084": [0.25, 0.8] };
    for (const [hex, pair] of Object.entries(HAND)) {
        assert.deepEqual(band(lum(hex)), pair,
                         `${hex} no longer gets its hand-tuned swing`);
    }
    // And white, the awkward one: nowhere to go but down.
    assert.deepEqual(band(lum("#ffffff")), [0.25, 0.8]);

    // White really is flat at the light end — it cannot lighten — so its ramp
    // has to come out of the dark half, which the band above arranges.
    const white = inks("patriotic", 1).filter((c) => c === "#ffffff");
    assert.ok(white.length <= 1, "white split into several lighter whites");
});
