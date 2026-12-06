// De Bruijn's dots, on their own switch — PLAN §17.16.
//
// Jake, 2026-12-06: "Just make it so I can turn on the dots independently of
// the arrows... The dot's, together with the arrows, will tell me everything I
// need to know." The arrows say what a tile reads; the dots say whether it had
// a choice.
import test from "node:test";
import assert from "node:assert/strict";
import { makeStub } from "./domstub.mjs";
import { createPentagrid, TILE_DEFAULTS } from "../dist/view/pentagrid.js";
import { makeDirections, collectRhombs } from "../dist/geometry/pentagrid.js";
import { vertexIndex } from "../dist/geometry/roof.js";
import { dressingReadings } from "../dist/geometry/decor.js";

const host = (id) => {
    const el = makeStub({
        children: [], id,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 700, height: 700 }),
        getAttribute: () => null, getAttributeNames: () => [],
    });
    el.appendChild = (c) => { el.children.push(c); return c; };
    return el;
};
const PENROSE = [0.0817, 0.3391, -0.2234, 0.1109, -0.3083];
const HALF = [0.0817, 0.3391, -0.2234, 0.1109, 0.1917];

let n = 0;
/**
 * What the decor layer draws.
 *
 * Counted as PATHS, not circles: the SVG recorder emits an arc as path `A`
 * commands, so a filled dot is a `<path>` like everything else. The first
 * version of this test looked for `<circle>`, found none, and blamed the
 * feature.
 */
function drew(gamma, style) {
    const h = createPentagrid({
        container: host("ad" + n), panel: host("adp" + n++),
        features: { penroseTiles: true, arrows: style.arrows ?? false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues(gamma);
    h.setTileStyle({ offPenrose: true, ...style.tile });
    h.setView({ scale: 70, x: 0, y: 0 });
    h.redraw();
    const svg = h.svg()[0].svg;
    const at = svg.indexOf("penrose-decor");
    const body = at < 0 ? "" : svg.slice(at, svg.indexOf("</g>", at));
    return {
        paths: (body.match(/<path/g) ?? []).length,
        arrows: [...body.matchAll(/stroke-width="1\.4"/g)].length,
    };
}

test("the dots are off by default and turn on without the arrows", () => {
    assert.equal(TILE_DEFAULTS.arrowDots, false, "the dots now start on");

    // Arrows off, dots off: the layer draws nothing at all.
    assert.equal(drew(HALF, { arrows: false, tile: {} }).paths, 0);

    // Arrows OFF, dots ON — the case the switch exists for.
    const alone = drew(HALF, { arrows: false, tile: { arrowDots: true } });
    assert.ok(alone.paths > 100, `only ${alone.paths} paths with the arrows off`);
    assert.equal(alone.arrows, 0, "arrows came along uninvited");
});

test("and alongside the arrows, which is the point", () => {
    const dotsOnly = drew(HALF, { arrows: false, tile: { arrowDots: true } });
    const arrowsOnly = drew(HALF, { arrows: true, tile: { arrowStyle: "plain" } });
    const both = drew(HALF, {
        arrows: true, tile: { arrowStyle: "plain", arrowDots: true },
    });
    assert.ok(both.arrows > 100, "no arrows beside the dots");
    assert.equal(both.paths, arrowsOnly.paths + dotsOnly.paths,
                 "together they do not draw what each draws alone");

    // `arrowStyle: "dots"` already draws them, so that case is left to it
    // rather than drawn twice.
    const styleDots = drew(HALF, { arrows: true, tile: { arrowStyle: "dots" } });
    const styleAndSwitch = drew(HALF, {
        arrows: true, tile: { arrowStyle: "dots", arrowDots: true },
    });
    assert.equal(styleAndSwitch.paths, styleDots.paths,
                 "the dots were drawn twice over");
});

test("a dot is a reading: one means a true AR tile, two means a choice", () => {
    // This is what makes the pair of switches worth having, and it is the
    // thing to check rather than the drawing: the dot count per tile is
    // exactly `dressingReadings`, which is also what the arrows read.
    const d = makeDirections(true);
    const count = (gamma, levels) => {
        const rh = collectRhombs({ n: 5, directions: d, gamma },
                                 { xMin: -5, xMax: 5, yMin: -5, yMax: 5 });
        const crowd = new Map();
        for (const r of rh) {
            const k = `${r.x0.toFixed(6)},${r.y0.toFixed(6)}`;
            crowd.set(k, (crowd.get(k) ?? 0) + 1);
        }
        let lo = Infinity;
        for (const r of rh) {
            if ((crowd.get(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`) ?? 0) > 1) continue;
            for (const K of r.kTuples) lo = Math.min(lo, vertexIndex(K));
        }
        let one = 0, two = 0;
        for (const r of rh) {
            const k = dressingReadings(r, lo, levels).length;
            if (k === 1) one++; else if (k === 2) two++;
        }
        return { tiles: rh.length, one, two };
    };
    // On the class every tile is forced — one dot each, no ambiguity at all.
    const p = count(PENROSE, 4);
    assert.equal(p.one, p.tiles, "a Penrose tile should always be a true AR");
    assert.equal(p.two, 0);
    // Off it, most tiles had a choice. Measured 190 of 243 at Σγ = 1/2.
    const h = count(HALF, 5);
    assert.ok(h.two > h.one * 2,
              `${h.two} ambiguous of ${h.tiles} — expected most of them`);
    // And the drawing agrees in shape: more marks than tiles, because of the
    // two-dot ones. Not an equality — the view's own rect is not this patch.
    const drawn = drew(HALF, { arrows: false, tile: { arrowDots: true } });
    assert.ok(drawn.paths > h.tiles,
              `${drawn.paths} dots for ${h.tiles} tiles — the ambiguous ones `
              + "are not drawing both");
});

test("it travels in a link, like every other tile style", () => {
    const h = createPentagrid({ container: host("adl"), panel: host("adlp") });
    h.markBaseline();
    h.setTileStyle({ arrowDots: true });
    assert.ok(h.link().includes("arrow-dots"), `not in the link: ${h.link()}`);
});
