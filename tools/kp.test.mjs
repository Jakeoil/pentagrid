// kp-rhombs.html: the two rhombs that generalize Penrose — PLAN §30.5. What
// this pins is the ARROW WORD each construction produces, which is the whole
// claim the page makes.
//
// KP is Kléman and Pavlovitch. Jake named the rhombs after them on 2026-12-21
// — they had been "defects" here, which they are not: they are the other two
// members of the alphabet.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rhombArrows, rhombPentagons, arrowPentagons, PENTA_R }
    from "../dist/geometry/decor.js";
import { VE_CODE, PENROSE_CODES } from "../dist/geometry/vertexenv.js";
import { makeDirections } from "../dist/geometry/pentagrid.js";
import { nearestConcurrency, scanRegions } from "../dist/geometry/regularity.js";
import { resolveConcurrency } from "../dist/geometry/resolve.js";
import { POOL } from "../dist/view/pool.js";
import { symmetricFlip, siteAt, solveArrows, SOLVE_R, NUDGE, allSites, crossingOf, qphi,
         sectorSites, crossingSigs } from "../dist/geometry/kp.js";
import { afterimage } from "../dist/view/afterimage.js";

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

test("a Penrose rhomb pairs its doubles at a corner; both KP rhombs put them down a side", () => {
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
                     "KP rhomb A does not put its doubles down the left");
        assert.equal(word(r, (i) => (i === 1 || i === 3 ? 2 : 0)), "DDss",
                     "KP rhomb B does not put its doubles down the right");
    }
});

test("four rhombs, not six: a KP rhomb turned 180° is the other one", () => {
    // Not the cyclic word: `ssDD` is `DssD` turned once, so as a bare
    // sequence the KP rhomb reads like a Penrose rhomb and the first version of
    // this test asserted nonsense. The invariant is geometric. Edges i and
    // i+1 share corner i+1, so a pair of adjacent doubles names a corner —
    // and on a Penrose tile that corner is the ACUTE one (the extreme the
    // doubles point into), where on both KP rhombs it is OBTUSE. That is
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
        assert.notEqual(A, B, "the two KP rhombs came out the same");
        // THE DOCUMENT'S RULE: the new tile pairs its doubles at the corner
        // of the OTHER kind — 108° on the thick where T has 72°, 36° on the
        // thin where t has 144° (fig. 3a).
        assert.ok(!home(sharedCorner(A)), `KP rhomb A pairs where a Penrose tile does: ${A}`);
        assert.ok(!home(sharedCorner(B)), `KP rhomb B pairs where a Penrose tile does: ${B}`);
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
    const html = readFileSync("kp-rhombs.html", "utf8");
    for (const id of ["df-view", "df-legend", "df-figure", "df-arrows",
                      "df-seam", "df-labels", "df-vertices",
                      // The catalog's own row — §30.6d added the dressing to it.
                      "df-cat-figure", "df-cat-arrows", "df-cat-seam",
                      "df-cat-rhomb", "df-cat-indexes", "df-cat-ves",
                      // The palette dropdown is in BOTH rows, on one state.
                      "df-palette", "df-cat-palette"]) {
        assert.ok(html.includes(`id="${id}"`), `kp-rhombs.html has no #${id}`);
    }
    assert.ok(html.includes("dist/app/kp-rhombs.js"), "the page does not load its module");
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
    const src = readFileSync("src/app/kp-rhombs.ts", "utf8");
    assert.ok(src.includes("PENROSE_CODES.includes"),
              "the panel does not filter the Penrose seven out");
});

