// defect.html: the two tiles that are supposed to generalize Penrose —
// PLAN §30.5. What this pins is the ARROW WORD each construction produces,
// which is the whole claim the page makes.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rhombArrows, rhombPentagons } from "../dist/geometry/decor.js";
import { VE_CODE, PENROSE_CODES } from "../dist/geometry/vertexenv.js";
import { makeDirections } from "../dist/geometry/pentagrid.js";
import { nearestConcurrency, scanRegions } from "../dist/geometry/regularity.js";
import { resolveConcurrency } from "../dist/geometry/resolve.js";
import { POOL } from "../dist/view/pool.js";

/**
 * A rhomb with v0 at the bottom, v1 right, v2 top, v3 left.
 *
 * The angle AT v0 is the angle between the two edge vectors: 72° on a thick
 * and 144° on a thin. That is the convention `computeRhomb` builds and the
 * one the document draws — doubles into the 72° corner of the thick and the
 * 144° corner of the thin (Kleman & Pavlovitch 1986, fig. 2a).
 */
const upright = (thick) => {
    const h = thick ? Math.PI / 5 : 2 * Math.PI / 5;
    const dx = Math.sin(h), dy = Math.cos(h);
    return {
        vertices: [[0, -dy], [dx, 0], [0, dy], [-dx, 0]],
        kTuples: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]],
        cls: thick ? 2 : 1, thick, j: 0, k: thick ? 2 : 1, nj: 0, nk: 0, x0: 0, y0: 0,
    };
};
// Edge i runs v[i] -> v[i+1], so the four are SE, NE, NW, SW.
const word = (r, pick) => [0, 1, 2, 3]
    .map((i) => (rhombArrows({}, r, 1, 4, pick(i))[i].double ? "D" : "s")).join("");

test("a Penrose tile pairs its doubles at a corner; both defects put them down a side", () => {
    // Jake's construction, from six paper tiles: cut on both diagonals and take
    // one reading in the NW and SE quadrants, the other in NE and SW. A rhomb
    // is centrally symmetric, so the second reading is the first turned 180° —
    // taking a quadrant from the other reading IS switching it with the one
    // opposite, which is what he did with scissors.
    for (const thick of [true, false]) {
        const r = upright(thick);
        // Doubles meet the extreme corner: v0 is bottom, so SE and SW.
        assert.equal(word(r, () => 0), "DssD", `${thick ? "thick" : "thin"} reading 0`);
        assert.equal(word(r, () => 2), "sDDs", `${thick ? "thick" : "thin"} reading 2`);
        // THE DEFECTS. Doubles down one SIDE, which is the shape of Socolar's
        // claim as §30.5 records it — "the green arrows are one side of the
        // incline and red ones on the other" — and what the cut-outs show.
        assert.equal(word(r, (i) => (i === 0 || i === 2 ? 2 : 0)), "ssDD",
                     "defect A does not put its doubles down the left");
        assert.equal(word(r, (i) => (i === 1 || i === 3 ? 2 : 0)), "DDss",
                     "defect B does not put its doubles down the right");
    }
});

