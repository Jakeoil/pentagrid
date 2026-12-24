// The state inventory of PLAN section 9.2, kept honest.
//
// Jake, 2026-10-24: "I also want a plan to parameterize these canvases...
// save setups for embedding... remember the reticulum so it can carry over to
// other pages... remember the current state of the page. And as always, a
// reset to defaults for a page."
//
// Section 9.2 counts the state field by field, and every number in section 9
// rests on that count: the scopes, the URL length, the omission rule. A field
// added to TileStyle and forgotten in the serializer is exactly the failure
// section 9.7 exists to prevent -- so the count is pinned here, and this test
// fails when the state grows. That is the reminder to extend the serializer
// and section 9.2 together.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FIELDS } from "../dist/state/inventory.js";

const view = readFileSync("src/view/pentagrid.ts", "utf8");

test("the state is the size PLAN 9.2 says it is", () => {
    // Read off the INVENTORY now, not parsed out of the source. The source
    // parse is what produced the wrong figure in 9.2's first draft: the regex
    // for a numeric default was /([a-zA-Z0-9]+):\s*-?[0-9.]+/, which does not
    // match `elevation: Math.PI / 2`, so growth came out as 7 numbers when it
    // has 8. The inventory derives from the live objects and cannot miscount.
    const by = {};
    for (const f of FIELDS) {
        by[f.owner] = by[f.owner] ?? { bool: 0, enum: 0, number: 0, text: 0 };
        by[f.owner][f.kind]++;
    }
    // `text` is the fourth kind, from PLAN §32 phase 2: a figure's NAME, which
    // cannot be an enum because the set of them is whatever has been designed.
    const say = (c) =>
        `${c.bool} bool, ${c.enum} enum, ${c.number} number, ${c.text} text`;
    assert.equal(say(by.features), "19 bool, 0 enum, 0 number, 0 text");
    // 44 bool: `necker` joined 2026-12-14 — a singularity drawn as its own
    // transition, stopped at the midpoint (PLAN §30.6).
    // 10 numbers: `flipMs` joined 2026-12-14, the one control §30.3 allows
    // on a singularity — how long a transition takes. The `necker` boolean
    // that briefly sat beside it is gone: the half figure is what a halted γ
    // looks like, not a mode (§30.17).
    // 11 numbers: `bgTint` joined 2026-12-15 — how strongly a 2k-gon
    // paints its own background, off by default (PLAN §31.3). 44 bool and
    // 8 enum the same day: `typeEdges` and `typeMode`, thick and thin
    // outlining themselves and choosing their palette (§31.4).
    // 45 bool and 12 numbers: `claimGround` joined 2026-12-16 — the 2k-gon
    // painted the dressing's own blue (PLAN §31.17) — and `morphStar` the
    // same day, what a P1 pentagon is halfway through a phase flip, the
    // composite star at 100 and the decagon at 0 (§31.15). It was briefly the
    // two names as an enum, those being the two shapes that have names, and
    // came back as the box the next day: the middle is a shallower star, and
    // nothing in the geometry makes it unavailable (§31.18).
    // 46 bool: `flipOn` joined 2026-12-17 — the animation's kill switch, off
    // by default, which also stops a transition already running (§31.19).
    // 11 numbers again: `morphStar` left on 2026-12-17 — the midpoint shape
    // of a phase flip is settled, the 18° curve decagon, not a dial (§31.22).
    // 9 enum and 13 numbers: `groupPalette`, `pentaOpacity` and
    // `groupPentaOpacity` joined 2026-12-17 — the group pentaplex reads
    // against the tile's own figure, so it carries its own palette, and each
    // figure carries its own strength (PLAN §31.23).
    // 47 bool and 14 numbers: `collectFreeze` and `collectRadius` joined
    // 2026-12-18 — how much plane the patch covers, and holding it still
    // through a zoom so a close-up is of the same tiling (PLAN §30.6a).
    // 48 bool: `kp` joined 2026-12-22 — resolve the patch with the KP rhombs
    // instead of drawing the amalgam over it (PLAN §30.24).
    // 5 text: which figure each of the five dressings wears, by name — empty
    // being the coded figure, which is what they have always drawn (§32).
    assert.equal(say(by.tileStyle), "48 bool, 14 enum, 14 number, 5 text");
    assert.equal(say(by.grid), "0 bool, 0 enum, 2 number, 0 text");
    // 10 numbers: `patchRadius` joined 2026-12-12, how much plane to build
    // tiles on (§20.16d), and `slide` 2026-12-13, how far the chosen pair has
    // slid through its phase flip (§29).
    assert.equal(say(by.growth), "13 bool, 3 enum, 10 number, 0 text");

    // 71 booleans, twelve base64url characters, and 100 fields in all.
    // `coloredArrows` became the `arrowStyle` enum when the edge style turned
    // into a dropdown, and `afterimage` the `p1Palette` enum when the flag
    // joined it; `shading` went away entirely when the ramp became its
    // own switch, a strength of zero being off; the five `outline1..5`
    // switches arrived 2026-11-15, one per de Bruijn index as the marks number
    // them; and on 2026-11-21 the `color` enum became four face switches with
    // four opacities, the systems having stopped being alternatives -- of
    // which `pair` lasted a day: a band at 100% width is that same coloring,
    // so it went and `bandOpacity` arrived in its place. `outlineCut` and
    // `cutWidth` arrived 2026-11-28 with the circular cut lines, §11.16 --
    // the outline fold's edges drawn as chords of decagon circles, and the
    // signed width of the band between each edge's two circles. `cutColor`,
    // `cutFill` and `cutOutline` followed on 2026-11-29 -- which of Figure 7's
    // five friend colors the band takes, and the fill and the arcs on their
    // own switches. On 2026-11-30 the group P1 went -- `p1Shape`, `p1Face`,
    // `p1Grid` -- and the group PENTAPLEX took its place with `groupPentaFace`
    // and `groupPentaEdge`: the same two switches, one enum fewer, and the
    // figure one inflation down from the one it replaced (PLAN section 11.17).
    // `groupInlayFace` and `groupInlayEdge` followed the same day: one
    // pentaplex figure per rhomb GROUP, under the rhomb-groups system, clipped
    // to the group rather than to each tile (section 11.18). And `friends`,
    // the five friend tilings, `friend0` to `friend4` -- one switch each,
    // Reitebuch's Figure 9 with all five on and one of his Figure 8 pairs with
    // two (section 17.7). `friendWeave` closed that section the same day:
    // the bands filled and every crossing settled by linear interpolation of
    // the vertex heights, which is Figure 10. `decaDown` and `decaFifth`
    // followed on 2026-12-02: which of the ten resolutions of the five-fold
    // singularity the deca is drawn as -- the half-turn and the fifth of a
    // turn counterclockwise, the way penrose-mosaic has always oriented
    // pieces (section 17.7). `friendPalette` followed on 2026-12-04 --
    // which five inks the friends wear, the paper's own plus Jake's christmas
    // and patriotic (section 17.15). `arrowDots` followed on 2026-12-06:
    // de Bruijn's dots on their own switch rather than as one of arrowStyle's
    // three renderings, because one dot is a true AR tile and two is an
    // ambiguous one — a different question from what the arrows answer
    // (section 17.16). `starsFace` and `starsEdge` followed on 2026-12-08:
    // a full star on every rhomb group, in the group's own color -- the boat
    // and the diamond being a star with two and three points missing, this
    // draws the star each would be if nothing were (section 21). Under the
    // rhomb-groups system beside the pentaplex fold, and unlike it NOT clipped
    // to the group, since the completed points are the content. `outlinePairs`
    // and `veBalls` followed on 2026-12-09, both for reading a non-Penrose
    // class: the outlines colored by the index PAIR their edge joins, four
    // pool balls for 12/23/34/45, and a pool ball on every vertex whose
    // environment is not one of Penrose's seven (section 22).
    // `kp` followed on 2026-12-22: resolve the patch with the KP rhombs
    // rather than draw the amalgam over it (PLAN §30.24). `curveClear` on
    // 2026-12-23 — the curves' near-white ground, left unpainted by default
    // so what is under the figure shows through (§30.29).
    const bits = FIELDS.filter((f) => f.kind === "bool").length;
    // 80 again on 2026-12-24: `pentaOverlay` became the three-value
    // `pentaPlacement` — overlay, overlap, inlay (PLAN §32.19).
    assert.equal(bits, 80, `${bits} booleans, not 80`);
    // Fourteen base64url characters still: the switches crossed 78 on
    // 2026-12-18 and the string a link carries grew by one, and 81 still fits
    // in the same fourteen (84 is where it grows again).
    assert.equal(Math.ceil(bits / 6), 14);
    // Sixteen since 2026-12-23: which figure a KP rhomb wears, one picker per
    // dressing — `pentaKp`, `nextgenKp`, `kitesKp`, `curveKp`. §30.28 had one
    // over all of them; §30.29 split it, the candidates being a research
    // question and comparing two of them meaning setting them differently.
    assert.equal(FIELDS.filter((f) => f.kind === "enum").length, 17, "seventeen enums");
    // Twenty-one: `patchRadius` (§20.16d) and `slide` (§29).
    assert.equal(FIELDS.filter((f) => f.kind === "number").length, 26, "twenty-six numbers");
    // Five text fields joined on 2026-12-23 — one figure name per dressing
    // (PLAN §32 phase 2).
    assert.equal(FIELDS.filter((f) => f.kind === "text").length, 5, "five text fields");
    assert.equal(FIELDS.length, 128, `${FIELDS.length} fields, not 128`);
});

