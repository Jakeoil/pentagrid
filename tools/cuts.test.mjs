// Circular cut lines — PLAN §11.16.
//
// From Figure 6 of the starfish / ivy-leaf / hexagon paper, fourth panel. The
// claim the whole feature rests on is that the circles are the TILING's and not
// the edge's: every selected edge is a unit chord of two decagon circles, one
// each side, centered at the decagon centers. These are the measurements that
// say so, and they are exact rather than approximate — which is why the drawing
// needs no joint arithmetic at all.
import test from "node:test";
import assert from "node:assert/strict";
import { makeDirections, collectRhombs } from "../dist/geometry/pentagrid.js";
import { vertexIndex } from "../dist/geometry/roof.js";
import {
    buildCuts, cutRadius, outlineChords, CUT_SECTOR,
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
    // where it does not: at a 72 degree joint the two bands overlap, so the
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

test("every joint is filled, by the k-gon between the bands that meet there", () => {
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
    assert.equal(cuts.joints.length, 149 + 55,
                 `${cuts.joints.length} joints, not ${149 + 55}`);
    const sizes = {};
    for (const poly of cuts.joints) sizes[poly.length] = (sizes[poly.length] ?? 0) + 1;
    assert.deepEqual(sizes, { 3: 149, 5: 55 },
                     "the joint polygons do not match the vertex degrees");
    // Every corner is on a circle, which is what makes them meet the arcs.
    for (const poly of cuts.joints) {
        for (const p of poly) {
            const d = Math.min(...cuts.circles.map(
                (c) => Math.abs(Math.hypot(c[0] - p[0], c[1] - p[1]) - cuts.r)));
            assert.ok(d < 1e-9, "a joint corner is not on any circle");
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
    assert.ok(body.includes("#246c54"), "no green fill");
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
    assert.ok(!body.includes("#246c54"), "green with nothing switched on");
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
    // the slight overshoot an arc gets at a 72 degree joint is accounted for.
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
        green: "#246c54", indigo: "#1e1e7e", blue: "#2472cc",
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
        return [b.includes("#246c54"), b.includes('stroke-width="1.4"')];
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
    const FIVE = ["#246c54", "#1e1e7e", "#2472cc", "#84dec0", "#fcf084"];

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

test("near() returns bands AND joints, and agrees with brute force", () => {
    // The index the weave's per-crossing path leans on. Both lists, because a
    // band and the k-gon that closes it are ONE filled region -- returning the
    // bands alone leaves the joints blank, which is the hole the whole
    // joint-filling rule exists to close. A cell index that MISSED a piece
    // would show as a wedge of the wrong friend's color.
    const W = -0.12;
    const g = buildCuts(patch().raw, W);
    const bandDisc = (c) => [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2,
                             0.5 + Math.abs(W) / 2];
    const jointDisc = (poly) => {
        let cx = 0, cy = 0;
        for (const p of poly) { cx += p[0]; cy += p[1]; }
        cx /= poly.length; cy /= poly.length;
        let rad = 0;
        for (const p of poly) rad = Math.max(rad, Math.hypot(p[0] - cx, p[1] - cy));
        return [cx, cy, rad];
    };
    assert.ok(g.joints.length > 0, "the patch has no joints to find");
    for (const [x, y, r] of [[0, 0, 0.2], [1.37, -2.1, 0.5], [-4, 3.5, 1],
                             [100, 100, 0.3]]) {
        const got = g.near(x, y, r);
        const hit = (list, disc) => list
            .map((_, i) => i)
            .filter((i) => {
                const [dx, dy, dr] = disc(list[i]);
                return Math.hypot(dx - x, dy - y) <= r + dr;
            });
        assert.deepEqual(got.bands.slice().sort((a, b) => a - b),
                         hit(g.chords, bandDisc), `bands near ${x},${y},${r}`);
        assert.deepEqual(got.joints.slice().sort((a, b) => a - b),
                         hit(g.joints, jointDisc), `joints near ${x},${y},${r}`);
    }
    // Far away it is empty rather than everything, which is the point.
    assert.deepEqual(g.near(100, 100, 0.3), { bands: [], joints: [] });
    // And the whole patch, asked widely enough, is all of it.
    const all = g.near(0, 0, 40);
    assert.equal(all.bands.length, g.chords.length);
    assert.equal(all.joints.length, g.joints.length);
});

test("the five friends are cyclically linked: k+2 over k at every crossing", () => {
    // Found 2026-11-30, walking every crossing of all ten pairs. Three facts,
    // all of them exact rather than statistical, and all of them holding off
    // the Penrose class as well as on it:
    //
    //   1. neighbors {k, k+1} never cross at all -- five pairs, no crossings;
    //   2. each other pair {k, k+2} crosses, and k+2 is over k at EVERY one;
    //   3. a crossing always cuts both edges in the golden ratio, so the
    //      interpolated heights are always 2 + 1/phi^2 and 2 + 1/phi.
    //
    // So the over relation is the 5-cycle 0 -> 2 -> 4 -> 1 -> 3 -> 0, and no
    // painting order can satisfy it. That is the LINK in Reitebuch's title and
    // the reason the weave has to repaint rather than sort. PLAN section 17.7.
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

    // And the cycle itself: k+2 over k has no consistent order.
    const over = [0, 1, 2, 3, 4].map((k) => (k + 2) % 5);     // over[k] beats k
    const seen = new Set();
    let at = 0;
    for (let i = 0; i < 5; i++) { seen.add(at); at = over[at]; }
    assert.equal(at, 0, "the over relation is not a single cycle");
    assert.equal(seen.size, 5, "the over relation does not reach all five");
});

test("the weave lifts exactly the pairs the painting order got wrong", () => {
    // Figure 10. Painted in friend order, so k+2 over k is already right
    // whenever k+2 is the larger index -- which is three of the five crossing
    // pairs. The other two, {0,3} and {1,4}, are the cycle closing: 0 over 3
    // and 1 over 4, both painted too early, both needing to be lifted back.
    // Two clips in the whole figure, no more and no fewer.
    const h = createPentagrid({ container: host("weave"), panel: host("weavep") });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
    const NONE = { friend0: false, friend1: false, friend2: false,
                   friend3: false, friend4: false };
    const FIVE = ["#246c54", "#1e1e7e", "#2472cc", "#84dec0", "#fcf084"];
    const look = (on, weave) => {
        h.setTileStyle({ outline2: true, outline3: true, outlineCut: true,
                         friendWeave: weave, ...NONE, ...on });
        h.redraw();
        const svg = h.svg()[0].svg;
        const at = svg.indexOf('id="penrose-friends"');
        const body = at < 0 ? "" : svg.slice(at, svg.indexOf("</g>", at));
        return {
            body,
            clipped: [...new Set([...body.matchAll(
                /fill="(#[0-9a-f]{6})"[^>]*clip-path/g)].map((m) => m[1]))],
            clips: new Set([...body.matchAll(
                /clip-path="url\(#([^)]*)\)"/g)].map((m) => m[1])).size,
        };
    };

    // Off: outlines in the friend colors, nothing filled, nothing clipped --
    // Figure 9, where nothing can hide anything.
    const flat = look({ friend0: true, friend3: true }, false);
    assert.ok(flat.body.includes('stroke="#246c54"'), "Figure 9 did not stroke in color");
    assert.equal(flat.clips, 0, "Figure 9 clipped something");

    // On: filled in the friend colors and outlined dark, so one band can cover
    // another at all.
    const woven = look({ friend0: true, friend3: true }, true);
    assert.ok(woven.body.includes('fill="#246c54"'), "the weave did not fill");
    assert.ok(woven.body.includes("#141414"), "the weave did not outline dark");
    assert.ok(!woven.body.includes('stroke="#246c54"'),
              "the weave still strokes in the friend color");

    // {0,3}: the cycle says 0 over 3, and 0 was painted first, so green is
    // lifted back over mint -- one clip, and it is green that wears it.
    assert.equal(woven.clips, 1, `{0,3} took ${woven.clips} clips`);
    assert.deepEqual(woven.clipped, [FIVE[0]], "the wrong friend was lifted");

    // {0,2}: 2 over 0 and 2 is painted later, so there is nothing to do.
    const ok02 = look({ friend0: true, friend2: true }, true);
    assert.equal(ok02.clips, 0, "a pair already in order was repainted anyway");
    // {0,1}: neighbors, no crossings at all.
    const nb = look({ friend0: true, friend1: true }, true);
    assert.equal(nb.clips, 0, "neighbors were woven, but they never cross");
    // {1,4}: the cycle's other early pair -- indigo lifted over yellow.
    const p14 = look({ friend1: true, friend4: true }, true);
    assert.equal(p14.clips, 1, `{1,4} took ${p14.clips} clips`);
    assert.deepEqual(p14.clipped, [FIVE[1]]);

    // All five: those two lifts and no others.
    const all = look({ friend0: true, friend1: true, friend2: true,
                       friend3: true, friend4: true }, true);
    assert.equal(all.clips, 2, `Figure 10 took ${all.clips} clips, not two`);
    assert.deepEqual(all.clipped.slice().sort(), [FIVE[0], FIVE[1]].sort());
    for (const c of FIVE) assert.ok(all.body.includes(c), `friend color ${c} is missing`);
});

test("the weave fills the joints too, and clips through them", () => {
    // Jake, 2026-11-30: "fix those problems in the roundabouts. blank or
    // mismatching space." Two holes, both of them the joint k-gons.
    //
    // BLANK: the fill walked the bands only, so every junction came out as the
    // empty triangle or pentagon that section 11.16's joint rule exists to
    // close. MISMATCHING: a lift clipped to the under friend's BANDS, so the
    // repaint stopped at each of its joints and the under friend's color stood
    // in a wedge inside the over friend's band.
    const h = createPentagrid({ container: host("joint"), panel: host("jointp") });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
    h.setTileStyle({ outline2: true, outline3: true, outlineCut: true,
                     friendWeave: true, friend0: true, friend3: true });
    h.redraw();
    const svg = h.svg()[0].svg;
    const at = svg.indexOf('id="penrose-friends"');
    const body = svg.slice(at, svg.indexOf("</g>", at));
    // A joint is a polygon: a closed subpath with no arc in it. A band always
    // has arcs. So counting subpaths by that tells the two apart.
    const shape = (d) => {
        const subs = d.split("M").filter(Boolean);
        return { arcs: subs.filter((x) => /A/.test(x)).length,
                 polys: subs.filter((x) => !/A/.test(x)).length };
    };
    const fills = [...body.matchAll(/<path d="([^"]*)" fill="(#[0-9a-f]{6})"/g)]
        .map((m) => ({ ...shape(m[1]), color: m[2] }));
    assert.ok(fills.length >= 2, `only ${fills.length} filled paths`);
    for (const f of fills) {
        assert.ok(f.arcs > 100, `${f.color} filled ${f.arcs} bands`);
        assert.ok(f.polys > 50,
                  `${f.color} filled ${f.polys} joints — the roundabouts are blank`);
    }
    // The stroke pass is the band arcs alone: a joint's sides are those arcs'
    // end lines, so it has no boundary of its own to draw.
    for (const m of body.matchAll(/<path d="([^"]*)" fill="none"/g)) {
        assert.equal(shape(m[1]).polys, 0, "the outline pass stroked a joint");
    }
    // And the lift's clip carries the under friend's joints with its bands.
    const cps = [...svg.matchAll(/<clipPath id="[^"]*"><path d="([^"]*)"/g)];
    assert.equal(cps.length, 1, `${cps.length} clip paths for one lift`);
    const clip = shape(cps[0][1]);
    assert.ok(clip.arcs > 100, "the clip has no bands");
    assert.ok(clip.polys > 50,
              `the clip has ${clip.polys} joints — the repaint stops at each one`);

    // Opaque, whatever the opacity control says: a lift repaints where the
    // over friend has already been painted, so any alpha below 1 would make
    // the overlap three layers deep and a shade off the same band elsewhere.
    h.setTileStyle({ opacity: 0.4 });
    h.redraw();
    const dim = h.svg()[0].svg;
    const body2 = dim.slice(dim.indexOf('id="penrose-friends"'));
    const layer = body2.slice(0, body2.indexOf("</g>"));
    assert.ok(!/fill-opacity/.test(layer),
              "the weave honored the opacity control and blended at the lifts");
});