test("four tiles, not six: a defect turned 180° is the other defect", () => {
    // Not the cyclic word: `ssDD` is `DssD` turned once, so as a bare
    // sequence the defect reads like a Penrose tile and the first version of
    // this test asserted nonsense. The invariant is geometric. Edges i and
    // i+1 share corner i+1, so a pair of adjacent doubles names a corner —
    // and on a Penrose tile that corner is the ACUTE one (the extreme the
    // doubles point into), where on both defects it is OBTUSE. That is
    // "one side of the incline" said exactly.
    for (const thick of [true, false]) {
        const r = upright(thick);
        // v0 and v2 are the 72° corners of a thick and the 144° corners of a
        // thin — either way, the pair `extremeCorner` chooses between.
        const sharedCorner = (w) => {
            const at = [...w].map((c) => c === "D");
            for (let i = 0; i < 4; i++) if (at[i] && at[(i + 1) % 4]) return (i + 1) % 4;
            return null;
        };
        const home = (c) => c === 0 || c === 2;      // the extreme's own pair
        assert.ok(home(sharedCorner(word(r, () => 0))), "reading 0 is not corner-paired");
        assert.ok(home(sharedCorner(word(r, () => 2))), "reading 2 is not corner-paired");
        const A = word(r, (i) => (i === 0 || i === 2 ? 2 : 0));
        const B = word(r, (i) => (i === 1 || i === 3 ? 2 : 0));
        assert.notEqual(A, B, "the two defects came out the same");
        // THE DOCUMENT'S RULE: the new tile pairs its doubles at the corner
        // of the OTHER kind — 108° on the thick where T has 72°, 36° on the
        // thin where t has 144° (fig. 3a).
        assert.ok(!home(sharedCorner(A)), `defect A pairs where a Penrose tile does: ${A}`);
        assert.ok(!home(sharedCorner(B)), `defect B pairs where a Penrose tile does: ${B}`);
        // AND THEY ARE ONE TILE, not two. Jake, 2026-12-17: "There are only 4
        // tiles. The defect A and B are identical. just a rotation." A rhomb
        // turned through 180° carries edge i to edge i+2, so `ssDD` becomes
        // `DDss` — the same tile laid the other way up. The same is true of
        // the two Penrose readings, which makes `extremeCorner` a choice of
        // PLACEMENT rather than of tile, and the count four: T, t, T′, t′.
        const turn = (w) => w.slice(2) + w.slice(0, 2);
        assert.equal(turn(A), B, `${A} turned is not ${B}: that would be a fifth tile`);
        assert.equal(turn(word(r, () => 0)), word(r, () => 2),
                     "the two Penrose readings are not one tile turned");
    }
});

test("the decoration really differs between the two readings, so a swap shows", () => {
    // If the two readings drew the same pentagons the construction would be
    // invisible, however the arrows came out.
    for (const thick of [true, false]) {
        const r = upright(thick);
        const a = rhombPentagons(r, 1, 4, 0);
        const b = rhombPentagons(r, 1, 4, 2);
        // A pentagon is an array of corners and `yellow` may be null, so the
        // two have to be gathered as POLYGONS and not flattened into points.
        const key = (p) => JSON.stringify([...(p.yellow ? [p.yellow] : []), ...p.orange]
            .map((q) => q.map(([x, y]) => [+x.toFixed(6), +y.toFixed(6)])));
        assert.notEqual(key(a), key(b),
                        `${thick ? "thick" : "thin"}: the two readings draw the same figure`);
    }
});

test("the page is wired: canvas, switches, and the nav", () => {
    const html = readFileSync("defect.html", "utf8");
    for (const id of ["df-view", "df-legend", "df-pentagons", "df-arrows",
                      "df-seam", "df-labels", "df-vertices"]) {
        assert.ok(html.includes(`id="${id}"`), `defect.html has no #${id}`);
    }
    assert.ok(html.includes("dist/app/defect.js"), "the page does not load its module");
    assert.ok(/<nav class="site"><\/nav>/.test(html), "no empty site bar");
});