test("the read side PLAN 9.1 asks for is on the handle, paired with every setter", () => {
    // Section 9.1, landed 2026-10-24 as step 1 of 9.10. The handle used to
    // carry every setter and no getter but getView; the asymmetry was what
    // blocked everything else in section 9. This asserts the pairing, so a
    // setter added later without its getter fails here rather than surfacing
    // as a field a saved setup silently drops.
    const at = view.indexOf("export interface PentagridHandle");
    assert.ok(at >= 0, "PentagridHandle is gone");
    const handle = view.slice(at, view.indexOf("\n}", at));
    for (const pair of [["setTileStyle", "getTileStyle"],
                        ["setFeatures", "getFeatures"],
                        ["setGridAlpha", "getGridAlpha"],
                        ["setView", "getView"]]) {
        const [set, get] = pair;
        assert.ok(handle.includes(set), `${set} is gone`);
        assert.ok(handle.includes(get),
                  `${set} has no ${get}: section 9 needs the pair, since a `
                  + "saved setup can only carry what it can read");
    }
    // Layer visibility is the stack's, being per-layer rather than per-view.
    const layers = readFileSync("src/view/layers.ts", "utf8");
    assert.ok(/visibility\(\): Record<string, boolean>/.test(layers),
              "LayerStack.visibility is gone");
    assert.ok(/setVisibility\(v: Record<string, boolean>\)/.test(layers),
              "LayerStack.setVisibility is gone");
});