test("the catalog's entries are the classes they claim, in Q(phi)", () => {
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
    // Entry 6: the third, class (43 - 19*sqrt5)/2 = phi^-3 + phi^-8 (§30.7).
    const three = classOf(3);
    assert.ok(Math.abs(three.cls - (43 - 19 * Math.sqrt(5)) / 2) < 1e-12,
              `the third flip is at ${three.cls}, not (43 - 19 root 5)/2`);
    assert.ok(Math.abs(three.cls - (Math.pow(PHI, -3) + Math.pow(PHI, -8))) < 1e-12,
              "and not phi^-3 + phi^-8");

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

test("the catalog paints each tile's pentaplex, from the reading it chose", () => {
    // PLAN §30.6d. Jake, 2026-12-19: *"Add a checkbox next to arrow, indexes,
    // VE letter: pentaplex tile. default true. Show a correctly oriented
    // pentaplex T,t and defective tile T′, t′ painted in the rhombs on the two
    // entries."*
    //
    // The panel draws it quadrant by quadrant from the same `exts` the arrows
    // came out of. What this pins is the thing that makes that worth doing: a
    // DEFECT tile's quadrants do not all take the same reading, so its
    // dressing is not any Penrose tile's dressing -- and the figure the panel
    // paints is the one the four-tile diagram at the top of the page paints.
    for (const thick of [true, false]) {
        const r = upright(thick);
        const poly = (p) => [...(p.yellow ? [p.yellow] : []), ...p.orange]
            .map((q) => q.map(([x, y]) => [+x.toFixed(6), +y.toFixed(6)]));
        // A Penrose tile: one reading in all four quadrants.
        const penrose = [0, 0, 0, 0].map((e) => JSON.stringify(poly(rhombPentagons(r, 1, 4, e))));
        assert.equal(new Set(penrose).size, 1, "a Penrose tile's quadrants disagree");
        // A KP rhomb: NW and SE from the other reading, which is what makes the
        // picture a different picture.
        const kp = [0, 2, 0, 2].map((e) => JSON.stringify(poly(rhombPentagons(r, 1, 4, e))));
        assert.equal(new Set(kp).size, 2,
                     `${thick ? "thick" : "thin"}: the KP rhomb's two readings draw the same figure`);
    }
    // And the source paints from the chosen option rather than re-deriving the
    // reading, which is how the dressing and the arrows come to disagree.
    const src = readFileSync("src/app/kp-rhombs.ts", "utf8");
    // Since §30.29 one `paintFigure` serves all five dressings, so what the
    // panel passes it is the option's own reading for that quarter.
    assert.match(src, /paintFigure\(tc, catShow\.figure, r, o\.exts\[q\], st\.lo, st\.levels,/,
                 "the panel does not paint from the option's own reading");
    assert.match(src, /paintPentagons\(tc, rhombPentagons\(r, lo, levels, ext\), trace, dpr\)/,
                 "the pentaplex is no longer placed by its reading");
    assert.match(src, /figure: "pentaplex" as Figure/, "the figure does not default to pentaplex");
});

test("the page's two figures paint the same pentaplex, in either palette", () => {
    // PLAN §30.6e. Jake, 2026-12-19: *"The pentaplex tile […] in the entry
    // examples does not follow the T,T′,t,t′ in your illustration. It is
    // missing the blue areas. I would also prefer outlines on the inner
    // boundaries."* And: *"Add a control on the page that will alternate
    // classic and afterimage coloring."*
    //
    // The panels kept their own cream-and-amber tinting under the pentagons,
    // so everything no pentagon covered came out the wrong color -- the four
    // tiles at the top put P1_STAR's blue there. One routine paints both
    // figures now, so they cannot drift apart again.
    const src = readFileSync("src/app/kp-rhombs.ts", "utf8");
    // The ground, in the panel, is the dressing's while the dressing is on —
    // and since §30.29 one `figureGround` answers for both figures and for all
    // five dressings, so the panel and the four rhombs cannot disagree.
    assert.match(src, /tc\.fillStyle = catShow\.figure === "none" \|\| bare\(\)\s*\n?\s*\? TILE_FILL\[name\] : figureGround\(catShow\.figure\)/,
                 "the panel does not put the dressing's own ground under it");
    assert.match(src, /tc\.fillStyle = figureGround\(show\.figure\)/,
                 "the four rhombs do not use the shared ground");
    // And each dressing's ground is its own: the curves' near-white, the
    // deflation's gold, the kites' light kite, paper under the ammann bars.
    assert.match(src, /f === "curve" \? CURVE_FACE/, "the curve figure has no ground of its own");
    assert.match(src, /f === "nextgen" \? NEXTGEN_THICK/, "the deflation has no ground");
    assert.match(src, /f === "kites" \? KITE : P1_STAR/, "the kites have no ground");
    // Both figures go through the shared painters, which stroke as well as
    // fill. Since §30.29 that is `paintFigure` — one dispatcher over five
    // dressings — so the four rhombs at the top and the panels below call the
    // same thing and each painter has exactly one caller.
    for (const fn of ["paintPentagons", "paintCurve", "paintDeflation",
                      "paintKites", "paintAmmann"]) {
        assert.match(src, new RegExp(`${fn}\\(tc, `), `${fn} is never called`);
    }
    assert.equal((src.match(/paintFigure\(tc, /g) ?? []).length, 2,
                 "the four rhombs and the panels do not share one painter");
    assert.match(src, /function paintPentagons[\s\S]*?tc\.stroke\(\)/,
                 "the inner boundaries are not outlined");
    // The palette is the VIEW's formula, not a second table.
    assert.match(src, /import \{ afterimage \} from "\.\.\/view\/afterimage\.js"/);
    assert.match(src, /palette\.which === "afterimage" \? afterimage\(hex\) : hex/);
    // Three states, and "none" paints no fill at all -- the pentagons are
    // their outlines on the plain tile.
    assert.match(src, /type Palette = "classic" \| "afterimage" \| "none"/);
    assert.match(src, /if \(!bare\(\)\) \{\s*tc\.fillStyle/,
                 '"none" still fills the pentagons');
    // The outlines are BLACK in every palette -- Jake: "I want the same
    // outlines on the afterimage pentas(black)."
    assert.match(src, /const innerInk = \(\) => "rgba\(0,0,0,0\.5\)"/,
                 "the inner ink still follows the palette");
    // And both figures draw their arrows with the same routine — which since
    // §30.19 is the TILING PAGE's, `view/arrows.ts`, so the three places that
    // draw an AR arrow draw the same one.
    assert.equal((src.match(/drawArrow\(tc, /g) ?? []).length, 2,
                 "the figure and the panels do not share one arrow");
    assert.match(src, /from "\.\.\/view\/arrows\.js"/,
                 "the page still has an arrow of its own");
    assert.ok(!/function chevron/.test(src), "the old chevron is still here");

    // And it really moves every one of the three colors, by the same formula
    // moire's `p1Palette: "afterimage"` uses.
    const classic = ["#0000ff", "#e46c0a", "#ffff00"];
    const shifted = classic.map((c) => afterimage(c));
    assert.equal(new Set(shifted).size, 3, "two colors collapsed onto one");
    for (let i = 0; i < 3; i++) {
        assert.notEqual(classic[i].toLowerCase(), String(shifted[i]).toLowerCase(),
                        `${classic[i]} came back unchanged`);
    }
});

test("every catalog entry is a different site, all in one sector, all solvable", () => {
    // PLAN §30.7. Jake, 2026-12-20: "Make some more entries that are unique.
    // […] Use a standard size patch for all demonstrations. […] remember that
    // the patch has 5 fold symmetry, so concentrate on one sector."
    //
    // What makes an entry unique is the SITE, not the flip: one singularity
    // carries hexagons of both kinds and octagons too, at different distances
    // from the origin, and the index window a patch realizes depends on how
    // far out it is centered. So this checks the six are six different things
    // and that each one actually arrows.
    const WANT = [[5, 14.60], [1, 15.35], [1, 5.55], [5, 2.12], [5, 4.55], [3, 14.45],
                  [8, 3.93], [7, 8.16]];
    const seen = new Set();
    for (const [flip, at] of WANT) {
        const { gamma } = symmetricFlip(flip);
        const site = siteAt(gamma, at);
        assert.ok(site, `flip ${flip}: no site near ${at}`);
        // In the standard sector, and the one the entry asked for.
        assert.ok(site.angle >= 0 && site.angle < 72,
                  `flip ${flip} @ ${at}: the site is at ${site.angle}°, outside the sector`);
        assert.ok(Math.abs(site.d - at) < 0.2,
                  `flip ${flip} @ ${at}: the nearest site is ${site.d.toFixed(2)} out`);
        const key = `${flip}|${site.d.toFixed(2)}|${site.angle.toFixed(0)}`;
        assert.ok(!seen.has(key), `two entries are the same site: ${key}`);
        seen.add(key);
        // And it arrows, on both sides, over the standard patch.
        const center = [site.res.x, site.res.y];
        for (const sign of [-1, 1]) {
            const st = solveArrows(gamma.map((v) => v + sign * NUDGE), center);
            assert.ok(st, `flip ${flip} @ ${at}: no arrowing ${sign < 0 ? "before" : "after"}`);
            // Four levels or five, and nothing else: four is a patch that
            // cannot see it is off the class, five is the open window.
            assert.ok(st.levels === 4 || st.levels === 5,
                      `flip ${flip} @ ${at}: ${st.levels} index levels`);
            // A four-level patch forces every tile, by definition of the rule.
            if (st.levels === 4) assert.equal(st.ambiguous, 0,
                `flip ${flip} @ ${at}: four levels but ${st.ambiguous} ambiguous tiles`);
        }
    }
    // The standard patch is ten, and six is what it replaced -- the same site
    // that solves at ten has NO arrowing at six, which is the measurement the
    // size is there for.
    const { gamma } = symmetricFlip(1);
    const near = siteAt(gamma, 5.55);
    const after = gamma.map((v) => v + NUDGE);
    assert.equal(SOLVE_R, 10, "the standard patch moved; the entries' numbers are stale");
    assert.ok(solveArrows(after, [near.res.x, near.res.y]),
              "the nearest site at flip 1 should arrow over the standard patch");
    assert.equal(solveArrows(after, [near.res.x, near.res.y], { radius: 6 }), null,
                 "radius 6 round the nearest site should have no arrowing at all "
                 + "— a four-level window forces every tile and two of them clash");
});

test("a K-gon has two resolutions, and the flip swaps them", () => {
    // PLAN §30.7, and Jake's own question from 2026-12-18: "Are all resolutions
    // of a given hexagon spoke in a given singularity the same? Or at least a
    // repeating sequence."
    //
    // Measured over the first six flips, in one sector: a thin hexagon holds
    // {T,t,t} or {T,t',t'} and a thick one {T,T,t} or {T',T',t} -- two
    // readings per shape, and crossing the singularity exchanges them. Which
    // of the two you call the KP rhomb depends on which side you came from,
    // which is why "Penrose -> general" is not a direction.
    const triple = (st, c) => st.rhombs.map((r, i) => ({
            name: (r.thick ? "T" : "t") + (st.opt[i].kind === "KP" ? "'" : ""),
            d: Math.hypot((r.vertices[0][0] + r.vertices[2][0]) / 2 - c[0],
                          (r.vertices[0][1] + r.vertices[2][1]) / 2 - c[1]),
        })).sort((x, y) => x.d - y.d).slice(0, 3).map((x) => x.name).sort().join("");
    const pairs = new Map();
    for (const [flip, at] of [[5, 14.60], [1, 5.55], [3, 14.45], [5, 4.55], [1, 15.35]]) {
        const { gamma } = symmetricFlip(flip);
        const site = siteAt(gamma, at);
        const c = [site.res.x, site.res.y];
        const before = solveArrows(gamma.map((v) => v - NUDGE), c);
        const after = solveArrows(gamma.map((v) => v + NUDGE), c);
        assert.ok(before && after);
        const shape = site.res.name;
        const two = [triple(before, c), triple(after, c)];
        assert.notEqual(two[0], two[1], `${shape} at flip ${flip}: nothing flipped`);
        const key = shape;
        const got = new Set(two);
        if (!pairs.has(key)) pairs.set(key, got);
        else for (const t of got) {
            assert.ok(pairs.get(key).has(t),
                      `${shape}: a third resolution ${t}, beyond ${[...pairs.get(key)].join(" and ")}`);
        }
    }
    // And the two shapes answer differently: a thin hexagon's KP rhombs come in
    // a pair of thins, a thick one's in a pair of thicks.
    assert.deepEqual([...(pairs.get("thin hexagon") ?? [])].sort(), ["Ttt", "Tt't'"].sort());
    assert.deepEqual([...(pairs.get("thick hexagon") ?? [])].sort(), ["TTt", "T'T't"].sort());
});

// ── §30.8: the figure built from the arrows ─────────────────────────

/** Every polygon's corners, rounded and sorted — two figures compare equal. */
const figKey = (f) => [...(f.yellow ? [f.yellow] : []), ...f.orange]
    .map((p) => p.map(([x, y]) => {
        const z = (v) => (Math.abs(v) < 5e-7 ? 0 : v);
        return `${z(x).toFixed(6)},${z(y).toFixed(6)}`;
    }).sort().join(" ")).sort().join(" | ");

test("the arrow-built figure IS the Penrose figure, on all four readings", () => {
    // PLAN §30.8. This is the finding the alternative tile rests on: the
    // pentaplex decoration is already an arrow-local rule. A Pe1 sits on every
    // SINGLE edge, 1/phi^2 from the vertex its arrow points at; a double edge
    // carries nothing; a thick's Pe3 sits in the corner where its doubles meet,
    // tangent to both Pe1s. Nothing in that depends on the tile's identity --
    // which is why it can be given to T' and t' at all.
    for (const thick of [true, false]) {
        for (const E of [0, 2]) {
            const r = upright(thick);
            const old = rhombPentagons(r, 1, 4, E);
            const built = arrowPentagons(r, rhombArrows({}, r, 1, 4, E));
            assert.equal(figKey(built), figKey(old),
                         `${thick ? "T" : "t"}${E}: the arrow rule draws a different figure`);
        }
    }
});

test("the inlay lines up across every shared edge, KP rhombs and all", () => {
    // Jake, 2026-12-20: "Is it possible to make sure the arrow tiles line up."
    //
    // It is, and this measures it on real patches rather than arguing it. Two
    // statements, which together ARE the rule:
    //
    //   1. nothing crosses a double edge, from either side;
    //   2. on a single edge, the figure meets the edge at exactly the same
    //      places from both sides -- so the two halves of a pentagon join with
    //      no step in the boundary.
    //
    // Measured along the edge itself rather than by comparing polygons, since
    // t′'s union and T′'s clipped Pe3 are not the pentagons they were built
    // from, and what has to agree is the TRACE on the shared edge.

    /** Where a figure's boundary meets the segment A-B, as parameters along it. */
    const metAt = (fig, A, B) => {
        const ex = B[0] - A[0], ey = B[1] - A[1];
        const out = [];
        for (const p of [...(fig.yellow ? [fig.yellow] : []), ...fig.orange]) {
            for (let i = 0; i < p.length; i++) {
                const P = p[i], Q = p[(i + 1) % p.length];
                const dx = Q[0] - P[0], dy = Q[1] - P[1];
                const den = ex * dy - ey * dx;
                if (Math.abs(den) < 1e-12) continue;            // parallel: a flush side
                const t = ((P[0] - A[0]) * dy - (P[1] - A[1]) * dx) / den;
                const u = ((P[0] - A[0]) * ey - (P[1] - A[1]) * ex) / den;
                if (t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9) out.push(t);
            }
        }
        return out.sort((a, b) => a - b);
    };
    /** How far a figure reaches past a line, inward-normal (nx, ny). */
    const past = (fig, A, nx, ny) => {
        let worst = 0;
        for (const p of [...(fig.yellow ? [fig.yellow] : []), ...fig.orange]) {
            for (const [x, y] of p) worst = Math.min(worst, (x - A[0]) * nx + (y - A[1]) * ny);
        }
        return worst;
    };

    for (const [flip, at] of [[1, 5.55], [5, 4.55], [3, 14.45]]) {
        const { gamma } = symmetricFlip(flip);
        const site = siteAt(gamma, at);
        const center = [site.res.x, site.res.y];
        for (const sign of [-1, 1]) {
            const st = solveArrows(gamma.map((v) => v + sign * NUDGE), center);
            assert.ok(st, `flip ${flip} @ ${at}: no arrowing`);
            const figs = st.rhombs.map((r, i) => arrowPentagons(r, st.opt[i].arrows));
            const when = `flip ${flip} ${sign < 0 ? "before" : "after"}`;

            // 1. no piece crosses a double edge, anywhere in the patch.
            st.rhombs.forEach((r, idx) => {
                for (let i = 0; i < 4; i++) {
                    if (!st.opt[idx].arrows[i].double) continue;
                    const A = r.vertices[i], B = r.vertices[(i + 1) % 4];
                    const ex = B[0] - A[0], ey = B[1] - A[1];
                    const L = Math.hypot(ex, ey);
                    let nx = -ey / L, ny = ex / L;
                    const mid = [(r.vertices[0][0] + r.vertices[2][0]) / 2,
                                 (r.vertices[0][1] + r.vertices[2][1]) / 2];
                    if ((mid[0] - A[0]) * nx + (mid[1] - A[1]) * ny < 0) { nx = -nx; ny = -ny; }
                    assert.ok(past(figs[idx], A, nx, ny) > -1e-9,
                              `${when}: a figure crosses a double edge by `
                              + `${(-past(figs[idx], A, nx, ny)).toFixed(4)}`);
                }
            });

            // 2. a shared edge is met at the same places from both sides.
            const owners = new Map();
            st.rhombs.forEach((r, idx) => {
                for (let i = 0; i < 4; i++) {
                    const k = [`${r.vertices[i][0].toFixed(5)},${r.vertices[i][1].toFixed(5)}`,
                               `${r.vertices[(i + 1) % 4][0].toFixed(5)},${r.vertices[(i + 1) % 4][1].toFixed(5)}`]
                        .sort().join("|");
                    if (!owners.has(k)) owners.set(k, []);
                    owners.get(k).push({ idx, i });
                }
            });
            let shared = 0, bare = 0, agree = 0;
            for (const o of owners.values()) {
                if (o.length !== 2) continue;
                shared++;
                const [X, Y] = o;
                const A = st.rhombs[X.idx].vertices[X.i];
                const B = st.rhombs[X.idx].vertices[(X.i + 1) % 4];
                const mx = metAt(figs[X.idx], A, B), my = metAt(figs[Y.idx], A, B);
                if (!mx.length && !my.length) bare++;
                if (mx.length === my.length
                    && mx.every((t, i) => Math.abs(t - my[i]) < 1e-6)) agree++;
            }
            assert.ok(shared > 1000, `${when}: only ${shared} shared edges`);
            assert.equal(agree, shared,
                `${when}: the figure meets ${shared - agree} of ${shared} shared edges `
                + "differently from the two sides");
            // Half of them carry nothing: that is the doubles, and it is the
            // other half of the rule.
            assert.ok(bare > shared * 0.4 && bare < shared * 0.6,
                      `${when}: ${bare} undecorated edges of ${shared} — the split moved`);
            if (sign > 0) assert.ok(st.opt.filter((o) => o.kind === "KP").length > 100,
                                    "this patch has no KP rhombs to test with");
        }
    }
});

test("what the KP figures cost: a union on t′, a sliver on T′", () => {
    // The rule places the pentagons; the tile has to live with where they land.
    // Measured, and worth keeping measured, because both numbers are the
    // argument for the choices made in `arrowPentagons`.
    const area = (p) => {
        let a = 0;
        for (let i = 0; i < p.length; i++) {
            const q = p[i], w = p[(i + 1) % p.length];
            a += q[0] * w[1] - w[0] * q[1];
        }
        return Math.abs(a) / 2;
    };
    const full = area(arrowPentagons(upright(true), rhombArrows({}, upright(true), 1, 4, 0)).orange[0]);
    const figures = {};
    for (const [name, swap] of [["T", "none"], ["t", "none"], ["T′", "02"], ["t′", "13"]]) {
        const thick = name[0] === "T";
        const r = upright(thick);
        const arrows = [0, 1, 2, 3].map((i) => {
            const other = swap === "02" ? (i === 0 || i === 2)
                : swap === "13" ? (i === 1 || i === 3) : false;
            return rhombArrows({}, r, 1, 4, other ? 2 : 0)[i];
        });
        figures[name] = { r, arrows, f: arrowPentagons(r, arrows) };
    }
    // A thick carries three pieces, a thin two -- defect or not.
    assert.equal(figures["T"].f.orange.length + (figures["T"].f.yellow ? 1 : 0), 3);
    assert.equal(figures["T′"].f.orange.length + (figures["T′"].f.yellow ? 1 : 0), 3);
    assert.equal(figures["t"].f.orange.length, 2);
    assert.equal(figures["t′"].f.orange.length, 1);     // the union, below
    assert.equal(figures["t"].f.yellow, null);
    assert.equal(figures["t′"].f.yellow, null);

    // T′: its two Pe1s are whole and tangent at 1/phi, as on a Penrose thick --
    // nothing overlaps. Its Pe3 is the one piece that pays: tangency puts it
    // 0.046 past the two doubles, so it is clipped there and keeps 98% of a
    // pentagon.
    for (const p of figures["T′"].f.orange) {
        assert.ok(Math.abs(area(p) - full) < 1e-9, "T′'s Pe1s should be whole pentagons");
        assert.equal(p.length, 5);
    }
    const pe3 = figures["T′"].f.yellow;
    assert.equal(pe3.length, 7, `the clipped Pe3 has ${pe3.length} corners`);
    const kept3 = area(pe3) / full;
    assert.ok(kept3 > 0.95 && kept3 < 1,
              `T′'s Pe3 keeps ${(kept3 * 100).toFixed(1)}% of a pentagon`);
    // t′: its two single edges point at OPPOSITE corners, which puts its two
    // Pe1s 1/phi^2 apart where they need 1/phi to touch -- so what is drawn is
    // their UNION, one ten-cornered piece that contains both entire. Nothing is
    // taken back from either edge, which is what keeps the neighbors matching.
    assert.equal(figures["t′"].f.orange.length, 1, "t′'s two pentagons should be one piece");
    const merged = figures["t′"].f.orange[0];
    // Twelve corners: ten from the union, two more where the two doubles clip it.
    assert.equal(merged.length, 12, `the union has ${merged.length} corners`);
    const kept = area(merged) / (2 * full);
    assert.ok(kept > 0.7 && kept < 0.8,
              `t′'s union keeps ${(kept * 100).toFixed(0)}% of its two pentagons`);
    // And the Penrose tiles are untouched: whole pentagons, five corners each.
    for (const name of ["T", "t"]) {
        for (const p of figures[name].f.orange) assert.equal(p.length, 5, `${name} was cut`);
    }
});

// ── §30.9: what a flip changes, and how far out ─────────────────────

test("a flip changes no tile's SHAPE, only its reading", () => {
    // Jake, 2026-12-20: "Not so much the T -> T', but the actual shape T -> t'."
    //
    // A rhomb's shape is which two families crossed, and the crossing
    // (j, k, nj, nk) is the one name that does not move when γ does. So a tile
    // cannot change shape -- not at a flip, not anywhere -- and this measures
    // it rather than asserting it from the definition.
    for (const [flip, at] of [[1, 5.55], [5, 4.55], [3, 14.45]]) {
        const { gamma } = symmetricFlip(flip);
        const site = siteAt(gamma, at);
        const c = [site.res.x, site.res.y];
        const before = solveArrows(gamma.map((v) => v - NUDGE), c);
        const after = solveArrows(gamma.map((v) => v + NUDGE), c);
        assert.ok(before && after);
        const was = new Map(before.rhombs.map((r) => [crossingOf(r), r.thick]));
        let matched = 0, shaped = 0;
        for (const r of after.rhombs) {
            const t = was.get(crossingOf(r));
            if (t === undefined) continue;
            matched++;
            if (t !== r.thick) shaped++;
        }
        assert.ok(matched > 700, `only ${matched} tiles matched by crossing`);
        assert.equal(shaped, 0,
                     `flip ${flip}: ${shaped} tiles changed shape, which cannot happen`);
    }
});

test("nothing changes further than 2.02 from a K-gon that flipped", () => {
    // PLAN §30.9, and Jake's hypothesis from 2026-12-18: "None of the tiles
    // outside of the flip area need to change in a given singularity."
    //
    // Nearly right, and now bounded: every tile that changes its reading lies
    // within 2.02 of the center of SOME K-gon of that γ -- its own, or one of
    // the hundred-odd others the symmetric ray flips at the same instant. The
    // control is the point of the test: tiles at large are a median 1.3-1.6
    // from a K-gon and a fifth of them are further than 2.5, so "within 2.02"
    // is a fact about the changed ones and not about the patch.
    for (const [flip, at] of [[1, 5.55], [5, 4.55]]) {
        const { gamma } = symmetricFlip(flip);
        const site = siteAt(gamma, at);
        const c = [site.res.x, site.res.y];
        const sites = allSites(gamma, 14).map((r) => [r.x, r.y]);
        assert.ok(sites.length > 50, `only ${sites.length} K-gons at this γ`);
        const before = solveArrows(gamma.map((v) => v - NUDGE), c);
        const after = solveArrows(gamma.map((v) => v + NUDGE), c);
        assert.ok(before && after);
        const was = new Map(before.rhombs.map((r, i) => [crossingOf(r), before.opt[i].sig]));
        const near = (r) => {
            const mx = (r.vertices[0][0] + r.vertices[2][0]) / 2;
            const my = (r.vertices[0][1] + r.vertices[2][1]) / 2;
            let best = Infinity;
            for (const [x, y] of sites) best = Math.min(best, Math.hypot(mx - x, my - y));
            return best;
        };
        const changed = [], all = [];
        after.rhombs.forEach((r, i) => {
            const d = near(r);
            all.push(d);
            const old = was.get(crossingOf(r));
            if (old !== undefined && old !== after.opt[i].sig) changed.push(d);
        });
        assert.ok(changed.length > 50, `only ${changed.length} tiles changed`);
        const worst = Math.max(...changed);
        assert.ok(worst < 2.1, `flip ${flip}: a tile changed ${worst.toFixed(2)} from any K-gon`);
        // The control: the patch at large is NOT all within 2.02.
        const loose = all.filter((d) => d > 2.5).length / all.length;
        assert.ok(loose > 0.1,
                  `flip ${flip}: only ${(loose * 100).toFixed(0)}% of tiles are further than `
                  + "2.5 from a K-gon, so the bound above says nothing");
    }
});

test("off the class the arrowing is rigid: the neighbors decide almost everything", () => {
    // PLAN §30.9. The arrow rule leaves hundreds of tiles ambiguous -- 468 of
    // 745 at entry 3 -- and arc consistency then takes nearly all of it back:
    // a dozen tiles at most are still free to choose. Which is why preferring
    // the previous panel's assignment changes nothing: there is almost nothing
    // to prefer. What differs between two panels had to differ.
    for (const [flip, at] of [[1, 5.55], [5, 4.55], [3, 14.45]]) {
        const { gamma } = symmetricFlip(flip);
        const site = siteAt(gamma, at);
        const c = [site.res.x, site.res.y];
        for (const sign of [-1, 1]) {
            const st = solveArrows(gamma.map((v) => v + sign * NUDGE), c);
            assert.ok(st);
            assert.ok(st.free <= 20,
                      `flip ${flip}: ${st.free} tiles still free after propagation`);
            if (st.ambiguous > 100) {
                assert.ok(st.free < st.ambiguous / 20,
                          `flip ${flip}: ${st.ambiguous} ambiguous and ${st.free} still free `
                          + "— propagation did not bite");
            }
        }
    }
});

test("the KP doubles start at the shared corner and point OUT of it", () => {
    // Jake, 2026-12-21, with a photograph of the cut-outs: *"The double arrows
    // point to the top and bottom edges. They both start at the right edge.
    // Note that the quarter tiles rotate to get to their destinations."*
    //
    // Which is the half of the rule the page had backwards: a PENROSE rhomb's
    // doubles point INTO the corner they share, a KP rhomb's point OUT of it.
    // The quadrant swap itself was right -- the quarters turn through 180° to
    // their destinations, which is what taking the other reading does.
    const NAME = ["bottom", "right", "top", "left"];
    for (const thick of [true, false]) {
        const r = upright(thick);           // v0 bottom, v1 right, v2 top, v3 left
        const read = (swap) => {
            const arrows = [0, 1, 2, 3].map((i) =>
                rhombArrows({}, r, 1, 4, swap.includes(i) ? 2 : 0)[i]);
            const headOf = (i) => {
                const A = r.vertices[i], B = r.vertices[(i + 1) % 4];
                const toB = arrows[i].dx * (B[0] - A[0]) + arrows[i].dy * (B[1] - A[1]) > 0;
                return toB ? (i + 1) % 4 : i;
            };
            const dbl = [0, 1, 2, 3].filter((i) => arrows[i].double);
            const sgl = [0, 1, 2, 3].filter((i) => !arrows[i].double);
            const corner = (list) => [0, 1, 2, 3].find((v) =>
                list.every((i) => i === v || (i + 1) % 4 === v));
            const sense = (list, v) => list.every((i) => headOf(i) === v) ? "in" : "out";
            const dc = corner(dbl), sc = corner(sgl);
            return { word: arrows.map((a) => a.double ? "D" : "s").join(""),
                     dc: NAME[dc], ds: sense(dbl, dc), sc: NAME[sc], ss: sense(sgl, sc),
                     heads: dbl.map(headOf).map((v) => NAME[v]).sort() };
        };
        // PENROSE: doubles into the corner they share.
        const p = read([]);
        assert.equal(p.ds, "in", `${thick ? "T" : "t"}: Penrose doubles should point in`);
        // KP: the same pair of quadrants turned through 180°, and now the
        // doubles START at the right corner and run to the top and the bottom.
        const kp = read([1, 3]);
        assert.equal(kp.word, "DDss", `${thick ? "T′" : "t′"}: word ${kp.word}`);
        assert.equal(kp.dc, "right", `${thick ? "T′" : "t′"}: doubles share the ${kp.dc} corner`);
        assert.equal(kp.ds, "out",
                     `${thick ? "T′" : "t′"}: the doubles point ${kp.ds} of their corner`);
        assert.deepEqual(kp.heads, ["bottom", "top"],
                         `${thick ? "T′" : "t′"}: the doubles run to ${kp.heads.join(" and ")}`);
        // And the singles share the OTHER corner of the same kind.
        assert.equal(kp.sc, "left", `${thick ? "T′" : "t′"}: singles share the ${kp.sc} corner`);
        assert.equal(kp.ss, thick ? "in" : "out",
                     `${thick ? "T′" : "t′"}: the singles point ${kp.ss}`);
    }
    // And the page draws both KP rhombs that way up, so the two read as one
    // construction rather than two.
    const src = readFileSync("src/app/kp-rhombs.ts", "utf8");
    const swaps = [...src.matchAll(/thick: (true|false), swap: "(\w+)"/g)].map((m) => m[2]);
    assert.deepEqual(swaps, ["none", "13", "none", "13"],
                     `the four cells use swaps ${swaps.join(" ")}`);
});

test("an arrow is drawn once per edge, not once per tile", () => {
    // PLAN §30.19a. Jake, 2026-12-22, on seeing the colored arrows for the
    // first time: *"there are many apparent arrow arrows (double arrows) in
    // the diagrams."*
    //
    // Half of them ARE doubles -- that is the AR rule, not a fault: a Penrose
    // rhomb carries two doubles and two singles, so half the edges of any
    // patch are double. What was a fault is that every interior edge was being
    // drawn twice, once by each of the tiles that own it, so an arrow sat on
    // its own copy and read heavier than it is.
    const { gamma } = symmetricFlip(1);
    const site = siteAt(gamma, 5.55);
    const c = [site.res.x, site.res.y];
    const st = solveArrows(gamma.map((v) => v + NUDGE), c);
    assert.ok(st);
    // The tiles a panel draws: inside the window it shows.
    const near = [];
    st.rhombs.forEach((r, i) => {
        const m = [(r.vertices[0][0] + r.vertices[2][0]) / 2,
                   (r.vertices[0][1] + r.vertices[2][1]) / 2];
        if (Math.abs(m[0] - c[0]) < 3.3 && Math.abs(m[1] - c[1]) < 3.3) near.push(st.opt[i]);
    });
    const byEdge = new Map();
    for (const o of near) {
        for (const a of o.arrows) {
            const k = `${a.x.toFixed(4)},${a.y.toFixed(4)}`;
            if (!byEdge.has(k)) byEdge.set(k, []);
            byEdge.get(k).push(a);
        }
    }
    const shared = [...byEdge.values()].filter((v) => v.length > 1);
    assert.ok(shared.length > 50, `only ${shared.length} shared edges in the window`);
    // The copies agree -- which is why drawing one of them loses nothing.
    for (const v of shared) {
        for (const a of v) {
            assert.equal(a.double, v[0].double, "two tiles disagree about an edge's type");
            assert.ok(Math.abs(a.dx - v[0].dx) < 1e-9 && Math.abs(a.dy - v[0].dy) < 1e-9,
                      "two tiles disagree about an edge's direction");
        }
    }
    // And half the edges are doubles, before and after the flip alike.
    const share = [...byEdge.values()].filter((v) => v[0].double).length / byEdge.size;
    assert.ok(share > 0.45 && share < 0.55,
              `${(share * 100).toFixed(0)}% of edges are double, which is not half`);
    // The page keys on the edge, so a shared one is drawn once.
    const src = readFileSync("src/app/kp-rhombs.ts", "utf8");
    assert.match(src, /const done = new Set<string>\(\);/,
                 "the panel does not dedupe its arrows");
});

test("the AR dot: filled where the doubles converge, hollow where they diverge", () => {
    // PLAN §30.20. Jake, 2026-12-22: *"Penrose (T,t) has a dot on the inside
    // corner where two green (double) arrows converge (point). KP(T′ t′) has
    // a hollow dot on the inside corner where two green (double) arrows
    // diverge. At their tails."*
    //
    // One mark that names the rhomb, because which corner the doubles share
    // and which way they run IS the difference between the two kinds (§30.13).
    const NAME = ["bottom", "right", "top", "left"];
    const dotOf = (thick, swap) => {
        const r = upright(thick);
        const arrows = [0, 1, 2, 3].map((i) =>
            rhombArrows({}, r, 1, 4, swap.includes(i) ? 2 : 0)[i]);
        const dbl = [0, 1, 2, 3].filter((i) => arrows[i].double);
        const c = [0, 1, 2, 3].find((v) => dbl.every((i) => i === v || (i + 1) % 4 === v));
        assert.ok(c !== undefined, "the doubles do not share a corner");
        const i = dbl[0], A = r.vertices[i], B = r.vertices[(i + 1) % 4];
        const toB = arrows[i].dx * (B[0] - A[0]) + arrows[i].dy * (B[1] - A[1]) > 0;
        const head = toB ? (i + 1) % 4 : i;
        // Both doubles must agree about it, or "converge" means nothing.
        for (const k of dbl) {
            const P = r.vertices[k], Q = r.vertices[(k + 1) % 4];
            const t = arrows[k].dx * (Q[0] - P[0]) + arrows[k].dy * (Q[1] - P[1]) > 0;
            assert.equal((t ? (k + 1) % 4 : k) === c, head === c,
                         "one double points into the shared corner and the other out");
        }
        return { corner: NAME[c], hollow: head !== c };
    };
    assert.deepEqual(dotOf(true, []), { corner: "bottom", hollow: false }, "T");
    assert.deepEqual(dotOf(false, []), { corner: "bottom", hollow: false }, "t");
    assert.deepEqual(dotOf(true, [1, 3]), { corner: "right", hollow: true }, "T′");
    assert.deepEqual(dotOf(false, [1, 3]), { corner: "right", hollow: true }, "t′");

    // The page draws one per tile, on its own switch, in both figures.
    const src = readFileSync("src/app/kp-rhombs.ts", "utf8");
    assert.equal((src.match(/paintArDot\(tc, /g) ?? []).length, 2,
                 "the dot is not drawn in both figures");
    assert.match(src, /if \(show\.dot\)/, "the four rhombs have no switch for it");
    assert.match(src, /if \(catShow\.dot\)/, "the entries have no switch for it");
    const html = readFileSync("kp-rhombs.html", "utf8");
    for (const id of ["df-dot", "df-cat-dot"]) {
        assert.ok(html.includes(`id="${id}"`), `kp-rhombs.html has no #${id}`);
    }
    // AND IT SITS IN THE CORNER (§30.20a): on the bisector, as far in as the
    // edges force and no further — which is a different distance at every
    // corner angle, where one fixed number put the thin's dot at its center.
    const R = 0.055, GAP = 0.012;
    const where = (thick, swap, ballR) => {
        const r = upright(thick);
        const arrows = [0, 1, 2, 3].map((i) =>
            rhombArrows({}, r, 1, 4, swap.includes(i) ? 2 : 0)[i]);
        const dbl = [0, 1, 2, 3].filter((i) => arrows[i].double);
        const c = [0, 1, 2, 3].find((v) => dbl.every((i) => i === v || (i + 1) % 4 === v));
        const C = r.vertices[c];
        const arms = [(c + 1) % 4, (c + 3) % 4].map((k) => {
            const dx = r.vertices[k][0] - C[0], dy = r.vertices[k][1] - C[1];
            const L = Math.hypot(dx, dy);
            return [dx / L, dy / L];
        });
        const half = Math.acos(Math.max(-1, Math.min(1,
            arms[0][0] * arms[1][0] + arms[0][1] * arms[1][1]))) / 2;
        const d = Math.max(R / Math.sin(half), ballR + R) + GAP;
        const mid = [(r.vertices[0][0] + r.vertices[2][0]) / 2,
                     (r.vertices[0][1] + r.vertices[2][1]) / 2];
        return { d, clears: d * Math.sin(half) - R,
                 toCenter: Math.hypot(C[0] + d * (arms[0][0] + arms[1][0])
                     / Math.hypot(arms[0][0] + arms[1][0], arms[0][1] + arms[1][1]) - mid[0],
                     C[1] + d * (arms[0][1] + arms[1][1])
                     / Math.hypot(arms[0][0] + arms[1][0], arms[0][1] + arms[1][1]) - mid[1]) };
    };
    for (const [label, thick, swap] of [["T", true, []], ["t", false, []],
                                        ["T′", true, [1, 3]], ["t′", false, [1, 3]]]) {
        const p = where(thick, swap, 0);
        assert.ok(p.clears > 0, `${label}: the dot pokes out of its tile`);
        assert.ok(p.clears < 0.02, `${label}: the dot sits ${p.clears} clear — too far in`);
        assert.ok(p.d < 0.2, `${label}: the dot is ${p.d.toFixed(3)} from its corner`);
    }
    // The thin's dot was the complaint: at a fixed 0.3 it sat past the tile's
    // own center (0.309 from that corner). It is 0.07 out now.
    assert.ok(where(false, [], 0).d < 0.1,
              "the thin's dot is still out toward the middle of the tile");
    // With a mark on the vertex it stands just off the ball, not under it.
    assert.ok(Math.abs(where(false, [], 0.12).d - (0.12 + R + GAP)) < 1e-9,
              "the dot does not sit tangent to the pool ball");
});

test("a class is two integers and a φ, not six decimals", () => {
    // PLAN §30.21. Jake, 2026-12-22: *"Put class in terms of phi (not sqrt 5)
    // when possible. Use (a + bφ)/q (plus the decimal value of course)."*
    //
    // Every class a singularity of the symmetric ray lands on is in Z[φ], so
    // the honest name for one is a pair of integers. √5 says the same thing in
    // a worse alphabet: φ⁻⁶ is "9 − 4√5" and also "13 − 8φ", and only the
    // second lets you read the next term off.
    const PHI = (1 + Math.sqrt(5)) / 2;
    assert.equal(qphi(Math.pow(PHI, -2)), "2 \u2212 \u03c6");
    assert.equal(qphi(Math.pow(PHI, -6)), "13 \u2212 8\u03c6");
    assert.equal(qphi((43 - 19 * Math.sqrt(5)) / 2), "31 \u2212 19\u03c6");
    assert.equal(qphi(PHI), "\u03c6");
    assert.equal(qphi(0.5), "(1)/2");
    // And the eight flips out of the sun, each one named:
    const WANT = ["13 \u2212 8\u03c6", "\u221216 + 10\u03c6", "31 \u2212 19\u03c6",
                  "\u221245 + 28\u03c6", "2 \u2212 \u03c6", "\u221227 + 17\u03c6",
                  "20 \u2212 12\u03c6", "\u22129 + 6\u03c6"];
    for (let flip = 1; flip <= WANT.length; flip++) {
        const { gamma } = symmetricFlip(flip);
        const sum = gamma.reduce((a, b) => a + b, 0);
        const cls = sum - Math.floor(sum);
        assert.equal(qphi(cls), WANT[flip - 1], `flip ${flip} is ${cls}`);
    }
    // A number outside the field has no such name, and saying so is the point.
    assert.equal(qphi(Math.PI / 100), null);
});

test("the two resolutions hold across twenty-four sites, not five", () => {
    // PLAN §30.21. Jake: *"run some more representative entry tests."* §30.7c
    // measured the pair rule on five sites; this is the first three sites of
    // each of the first eight flips, in the standard sector.
    const kinds = new Map();
    let penroseToGeneral = 0, checked = 0;
    for (let flip = 1; flip <= 8; flip++) {
        const { gamma } = symmetricFlip(flip);
        const seen = new Set();
        const pick = [];
        for (const s of sectorSites(gamma)) {
            const k = `${s.res.name}|${s.d.toFixed(1)}`;
            if (seen.has(k)) continue;
            seen.add(k);
            pick.push(s);
            if (pick.length === 3) break;
        }
        for (const s of pick) {
            const c = [s.res.x, s.res.y];
            const before = solveArrows(gamma.map((v) => v - NUDGE), c);
            const after = solveArrows(gamma.map((v) => v + NUDGE), c);
            assert.ok(before && after, `flip ${flip} @ ${s.d.toFixed(2)}: no arrowing`);
            checked++;
            if (before.ambiguous === 0) penroseToGeneral++;
            const triple = (st) => st.rhombs.map((r, i) => ({
                    n: (r.thick ? "T" : "t") + (st.opt[i].kind === "KP" ? "'" : ""),
                    d: Math.hypot((r.vertices[0][0] + r.vertices[2][0]) / 2 - c[0],
                                  (r.vertices[0][1] + r.vertices[2][1]) / 2 - c[1]),
                })).sort((a, b) => a.d - b.d).slice(0, 3).map((x) => x.n).sort().join("");
            const shape = s.res.name;
            if (!kinds.has(shape)) kinds.set(shape, new Set());
            for (const t of [triple(before), triple(after)]) kinds.get(shape).add(t);
            assert.notEqual(triple(before), triple(after),
                            `${shape} at flip ${flip}: nothing flipped`);
        }
    }
    assert.ok(checked >= 24, `only ${checked} sites checked`);
    // Two readings per shape, and no third -- over twenty-four sites now.
    assert.deepEqual([...(kinds.get("thin hexagon") ?? [])].sort(), ["Tt't'", "Ttt"]);
    assert.deepEqual([...(kinds.get("thick hexagon") ?? [])].sort(), ["T'T't", "TTt"]);
    if (kinds.has("octagon")) {
        assert.deepEqual([...kinds.get("octagon")].sort(), ["TTT", "TTt"]);
    }
    // And Penrose -> general happens only where the patch still reads four
    // levels, which on this ray is the first flip and nowhere later.
    assert.ok(penroseToGeneral >= 3 && penroseToGeneral <= 4,
              `${penroseToGeneral} sites were Penrose before the flip`);
});

test("five levels is the whole condition: the kit always suffices then", () => {
    // PLAN §30.22. Jake, 2026-12-22: *"So far can you always tile with KP and
    // penrose?"*
    //
    // So far, yes — WHENEVER THE PATCH CAN SEE WHAT CLASS IT IS IN. Measured
    // over the first eight flips, four sites each, both sides: 64 solves, 64
    // SAT, 60 of them on a five-level window. Every failure ever recorded was
    // a FOUR-level patch, which forces every tile as though the class were 0
    // and then has no freedom left to be consistent with.
    let sat = 0, unsat = 0, five = 0, searched = 0, backtracked = 0, mostFree = 0;
    for (let flip = 1; flip <= 8; flip++) {
        const { gamma } = symmetricFlip(flip);
        const seen = new Set(), pick = [];
        for (const s of sectorSites(gamma)) {
            const k = `${s.res.name}|${s.d.toFixed(1)}`;
            if (seen.has(k)) continue;
            seen.add(k); pick.push(s);
            if (pick.length === 4) break;
        }
        for (const s of pick) {
            for (const sign of [-1, 1]) {
                const st = solveArrows(gamma.map((v) => v + sign * NUDGE),
                                       [s.res.x, s.res.y]);
                if (!st) { unsat++; continue; }
                sat++;
                if (st.levels === 5) five++;
                if (st.free > 0) searched++;
                if (st.tries > st.free) backtracked++;
                mostFree = Math.max(mostFree, st.free);
            }
        }
    }
    assert.ok(sat >= 60, `only ${sat} sites solved`);
    assert.equal(unsat, 0, `${unsat} of ${sat + unsat} sites had no arrowing`);
    assert.ok(five >= 56, `only ${five} of ${sat} were five-level patches`);

    // AND IT IS A SEARCH, not a rule. Arc consistency does nearly all of it --
    // never more than a couple of dozen tiles are left free of ~740 -- but the
    // backtracker does have to undo a choice sometimes, so "propagate, then
    // pick anything" is not an algorithm for this.
    assert.ok(mostFree < 40, `${mostFree} tiles were left free, which is a lot`);
    assert.ok(searched > 0, "nothing needed searching at all; check the fixture");
    assert.ok(backtracked > 0,
              "no patch had to backtrack — if that holds up, propagation IS the "
              + "algorithm and this test should say so instead");
});

test("stepping to a class gives the same arrowing as landing on it", () => {
    // PLAN §30.22. Jake: *"Do you need to step through to do it or do you have
    // an algorythm. can you go from class 0 to 1/2."*
    //
    // Class 1/2 is t = 0.5/√5 along the symmetric ray from the sun, with five
    // singularities before it. Walking there in forty steps, each solve seeded
    // with the last, lands on exactly the arrowing a single solve of the end
    // γ produces: the stepping is for WATCHING the flips, not for building the
    // tiling.
    const SUN5 = [0.2, 0.2, 0.2, 0.2, 0.2];
    const RAY5 = new Array(5).fill(1 / Math.sqrt(5));
    const tHalf = 0.5 / Math.sqrt(5);
    const gHalf = SUN5.map((v, j) => v + tHalf * RAY5[j]);
    const sum = gHalf.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - Math.floor(sum) - 0.5) < 1e-12, "that γ is not class 1/2");

    // A place to watch from: class 1/2 is REGULAR, so it has no K-gons of its
    // own to center on — the patch is centered on the last singularity's
    // nearest site, which is the one the walk went through.
    const site = sectorSites(symmetricFlip(5).gamma)[0];
    const c = [site.res.x, site.res.y];
    let prefer = null;
    for (let k = 1; k <= 40; k++) {
        const g = SUN5.map((v, j) => v + tHalf * k / 40 * RAY5[j]);
        const st = solveArrows(g, c, prefer ? { prefer } : {});
        prefer = st ? crossingSigs(st) : null;
    }
    const stepped = solveArrows(gHalf, c, prefer ? { prefer } : {});
    const fresh = solveArrows(gHalf, c);
    assert.ok(stepped && fresh, "class 1/2 has no arrowing");
    const was = new Map(fresh.rhombs.map((r, i) => [crossingOf(r), fresh.opt[i].sig]));
    let diff = 0, matched = 0;
    stepped.rhombs.forEach((r, i) => {
        const w = was.get(crossingOf(r));
        if (w === undefined) return;
        matched++;
        if (w !== stepped.opt[i].sig) diff++;
    });
    assert.ok(matched > 700, `only ${matched} tiles matched`);
    assert.equal(diff, 0, `${diff} of ${matched} tiles differ between the two routes`);
    assert.equal(stepped.opt.filter((o) => o.kind === "KP").length,
                 fresh.opt.filter((o) => o.kind === "KP").length,
                 "the two routes disagree about how many KP rhombs there are");
});

test("a five-level patch tiles, up to half the plane being KP rhombs", () => {
    // PLAN §30.23. Jake, 2026-12-22: *"Make sure you can tile level 5. 1/2 is
    // full of them."* It is — and it does.
    //
    // Class ½ over a radius-20 patch at the origin: the fifth level is 2.6
    // units out, so the window is open everywhere, and HALF the tiles come
    // back KP. The four still suffice.
    const SUN5 = [0.2, 0.2, 0.2, 0.2, 0.2];
    const half = SUN5.map((v) => v + 0.5 / 5);           // Σγ = 1.5, class ½
    const st = solveArrows(half, [0, 0], { radius: 20 });
    assert.ok(st, "class ½ has no arrowing over a radius-20 patch");
    assert.equal(st.levels, 5, `class ½ reads ${st.levels} levels`);
    assert.ok(st.rhombs.length > 2000, `only ${st.rhombs.length} tiles`);
    const kp = st.opt.filter((o) => o.kind === "KP").length;
    assert.ok(kp / st.rhombs.length > 0.4,
              `${kp} of ${st.rhombs.length} tiles are KP, which is not "full of them"`);
    // And it is still barely a search: a couple of dozen free of 2400.
    assert.ok(st.free < 40, `${st.free} tiles left free`);
});

test("four levels is the whole of the trouble, at any center", () => {
    // PLAN §30.23. The same γ, the same radius, the patch walked outward: it
    // is SAT while the window is Penrose, UNSAT once the patch has left the
    // class without seeing it, and SAT again the moment the patch is big
    // enough to hold a fifth-level vertex. Nothing about the center fixes it;
    // only the window does.
    const SUN5 = [0.2, 0.2, 0.2, 0.2, 0.2];
    const g = SUN5.map((v) => v + 0.055728090 / 5);      // class 13 − 8φ
    const away = solveArrows(g, [47, 0], { radius: 10 });
    assert.equal(away, null,
                 "a radius-10 patch 47 out used to have no arrowing; if it does now, "
                 + "the four-level trap has moved and §30.23 wants re-measuring");
    const wider = solveArrows(g, [47, 0], { radius: 14 });
    assert.ok(wider, "a radius-14 patch at the same place should arrow");
    assert.equal(wider.levels, 5, `the wider patch reads ${wider.levels} levels`);
    assert.ok(wider.opt.some((o) => o.kind === "KP"),
              "a five-level patch off the class with no KP rhomb in it");
});

test("the window comes from the CLASS, and then nothing is unsolvable", async () => {
    // PLAN §30.26. Jake, 2026-12-23: *"In other cases (nearer to 0) I am
    // seeing a lot of off-penrose amalgam. I am thinking that those should be
    // classified as penrose, since they are no KP. […] should the
    // 'off-penrose' distinction be refined."*
    //
    // The refinement turned out to be in the SOLVER, not the classification.
    // It measured the index window from the patch; the view takes it from the
    // class, as de Bruijn's rule does — off the class the index takes five
    // values SOMEWHERE, whether or not this patch is wide enough to show the
    // fifth. A patch that measures four forces every tile as though the class
    // were 0 and then contradicts itself, which is every UNSAT recorded in
    // §30.22a and §30.23b.
    const { makeDirections, collectRhombs } = await import("../dist/geometry/pentagrid.js");
    const { solvePatch } = await import("../dist/geometry/kp.js");
    const dirs = makeDirections(true);
    const sun = [0.2, 0.2, 0.2, 0.2, 0.2];
    const classWindow = (g) => {
        const sum = g.reduce((a, b) => a + b, 0);
        const frac = ((sum % 1) + 1) % 1;
        const penrose = frac < 1e-9 || frac > 1 - 1e-9;
        return { lo: (penrose ? Math.round(sum) : Math.floor(sum)) + 1,
                 levels: penrose ? 4 : 5 };
    };
    // The three that could not be arrowed: a middling class on a patch too
    // small to reach its fifth level, and §30.23b's patch 47 units out.
    for (const [cls, R, about] of [[0.1, 10, [0, 0]], [0.15, 10, [0, 0]],
                                   [0.0557, 10, [47, 0]]]) {
        const g = sun.map((v) => v + cls / 5);
        const pg = { n: 5, directions: dirs, gamma: g };
        const rh = collectRhombs(pg, { xMin: about[0] - R, xMax: about[0] + R,
                                       yMin: about[1] - R, yMax: about[1] + R });
        assert.equal(solvePatch(pg, rh), null,
                     `class ${cls} at ${R} measures its way to an answer now — `
                     + "if the patch window stopped failing, §30.26 wants re-measuring");
        const withClass = solvePatch(pg, rh, undefined, classWindow(g));
        assert.ok(withClass, `class ${cls} at ${R} is unsolvable even with the class window`);
        assert.equal(withClass.levels, 5, "the class window should be five levels");
        assert.ok(withClass.opt.some((o) => o.kind === "KP"),
                  `class ${cls}: five levels and not one KP rhomb`);
    }
});

test("the classification is UNIQUE: no tile could have been the other thing", async () => {
    // PLAN §30.27. Jake, 2026-12-23: *"Our goal is to classify every tile in
    // every class within reason as a KP tile or a Penrose. There is only one
    // correct answer, or our hypothesis is wrong."*
    //
    // Measured the only way that settles it: take the solved patch, and for
    // every tile pin each OTHER reading in turn and re-solve the whole thing.
    // If the patch still arrows, that tile's classification was never
    // determined. It is determined — at radius 6 the only tiles that can be
    // anything else are two in the corners of the square, 7.76 out with their
    // neighbors missing, and at radius 8 and 10 there are none at all.
    const { makeDirections, collectRhombs } = await import("../dist/geometry/pentagrid.js");
    const { solvePatch, crossingOf } = await import("../dist/geometry/kp.js");
    const dirs = makeDirections(true);
    const g = [0.2, 0.2, 0.2, 0.2, 0.2].map((v) => v + 0.1 / 5);     // class 0.1
    const pg = { n: 5, directions: dirs, gamma: g };
    const R = 6;
    const rh = collectRhombs(pg, { xMin: -R, xMax: R, yMin: -R, yMax: R });
    const sum = g.reduce((a, b) => a + b, 0);
    const w = { lo: Math.floor(sum) + 1, levels: 5 };
    const base = solvePatch(pg, rh, undefined, w);
    assert.ok(base, "class 0.1 at radius 6 has no arrowing");
    assert.ok(base.opt.some((o) => o.kind === "KP"), "no KP rhombs to be unique about");

    let loose = 0;
    for (let i = 0; i < base.rhombs.length; i++) {
        const key = crossingOf(base.rhombs[i]);
        const chose = base.opt[i].sig;
        for (const sig of ["P0", "P2", "k0", "k2"]) {
            if (sig === chose) continue;
            if (solvePatch(pg, rh, undefined, w, new Map([[key, sig]]))) { loose++; break; }
        }
    }
    assert.equal(loose, 0,
                 `${loose} of ${base.rhombs.length} tiles could have been something else — `
                 + "the classification is not unique, and §30.27's hypothesis wants revisiting");
});