test("the nine non-Penrose vertices are the ones the panel offers", () => {
    // PLAN §30.5c. Jake, 2026-12-18: "Highlight non penrose vertices with
    // their letter and index coded stripe (Yellow, b, r, p, o)." Sixteen
    // environments exist at n = 5 and a Penrose patch shows seven, so the
    // panel's list is the other nine — and the stripe is `view/pool.ts`'s own
    // index coloring, which is where the fifth level shows.
    const codes = Object.values(VE_CODE);
    assert.equal(codes.length, 16, `${codes.length} environments, not sixteen`);
    const extra = codes.filter((c) => !PENROSE_CODES.includes(c));
    assert.equal(extra.length, 9, `${extra.length} non-Penrose vertices, not nine`);
    assert.deepEqual(extra.sort(), ["*", "L", "M", "R", "U", "W", "X", "Y", "Z"],
                     `the nine are ${extra.join(" ")}`);
    // Jake's colors, in his own order: yellow, blue, red, purple, orange.
    assert.deepEqual([1, 2, 3, 4, 5].map((i) => POOL[i].body),
                     ["#f2c230", "#2f6fd0", "#d4342a", "#7a3fa8", "#e07a28"],
                     "the index stripe is not the pool coloring");
    const src = readFileSync("src/app/defect.ts", "utf8");
    assert.ok(src.includes("PENROSE_CODES.includes"),
              "the panel does not filter the Penrose seven out");
});

test("the catalog's two entries are the classes they claim, in Q(phi)", () => {
    // PLAN §30.5d. Jake, 2026-12-18: "Do those two, phi^-2 and phi^-6, on the
    // defect page." The scenario is his: from the sun, all five offsets
    // together, Σγ floating, landing ON each singularity the symmetric ray
    // meets. This checks that entries 1 and 2 ARE those classes — the page
    // computes them, so a drift in the solver would move them silently.
    const PHI = (1 + Math.sqrt(5)) / 2;
    const dirs = makeDirections(true);
    const RAY = [1, 1, 1, 1, 1].map((v) => v / Math.sqrt(5));
    const RECT = { xMin: -6, xMax: 6, yMin: -6, yMax: 6 };
    const classOf = (hops) => {
        let at = 0;
        let g = [0.2, 0.2, 0.2, 0.2, 0.2];
        for (let i = 0; i < hops; i++) {
            const hit = nearestConcurrency({ n: 5, directions: dirs, gamma: g },
                                           g, RAY, RECT, { lo: 1e-7, hi: 0.35 });
            at += hit.t;
            g = [0.2, 0.2, 0.2, 0.2, 0.2].map((v, j) => v + at * RAY[j]);
        }
        const sum = g.reduce((a, b) => a + b, 0);
        return { gamma: g, cls: sum - Math.floor(sum) };
    };
    // Entry 1: the fifth singularity, class phi^-2 = (3 - sqrt5)/2.
    const five = classOf(5);
    assert.ok(Math.abs(five.cls - Math.pow(PHI, -2)) < 1e-12,
              `the fifth flip is at ${five.cls}, not phi^-2`);
    // Entry 2: the first, class phi^-6 = 9 - 4*sqrt5.
    const one = classOf(1);
    assert.ok(Math.abs(one.cls - Math.pow(PHI, -6)) < 1e-12,
              `the first flip is at ${one.cls}, not phi^-6`);
    assert.ok(Math.abs(one.cls - (9 - 4 * Math.sqrt(5))) < 1e-12, "and not 9 - 4 root 5");

    // Both are hexagons, and the grid point is NOT where the hexagon is —
    // the trap §30.5b records, worth a guard of its own.
    for (const { gamma } of [five, one]) {
        let at = 0;
        let g = [0.2, 0.2, 0.2, 0.2, 0.2];
        const pg = { n: 5, directions: dirs, gamma };
        const found = scanRegions(pg, RECT, { candidate: 6, concurrentTol: 1e-7, scale: 60 });
        const three = found.concurrencies.filter((c) => c.lines === 3);
        assert.ok(three.length > 0, "no hexagon at a singularity of the symmetric ray");
        const res = resolveConcurrency(pg, three[0]);
        assert.ok(res && res.code.length === 3, `not a hexagon: ${res && res.code}`);
        assert.ok(Math.hypot(res.x - three[0].x, res.y - three[0].y) > 1,
                  "the grid point and the dual point coincided, so the trap is gone "
                  + "— check that this test still guards what it says");
        void at; void g;
    }
});