test("gamma is exactly serializable, which is what lets the reticulum travel", () => {
    // PLAN 9.2 and 9.3: the shared slice is byte-exact because gamma is held as
    // integer numerators over den, not as doubles. provenRegular and the whole
    // singularity catalog are decided on those rationals.
    const gamma = readFileSync("src/geometry/gamma.ts", "utf8");
    assert.ok(/exact:\s*\(\)\s*=>/.test(gamma) || gamma.includes("exact: ()"),
              "GammaSet.exact is gone, and the shared slice would have to "
              + "round-trip doubles");
    assert.ok(gamma.includes("options.denominator ?? 6000 * n"),
              "the denominator rule moved; PLAN 9.2 quotes den = 6000n");
});

test("the widget's first three attributes are shipped, and the raster is one layer", () => {
    // PLAN 9.8, decided 2026-10-24: a setup serializes as HTML ATTRIBUTES on
    // the container, and the pattern already exists -- readCanvasSpec reads
    // three of them today, so the widget's first three attributes are done and
    // the rest of 9.2's inventory joins them.
    assert.ok(view.includes('intAttr(el, "data-width")'), "data-width is gone");
    assert.ok(view.includes('intAttr(el, "data-height")'), "data-height is gone");
    assert.ok(view.includes('intAttr(el, "data-margin")'), "data-margin is gone");

    // PLAN 5.99: the export composites every layer into one file per
    // container, so the one thing which cannot be vector is not a file to skip
    // but a <g> inside the picture -- an embedded PNG when kRegions is on.
    // drawKRegions is the ENTIRE draw of the `background` layer, which keeps it
    // to one layer and one <g>. If anything else moves in there, the raster
    // stops being contained and 5.99 needs revisiting.
    const at = view.indexOf('id: "background"');
    assert.ok(at >= 0, "the background layer is gone");
    // Its draw, which is one line and has to stay one thing.
    const line = view.slice(view.indexOf("draw:", at),
                            view.indexOf("\n", view.indexOf("draw:", at)));
    assert.ok(line.includes("drawKRegions"), `the background layer draws ${line}`);
    assert.equal((line.match(/draw[A-Z][a-zA-Z]*\(/g) ?? []).length, 1,
                 `the background layer draws more than the raster: ${line}`);
});

test("the composite SVG export's four gotchas are still true of the stack", () => {
    // PLAN 5.99, decided 2026-10-24: "It's a record of a canvas with all its
    // layers... in split, one for G and one for P." One file per CONTAINER,
    // every layer composited. Four things a composite needs that a per-layer
    // export would not, each a property of LayerStack rather than of the
    // exporter -- so they are pinned here, where they can go stale.
    const layers = readFileSync("src/view/layers.ts", "utf8");

    // 1. Draw order is insertion order; the picture is stacked by z-index.
    //    SVG has no z-index, so the exporter must sort by z.
    assert.ok(/drawAll\(\)\s*\{[\s\S]*for \(const l of this\.order\)/.test(layers),
              "drawAll no longer iterates insertion order");
    assert.ok(layers.includes('c.style.zIndex = String(z)'),
              "the canvases no longer stack by z-index");

    // 2. A layer's opacity is on the element, not in the drawing.
    assert.ok(layers.includes("t.canvas.style.opacity = opacity"),
              "layer opacity is no longer a CSS opacity on the canvas");
    assert.ok(view.includes("opacity: () => grid.gridAlpha"),
              "the grid layer no longer carries an element opacity");

    // 3. Hidden layers are display:none, not cleared -- so an empty recording
    //    cannot be trusted and the exporter must read visibility.
    assert.ok(layers.includes('t.canvas.style.display = "none"'),
              "hidden layers are no longer display:none");
    assert.ok(/l\.visible \? l\.visible\(\) : true\) && l\.userVisible/.test(layers),
              "the visibility predicate moved");

    // 4. The raw overlays are not drawn layers and must not be exported.
    assert.ok(/addRaw\(/.test(layers), "addRaw is gone");
    assert.ok(layers.includes("this.raw.push(canvas)"),
              "raw canvases are no longer kept apart from the drawn layers");

    // And the geometry that makes one viewBox per file possible: every canvas
    // in a stack is the same size.
    assert.ok(/l\.canvas\.width = w; l\.canvas\.height = h;/.test(layers),
              "resize no longer sizes every layer alike");
});

test("faces, edges and vertices are three layers in one container", () => {
    // PLAN 5.99: "My use case is faces, edges and vertices. If these are
    // separate svg's, no good." They are three separate layers, so the export
    // unit has to be the container -- and on split all three are Penrose group
    // layers, which means all three land in the P file.
    for (const id of ["penrose-tiles", "penrose-edges", "penrose-vertices"]) {
        const at = view.indexOf(`id: "${id}"`);
        assert.ok(at >= 0, `the ${id} layer is gone`);
        const spec = view.slice(at, at + 220);
        assert.ok(spec.includes('group: "Penrose"'),
                  `${id} left the Penrose group, so split would no longer put `
                  + "faces, edges and vertices in one file");
    }
    // And split's homes are what sends the Penrose group to its own container.
    assert.ok(view.includes('groups: { Penrose: config.containerP }'),
              "split's Penrose home moved");
});

test("line widths are constants, so an export scale belongs in the recorder", () => {
    // PLAN 5.99 route B: a larger export canvas draws bigger tiles with the
    // same pixel strokes, so the picture comes out finer than it looks. The
    // fix is an export scale in the recording context, which already
    // intercepts lineWidth -- not twenty edits at the call sites. This test is
    // the premise: the call sites are literals.
    const widths = [...view.matchAll(/lineWidth = ([^;]+)/g)].map((m) => m[1].trim());
    assert.ok(widths.length > 15, `only ${widths.length} lineWidth assignments`);
    const derived = widths.filter((w) => /\bscale\b/.test(w));
    assert.equal(derived.length, 0,
                 `${derived.length} line widths already scale with the view `
                 + `(${derived.join(", ")}): route B's artifact is not uniform, `
                 + "so a blanket export scale would double-count them");
});

test("every layer draws in one coordinate frame, so both SVG outputs are one job", () => {
    // PLAN 5.99: "the svg images could probably be stacked manually on a web
    // page." They can, and it is the same recording as the composite -- but
    // only because every layer shares w, h, cx and cy. drawAll computes the
    // center ONCE and hands the same four to every layer, which is what makes
    // the per-layer bodies concatenable under one viewBox with no transform,
    // and equivalently stackable at top:0 left:0.
    //
    // If a layer ever got its own center or its own size, the composite would
    // need per-layer transforms and the HTML stack would misalign. So the
    // single frame is pinned here.
    const layers = readFileSync("src/view/layers.ts", "utf8");
    const at = layers.indexOf("drawAll()");
    const body = layers.slice(at, layers.indexOf("\n    }", at));
    assert.ok(/const cx = this\.w \/ 2;\s*\n\s*const cy = this\.h \/ 2;/.test(body),
              "drawAll no longer computes one center for the whole stack");
    // Computed before the loop, not inside it.
    assert.ok(body.indexOf("const cx") < body.indexOf("for (const l of this.order)"),
              "the center is computed per layer now");
    // And handed to every layer unchanged.
    assert.ok(body.includes("l.draw({ ctx: t.ctx, w: this.w, h: this.h, cx, cy })"),
              "a layer no longer receives the stack's own w, h, cx, cy");

    // The four CSS properties an <img> stack would copy from the canvas stack.
    for (const prop of ['style.position = "absolute"', 'style.top = "0"',
                        'style.left = "0"', "style.zIndex = String(z)"]) {
        assert.ok(layers.includes(prop), `the stack no longer sets ${prop}`);
    }
});

test("pixel size and scale are independent, and together they are a no-op", () => {
    // PLAN 5.99: "would it be practical to control pixel size and scale
    // separately when saving." They are already independent in the view --
    // mathToScreen is cx + (mx - viewX)*scale and the visible rect is
    // viewX - (cx - margin)/scale, so extent = W/scale and the tile edge is
    // scale. This pins the three combinations, including the one that does
    // nothing, since the save dialog's design rests on them.
    assert.ok(view.includes("cx + (mx - viewX) * scale"),
              "mathToScreen changed; the extent relation may no longer hold");
    assert.ok(view.includes("viewX - (cx - viewMargin) / scale"),
              "the visible rect no longer derives from W and scale");
});

test("the build is pinned to this project's own types", () => {
    // Every local build of this project had Node's type declarations silently
    // in scope, and CI did not. TypeScript's default `typeRoots` walks UP the
    // directory tree and takes every `node_modules/@types` it passes --
    // /Users/jakeoil/node_modules/@types/node, in this case, four levels above
    // the repo. So `URLSearchParams` came with an iterator locally (Node's
    // declaration has one; lib.dom's does not without `dom.iterable`), the
    // local build passed, and the GitHub build failed:
    //
    //   src/app/moire.ts(104,26): error TS2488: Type 'URLSearchParams' must
    //   have a '[Symbol.iterator]()' method that returns an iterator.
    //
    // Four deploys in a row failed that way and nobody noticed, because a
    // local `npm run build` could not reproduce it. The pin is what makes
    // `npx tsc -p .` a faithful check; `dom.iterable` is the honest
    // declaration of a browser lib this code actually uses.
    const cfg = JSON.parse(readFileSync("tsconfig.json", "utf8"));
    assert.deepEqual(cfg.compilerOptions.typeRoots, ["./node_modules/@types"],
        "typeRoots is not pinned, so a local build sees @types from any "
        + "ancestor directory and CI does not -- they stop agreeing");
    assert.ok(cfg.compilerOptions.lib.includes("dom.iterable"),
        "the code iterates URLSearchParams, which needs dom.iterable; without "
        + "it only a machine with @types/node above it can compile this");
});
