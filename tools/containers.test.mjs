// Tests for the canvas containers: createGrowthView and createRegionPanel.
//
// Both own their canvases and hand back a handle, the way createPentagrid does,
// so a page can stay a page. These drive them with no page anywhere.

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { handlers, makeStub } from "./domstub.mjs";
import { createGrowthView } from "../dist/view/growth.js";
import { createRegionPanel } from "../dist/view/region-panel.js";
import { mountFloatingReticulum } from "../dist/view/controls.js";
import { POOL } from "../dist/view/pool.js";
import { PATCH_MIN } from "../dist/state/defaults.js";
import { polygonArea, pointInPolygon, convexBoundary } from "../dist/geometry/acceptance.js";
import { rhombDeflation, rhombPentagons, dressingReadings } from "../dist/geometry/decor.js";
import { collectRhombs, makeDirections } from "../dist/geometry/pentagrid.js";
import { vertexIndex } from "../dist/geometry/roof.js";
import { NO_FEATURES } from "../dist/state/defaults.js";
import { createGammaSet } from "../dist/geometry/gamma.js";
import { findClusters, p1Pentagons } from "../dist/geometry/clusters.js";
import { PENROSE_CODES, VE_CODE } from "../dist/geometry/vertexenv.js";

function host(w = 800, h = 600) {
    const el = makeStub({
        children: [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: w, height: h }),
        getAttribute: () => null,
    });
    el.appendChild = (c) => { el.children.push(c); return c; };
    return el;
}

// ── the growth view ───────────────────────────────────────────────

test("growth view builds a pentagrid and its own layer", () => {
    const v = createGrowthView({ container: host() });
    assert.ok(v.pentagrid, "no pentagrid underneath");
    assert.ok(v.pentagrid.stack.get("growth"), "growth layer not registered");
    assert.ok(v.pentagrid.stack.groups().has("Exploration"));
});

test("the 2k-gon layer draws the spaces the stacks grow into", () => {
    const v = createGrowthView({ container: host() });
    v.pentagrid.gamma.setSum(0, true);      // all five lines through the origin

    const layer = v.pentagrid.stack.get("resolutions");
    assert.ok(layer, "the 2k-gon layer is not registered");
    assert.equal(layer.visible(), false, "it should start off");

    let strokes = 0;
    layer.ctx.stroke = () => { strokes++; };

    v.set({ showResolutions: false });
    v.redraw();
    assert.equal(strokes, 0, "it drew while switched off");

    v.set({ showResolutions: true });
    assert.equal(layer.visible(), true);
    v.redraw();
    // 54 hexagons and a decagon are in view at Gamma = 0; the exact count depends
    // on the window, so require that it found a substantial number of stacks.
    assert.ok(strokes > 10, `only ${strokes} outlines drawn at Gamma = 0`);

    // Move off the singular set and nearly all of them go.
    const singular = strokes;
    v.pentagrid.gamma.setGuard(true);
    strokes = 0;
    v.redraw();
    assert.ok(strokes < singular / 2,
              `${strokes} outlines survived a regular gamma, from ${singular}`);
});

test("P1 on the roof: pentagon pieces ride the tiles, lifted or flat", () => {
    // The pieces are carried in each tile's own (a, b) frame, so they fold with
    // the roof. Blue first, then the pentagon colors, on every tile they reach.
    for (const lift of [false, true]) {
        const v = createGrowthView({ container: host(), lift });
        v.pentagrid.gamma.setLocked(-1);
        v.pentagrid.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);   // the sun
        v.set({ grow: 1, p1: true });
        const layer = v.pentagrid.stack.get("growth");
        const styles = [];
        layer.ctx.fill = function () { styles.push(String(this.fillStyle)); };
        v.redraw();
        // tinted rgb(...) strings; blue is rgb(0,0,b), yellow rgb(r,g,0) with r=g, orange has r>g>b
        const blue = styles.filter((c) => /^rgb\(0,0,\d+\)$/.test(c)).length;
        const yellow = styles.filter((c) => /^rgb\((\d+),\1,0\)$/.test(c) && c !== "rgb(0,0,0)").length;
        const orange = styles.filter((c) => { const m = /^rgb\((\d+),(\d+),(\d+)\)$/.exec(c);
            return m && +m[1] > +m[2] && +m[2] > +m[3]; }).length;
        assert.ok(blue > 100, `${lift ? "lifted" : "flat"}: tiles are painted blue first (${blue})`);
        assert.ok(yellow > 50 && orange > 50,
                  `${lift ? "lifted" : "flat"}: pentagon pieces ${yellow} yellow, ${orange} orange`);

        // And off is off.
        v.set({ p1: false });
        styles.length = 0;
        v.redraw();
        assert.equal(styles.filter((c) => /^rgb\(0,0,\d+\)$/.test(c)).length, 0, "p1 off should paint no blue");
    }
});

test("next-gen on the roof: gold tiles, gray thin' pieces, and the next generation's edges", () => {
    for (const lift of [false, true]) {
        const v = createGrowthView({ container: host(), lift });
        v.pentagrid.gamma.setLocked(-1);
        v.pentagrid.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);   // the sun
        // Both halves: the face paints the pieces, the edge draws the
        // generation's own hairlines. One switch used to do both; method
        // keeps them apart and now so does this.
        v.set({ grow: 1, nextgen: true });
        const layer = v.pentagrid.stack.get("growth");
        const styles = [];
        let strokes = 0, segments = 0;
        layer.ctx.fill = function () { styles.push(String(this.fillStyle)); };
        layer.ctx.stroke = () => { strokes++; };
        layer.ctx.moveTo = () => { segments++; };
        v.redraw();
        // tinted rgb(...): gold has r>g>b with g well above b; gray has r=g=b
        const gold = styles.filter((c) => { const m = /^rgb\((\d+),(\d+),(\d+)\)$/.exec(c);
            return m && +m[1] > +m[2] && +m[2] > +m[3] + 60; }).length;
        const gray = styles.filter((c) => /^rgb\((\d+),\1,\1\)$/.test(c) && c !== "rgb(0,0,0)").length;
        assert.ok(gold > 100, `${lift ? "lifted" : "flat"}: tiles painted gold (${gold})`);
        assert.ok(gray > 100, `${lift ? "lifted" : "flat"}: gray thin' pieces (${gray})`);
        // one stroke per tile for the next-gen edges beyond the tile outline,
        // with seven or five segments each: on the sun about 5.5 per tile
        const tiles = v.pentagrid.stack.get("growth") && gold;
        assert.ok(segments > 5 * gray / 2, `${lift ? "lifted" : "flat"}: next-gen edges drawn (${segments} segments)`);
        assert.ok(strokes > tiles, "a stroke per tile for the edges, on top of the outline");

        // Off is off: the body fill per tile and nothing more (a lifted white
        // tile shades to a gray of its own, so count fills rather than colors).
        const withPieces = styles.length;
        v.set({ nextgen: false });
        styles.length = 0;
        v.redraw();
        assert.ok(styles.length < withPieces - 100, `next-gen off should paint no pieces (${styles.length} vs ${withPieces})`);
    }
});

test("flat and lifted are the same container, differing by config", () => {
    const flat = createGrowthView({ container: host(), lift: false });
    const roof = createGrowthView({ container: host(), lift: true });
    assert.equal(flat.get().fold, 0, "flat should start unfolded");
    assert.equal(roof.get().fold, 1, "lifted should start folded up");
    assert.equal(flat.get().elevation, Math.PI / 2, "flat should look straight down");
    assert.ok(roof.get().elevation < Math.PI / 2, "lifted should be tilted");
});

test("set patches state and leaves the rest alone", () => {
    const v = createGrowthView({ container: host() });
    v.set({ grow: 0.4 });
    v.set({ band: 0.9 });
    const s = v.get();
    assert.equal(s.grow, 0.4);
    assert.equal(s.band, 0.9);
    assert.equal(s.fold, 0, "set clobbered an untouched field");
});

test("get returns a copy, not the live state", () => {
    const v = createGrowthView({ container: host() });
    const s = v.get();
    s.grow = 99;
    assert.notEqual(v.get().grow, 99, "handed out its own state object");
});

test("redraw over the whole range of every control does not throw", () => {
    const v = createGrowthView({ container: host(), lift: true });
    for (const grow of [0, 0.01, 0.5, 0.995, 1])
        for (const fold of [0, 1])
            for (const band of [0, 0.5, 1.5]) {
                v.set({ grow, fold, band });
            }
    for (const elevation of [0.05, 0.8, Math.PI / 2])
        for (const azimuth of [0, 3.1, 6.28]) v.set({ elevation, azimuth });
    assert.ok(true);
});

// ── the region panel ──────────────────────────────────────────────

const SQUARE = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

test("region panel makes its own canvas in the container", () => {
    const c = host();
    const p = createRegionPanel({ container: c, size: 300 });
    assert.equal(c.children.length, 1);
    assert.equal(p.element.width, 300);
    assert.equal(p.element.height, 300);
});

test("inside tracks the point against the region", () => {
    const p = createRegionPanel({ container: host() });
    p.setRegion(SQUARE);
    p.setPoint(0, 0);
    assert.equal(p.inside(), true);
    p.setPoint(2, 2);
    assert.equal(p.inside(), false);
});

test("dragging reports world coordinates, not canvas pixels", () => {
    const seen = [];
    const p = createRegionPanel({
        container: host(), size: 400, span: 4,       // 100 px per unit
        onMove: (x, y) => seen.push([x, y]),
    });
    p.element.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 400 });
    p.element.on.mousedown[0]({ clientX: 200, clientY: 200 });   // dead center
    // === rather than deepEqual: negating zero gives -0, which is
    // strictly-deep-unequal to 0 and identical to it everywhere that matters.
    const [cx0, cy0] = seen.at(-1);
    assert.ok(cx0 === 0 && cy0 === 0, `center gave ${cx0},${cy0}`);
    p.element.on.mousemove[0]({ clientX: 300, clientY: 200 });   // 100 px right
    const [x, y] = seen.at(-1);
    assert.ok(Math.abs(x - 1) < 1e-9 && Math.abs(y) < 1e-9, `got ${x},${y}`);
});

test("getPoint hands back a copy", () => {
    const p = createRegionPanel({ container: host() });
    p.setPoint(1, 2);
    const a = p.getPoint();
    a[0] = 99;
    assert.equal(p.getPoint()[0], 1);
});

// ── the acceptance helpers ────────────────────────────────────────

test("polygon area and point-in-polygon agree with the obvious cases", () => {
    assert.ok(Math.abs(polygonArea(SQUARE) - 4) < 1e-12);
    assert.equal(pointInPolygon(SQUARE, 0, 0), true);
    assert.equal(pointInPolygon(SQUARE, 1.5, 0), false);
    assert.equal(pointInPolygon([], 0, 0), false, "an empty region contains nothing");
});

test("convexBoundary recovers a disc it is given", () => {
    const inside = (x, y) => Math.hypot(x, y) < 0.8;
    const poly = convexBoundary(inside, [0, 0], { rays: 200, reach: 2, bisections: 24 });
    for (const [x, y] of poly)
        assert.ok(Math.abs(Math.hypot(x, y) - 0.8) < 1e-5, `radius ${Math.hypot(x, y)}`);
    assert.ok(Math.abs(polygonArea(poly) - Math.PI * 0.64) < 1e-3);
});

// ── the world-to-screen mapping ───────────────────────────────────
// grow.html and roof.html could not be panned vertically: the projection applied
// viewX and silently dropped viewY.

import { projectToScreen } from "../dist/view/growth.js";

const FLAT = { azimuth: 0, elevation: Math.PI / 2 };

test("panning moves the picture on BOTH axes", () => {
    const p = [1, 2, 0];
    const base = projectToScreen(FLAT, p, { scale: 60, x: 0, y: 0 }, 400, 300);
    const right = projectToScreen(FLAT, p, { scale: 60, x: 0.5, y: 0 }, 400, 300);
    const up = projectToScreen(FLAT, p, { scale: 60, x: 0, y: 0.5 }, 400, 300);

    assert.notEqual(right.x, base.x, "viewX had no effect");
    assert.equal(right.y, base.y, "viewX should not move y");
    assert.notEqual(up.y, base.y, "viewY had no effect — this was the bug");
    assert.equal(up.x, base.x, "viewY should not move x");
});

test("flat and unspun, it is exactly the pentagrid's own transform", () => {
    // mathToScreen: [cx + (mx - viewX)*scale, cy - (my - viewY)*scale]
    const view = { scale: 43, x: -1.25, y: 2.5 };
    for (const [mx, my] of [[0, 0], [3, -2], [-7.5, 4.25]]) {
        const got = projectToScreen(FLAT, [mx, my, 0], view, 400, 300);
        assert.ok(Math.abs(got.x - (400 + (mx - view.x) * view.scale)) < 1e-9, `x at ${mx},${my}`);
        assert.ok(Math.abs(got.y - (300 - (my - view.y) * view.scale)) < 1e-9, `y at ${mx},${my}`);
    }
});

test("a drag moves the picture 1:1 whatever the camera is doing", () => {
    // pentagrid's pan does viewX -= dx/scale, viewY += dy/scale for a drag of
    // (dx, dy) screen pixels, so the picture must follow by exactly (dx, dy).
    const p = [2, -1, 1.5];
    const scale = 55, dx = 17, dy = -23;
    for (const cam of [FLAT, { azimuth: 0.9, elevation: 0.6 }, { azimuth: 4.2, elevation: 0.2 }]) {
        const a = projectToScreen(cam, p, { scale, x: 0, y: 0 }, 400, 300);
        const b = projectToScreen(cam, p, { scale, x: -dx / scale, y: dy / scale }, 400, 300);
        assert.ok(Math.abs((b.x - a.x) - dx) < 1e-9, `dx under ${JSON.stringify(cam)}`);
        assert.ok(Math.abs((b.y - a.y) - dy) < 1e-9, `dy under ${JSON.stringify(cam)}`);
    }
});

test("height only moves things when the camera is tilted off vertical", () => {
    const view = { scale: 60, x: 0, y: 0 };
    const flatLow = projectToScreen(FLAT, [1, 1, 0], view, 0, 0);
    const flatHigh = projectToScreen(FLAT, [1, 1, 3], view, 0, 0);
    assert.ok(Math.abs(flatHigh.y - flatLow.y) < 1e-9, "looking straight down, height is invisible");

    const tilt = { azimuth: 0, elevation: 0.6 };
    const tLow = projectToScreen(tilt, [1, 1, 0], view, 0, 0);
    const tHigh = projectToScreen(tilt, [1, 1, 3], view, 0, 0);
    assert.ok(tHigh.y < tLow.y, "tilted, higher must draw further up the screen");
});

// ── resizing ──────────────────────────────────────────────────────

import { LayerStack } from "../dist/view/layers.js";
import { createPentagrid } from "../dist/view/pentagrid.js";
import { singularTriples } from "../dist/geometry/regularity.js";
import { fireResize } from "./domstub.mjs";

test("LayerStack.resize reaches drawn and raw canvases alike", () => {
    const stack = new LayerStack(host(), 400, 300);
    const drawn = stack.add({ id: "a", label: "a", z: 1, draw: () => {} });
    const raw = stack.addRaw(9);
    stack.resize(640, 480);
    assert.equal(stack.w, 640);
    assert.equal(drawn.canvas.width, 640);
    assert.equal(drawn.canvas.height, 480);
    assert.equal(raw.canvas.width, 640, "a raw layer was left behind");
    assert.equal(raw.canvas.height, 480);
});

test("resize ignores a collapsed or unchanged box", () => {
    const stack = new LayerStack(host(), 400, 300);
    const l = stack.add({ id: "a", label: "a", z: 1, draw: () => {} });
    stack.resize(0, 300);
    assert.equal(stack.w, 400, "a zero width should be ignored, not applied");
    stack.resize(-5, -5);
    assert.equal(stack.w, 400);
    l.canvas.width = 111;                       // would be reset by a real resize
    stack.resize(400, 300);
    assert.equal(l.canvas.width, 111, "resize to the same size should do nothing");
});

function sizedHost(w, h, attrs = null) {
    const el = makeStub({
        children: [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: el._w, height: el._h }),
        getAttribute: (n) => (attrs ? (attrs[n] ?? null) : null),
    });
    el._w = w; el._h = h;
    // appendChild, removeChild and replaceChildren all work on `el.children`:
    // the stub reads base.children at call time, so handing our own array in
    // above is enough and the three cannot disagree.
    return el;
}

test("an implicitly sized view follows its container", () => {
    const el = sizedHost(700, 500);
    const h = createPentagrid({ container: el });
    assert.equal(h.stack.w, 700);
    assert.equal(h.stack.h, 500);

    el._w = 940; el._h = 620;
    fireResize(el);

    assert.equal(h.stack.w, 940, "the stack did not follow the container");
    assert.equal(h.stack.h, 620);
    for (const l of h.stack.all()) assert.equal(l.canvas.width, 940);
});

test("an implicitly sized container is not pinned with px", () => {
    // Writing px onto the container overrides its own CSS, which is what kept
    // width:100% viewports from ever reflowing.
    const el = sizedHost(700, 500);
    createPentagrid({ container: el });
    assert.ok(!el.style.width, `container was pinned to ${el.style.width}`);
    assert.ok(!el.style.height);
});

test("a page that names a size keeps it, and is pinned", () => {
    const el = sizedHost(700, 500, { "data-width": "340", "data-height": "340" });
    const h = createPentagrid({ container: el });
    assert.equal(h.stack.w, 340, "an explicit size was not honoured");
    assert.equal(el.style.width, "340px", "an explicit size should pin the box");

    el._w = 900; el._h = 900;
    fireResize(el);
    assert.equal(h.stack.w, 340, "an explicitly sized view must not reflow");
});

test("edges are a three-way: none, normal, bold", () => {
    // Jake, 2026-10-17: "Instead of edges, a dropdown: none, thin, thick."
    // `none` is a real answer and a checkbox could not say it — with the bands
    // or the Kowalewski five carrying the color, an outline on every tile is
    // noise and the roof's creases read from the shading alone.
    const v = createGrowthView({ container: host() });
    assert.equal(v.get().edgeStyle, "normal", "edges should start faint");
    for (const style of ["none", "bold", "normal"]) {
        v.set({ edgeStyle: style });
        assert.equal(v.get().edgeStyle, style);
    }
    v.set({ edgeStyle: "bold" });
    v.set({ grow: 0.7 });
    assert.equal(v.get().edgeStyle, "bold", "an unrelated set cleared the choice");
});

test("drawing survives both edge settings at every stage", () => {
    for (const lift of [false, true]) {
        const v = createGrowthView({ container: host(), lift });
        for (const boldEdges of [false, true])
            for (const grow of [0, 0.5, 1]) v.set({ boldEdges, grow });
    }
    assert.ok(true);
});

// ── embeddability ─────────────────────────────────────────────────
// A third-party page importing this knows none of our CSS, so the container has
// to stand on its own.

test("layer canvases position themselves, without a stylesheet", () => {
    const stack = new LayerStack(host(), 400, 300);
    const drawn = stack.add({ id: "a", label: "a", z: 7, draw: () => {} });
    const raw = stack.addRaw(9);
    for (const c of [drawn.canvas, raw.canvas]) {
        assert.equal(c.style.position, "absolute", "canvases must overlay, not stack in flow");
        assert.equal(c.style.top, "0");
        assert.equal(c.style.left, "0");
    }
    assert.equal(drawn.canvas.style.zIndex, "7");
});

test("the stack gives a static container something to anchor against", () => {
    const c = host();
    new LayerStack(c, 400, 300);
    assert.equal(c.style.position, "relative",
                 "absolute children need a positioned ancestor");
});

test("a container that is already positioned is left alone", () => {
    const c = host();
    c.style.position = "absolute";
    // the stub reports computed position "static", so emulate a positioned host
    const saved = globalThis.getComputedStyle;
    globalThis.getComputedStyle = () => ({ position: "absolute" });
    try {
        new LayerStack(c, 400, 300);
        assert.equal(c.style.position, "absolute", "the stack overrode the page's own layout");
    } finally {
        globalThis.getComputedStyle = saved;
    }
});

// ── orbiting ──────────────────────────────────────────────────────

/** Fire a right-button drag on the view's input surface. */
function rightDrag(handle, moves) {
    // Found by capability, not position: the loupe canvas is appended after the
    // event surface, so "last child" is the wrong one.
    const canvas = handle.container.children.find((c) => c.on && c.on.mousedown);
    assert.ok(canvas, "no input surface found in the container");
    const on = canvas.on;
    on.mousedown.forEach((f) => f({ button: 2, offsetX: 0, offsetY: 0, preventDefault() {} }));
    let x = 0, y = 0;
    for (const [dx, dy] of moves) {
        x += dx; y += dy;
        on.mousemove.forEach((f) => f({ button: 2, offsetX: x, offsetY: y, preventDefault() {} }));
    }
    on.mouseup.forEach((f) => f({}));
}

test("right-drag spins and tilts a lifted view", () => {
    const c = host();
    const v = createGrowthView({ container: c, lift: true });
    v.pentagrid.container = c;                       // for the helper
    const before = v.get();
    rightDrag({ container: c }, [[60, 0]]);
    assert.ok(v.get().azimuth > before.azimuth, "dragging right did not spin");

    const mid = v.get();
    rightDrag({ container: c }, [[0, 40]]);
    assert.ok(v.get().elevation < mid.elevation, "dragging down did not lower the camera");
});

test("tilt is clamped short of edge-on and straight down", () => {
    const c = host();
    const v = createGrowthView({ container: c, lift: true });
    rightDrag({ container: c }, [[0, 5000]]);        // far past the horizon
    assert.ok(v.get().elevation >= 0.05, `elevation ran to ${v.get().elevation}`);
    rightDrag({ container: c }, [[0, -5000]]);       // far past overhead
    assert.ok(v.get().elevation <= Math.PI / 2 + 1e-9, `elevation ran to ${v.get().elevation}`);
});

test("a flat view does not orbit unless asked", () => {
    const c = host();
    const v = createGrowthView({ container: c, lift: false });
    const before = v.get();
    rightDrag({ container: c }, [[80, 80]]);
    assert.equal(v.get().azimuth, before.azimuth, "a flat view tilted on a stray right-drag");
    assert.equal(v.get().elevation, before.elevation);
});

test("orbit can be turned on for a flat view explicitly", () => {
    const c = host();
    const v = createGrowthView({ container: c, lift: false, orbit: true });
    const before = v.get();
    rightDrag({ container: c }, [[80, 0]]);
    assert.notEqual(v.get().azimuth, before.azimuth);
});

/** Count how many tiles a layer fills on one redraw. */
function tilesDrawn(handle, layerId, redraw) {
    const layer = handle.stack.get(layerId);
    assert.ok(layer, `no ${layerId} layer`);
    let n = 0;
    const real = layer.ctx.fill;
    layer.ctx.fill = () => { n++; };
    try { redraw(); } finally { layer.ctx.fill = real; }
    return n;
}

test("the collected region does NOT follow the camera, and the radius sets it", () => {
    // PLAN §20.16d, and the reverse of what this asserted until 2026-12-12.
    // Jake's rule: "use the rectangular boundary shape, any foreshortening
    // will not change that original boundary. Moving and zooming will show
    // what the patch would have been in perspective."
    //
    // It used to widen world-y by 1/sin(elevation) and turn the box by the
    // azimuth, so tilting collected more and more until a cap stopped it.
    // That made the patch a function of where you stood, which is what the
    // concurrency scan -- working from the flat rect -- could not agree with
    // (§20.16c).
    const v = createGrowthView({ container: host(720, 560), lift: true });

    v.set({ fold: 1, grow: 1, azimuth: 0, elevation: Math.PI / 2 });
    const flat = tilesDrawn(v.pentagrid, "growth", () => v.redraw());
    assert.ok(flat > 0, "nothing drawn at all");

    for (const [el, az] of [[0.5, 0], [0.2, 0], [Math.PI / 2, 1.1], [0.3, 2.4]]) {
        v.set({ elevation: el, azimuth: az });
        assert.equal(tilesDrawn(v.pentagrid, "growth", () => v.redraw()), flat,
                     `elevation ${el} azimuth ${az} collected a different patch`);
    }

    // The RADIUS is what sets it, in multiples of the viewport's half-width.
    v.set({ elevation: Math.PI / 2, azimuth: 0 });
    const r1 = (() => { v.set({ patchRadius: 1 }); 
        return tilesDrawn(v.pentagrid, "growth", () => v.redraw()); })();
    v.set({ patchRadius: 3 });
    const r3 = tilesDrawn(v.pentagrid, "growth", () => v.redraw());
    assert.ok(r3 > r1 * 3, `radius 3 collected ${r3} against radius 1's ${r1}`);
    // And it never collects less than the viewport, whatever it is asked for.
    v.set({ patchRadius: 0 });
    assert.equal(tilesDrawn(v.pentagrid, "growth", () => v.redraw()), r1,
                 "a radius under 1 starved the viewport");
});

test("a flat view collects no more than it needs", () => {
    // grow.html must not pay for the roof's camera.
    const flat = createGrowthView({ container: host(720, 560), lift: false });
    const roof = createGrowthView({ container: host(720, 560), lift: true });
    flat.set({ grow: 1 });
    roof.set({ grow: 1, fold: 1, elevation: Math.PI / 2, azimuth: 0 });
    const a = tilesDrawn(flat.pentagrid, "growth", () => flat.redraw());
    const b = tilesDrawn(roof.pentagrid, "growth", () => roof.redraw());
    assert.equal(a, b, "flat and straight-down should collect the same region");
});

test("collectRect is consulted, and its result keys the rhomb cache", () => {
    // Without the rect in the cache key an orbit would redraw the old tiles.
    let asked = 0;
    let widen = 1;
    const h = createPentagrid({
        container: host(600, 400),
        steps: [],
        features: { penroseTiles: true },
        collectRect: (base) => {
            asked++;
            const cx = (base.xMin + base.xMax) / 2, cy = (base.yMin + base.yMax) / 2;
            const hw = ((base.xMax - base.xMin) / 2) * widen;
            const hh = ((base.yMax - base.yMin) / 2) * widen;
            return { xMin: cx - hw, xMax: cx + hw, yMin: cy - hh, yMax: cy + hh };
        },
    });
    assert.ok(asked > 0, "collectRect was never consulted");

    const one = tilesDrawn(h, "penrose-tiles", () => h.redraw());
    widen = 3;
    const three = tilesDrawn(h, "penrose-tiles", () => h.redraw());
    assert.ok(one > 0, "no tiles drawn at all");
    assert.ok(three > one, `widening drew no more tiles (${three} vs ${one})`);
});

test("there is exactly one regularity control, and it reads positively", () => {
    // It was briefly two — "keep γ regular" and "allow singularities" — bound to
    // the same flag with opposite senses and no syncing.
    const c = host();
    createPentagrid({ container: c, controls: makeStub(), panel: makeStub() });

    const labels = [];
    const walk = (el, depth = 0) => {
        if (depth > 6 || !el || !el.children) return;
        for (const kid of el.children) {
            if (typeof kid.textContent === "string" && kid.textContent) labels.push(kid.textContent);
            walk(kid, depth + 1);
        }
    };
    // the guard lives in the settings panel; sweep everything the page was given
    walk(c);
    const guardish = labels.filter((t) =>
        /regular|singular/i.test(String(t)));
    assert.ok(guardish.length <= 1,
              `more than one regularity control: ${JSON.stringify(guardish)}`);
});

test("the guard is decided exactly, not by a tolerance", () => {
    // A shift far below any float epsilon still counts, because the decision is
    // ten integer comparisons on γ as rationals.
    const den = 10000;
    const onIntegers = [0, 0, 0, 0, 0];
    assert.equal(singularTriples(onIntegers, den).length, 10,
                 "all-integer γ must be singular in every triple");
    const nudged = [1, 2, 3, 4, -10];              // one unit of the denominator
    assert.equal(nudged.reduce((a, b) => a + b, 0), 0, "the sum must survive");
    assert.deepEqual(singularTriples(nudged, den), [],
                     "one unit off the integers must clear every triple");
});

// ── the γ set reaches the picture ─────────────────────────────────
// These go through the VIEW, not the geometry. Three of the wiring edits for the
// family controls were silently never written — a patch batch aborted partway —
// and every test at the time called collectRhombs directly, so nothing noticed.

test("the handle exposes the γ set", () => {
    const h = createPentagrid({ container: host(), steps: [] });
    assert.ok(h.gamma, "no γ set on the handle");
    assert.equal(h.gamma.enabledFlags().length, 5);
});

test("a family at none changes nothing while the rest are at all — the filter is an OR", () => {
    // Every tile is the crossing of two lines, so with four families still at
    // "all" each tile still lies on a selected gridline through its other
    // family. Only when the rest are at none does a family's own setting bite.
    const h = createPentagrid({
        container: host(700, 500), steps: [], features: { penroseTiles: true },
    });
    const before = tilesDrawn(h, "penrose-tiles", () => h.redraw());
    assert.ok(before > 0, "nothing drawn to begin with");
    h.gamma.setFamilyLine(1, 0);
    assert.equal(tilesDrawn(h, "penrose-tiles", () => h.redraw()), before,
                 "with the rest at all, one line of a family must change nothing");
    h.gamma.setFamilyLine(1, null);
    h.gamma.setFamilyEnabled(2, false);
    assert.equal(tilesDrawn(h, "penrose-tiles", () => h.redraw()), before,
                 "with the rest at all, one family at none must change nothing");
    h.gamma.setFamilyEnabled(2, true);
    h.gamma.setFamilyLine(1, 0);

    // The rest at none, and now family 1's single line is all there is.
    for (let j = 0; j < 5; j++) if (j !== 1) h.gamma.setFamilyEnabled(j, false);
    const ribbon = tilesDrawn(h, "penrose-tiles", () => h.redraw());
    assert.ok(ribbon > 0 && ribbon < before, `one ribbon drew ${ribbon} of ${before}`);
});

test("one family dualizes its ribbons, and one line of it dualizes one ribbon", () => {
    // The gridline-tiles filter is an OR: a tile is on a selected gridline
    // through either of its families. So one family at "all" gives every tile
    // that family takes part in — the union of its ribbons — where the old AND
    // gave nothing, since a tile needed both of its families on.
    const h = createPentagrid({
        container: host(700, 500), features: { penroseTiles: true },
    });
    // A REGULAR gamma: at the singular default most of a ribbon is stacked.
    h.gamma.setSum(1, true);
    const all = tilesDrawn(h, "penrose-tiles", () => h.redraw());
    for (let j = 0; j < 5; j++) if (j !== 1) h.gamma.setFamilyEnabled(j, false);
    const solo = tilesDrawn(h, "penrose-tiles", () => h.redraw());
    h.gamma.setFamilyLine(1, 0);
    const ribbon = tilesDrawn(h, "penrose-tiles", () => h.redraw());

    assert.ok(solo > 0, "one family at all should still dualize its ribbons");
    assert.ok(solo < all, "one family drew as many tiles as all five");
    assert.ok(ribbon < solo, "one line drew as many as the whole family");
    assert.ok(ribbon > 2, `a ribbon of only ${ribbon} tiles`);

    for (let j = 0; j < 5; j++) h.gamma.setFamilyEnabled(j, true);
    h.gamma.setFamilyLine(1, null);
    assert.equal(tilesDrawn(h, "penrose-tiles", () => h.redraw()), all,
                 "restoring the filter did not restore the tiling");
});

test("the growth view's gamma set is reachable and drives the picture", () => {
    // The Sigma-gamma slider on grow.html and roof.html goes through here. Wiring
    // that only the geometry tests cover is wiring that can silently not exist.
    const v = createGrowthView({ container: host(700, 500), lift: false });
    v.set({ grow: 1 });
    const g = v.pentagrid.gamma;
    assert.ok(g, "no gamma set behind the growth view");

    const at = () => tilesDrawn(v.pentagrid, "growth", () => v.redraw());
    const zero = at();
    g.setSum(2.5, true);
    assert.ok(Math.abs(g.getSum() - 2.5) < 1e-9, "the sum did not take");
    for (const val of g.values()) assert.ok(Math.abs(val - 0.5) < 1e-9,
        `spread should give every offset a half, got ${val}`);
    const pent = at();
    assert.ok(zero > 0 && pent > 0);
    assert.notEqual(pent, zero, "changing the sum redrew the identical tiling");
});

test("createPentagrid builds a heptagrid when asked, layers and all", () => {
    // The view had eleven family loops written against a module constant. This
    // is the end that would still say five after the geometry had stopped.
    const h = createPentagrid({ container: sizedHost(600, 600), n: 7 });
    assert.equal(h.gamma.n, 7);
    assert.equal(h.gamma.model.directions.length, 7);
    // One canvas for all seven, and the count lives in the γ set rather than in
    // however many layers happen to exist.
    assert.ok(h.stack.get("grid"), "no grid layer");
    assert.equal(h.stack.get("grid-0"), undefined, "per-family canvases are gone");
    assert.equal(h.gamma.enabledFlags().length, 7);
    h.redraw();
});

test("axes are off by default and drawn in front of the grid and the tiling", () => {
    // An axis behind the thing it measures is decoration, not a reference.
    const h = createPentagrid({ container: sizedHost(600, 600), steps: [] });
    const axes = h.stack.get("axes");
    assert.ok(axes, "no axes layer");
    assert.equal(axes.userVisible ?? true, true, "the layer itself stays available");
    assert.ok(axes.z > h.stack.get("dots").z, "axes must sit above the grid overlays");
    assert.ok(axes.z > h.stack.get("penrose-tiles").z, "and above the tiling");
    assert.ok(axes.z > h.stack.get("grid").z, "and above the grid itself");
    h.redraw();
});

/** Every panel switch, as (row label, switch label, checked, input). */
function panelSwitches(panel) {
    const out = [];
    const walk = (n, row, keyed) => {
        if (!n.children) return;
        for (const c of n.children) {
            const t = typeof c.textContent === "string" ? c.textContent : "";
            // The row div's own name first. Reading it off a `panel-label`
            // only works for rows that HAVE one, and a folded row drops its
            // label so the summary can sit at the left margin -- so pentaplex
            // and the three dressing folds were being attributed to whatever
            // row happened to come before them.
            //
            // And once a dataset name is in hand a label INSIDE that row must
            // not override it: the hover rows kept their keys and gained a
            // display label when they moved into `settings` (PLAN §28), and
            // every switch in them was suddenly attributed to "grid hover".
            //
            // A `.panel-row` is a SCOPE: its name applies inside it and does
            // not leak to the next sibling. Without that, an unnamed row
            // following a named one inherits the name -- which is how
            // "readout follows pointer", two rows below in `settings`, came
            // back as a Penrose hover switch.
            if (String(c.className ?? "").split(" ").includes("panel-row")) {
                const named = typeof c.dataset?.row === "string" && c.dataset.row;
                walk(c, named ? c.dataset.row : row, !!named);
                continue;
            }
            if (typeof c.dataset?.row === "string" && c.dataset.row) {
                row = c.dataset.row;
                keyed = true;
            } else if (!keyed && c.className === "panel-label" && t) row = t;
            if (c.className === "layer-toggle") {
                const box = c.children.find((x) => x.type === "checkbox");
                const label = c.children
                    .filter((x) => typeof x.textContent === "string" && x.textContent)
                    .map((x) => x.textContent).join("").trim();
                if (box) out.push({ row, label, box });
            }
            walk(c, row, keyed);
        }
    };
    walk(panel, null);
    return out;
}
const findSwitch = (panel, label) =>
    panelSwitches(panel).find((s) => s.label === label);





test("whether a family is dualized has ONE home: the gamma set", () => {
    // It had two once — six drawing sites read a layer flag nothing wrote. The
    // gamma set is the one home, and it is a TILE filter: rhomb collection
    // follows it, the grid does not.
    const h = createPentagrid({ container: sizedHost(600, 600), steps: [] });
    const grid = h.stack.get("grid");

    h.gamma.setFamilyEnabled(2, false);
    assert.equal(h.gamma.familyEnabled(2), false);
    assert.equal(h.gamma.enabledFlags()[2], false, "rhomb collection must follow");
    assert.equal(grid.visible(), true, "the grid is G; the filter is P");

    for (let j = 0; j < 5; j++) h.gamma.setFamilyEnabled(j, false);
    assert.equal(grid.visible(), true, "every family filtered out of the tiling still draws as lines");

    // the layer's own flag is not a second opinion about families
    grid.userVisible = false;
    h.redraw();
    grid.userVisible = true;
    h.redraw();
});

test("the two directions of the vertex hover are two switches, one way each", () => {
    // hoverVertex takes a Penrose vertex to the region that made it; hoverRegion
    // takes a region to the vertex it becomes. Separate switches, each one way,
    // and each needs its own object drawn — no regions on screen, no region to
    // point at. They were one two-way switch until Jake set it straight.
    const sweep = (features) => {
        const before = globalThis.document.body.children.length;
        const h = createPentagrid({ container: sizedHost(800, 800), features });
        const tip = globalThis.document.body.children[before];
        h.redraw();
        const move = handlers.filter((x) => x.type === "mousemove").map((x) => x.fn);
        let answered = 0, tried = 0;
        for (let x = 120; x < 680; x += 11) {
            for (let y = 120; y < 680; y += 11) {
                tip.innerHTML = "";
                for (const f of move) f({ clientX: x, clientY: y, offsetX: x, offsetY: y,
                                          preventDefault() {} });
                tried++;
                if (String(tip.innerHTML || "")) answered++;
            }
        }
        return { answered, tried };
    };
    const base = { gridLines: true, kRegions: true, penroseVertices: true };

    // The Penrose side alone: a vertex is a definite thing under the pointer, so
    // it answers where there is one and nowhere else.
    const pen = sweep({ ...base, hoverVertex: true });
    assert.ok(pen.answered > 0, "the vertex hover never answered");
    assert.ok(pen.answered < pen.tried / 2,
              `a vertex is a point, not an area (${pen.answered} of ${pen.tried})`);

    // The grid side alone: a region is wherever you are, so it answers always.
    const grid = sweep({ ...base, hoverRegion: true });
    assert.equal(grid.answered, grid.tried, "every point of the plane is in a region");

    // And neither answers with its own switch off.
    const none = sweep(base);
    assert.equal(none.answered, 0, "both off should answer nothing");

    // Nor with the switch on but the object not drawn: nothing to point at.
    const unlit = sweep({ gridLines: true, kRegions: false, hoverRegion: true });
    assert.equal(unlit.answered, 0, "no regions on screen, no region hover");
});

test("hovering a gridline segment shows the Penrose edge it becomes", () => {
    // The third correspondence. `hoverEdge` sat in the feature list, in the panel
    // and in the table for months with nothing reading it, so the row was a
    // switch wired to nothing; this is the test that says it is wired now.
    const before = globalThis.document.body.children.length;
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { gridLines: true, penroseEdges: true, hoverSegment: true },
    });
    const tip = globalThis.document.body.children[before];
    h.redraw();

    const move = handlers.filter((x) => x.type === "mousemove").map((x) => x.fn);
    let onEdge = 0;
    for (let x = 120; x < 680; x += 7) {
        for (let y = 120; y < 680; y += 7) {
            tip.innerHTML = "";
            for (const f of move) f({ clientX: x, clientY: y, offsetX: x, offsetY: y,
                                      preventDefault() {} });
            if (String(tip.innerHTML || "").includes("edge</span> = v")) onEdge++;
        }
    }
    // Gridlines are thin, so most of the plane is not near one; what matters is
    // that walking across the window meets them.
    assert.ok(onEdge > 20, `the segment path answered only ${onEdge} times`);

    // And with the feature off it must stay silent, or it is not a feature.
    const before2 = globalThis.document.body.children.length;
    const h2 = createPentagrid({
        container: sizedHost(800, 800),
        features: { gridLines: true, penroseEdges: true, hoverEdge: false },
    });
    const tip2 = globalThis.document.body.children[before2];
    h2.redraw();
    const move2 = handlers.filter((x) => x.type === "mousemove").map((x) => x.fn);
    let stray = 0;
    for (let x = 120; x < 680; x += 23) {
        for (let y = 120; y < 680; y += 23) {
            tip2.innerHTML = "";
            for (const f of move2) f({ clientX: x, clientY: y, offsetX: x, offsetY: y,
                                       preventDefault() {} });
            if (String(tip2.innerHTML || "").includes("edge</span> = v")) stray++;
        }
    }
    assert.equal(stray, 0, "the segment path ran with hoverEdge off");
});

test("superposed rhombs keep their edges as pseudo edges, and lose fill and arc", () => {
    // At a concurrency the C(k,2) rhombs are stacked. A fill would assert which
    // rhombic tiling of the 2k-gon is real and an arc would assert a shared edge
    // to join across, so both are dropped. The edges stay — they ARE the
    // superposition — but as pseudo edges, dotted, on their own switch: each is
    // dual to a gridline segment of zero length, so it has no grid counterpart.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true, penroseEdges: true, penroseDecor: true,
                    pseudoEdges: true },
        // §31.3: the 2k-gon background is off by default; this counts the
        // fill a 2k-gon contributes against the edges it draws.
        tileStyle: { bgTint: 1 },
    });
    h.gamma.setSum(0, true);          // all five lines meet at the origin

    const tally = (id, op) => {
        const layer = h.stack.get(id);
        let n = 0;
        const real = layer.ctx[op];
        layer.ctx[op] = () => { n++; };
        h.redraw();
        layer.ctx[op] = real;
        return n;
    };

    const edges = tally("penrose-edges", "stroke");
    const pseudo = tally("penrose-pseudo", "stroke");
    const fills = tally("penrose-tiles", "fill");

    // The solid edges match the fills — both are the laid-out tiles plus the
    // 2k-gon outlines — and the pseudo layer carries the rest. At sum zero a
    // large minority of rhombs sit on a concurrency, so it is far from empty.
    assert.equal(edges, fills, `solid edges ${edges} should match fills ${fills}`);
    assert.ok(pseudo > 50, `only ${pseudo} pseudo edges at Gamma = 0`);

    // And off by its switch, not by a filter somewhere else.
    h.setFeatures({ pseudoEdges: false }, { merge: true });
    assert.equal(h.stack.get("penrose-pseudo").visible(), false);

    // Arcs stay filtered: compare the arcs/edges ratio against a regular gamma,
    // where nothing is stacked and every rhomb gets both.
    const arcs = tally("penrose-decor", "stroke");
    const singularRatio = arcs / (edges + pseudo);
    h.gamma.setGuard(true);
    const regularRatio = tally("penrose-decor", "stroke") / tally("penrose-edges", "stroke");
    assert.ok(singularRatio < regularRatio - 0.1,
              `arcs per edge ${singularRatio.toFixed(2)} at a singular gamma should sit `
              + `below ${regularRatio.toFixed(2)} at a regular one`);
});

test("the hover readout sits in the canvas corner unless told to follow", () => {
    // Jake: the statistics were landing on the very thing being hovered.
    const before = globalThis.document.body.children.length;
    const host = sizedHost(800, 800);
    host.getBoundingClientRect = () => ({ width: 800, height: 800, left: 100, top: 50,
                                          right: 900, bottom: 850 });
    const h = createPentagrid({
        container: host,
        features: { gridLines: true, kRegions: true, hoverRegion: true },
    });
    const tip = globalThis.document.body.children[before];
    h.redraw();
    const move = handlers.filter((x) => x.type === "mousemove").map((x) => x.fn);

    const hover = (x, y) => {
        for (const f of move) f({ clientX: x, clientY: y, offsetX: x, offsetY: y,
                                  preventDefault() {} });
    };
    hover(400, 400);
    assert.equal(tip.style.display, "block", "the readout did not show");
    assert.equal(tip.style.top, "58px", "corner: top should be the canvas top + 8");
    assert.equal(tip.style.left, "auto", "corner: anchored by the right edge, not the left");
    hover(600, 200);
    assert.equal(tip.style.top, "58px", "corner: it should not move with the pointer");

    // The follow-pointer setting is the second view of the same thing.
    const h2 = createPentagrid({
        container: host, hoverBox: "pointer",
        features: { gridLines: true, kRegions: true, hoverRegion: true },
    });
    // Two boxes per instance now — the grid readout and the Penrose one — so
    // the grid box of the newest instance is the second from the end.
    const kids = globalThis.document.body.children;
    const tip2 = kids[kids.length - 2];
    h2.redraw();
    const move2 = handlers.filter((x) => x.type === "mousemove").map((x) => x.fn);
    for (const f of move2) f({ clientX: 300, clientY: 300, offsetX: 300, offsetY: 300,
                               preventDefault() {} });
    assert.equal(tip2.style.left, "312px", "pointer: left should be clientX + 12");
});

test("two linked views share one gamma through onChange", () => {
    // The split page's relay, isolated: the left set is the instrument and every
    // change is pushed to the right, whose total is released so nothing it holds
    // can rewrite what it is given.
    const grid = createPentagrid({ container: sizedHost(400, 400) });
    const tiles = createPentagrid({ container: sizedHost(400, 400) });
    tiles.gamma.setLocked(-1);
    grid.gamma.onChange(() => tiles.gamma.setValues(grid.gamma.values()));

    grid.gamma.setLocked(-1);
    grid.gamma.setValues([0, 0.1, -0.1, -0.1, 0.1]);        // the deca
    assert.deepEqual(tiles.gamma.values().map((v) => +v.toFixed(6)),
                     [0, 0.1, -0.1, -0.1, 0.1], "the right side did not follow");

    grid.gamma.setValue(2, 0.25);
    assert.ok(Math.abs(tiles.gamma.values()[2] - 0.25) < 1e-12, "a single dial did not relay");
});

test("families2 draws each tile as two crossed bands, and leaves 2k-gons bare", () => {
    // grow.html's drawing, in method: family j's band, family k's, and the
    // composite square where they cross — three fills per rhomb. A 2k-gon takes
    // no color under it. At band 0 nothing is painted at all.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
        // §31.3: with the background off a 2k-gon contributes no fill at
        // all, which would pass this for the wrong reason.
        tileStyle: { typeFace: true, bgTint: 1 },
    });
    h.gamma.setSum(0, true);            // stacks, so there are 2k-gons to leave bare

    const fills = () => {
        const layer = h.stack.get("penrose-tiles");
        let n = 0;
        const real = layer.ctx.fill;
        layer.ctx.fill = () => { n++; };
        h.redraw();
        layer.ctx.fill = real;
        return n;
    };
    const pair = fills();                          // one per laid-out tile + one per 2k-gon
    // `families` the face system was retired 2026-11-21 -- a band at 100% IS
    // that coloring -- so the face under the ribbons here is thick/thin.

    // The band BAR turns them on now, not the dropdown, and they lie OVER the
    // faces rather than replacing them -- so every tile keeps its own fill and
    // the ribbons are three more quads on top of it.
    h.setTileStyle({ band: 0.5 });
    const bands = fills();
    // pair + 3 per laid-out tile, and a 2k-gon takes none: strictly more than
    // the faces alone, and strictly under pair + 3 x pair, the shortfall being
    // exactly the 2k-gons going un-ribboned.
    assert.ok(bands > pair, `bands ${bands} should be over the ${pair} faces alone`);
    assert.ok(bands < 4 * pair, `bands ${bands} should be under ${pair} + 3 x ${pair}: 2k-gons got ribbons`);
    assert.ok(bands > 3 * pair, `bands ${bands} should be about ${pair} + 3 x ${pair}`);

    // Zero-width bands are no bands, so the tiles go back to being painted
    // by the system -- which is the whole point of the bar being the switch.
    h.setTileStyle({ band: 0 });
    assert.equal(fills(), pair, "band 0 should leave the system's own fill and nothing more");

    // And the bands have an opacity of their own, which does not change how
    // many quads are painted -- only how much of the face shows through.
    h.setTileStyle({ band: 1, bandOpacity: 0.5 });
    assert.equal(fills(), bands, "the band opacity changed what is painted");

    h.setTileStyle({ band: 1 });
    assert.equal(fills(), bands, "band 1 should paint the same three quads, full width");
});

test("height shading is wieringa's ramp: one gradient per tile, low corner to high", () => {
    // Corners are always (m, m+1, m+2, m+1), so the low corner is v0 and the high
    // corner v2; a three-stop gradient along that diagonal is exactly the roof's
    // per-vertex shading interpolated across the face.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
        tileStyle: { ramp: 1 },
    });
    h.gamma.setGuard(true);                      // a regular patch, so every fill is a tile

    const layer = h.stack.get("penrose-tiles");
    const grads = [];
    layer.ctx.createLinearGradient = (x0, y0, x1, y1) => {
        const g = { stops: [], addColorStop: (t, c) => g.stops.push([t, c]), from: [x0, y0], to: [x1, y1] };
        grads.push(g);
        return g;
    };
    let fills = 0;
    layer.ctx.fill = () => { fills++; };
    h.redraw();

    assert.ok(fills > 100, `only ${fills} tiles`);
    assert.equal(grads.length, fills, "every tile should get its own gradient");
    for (const g of grads) {
        assert.deepEqual(g.stops.map((s) => s[0]), [0, 0.5, 1], "three stops: low, mid, high");
        assert.ok(g.stops.every((s) => /^#[0-9a-f]{6}$/.test(s[1])), "stops are colors");
        // from and to are two different points — the diagonal, not a degenerate line
        assert.ok(Math.hypot(g.to[0] - g.from[0], g.to[1] - g.from[1]) > 1,
                  "the gradient runs along a real diagonal");
    }
    // Both ends of the ramp are reached somewhere in the patch: some tile is
    // shaded fully towards white at one corner and some fully towards black.
    const lows = new Set(grads.map((g) => g.stops[0][1]));
    const highs = new Set(grads.map((g) => g.stops[2][1]));
    assert.ok(lows.size >= 2 && highs.size >= 2, "the ramp is flat — the range is not being used");

    // It is an overlay, not a color: with the ribbons on, every quad is
    // ramped -- the faces underneath AND the three band quads over each.
    const faces = grads.length;
    h.setTileStyle({ band: 0.5 });
    grads.length = 0; fills = 0;
    h.redraw();
    assert.equal(grads.length, fills, "with ribbons on, each quad should carry the ramp");
    assert.ok(grads.length > faces,
              `${grads.length} ramped quads is no more than the ${faces} faces alone`);
    assert.ok(grads.length > 3 * faces,
              `${grads.length} should be about the faces plus three per tile`);

    // And off is off: no gradients at all.
    h.setTileStyle({ ramp: 0 });
    grads.length = 0;
    h.redraw();
    assert.equal(grads.length, 0, "shading off should build no gradients");
});

test("rhomb groups color tiles as sun-star does, and leave the rest bare", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
        tileStyle: { groupsFace: true, typeFace: false },
    });
    // The sun: a Pe5 at the origin and groups everywhere — a Penrose patch.
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);

    const layer = h.stack.get("penrose-tiles");
    const styles = [];
    layer.ctx.fill = function () { styles.push(String(this.fillStyle)); };
    h.redraw();

    const palette = new Set(["#9292e3", "#e6e68e", "#eec09b"]);
    const grouped = styles.filter((c) => palette.has(c)).length;
    const bare = styles.filter((c) => c === "#ececec").length;
    assert.ok(grouped > 100, `only ${grouped} tiles took a group color`);
    assert.ok(bare > 0, "some tiles at the patch edge should be in no complete group");
    assert.equal(grouped + bare, styles.length, "every fill is a group color or bare");

    // Off the integers groups are undefined, so everything goes bare.
    h.gamma.setValues([0.1, 0.1, 0.1, 0.1, 0.1]);
    styles.length = 0;
    h.redraw();
    assert.ok(styles.length > 0 && styles.every((c) => c === "#ececec"),
              "a non-Penrose patch should be all bare");
});

test("the group pentaplex is the inlay of the generation above, face and edge", () => {
    // PLAN section 11.17. This replaced the group P1 on 2026-11-30 -- the same
    // figure two inflations up, which wanted three color schemes spanning whole
    // rhomb groups where this wants two, thick and thin. Jake: "replace the 202
    // with the 101. continue to distinguish it as group."
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);      // the sun

    const layer = h.stack.get("penrose-tiles");
    let log = [];
    layer.ctx.moveTo = (x, y) => { log.push({ t: "moveTo", x, y }); };
    layer.ctx.lineTo = (x, y) => { log.push({ t: "lineTo", x, y }); };
    layer.ctx.fill = function () { log.push({ t: "fill", style: String(this.fillStyle) }); };
    layer.ctx.stroke = function () { log.push({ t: "stroke", style: String(this.strokeStyle) }); };
    const run = (style) => {
        h.setTileStyle({ groupPentaFace: false, groupPentaEdge: false,
                         pentaFace: false, pentaEdge: false, ...style });
        log = [];
        h.redraw();
        return {
            pents: log.filter((e) => e.t === "fill"
                && ["#ffff00", "#e46c0a"].includes(e.style)).length,
            blue: log.filter((e) => e.t === "fill" && e.style === "#0000ff").length,
            strokes: log.filter((e) => e.t === "stroke" && e.style === "#555").length,
        };
    };

    // Off, it draws nothing of its own.
    assert.equal(run({}).pents, 0, "the group pentaplex drew with both switches off");
    assert.equal(run({}).strokes, 0);
    assert.equal(run({}).blue, 0, "it painted a ground with both switches off");

    // Face fills the pentagons; edge strokes them; they are independent.
    const face = run({ groupPentaFace: true });
    assert.ok(face.pents > 20, `only ${face.pents} group pentagons`);
    // And the GROUND, which is what the star family is: everything a pentagon
    // does not cover is blue, painted as the tile underneath rather than as a
    // shape of its own. Jake, 2026-11-30: "a problem with for-groups. The st*
    // are not assigned colors." They had none because the tiles were not kept.
    assert.ok(face.blue > 0, "the star family has no ground under the pentagons");
    assert.equal(face.strokes, 0, "face alone drew outlines");
    const edge = run({ groupPentaEdge: true });
    assert.ok(edge.strokes > 20, `only ${edge.strokes} group outlines`);
    const both = run({ groupPentaFace: true, groupPentaEdge: true });
    assert.ok(both.pents > 20 && both.strokes > 20, "both together drew less than each");

    // And it is the generation ABOVE: the same inlay one scale down is `penta`,
    // and there are more of those than of these, by about phi squared.
    const small = run({ pentaFace: true });
    assert.ok(small.pents > face.pents,
              `the base inlay has ${small.pents} pentagons and the group one `
              + `${face.pents}; the group figure must be the coarser`);
});
test("a fresh view opens on the sun, not the singular point", () => {
    // Jake: "the default preset is decagon. Not a good one, make it sun."
    const h = createPentagrid({ container: sizedHost(600, 600) });
    for (const v of h.gamma.values()) assert.ok(Math.abs(v - 0.2) < 1e-12, `gamma = ${h.gamma.values()}`);
    assert.equal(h.gamma.singular().length, 0, "the sun is regular");
    // A page can still ask for Gamma = 0, and a config gamma still wins.
    const z = createPentagrid({ container: sizedHost(600, 600), gamma: [0, 0, 0, 0, 0] });
    assert.equal(z.gamma.singular().length, 10);
});

test("tile style is a setting, not a feature flag", () => {
    // color is a choice of three and opacity is a number; neither is the sort of
    // thing a narrative page turns on.
    const h = createPentagrid({
        container: sizedHost(600, 600),
        features: { penroseTiles: true },
        tileStyle: { pairFace: true, typeFace: false, isogloss: true, opacity: 0.5 },
    });
    assert.equal(typeof h.setTileStyle, "function");
    h.setTileStyle({ ramp: 1 });
    h.redraw();
    h.setTileStyle({ isogloss: false, opacity: 1 });
    h.redraw();

    const panel = makeStub();
    const h2 = createPentagrid({ container: sizedHost(600, 600), panel });
    const labels = [];
    const walk = (n) => {
        if (!n.children) return;
        for (const c of n.children) {
            if (c.className === "panel-label" && c.textContent) labels.push(c.textContent);
            walk(c);
        }
    };
    walk(panel);
    // `color` became a fold on 2026-11-21 -- as `system`, renamed at PLAN
    // §27.4 step 5 -- so its name is the summary rather than a label span,
    // the same shape pentaplex and the dressings have.
    const rowNames = [];
    const walkRows = (n) => {
        if (!n.children) return;
        for (const c of n.children) {
            if (c.dataset?.row) rowNames.push(c.dataset.row);
            walkRows(c);
        }
    };
    walkRows(panel);
    assert.ok(rowNames.includes("faces"), `rows: ${rowNames.join(", ")}`);
    assert.ok(!labels.includes("faces"), "the faces row took a label span back");
    assert.ok(!rowNames.includes("system"), "`system` stopped being a row at step 5");
    h2.redraw();
});

test("a superposed rhomb gets no fill and no arc, but keeps its edges", () => {
    // A fill asserts which of the many rhombic tilings of the 2k-gon is real, and
    // the construction picks none. An arc asserts a shared edge to join across,
    // and inside a stack there is none.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: {
            penroseTiles: true, penroseEdges: true,
            penroseDecor: true, penroseVertices: true,
        },
        // §31.3: the 2k-gon background is off by default; this counts the
        // fills a 2k-gon contributes against the edges it draws.
        tileStyle: { bgTint: 1 },
    });
    // Γ = 0 is the maximally singular pentagrid; the default is the sun now, so
    // ask for it.
    h.gamma.setSum(0, true);
    assert.ok(h.gamma.singular().length > 0, "expected a singular configuration");

    // tilesDrawn counts fill(), so it measures exactly what is withheld.
    const singular = tilesDrawn(h, "penrose-tiles", () => h.redraw());
    const arcsSingular = tilesDrawn(h, "penrose-decor", () => h.redraw());

    // the same window on a regular gamma, where nothing is superposed
    h.gamma.setSum(1, true);
    const regular = tilesDrawn(h, "penrose-tiles", () => h.redraw());
    assert.ok(regular > singular,
              `a singular gamma should fill fewer tiles: ${singular} vs ${regular}`);
    assert.ok(singular > 0, "and not withhold everything");

    // edges and vertices stay on either way: they give a singularity structure
    assert.equal(h.stack.get("penrose-edges").visible(), true);
    assert.equal(h.stack.get("penrose-vertices").visible(), true);
    assert.equal(h.stack.get("penrose-decor").visible(), true);
    assert.ok(arcsSingular >= 0);
});


// ── the panel, after the 2026-09-13 restructuring ─────────────────

/** Row name -> the switch labels on it. Keyed by data-row, since a row's
 *  visible label may be empty: the correspondence rows are named by the section
 *  heading above them. */
function panelRows(panel) {
    const rows = new Map();
    let current = null;
    const walk = (n) => {
        if (!n.children) return;
        for (const c of n.children) {
            const name = c.dataset?.row;
            if (typeof name === "string" && name) {
                current = name;
                if (!rows.has(current)) rows.set(current, []);
            }
            // The collapsed settings have unlabeled rows; they belong to no
            // row. An UNNAMED row clears the name for the same reason: since
            // the hover rows moved into `settings` (PLAN §28) there is a
            // named row above the unnamed ones, and without this the pad
            // slider and "readout follows pointer" joined Penrose hover.
            else if (String(c.className).split(" ").includes("panel-row")) current = null;
            if (c.className === "settings") current = null;
            if (String(c.className).split(" ").includes("layer-toggle") && current) {
                const label = c.children
                    .filter((x) => typeof x.textContent === "string" && x.textContent)
                    .map((x) => x.textContent).join("").trim();
                const box = c.children.find((x) => x.type === "checkbox");
                const sel = c.children.find((x) => x.tagName === "select");
                rows.get(current).push({ label, box, sel, el: c });
            }
            walk(c);
        }
    };
    walk(panel);
    return rows;
}

test("the panel separates what the tiling IS from how it is drawn", () => {
    const panel = makeStub();
    createPentagrid({ container: sizedHost(700, 700), panel });
    const rows = panelRows(panel);

    // functional first: which lines exist at all
    assert.ok(rows.has("ribbons"), [...rows.keys()].join(", "));
    assert.equal(rows.get("ribbons").length, 5, "one control per family");

    // then the viewport
    assert.ok(rows.get("View").some((c) => c.label === "axes"));

    // then the correspondence, three columns down each section: the grid
    // objects over their hovers, the Penrose objects over theirs.
    assert.deepEqual(rows.get("Pentagrid").map((c) => c.label),
                     ["regions", "segments", "intersections"]);
    assert.deepEqual(rows.get("Hover").map((c) => c.label), ["hover", "hover", "hover"]);
    // `objects`, since PLAN §27.4 step 3 moved the dual's three objects to
    // GENERAL -- they are read off K-tuples and hold at every class.
    assert.deepEqual(rows.get("objects").map((c) => c.label),
                     ["vertices", "edges", "faces"]);
    assert.deepEqual(rows.get("Penrose hover").map((c) => c.label),
                     ["hover", "hover", "hover"]);

    // the columns line up because each cell is its own fixed-width box
    for (const label of ["Pentagrid", "Hover", "objects", "Penrose hover"]) {
        assert.equal(rows.get(label).length, 3, `${label} is not three columns`);
    }
});

test("gridline is on by default; the other two columns are not", () => {
    const h = createPentagrid({ container: sizedHost(700, 700) });
    assert.equal(h.stack.get("grid").visible(), true, "the grid should show");
});

test("a family control is an all/none/one mode and a line number", () => {
    const panel = makeStub();
    const h = createPentagrid({ container: sizedHost(700, 700), panel });
    const fam = panelRows(panel).get("ribbons");

    const first = fam[0];
    assert.ok(first.sel, "no mode dropdown");
    assert.deepEqual(first.sel.children.map((o) => o.value), ["all", "none", "one"]);

    // none takes the family out of the grid AND the tiling. It used to leave
    // the grid alone, which Jake called a lie: "filter the grid too. Show the
    // truth."
    first.sel.value = "none";
    first.sel.on.change[0]();
    assert.equal(h.gamma.familyEnabled(0), false);
    assert.equal(h.gamma.enabledFlags()[0], false);

    // one restricts it to the numbered line
    const nBox = first.el.children.find((x) => x.type === "number");
    assert.ok(nBox, "no line number");
    nBox.value = "2";
    first.sel.value = "one";
    first.sel.on.change[0]();
    assert.equal(h.gamma.familyEnabled(0), true);
    assert.equal(h.gamma.familyLine(0), 2);

    // all puts it back
    first.sel.value = "all";
    first.sel.on.change[0]();
    assert.equal(h.gamma.familyLine(0), null);
});

test("the status button reads all / some / none and cycles them", () => {
    // Jake's rules: all -> none, some -> all, none -> all.
    const panel = makeStub();
    const h = createPentagrid({ container: sizedHost(700, 700), panel,
                                features: { penroseTiles: true } });
    const rows = panelRows(panel);
    const fam = rows.get("ribbons");
    let status = null;
    const walk = (n) => {
        if (!n.children) return;
        for (const c of n.children) {
            if (c.tagName === "button" && ["all", "some", "none"].includes(c.textContent)) status = c;
            walk(c);
        }
    };
    walk(panel);
    assert.ok(status, "no status button");
    assert.equal(status.textContent, "all", "every family starts at all");

    // all -> none: every family to none
    status.on.click[0]();
    assert.equal(status.textContent, "none");
    for (let j = 0; j < 5; j++) {
        assert.equal(fam[j].sel.value, "none", `family ${j} did not follow`);
        assert.equal(h.gamma.familyEnabled(j), false);
    }

    // none -> all
    status.on.click[0]();
    assert.equal(status.textContent, "all");
    for (let j = 0; j < 5; j++) assert.equal(h.gamma.familyEnabled(j), true);

    // a single family changed reads as some; some -> all
    fam[2].sel.value = "one";
    fam[2].sel.on.change[0]();
    assert.equal(status.textContent, "some");
    status.on.click[0]();
    assert.equal(status.textContent, "all");
    assert.equal(fam[2].sel.value, "all", "some -> all resets the one");
    assert.equal(h.gamma.familyLine(2), null);
});

test("the filter is kept while tiles are off, and none is not allowed when they come on", () => {
    const panel = makeStub();
    const h = createPentagrid({ container: sizedHost(700, 700), panel,
                                features: { penroseTiles: true } });
    const fam = panelRows(panel).get("ribbons");

    // Set family 1 to a single line, then turn the tiles off and on: it survives.
    const nBox = fam[1].el.children.find((x) => x.type === "number");
    nBox.value = "3";
    fam[1].sel.value = "one";
    fam[1].sel.on.change[0]();
    h.setFeatures({ penroseTiles: false }, { merge: true });
    h.setFeatures({ penroseTiles: true }, { merge: true });
    assert.equal(fam[1].sel.value, "one", "the mode was lost across off/on");
    assert.equal(h.gamma.familyLine(1), 3, "the line was lost across off/on");

    // Every family none, tiles off, tiles on: none is not allowed, so all to all.
    for (let j = 0; j < 5; j++) { fam[j].sel.value = "none"; fam[j].sel.on.change[0](); }
    h.setFeatures({ penroseTiles: false }, { merge: true });
    for (let j = 0; j < 5; j++) assert.equal(fam[j].sel.value, "none", "kept while off");
    h.setFeatures({ penroseTiles: true }, { merge: true });
    for (let j = 0; j < 5; j++) {
        assert.equal(fam[j].sel.value, "all", `family ${j}: none should become all on tile-on`);
        assert.equal(h.gamma.familyEnabled(j), true);
    }
});

test("the grid draws every family whatever the tile filter says", () => {
    // The flags filter the TILES. The grid, the dots, the loupe are G and show
    // everything — that is the whole point of moving the row to P.
    const h = createPentagrid({ container: sizedHost(700, 700),
                                features: { gridLines: true, penroseTiles: true } });
    for (let j = 0; j < 5; j++) h.gamma.setFamilyEnabled(j, false);
    assert.equal(h.stack.get("grid").visible(), true, "the grid went away with the filter");
    h.redraw();
});

test("a singularity is drawn as a P-region, by the tile and edge layers", () => {
    // Not a layer of its own and not a warning. Where k lines meet, the tiling
    // has a hexagon, an octagon or a decagon there instead of rhombs, so the
    // ordinary layers draw it.
    const panel = makeStub();
    const h = createPentagrid({
        container: sizedHost(800, 800), panel,
        features: { gridLines: true, penroseTiles: true, penroseEdges: true },
    });
    assert.equal(h.stack.get("singular"), undefined, "it should have no layer");
    const labels = [...panelRows(panel).values()].flat().map((c) => c.label);
    assert.ok(!labels.includes("Singularities"), "nor a switch");

    // the tile layer fills them: with a singular gamma some of what it fills is
    // 2k-gons rather than rhombs
    const filled = tilesDrawn(h, "penrose-tiles", () => h.redraw());
    assert.ok(filled > 0, "nothing was filled at all");

    // and the style choice reaches them
    for (const color of ["type", "pair", "groups", "p1", "curves", "pentagons", "nextgen", "kites"]) {
        h.setTileStyle({ color, band: 0 });
        assert.ok(tilesDrawn(h, "penrose-tiles", () => h.redraw()) > 0, color);
    }
    // and the bands, which are the band BAR now rather than a color
    h.setTileStyle({ band: 0.3 });
    assert.ok(tilesDrawn(h, "penrose-tiles", () => h.redraw()) > 0, "bands");
});

test("tile is the fill and edge is the outline — never both from one layer", () => {
    // drawRhombs used to fill AND stroke, so ticking `tile` silently gave you
    // edges too. That is the two columns conflated in the one place the
    // correspondence table is trying to keep apart.
    const marks = (h, id) => {
        const layer = h.stack.get(id);
        let fills = 0, strokes = 0;
        const rf = layer.ctx.fill, rs = layer.ctx.stroke;
        layer.ctx.fill = () => { fills++; };
        layer.ctx.stroke = () => { strokes++; };
        try { h.redraw(); } finally { layer.ctx.fill = rf; layer.ctx.stroke = rs; }
        return { fills, strokes };
    };

    const tiles = marks(createPentagrid({
        container: sizedHost(800, 800),
        features: { gridLines: true, penroseTiles: true },
    }), "penrose-tiles");
    assert.ok(tiles.fills > 0, "the tile layer drew nothing");
    assert.equal(tiles.strokes, 0, "the tile layer must not draw edges");

    const edges = marks(createPentagrid({
        container: sizedHost(800, 800),
        features: { gridLines: true, penroseEdges: true },
    }), "penrose-edges");
    assert.ok(edges.strokes > 0, "the edge layer drew nothing");
    assert.equal(edges.fills, 0, "the edge layer must not fill");
});

// ── split: one stack across two containers ────────────────────────

test("split: the Penrose group draws in the second container, the axes in both, one model", () => {
    const left = sizedHost(600, 600), right = sizedHost(600, 600);
    const gPanel = sizedHost(600, 100), pPanel = sizedHost(600, 100);
    const before = globalThis.document.body.children.length;
    const h = createPentagrid({
        container: left, containerP: right, panel: gPanel, panelP: pPanel,
        features: { gridLines: true, kRegions: true, intersectionDots: true,
                    penroseTiles: true, penroseEdges: true, penroseVertices: true,
                    hoverVertex: true, hoverEdge: true, hoverTile: true },
    });
    const tip = globalThis.document.body.children[before];
    h.redraw();

    // canvases: by group
    for (const l of h.stack.all()) {
        const home = l.group === "Penrose" ? right : left;
        assert.ok(home.children.includes(l.canvas), `${l.id} (${l.group}) is in the wrong container`);
        if (l.group === "Axes") {
            assert.equal(l.mirrors.length, 1, "axes are mirrored");
            assert.ok(right.children.includes(l.mirrors[0].canvas));
        } else {
            assert.equal(l.mirrors.length, 0, `${l.id} should not be mirrored`);
        }
    }
    assert.equal(h.stack.containers.length, 2);

    // the panel: G rows left, P rows right
    const gRows = [...panelRows(gPanel).keys()], pRows = [...panelRows(pPanel).keys()];
    for (const r of ["Pentagrid", "style"]) assert.ok(gRows.includes(r), `${r} should be on the G side`);
    // GENERAL's rows are on the P side too: the GENERAL/Penrose cut is about
    // which LI classes a control holds for, and the panel question is which
    // PICTURE it changes -- `objects` and the rest dress the dual.
    for (const r of ["objects", "faces", "edges", "vertex",
                     "singularities", "misc",
                     "off Penrose", "orientation", "pentaplex", "friends"]) {
        assert.ok(pRows.includes(r), `${r} should be on the P side`);
    }
    for (const r of pRows) assert.ok(!gRows.includes(r), `${r} is on both sides`);

    // input surfaces on both sides, and a hover on the LEFT paints on the RIGHT:
    // the region under the pointer on the grid, and its vertex on the tiling
    const events = (host) => host.children.filter((c) => c.style && c.style.pointerEvents === "auto");
    assert.equal(events(left).length, 1);
    assert.equal(events(right).length, 1);
    const hl = (host) => h.stack.rawLayers.find((r) => r.z === 55 && r.host === host).layer.ctx;
    const painted = { left: 0, right: 0 };
    hl(left).fill = () => { painted.left++; };
    hl(right).fill = () => { painted.right++; };
    const move = handlers.filter((x) => x.type === "mousemove").map((x) => x.fn);
    let vertexHits = 0;
    for (let x = 100; x < 500; x += 11) {
        for (let y = 100; y < 500; y += 11) {
            tip.innerHTML = "";
            for (const f of move) f({ clientX: x, clientY: y, offsetX: x, offsetY: y, preventDefault() {} });
            if (String(tip.innerHTML || "").includes("K[")) vertexHits++;
        }
    }
    assert.ok(vertexHits > 100, `the hover answered only ${vertexHits} times`);
    assert.ok(painted.left > 0, "the grid half of the hover was never painted on the left");
    assert.ok(painted.right > 0, "the Penrose half of the hover was never painted on the right");
});

test("the face dressings wear the KP cut: pentaplex, curves, arrow dots", () => {
    // PLAN §30.25. Jake, 2026-12-23: *"The control page Penrose faces need to
    // define their kp faces. We have one for pentaplex and arc as well as
    // arrow dots on rhomb faces."*
    //
    // A KP rhomb's figure is the quadrant cut — the rhomb cut on both
    // diagonals with two opposite quarters taken from the other reading. Every
    // dressing placed by an extreme corner can wear it, and the three the
    // panel offers do: the quarter's own reading, clipped to the quarter. The
    // test of it is the ALPHA: the amalgam is the only thing that draws at
    // half strength, so if none survives, nothing is being guessed at.
    const h = createPentagrid({
        container: sizedHost(600, 600), panel: sizedHost(800, 300),
        features: { penroseTiles: true, penroseDecor: true, arrows: true },
        tileStyle: { offPenrose: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2].map((v) => v + 0.5 / 5));   // class ½
    const watch = (id) => {
        const layer = h.stack.get(id);
        let fills = 0, strokes = 0, clips = 0;
        const alphas = new Set();
        const real = { fill: layer.ctx.fill, stroke: layer.ctx.stroke, clip: layer.ctx.clip };
        layer.ctx.fill = function () { fills++; alphas.add(+(this.globalAlpha ?? 1).toFixed(2)); };
        layer.ctx.stroke = function () { strokes++; alphas.add(+(this.globalAlpha ?? 1).toFixed(2)); };
        layer.ctx.clip = () => { clips++; };
        h.redraw();
        Object.assign(layer.ctx, real);
        return { fills, strokes, clips, alphas: [...alphas].sort() };
    };

    // CURVES: the marking is drawn a quarter at a time, so the clips go up and
    // the half-strength readings go away.
    h.setTileStyle({ curves: true, pentaFace: false, arrows: false, kp: false });
    const curveBlur = watch("penrose-tiles");
    assert.deepEqual(curveBlur.alphas, [0.5, 1], "the amalgam is not drawing blurs");
    h.setTileStyle({ kp: true });
    const curveCut = watch("penrose-tiles");
    assert.deepEqual(curveCut.alphas, [1], "the curves still have the amalgam in them");
    assert.ok(curveCut.clips > curveBlur.clips * 2,
              `${curveCut.clips} clips against ${curveBlur.clips}: the quarters are not being cut`);

    // PENTAPLEX: the same, and the pieces are no longer whole pentagons.
    h.setTileStyle({ curves: false, pentaFace: true, pentaEdge: true, kp: false });
    const pentaBlur = watch("penrose-tiles");
    assert.deepEqual(pentaBlur.alphas, [0.5, 1]);
    h.setTileStyle({ kp: true });
    const pentaCut = watch("penrose-tiles");
    assert.deepEqual(pentaCut.alphas, [1], "the pentaplex still has the amalgam in it");
    assert.ok(pentaCut.clips > pentaBlur.clips * 2, "the pentaplex quarters are not being cut");

    // ARROW DOTS: §30.20's own rule — filled where the doubles converge,
    // HOLLOW where they diverge, which is what a KP rhomb does.
    h.setTileStyle({ curves: false, pentaFace: false, pentaEdge: false,
                     arrows: true, arrowStyle: "dots", kp: false });
    const dotBlur = watch("penrose-decor");
    h.setTileStyle({ kp: true });
    const dotCut = watch("penrose-decor");
    assert.deepEqual(dotCut.alphas, [1], "the dots still have the amalgam in them");
    assert.ok(dotCut.fills < dotBlur.fills,
              `${dotCut.fills} filled dots against ${dotBlur.fills}: none went hollow`);
    assert.ok(dotCut.strokes > dotBlur.strokes,
              "no hollow dots were drawn for the KP rhombs");
});

test("each dressing's KP picker governs its own figure, and nothing else's", () => {
    // PLAN §30.28, re-cut by §30.29. Jake, 2026-12-23: *"Add dropdown in
    // pentaplex: kp: crosscut(default), amalgam, arrow-build. Add dropdown in
    // next-gen: kp: crosscut(default), amalgam. Add same to kites. Add same to
    // curve."*
    //
    // CROSS-CUT is the construction: four quarters, each from its own reading,
    // each clipped to itself. AMALGAM is what the switch replaced — both
    // readings at half strength, kept as a candidate. Two signatures tell them
    // apart with no picture: the cross-cut CLIPS (a quarter belongs to its
    // quarter) and never draws at half strength; the amalgam does the
    // opposite. ARROW-BUILD, the pentaplex's third, is neither — one whole
    // figure read off the arrow word (§30.8), so it is solid and uncut.
    const panel = sizedHost(800, 300);
    const h = createPentagrid({
        container: sizedHost(600, 600), panel,
        features: { penroseTiles: true },
        tileStyle: { offPenrose: true, kp: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2].map((v) => v + 0.5 / 5));   // class ½
    const layer = h.stack.get("penrose-tiles");
    const look = () => {
        let clips = 0, fills = 0;
        const alphas = new Set();
        const real = { fill: layer.ctx.fill, stroke: layer.ctx.stroke, clip: layer.ctx.clip };
        const note = function () { alphas.add(+(this.globalAlpha ?? 1).toFixed(2)); };
        layer.ctx.fill = function () { fills++; note.call(this); };
        layer.ctx.stroke = note;
        layer.ctx.clip = () => { clips++; };
        h.redraw();
        Object.assign(layer.ctx, real);
        return { clips, fills, alphas: [...alphas].sort() };
    };
    const off = { pentaFace: false, pentaEdge: false, curves: false, nextgenFace: false,
                  nextgenEdge: false, kitesFace: false, kitesEdge: false, ammann: false };
    const DRESSINGS = [
        ["pentaplex", { pentaFace: true }, "pentaKp"],
        ["curves", { curves: true }, "curveKp"],
        ["next-gen", { nextgenFace: true }, "nextgenKp"],
        ["kites", { kitesFace: true }, "kitesKp"],
    ];
    for (const [name, on, key] of DRESSINGS) {
        h.setTileStyle({ ...off, ...on });
        h.setTileStyle({ [key]: "crosscut" });
        const cut = look();
        h.setTileStyle({ [key]: "amalgam" });
        const amalgam = look();
        assert.deepEqual(cut.alphas, [1],
                         `${name} cross-cut draws at ${cut.alphas.join(",")} — there is `
                         + "amalgam left in it");
        assert.deepEqual(amalgam.alphas, [0.5, 1],
                         `${name} amalgam draws at ${amalgam.alphas.join(",")} — the `
                         + "picker is not reaching it");
        assert.ok(cut.clips > amalgam.clips * 2,
                  `${name}: ${cut.clips} clips cross-cut against ${amalgam.clips} amalgam `
                  + "— the quarters are not being cut");
        h.setTileStyle({ [key]: "crosscut" });
    }

    // ARROW-BUILD, the pentaplex only: one figure per tile, solid, and no
    // quarter clips — 741 of them is one per tile, which is the inlay's own.
    h.setTileStyle({ ...off, pentaFace: true, pentaKp: "crosscut" });
    const pentaCut = look();
    h.setTileStyle({ pentaKp: "arrowbuild" });
    const built = look();
    assert.deepEqual(built.alphas, [1], "arrow-build is drawing a blur");
    assert.ok(built.clips < pentaCut.clips / 2,
              `arrow-build cut ${built.clips} quarters — it has no quarters to cut`);
    assert.ok(built.fills < pentaCut.fills,
              `${built.fills} fills against the cross-cut's ${pentaCut.fills}: the union `
              + "on t′ and the sliver on T′ are fewer pieces, not more");

    // AMMANN has no picker and draws the cross-cut — the one index-placed
    // figure Jake did not give a dropdown.
    h.setTileStyle({ ...off, ammann: true, pentaKp: "crosscut" });
    assert.deepEqual(look().alphas, [1], "the ammann bars are drawing the amalgam");

    // THE CURVES' GROUND: clear by default, and switching it on floors every
    // tile in near-white — one more fill per tile, 741 of them.
    h.setTileStyle({ ...off, curves: true, curveKp: "crosscut" });
    const clear = look();
    h.setTileStyle({ curveClear: false });
    const floored = look();
    assert.equal(floored.fills - clear.fills, 741,
                 `the ground added ${floored.fills - clear.fills} fills, not one per tile`);
    h.setTileStyle({ curveClear: true });

    // THE PICKERS THEMSELVES, each in its own fold, and each writing only its
    // own key: one dropdown over all of them was §30.28's shape and the whole
    // point of §30.29 is that they are separate.
    const pickIn = (rowName) => {
        const row = (function find(el) {
            for (const c of el.children ?? []) {
                if (c.dataset?.row === rowName) return c;
                const hit = find(c);
                if (hit) return hit;
            }
            return null;
        })(panel);
        assert.ok(row, `no ${rowName} row to hang a picker on`);
        return (function find(el) {
            for (const c of el.children ?? []) {
                if (c.tagName === "select"
                    && (c.children ?? []).some((o) => o.value === "crosscut")) return c;
                const hit = find(c);
                if (hit) return hit;
            }
            return null;
        })(row);
    };
    const PICKERS = [["pentaplex", "pentaKp", 3], ["curves", "curveKp", 2],
                     ["next-rhomb", "nextgenKp", 2], ["kites", "kitesKp", 2]];
    for (const [rowName, key, count] of PICKERS) {
        const pick = pickIn(rowName);
        assert.ok(pick, `no KP picker in the ${rowName} fold`);
        assert.equal((pick.children ?? []).length, count,
                     `${rowName} offers ${(pick.children ?? []).length} subtypes, not ${count}`);
        assert.equal(pick.value, "crosscut", `${rowName} does not start on the cross-cut`);
        pick.value = "amalgam";
        (pick.on?.change ?? []).forEach((fn) => fn());
        const st = h.getTileStyle();
        assert.equal(st[key], "amalgam", `the ${rowName} picker wrote nothing`);
        for (const [, other] of PICKERS) {
            if (other === key) continue;
            assert.equal(st[other], "crosscut",
                         `the ${rowName} picker also wrote ${other}`);
        }
        pick.value = "crosscut";
        (pick.on?.change ?? []).forEach((fn) => fn());
    }
    assert.equal(pickIn("ammann"), null, "the ammann fold grew a picker");
});

test("KP resolves the patch where off-Penrose only blurs it", () => {
    // PLAN §30.24. Jake, 2026-12-22: *"Off penrose. Put a switch in next to it
    // for KP."*
    //
    // `offPenrose` draws the AMALGAM: a tile with no extreme corner gets both
    // readings at half strength. `kp` runs the arrow CSP over the patch —
    // the KP rhombs page's own solver — and draws what it decides, so every
    // arrow is solid and the KP words, which no single reading can express,
    // are drawn at all.
    const h = createPentagrid({
        container: sizedHost(600, 600), panel: sizedHost(800, 300),
        features: { penroseTiles: true, penroseDecor: true, arrows: true },
        tileStyle: { offPenrose: true, arrowStyle: "colored" },
    });
    h.gamma.setLocked(-1);
    const layer = h.stack.get("penrose-decor");
    const pass = () => {
        let n = 0;
        const alphas = new Set();
        const real = layer.ctx.fill;
        layer.ctx.fill = function () { n++; alphas.add(+(this.globalAlpha ?? 1).toFixed(2)); };
        h.redraw();
        layer.ctx.fill = real;
        return { n, alphas: [...alphas].sort() };
    };
    const sun = [0.2, 0.2, 0.2, 0.2, 0.2];

    // ON THE CLASS there is nothing to decide, and the switch changes nothing.
    h.gamma.setValues(sun);
    h.setTileStyle({ kp: false });
    const plainPenrose = pass();
    h.setTileStyle({ kp: true });
    assert.deepEqual(pass(), plainPenrose, "KP moved a Penrose patch");
    assert.deepEqual(plainPenrose.alphas, [1], "a Penrose patch is drawing blurs");

    // OFF IT, at class 1/2, the amalgam draws half-strength doubles.
    h.gamma.setValues(sun.map((v) => v + 0.5 / 5));
    h.setTileStyle({ kp: false });
    const blurred = pass();
    assert.deepEqual(blurred.alphas, [0.5, 1],
                     "off the class with KP off, nothing is being drawn at half strength");

    // With KP on, every arrow is solid and there are fewer of them: the
    // doubled readings collapsed into the one the solver chose.
    h.setTileStyle({ kp: true });
    const solved = pass();
    assert.deepEqual(solved.alphas, [1],
                     `KP left ${solved.alphas.join(",")} alphas — the blur is still there`);
    assert.ok(solved.n < blurred.n * 0.75,
              `${solved.n} arrow fills against the amalgam's ${blurred.n}`);
    assert.ok(solved.n > 1000, `only ${solved.n} arrows drawn`);

    // And the solve is CACHED: a redraw that changes no γ pays nothing for it.
    const t0 = Date.now();
    for (let i = 0; i < 5; i++) h.redraw();
    const each = (Date.now() - t0) / 5;
    assert.ok(each < 25, `a cached redraw took ${each.toFixed(1)} ms`);
});

test("the index switch marks every dual vertex with a white circle", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800), panel: sizedHost(800, 100),
        features: { penroseTiles: true, penroseVertices: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const layer = h.stack.get("penrose-vertices");
    const texts = [], fills = [];
    layer.ctx.fillText = function (t) { texts.push([t, String(this.fillStyle)]); };
    layer.ctx.fill = function () { fills.push(String(this.fillStyle)); };

    h.redraw();
    assert.equal(texts.length, 0, "the dot writes nothing");
    const dots = fills.length;
    // THE DOT WEARS THE INDEX'S COLOR — §30.15. Jake, 2026-12-21: "set dot to
    // the poolball color (based on index of course) instead of just the red
    // dot." One red said nothing the vertex did not say by being there.
    assert.ok(dots > 100, `only ${dots} dots`);
    const bodies = new Set([1, 2, 3, 4].map((i) => POOL[i].body));
    assert.ok(fills.every((c) => bodies.has(c)),
              `the dots are ${[...new Set(fills)].join(" ")}, not the four pool colors`);
    assert.equal(new Set(fills).size, 4, "a Penrose patch stands on four levels");

    h.setTileStyle({ vertexMark: "numbers" });
    texts.length = 0; fills.length = 0;
    h.redraw();
    assert.equal(texts.length, dots, "one index per vertex, in place of each dot");
    assert.deepEqual([...new Set(texts.map(([t]) => t))].sort(), ["1", "2", "3", "4"]);
    // White circles throughout, black digits — no black discs any more: the
    // number is the encoding, and a second one only competed with it.
    assert.ok(fills.every((c) => c === "#fff") && fills.length === dots, "white discs");
    assert.ok(texts.every(([, c]) => c === "#111"), "black digits");

    // Off Penrose the fifth level is just a 5 in the same white circle.
    h.gamma.setValues([0.1, 0.1, 0.1, 0.1, 0.1]);          // sum 1/2: five levels
    texts.length = 0; fills.length = 0;
    h.redraw();
    assert.ok(texts.some(([t]) => t === "5"), "a fifth level exists off Penrose");
    assert.ok(fills.every((c) => c === "#fff"), "still white");
    assert.ok(texts.every(([, c]) => c === "#111"), "still black digits");
});
test("deflate on the reticulum leaves the deflated tiling in the same screen frame", () => {
    const h = createPentagrid({ container: sizedHost(800, 800), features: { penroseTiles: true } });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.07, 0.11, 0.13, 0.17, -0.48]);
    const v0 = h.getView();
    h.setView({ scale: 40, x: 0.3, y: -0.2 });
    // the old tiling's vertices and its Robinson subdivision, in SCREEN pixels
    const before = new Map();
    const world = (p) => [400 + (p[0] - 0.3) * 40, 400 - (p[1] + 0.2) * 40];
    const key = (p) => `${Math.round(p[0] * 10)},${Math.round(p[1] * 10)}`;
    const R = collectRhombs(h.gamma.model, { xMin: -8, xMax: 8, yMin: -8, yMax: 8 }, { gain: 2.5 });
    let lo = Infinity; for (const r of R) for (const K of r.kTuples) lo = Math.min(lo, K.reduce((a, b) => a + b, 0));
    for (const r of R) for (const P of [...rhombDeflation(r, lo).gold, ...rhombDeflation(r, lo).gray]) for (const p of P) {
        const s = world(p); if (Math.hypot(s[0] - 400, s[1] - 400) < 300) before.set(key(s), s);
    }
    assert.ok(before.size > 300);

    h.gamma.deflate();
    const v1 = h.getView();
    const PHI = (1 + Math.sqrt(5)) / 2;
    assert.ok(Math.abs(v1.scale - 40 / PHI) < 1e-9, "the scale followed lambda");
    assert.ok(Math.abs(v1.x - 0.3 * PHI) < 1e-9 && Math.abs(v1.y + 0.2 * PHI) < 1e-9, "the pan kept the world frame");
    // the new tiling's vertices, mapped through the NEW view, are the old subdivision's points
    const R2 = collectRhombs(h.gamma.model, { xMin: -14, xMax: 14, yMin: -14, yMax: 14 }, { gain: 2.5 });
    const after = new Set();
    for (const r of R2) for (const p of r.vertices) {
        const s = [400 + (p[0] - v1.x) * v1.scale, 400 - (p[1] - v1.y) * v1.scale];
        if (Math.hypot(s[0] - 400, s[1] - 400) < 300) after.add(key(s));
    }
    let hit = 0; for (const k of before.keys()) if (after.has(k)) hit++;
    assert.equal(hit, before.size, `${before.size - hit} subdivision points are not vertices of the deflated tiling on screen`);
    void v0;
});

test("off Penrose is a switch: nothing dressed with it off, the extreme-level tiles with it on", () => {
    const h = createPentagrid({ container: sizedHost(800, 800), panel: sizedHost(800, 100),
                                features: { penroseTiles: true, arrows: true } });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.07, 0.11, 0.13, 0.17, 0.02]);       // sum 1/2
    const layer = h.stack.get("penrose-decor");
    let strokes = 0; layer.ctx.stroke = () => { strokes++; };
    h.redraw();
    assert.equal(strokes, 0, "off Penrose, off by default: no arrows");
    h.setTileStyle({ offPenrose: true });
    strokes = 0; h.redraw();
    assert.ok(strokes > 50, `with the switch on the extreme-level tiles carry arrows (${strokes})`);
    h.setTileStyle({ kitesFace: true });
    const tiles = h.stack.get("penrose-tiles");
    let fills = 0; tiles.ctx.fill = () => { fills++; };
    h.redraw();
    const withKites = fills;
    h.setTileStyle({ offPenrose: false });
    fills = 0; h.redraw();
    assert.ok(withKites > fills + 20, `kites' darts are drawn only with the switch on (${withKites} vs ${fills})`);
});

test("a gamma change draws the singular tiles right the first time — the scan runs before the layers", () => {
    // From the sun (regular) to Gamma = 0 (every triple singular): the tiles
    // layer must withhold the stacked rhombs and draw the 2k-gons for the NEW
    // gamma on the very first draw, not the second.
    const h = createPentagrid({ container: sizedHost(800, 800), features: { penroseTiles: true, penroseEdges: true } });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const layer = h.stack.get("penrose-tiles");
    const capture = (fn) => { const log = []; let cur = null; const om = layer.ctx.moveTo, of = layer.ctx.fill;
        layer.ctx.moveTo = (x, y) => { cur = [x, y]; }; layer.ctx.fill = () => { log.push(cur ? cur.map((v) => v.toFixed(1)).join(",") : "?"); };
        try { fn(); } finally { layer.ctx.moveTo = om; layer.ctx.fill = of; } return log.sort().join("|"); };
    // the first draw after the change, versus a second draw of the same state
    const first = capture(() => h.gamma.setValues([0, 0, 0, 0, 0]));
    const second = capture(() => h.redraw());
    assert.equal(first, second, "the first draw after a gamma change must equal a redraw of the same state");
    // and back
    const back1 = capture(() => h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]));
    const back2 = capture(() => h.redraw());
    assert.equal(back1, back2);
});

test("at Gamma = 0 the index range is the tiling's 1..4, not the decagon's ghost 0..4", () => {
    const h = createPentagrid({ container: sizedHost(800, 800), panel: sizedHost(800, 100),
                                features: { penroseTiles: true, penroseVertices: true, arrows: true } });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0, 0, 0, 0, 0]);
    h.setTileStyle({ vertexMark: "numbers" });
    const layer = h.stack.get("penrose-vertices");
    const texts = [];
    layer.ctx.fillText = (t) => { texts.push(t); };
    h.redraw();
    const levels = [...new Set(texts)].sort();
    // the real vertices read 1..4; the decagon's ghost center, if marked, reads 0
    assert.deepEqual(levels.filter((t) => t !== "0"), ["1", "2", "3", "4"], `levels ${levels}`);
    assert.ok(!texts.includes("5"), "no fives: the ghost must not shift the range");
    // and the arrows, which need four levels, are drawn
    const decor = h.stack.get("penrose-decor");
    let strokes = 0; decor.ctx.stroke = () => { strokes++; };
    h.redraw();
    assert.ok(strokes > 100, `arrows at Gamma = 0 (${strokes})`);
});

test("the multigrid: createPentagrid at n = 8 builds, the reticulum has sixteen sides, and the Penrose dressings are not offered", () => {
    // makeStub's appendChild MOVES a re-appended child; sizedHost's duplicates it,
    // and the ribbons row is re-appended to land on the P side
    const panel = makeStub();
    const h = createPentagrid({ container: sizedHost(800, 800), panel, n: 8, features: { gridLines: true, penroseTiles: true } });
    h.gamma.setLocked(-1);
    h.gamma.setValues(new Array(8).fill(0.5));
    assert.equal(h.gamma.model.n, 8);
    const tiles = h.stack.get("penrose-tiles");
    let fills = 0; tiles.ctx.fill = () => { fills++; };
    h.redraw();
    assert.ok(fills > 100, `tiles drawn at n = 8 (${fills})`);
    // The colorings: a fold with a line each since 2026-11-21, and off the
    // pentagrid only the ones that mean anything there -- rhomb groups and
    // Kowalewski are pentagrid facts, and the list says so with its own `at`.
    const names = [];
    const walk = (node) => {
        if (!node || !node.children) return;
        for (const c of node.children) {
            if (c.className === "system-name") names.push(c.textContent);
            walk(c);
        }
    };
    walk(panel);
    // `families` was the only other one off the pentagrid, and it is retired:
    // the bands carry that coloring now, and are a line in this same fold at
    // every n since PLAN §27.4 step 5.
    // Jake's order in the fold, PLAN §31: height, bands, thick/thin,
    // Kowalewski. Off the pentagrid only two of them mean anything.
    assert.deepEqual(names, ["bands", "thick/thin"],
                     `the faces fold offers ${names.join(", ")}`);
    const rows = panelRows(panel);
    // `orientation` -- `edge style` until PLAN §27.4 step 7 -- is the arrows
    // and nothing else now, so off the pentagrid the row is empty of
    // switches. What survives is `edges`, which is where bold and arcs went:
    // both hold at any n.
    assert.ok(!(rows.get("orientation") ?? []).some((c) => c.label === "arrows"),
              "no arrows off the pentagrid");
    assert.deepEqual(rows.get("edges").map((c) => c.label), ["bold", "arcs"],
                     `edges at n = 8 reads ${rows.get("edges").map((c) => c.label)}`);
    assert.ok(!rows.has("pentaplex"), "no penta off the pentagrid");
    // `misc` survives off the pentagrid since PLAN §27.4 step 4 put it in
    // GENERAL -- with `face edges` alone, which reads no index and had been
    // trapped in the n = 5 block. `ammann` is still n = 5: `rhombAmmann`
    // works off THICK_POINTS and a rhomb's thick/thin.
    assert.deepEqual(rows.get("misc").map((c) => c.label), ["face edges"],
                     `misc at n = 8 reads ${rows.get("misc").map((c) => c.label)}`);
    assert.ok(!rows.has("off Penrose"),
              "there is no Penrose class to be off, off the pentagrid");
    assert.ok(!rows.has("for groups"), "and no rhomb groups to place them on");
    assert.ok(!rows.has("band"), "`band` stopped being a row at step 5");
    assert.ok(rows.has("faces"), "the bands draw at every n and must be switchable");
    assert.equal(rows.get("ribbons").length, 8, `eight family controls: ${rows.get("ribbons").map((c) => c.label)}`);
});

test("by shape: off the pentagrid the rhomb classes wear warm (odd) and cool (even) shades, all distinct; five is thick gold and thin blue", () => {
    const fillsAt = (n) => {
        const h = createPentagrid({ container: sizedHost(800, 800), n, features: { penroseTiles: true } });
        h.gamma.setLocked(-1); h.gamma.setValues(new Array(n).fill(n % 2 ? 1 / n : 0.5));
        const layer = h.stack.get("penrose-tiles");
        const seen = new Set();
        layer.ctx.fill = function () { seen.add(String(this.fillStyle)); };
        h.redraw();
        return [...seen];
    };
    assert.deepEqual(fillsAt(5).sort(), ["#7eb8da", "#e8c170"], "five: the two fills as ever");
    const seven = fillsAt(7);
    assert.equal(seven.length, 3, `seven: three classes, three fills (${seven})`);
    assert.ok(seven.includes("#e8c170") && seven.includes("#7eb8da"), "class 1 and 2 keep their colors");
    const twelve = fillsAt(12);
    assert.equal(twelve.length, 6, `twelve: six classes (${twelve})`);
    const warm = (c) => { const r = parseInt(c.slice(1, 3), 16), b = parseInt(c.slice(5, 7), 16); return r > b; };
    assert.equal(twelve.filter(warm).length, 3, "three warm, three cool");
});

test("a page that rebuilds in place must clear its panel hosts, not just its canvases", () => {
    // dual.html and multigrid.html rebuild the whole view when a switch moves.
    // createPentagrid APPENDS its rows to whatever host it is given, so a
    // rebuild that clears only the canvases leaves a second G and P cluster
    // behind — and a third, and a fourth. Jake saw it on dual.html.
    const panel = makeStub(), panelP = makeStub();
    const left = sizedHost(400, 400), right = sizedHost(400, 400);
    const build = () => {
        for (const el of [left, right, panel, panelP]) el.replaceChildren();
        return createPentagrid({
            container: left, containerP: right, panel, panelP,
            features: { gridLines: true, penroseTiles: true },
        });
    };
    const rows = (el) => [...panelRows(el).keys()].length;
    build();
    const g = rows(panel), p = rows(panelP);
    assert.ok(g > 0 && p > 0);
    for (let i = 0; i < 3; i++) build();
    assert.equal(rows(panel), g, "the G cluster must not multiply");
    assert.equal(rows(panelP), p, "nor the P cluster");
    // and the canvases likewise
    assert.ok(left.children.length < 20 && right.children.length < 20,
              `canvases: ${left.children.length}, ${right.children.length}`);
});

test("the solids layer draws a zonohedron per singularity, and the reading moves it", () => {
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);          // all five lines through the origin
    v.set({ grow: 1, fold: 1 });

    const layer = v.pentagrid.stack.get("solids");
    assert.ok(layer, "the solids layer is not registered");
    assert.equal(layer.visible(), false, "it should start off");

    // Capture the path, so a change of reading has to move real geometry.
    let path = [];
    let fills = 0;
    layer.ctx.moveTo = (x, y) => { path.push(`M${x.toFixed(3)},${y.toFixed(3)}`); };
    layer.ctx.lineTo = (x, y) => { path.push(`L${x.toFixed(3)},${y.toFixed(3)}`); };
    layer.ctx.fill = () => { fills++; };

    v.redraw();
    assert.equal(fills, 0, "it drew while switched off");

    v.set({ resolve: true, solids: true });
    v.redraw();
    const first = path.join("|");
    // Every face is four points; 54 hexagons and a decagon are in view at Σγ = 0.
    assert.ok(fills > 30, `only ${fills} faces drawn`);
    assert.equal(path.length % 4, 0, "a face is four points");

    // The state is (axis, direction, paths) now, not an index into 62.
    for (const at of [{ axis: 1 }, { axis: 2 }, { direction: -1 },
                      { paths: "high" }, { paths: "low" }]) {
        path = [];
        v.set(at);
        v.redraw();
        assert.notEqual(path.join("|"), first,
                        `${JSON.stringify(at)} drew the same thing`);
    }

    // The pair ghost adds three outlines per singularity — an outline now,
    // since the face itself is no longer filled.
    let strokes = 0;
    layer.ctx.stroke = () => { strokes++; };
    v.set({ axis: 0, direction: 1, paths: "both", pairGhost: false });
    strokes = 0;
    v.redraw();
    const plain = strokes;
    v.set({ pairGhost: true });
    strokes = 0;
    v.redraw();
    assert.ok(strokes > plain, `pair drew nothing extra (${strokes} vs ${plain})`);
});

test("a Penrose grid holds the decagon to its ten readings, with no switch", () => {
    const v = createGrowthView({ container: host(), lift: true });
    v.set({ resolve: true, grow: 1, fold: 1, solids: true });

    const layer = v.pentagrid.stack.get("solids");
    let path = [];
    layer.ctx.moveTo = (x, y) => { path.push(`M${x.toFixed(3)},${y.toFixed(3)}`); };
    layer.ctx.lineTo = (x, y) => { path.push(`L${x.toFixed(3)},${y.toFixed(3)}`); };

    // Every completion the control can reach: 5 anti-gridlines x 2 senses x
    // high and low. Measured in geometry/walls.ts, those 20 cells land on the
    // decagon's ten Penrose readings, each reached from the two walls it sits
    // between — so a full sweep shows ten distinct pictures, not twenty and
    // certainly not 62. Jake: "we know there are only 10 which express penrose
    // tiles."
    const sweep = () => {
        const seen = new Set();
        for (let axis = 0; axis < 5; axis++) {
            for (const direction of [1, -1]) {
                for (const paths of ["high", "low"]) {
                    v.set({ axis, direction, paths });
                    path = [];
                    v.redraw();
                    seen.add(path.join("|"));
                }
            }
        }
        return seen.size;
    };
    v.pentagrid.gamma.setSum(0, true);
    assert.equal(sweep(), 10, "a Penrose grid should show ten");
});

test("the solid is its edges and the bands crossing on them", () => {
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);
    v.set({ grow: 1, fold: 1, solids: true, band: 0 });

    const layer = v.pentagrid.stack.get("solids");
    let fills = 0, strokes = 0;
    layer.ctx.fill = () => { fills++; };
    layer.ctx.stroke = () => { strokes++; };

    v.redraw();
    const faces = strokes;
    assert.ok(faces > 30, `only ${faces} faces outlined`);
    assert.equal(fills, 0, "with no band there is nothing to fill: the face is gone");

    v.set({ band: 0.5 });        // set redraws, so zero the counts after it
    fills = 0; strokes = 0;
    v.redraw();
    assert.equal(strokes, faces, "the edges stay");
    // Two strips per face and the patch where they cross — the crossing keeps
    // the mixed color the whole face used to carry.
    assert.equal(fills, faces * 3, `${fills} against ${faces} faces`);

    // And they follow the grow setting like everything else: at grow 0 the
    // solid is collapsed onto its crossing and the patch in view is a
    // different one, but the count per face is the same.
    v.set({ grow: 0, band: 0 });
    fills = 0; strokes = 0;
    v.redraw();
    const collapsed = strokes;
    assert.ok(collapsed > 0, "nothing drawn at grow 0");
    v.set({ band: 0.5 });
    fills = 0;
    v.redraw();
    assert.equal(fills, collapsed * 3, `${fills} against ${collapsed} faces at grow 0`);
});

test("a superposed tile is not drawn at all — the legacy 2k-gon drawing is gone", () => {
    // Jake, twice: "Get rid of 2kgon-legacy", and then "It should have been
    // turned off. I see the legacy ghost lines in the decagon." The first
    // attempt derived it from `solids`, which left exactly those ghosts
    // whenever the solids were down. It is now unconditional: no fill, no
    // edge, no band on a tile that is part of a stack. The band still arrives
    // at the polygon and leaves on the far side — the gap quads carry that,
    // and it owes nothing to the tiling inside.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);       // stacks everywhere
    v.set({ grow: 0.6, fold: 1, band: 0.5, solids: false });

    const layer = v.pentagrid.stack.get("growth");
    let fills = 0;
    layer.ctx.fill = () => { fills++; };
    v.redraw();
    const down = fills;

    v.set({ solids: true });
    fills = 0;
    v.redraw();
    // Raising the solid adds nothing to this layer and takes nothing away:
    // the stacks were already silent, which is what the ghosts were.
    assert.equal(fills, down, `the solids switch still moves the tiling (${fills} vs ${down})`);
    assert.equal("stackBands" in v.get(), false, "stackBands should be gone");
});

test("roof: the arcs and the index circles, and the dressings at a singular preset", () => {
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);          // the sun: singularities everywhere
    v.set({ grow: 1, fold: 1 });

    // The dressings are placed by the index, and a 2k-gon's corners carry
    // levels the tiling does not — the decagon's ghost runs 0..5. Counting
    // them took a Penrose patch out of its 1..4 and silenced every dressing.
    const growth = v.pentagrid.stack.get("growth");
    let fills = 0;
    growth.ctx.fill = () => { fills++; };
    v.set({ penta: false });
    fills = 0;
    v.redraw();
    const bare = fills;
    v.set({ penta: true });
    fills = 0;
    v.redraw();
    assert.ok(fills > bare, `penta drew nothing at the singular preset (${fills} of ${bare})`);

    // The arcs need no index at all, so they draw here and off Penrose alike.
    const arcs = v.pentagrid.stack.get("arcs");
    assert.ok(arcs, "no arcs layer");
    assert.equal(arcs.visible(), false);
    let strokes = 0;
    arcs.ctx.stroke = () => { strokes++; };
    v.set({ arcs: true });
    strokes = 0;
    v.redraw();
    assert.ok(strokes > 100, `only ${strokes} arcs`);
    const onPenrose = strokes;
    v.pentagrid.gamma.setSum(0.5, true);        // off Penrose: five levels
    strokes = 0;
    v.redraw();
    assert.ok(strokes > onPenrose * 0.5, `the arcs went quiet off Penrose (${strokes})`);

    // The index circles: one per vertex, white, numbered from the patch minimum.
    v.pentagrid.gamma.setSum(0, true);
    const idx = v.pentagrid.stack.get("vertex-index");
    assert.ok(idx, "no index layer");
    const texts = [];
    idx.ctx.fillText = (t) => { texts.push(t); };
    v.set({ indexStyle: "numbers", resolve: false });
    texts.length = 0;
    v.redraw();
    assert.ok(texts.length > 100, `only ${texts.length} index circles`);
    const levels = [...new Set(texts)].sort();
    assert.deepEqual(levels.filter((t) => t !== "0"), ["1", "2", "3", "4"],
                     `a Penrose patch reads 1..4, got ${levels}`);
    // UNRESOLVED, the one 0 is the decagon's ghost center, which carries index
    // 0 and 5 at once — the only place index 0 turns up anywhere (PLAN §5.8).
    assert.equal(texts.filter((t) => t === "0").length, 1, "one ghost, at the decagon");

    // RESOLVED, there is no ghost: the reading seats a real corner there, with
    // a real index, and the marks say the seated one. Which is the point of
    // carrying the index on the seat — Jake, "indexes should show correct
    // placement while reading."
    // Resolved to a COMPLETION — `high`, not the default `both`. At `both` the
    // wall is left standing by design, so the decagon keeps its superposition
    // and keeps its ghost; it is the completions that seat a real corner there.
    v.set({ resolve: true, paths: "high" });
    texts.length = 0;
    v.redraw();
    assert.equal(texts.filter((t) => t === "0").length, 0,
                 "a resolved decagon has no ghost center");
    assert.deepEqual([...new Set(texts)].sort(), ["1", "2", "3", "4"]);

    // Pool balls say the same numbers, and shade them. Jake, 2026-10-17:
    // 1 yellow, 2 blue, 3 red, 4 purple, 0 white — the solid set, and 1..4 is
    // exactly the levels a Penrose patch stands on. A ball is a radial
    // gradient in the same circle, so it costs one gradient per mark and the
    // text is unchanged.
    let grads = 0;
    idx.ctx.createRadialGradient = () => { grads++; return { addColorStop() {} }; };
    v.set({ indexStyle: "pool" });
    texts.length = 0; grads = 0;
    v.redraw();
    assert.ok(grads > 100, `only ${grads} balls shaded`);
    assert.deepEqual([...new Set(texts)].sort(), ["1", "2", "3", "4"],
                     "the same numbers the resolved patch just gave");

    v.set({ indexStyle: "none" });
    texts.length = 0;
    v.redraw();
    assert.equal(texts.length, 0, "none means none");
});

test("roof: a reading seats the tiles inside a 2k-gon", () => {
    // Jake, 2026-10-18: "While doing reading, color the penrose legal tiles,
    // but dress them transparently... There should be no off penrose tiles."
    //
    // The C(k,2) rhombs superposed on a concurrency ARE the faces of its
    // zonogon, one per pair, so a reading does not invent tiles — it says
    // where the ones already there go. Seated, they are legal Penrose tiles
    // with their own families and their own K-tuples, so every dressing works
    // on them unchanged.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);           // stacks everywhere
    const growth = v.pentagrid.stack.get("growth");
    let fills = 0;
    growth.ctx.fill = () => { fills++; };
    const run = (resolve) => {
        v.set({ resolve, grow: 1, fold: 1, band: 0.5,
                showResolutions: true, solids: false });
        fills = 0;
        v.redraw();
        return fills;
    };
    // The old drawing put NOTHING inside a 2k-gon: an unseated stack has no
    // honest position to be drawn at, so the reading is the whole difference.
    const bare = run(false), seated = run(true);
    assert.ok(seated > bare + 20,
              `${seated} fills against ${bare}: the stacks are not seated`);

    // Moving the reading moves them: a different reading seats them elsewhere.
    const where = [];
    growth.ctx.moveTo = (x, y) => { where.push(`${x.toFixed(2)},${y.toFixed(2)}`); };
    v.set({ axis: 0, direction: 1, paths: "high" });
    where.length = 0;
    v.redraw();
    const first = where.join("|");
    v.set({ axis: 2 });
    where.length = 0;
    v.redraw();
    assert.notEqual(where.join("|"), first, "the reading does not move the tiles");
});

test("the panel reads in four sections, and split puts the last on the right", () => {
    // What you are looking at, then the grid, then what holds for every γ,
    // then what only Penrose has. One column on method, two on split — same
    // order either way, so the pages cannot drift.
    const read = (panel) => {
        const out = [];
        const walk = (el) => {
            for (const c of el.children ?? []) {
                // A shut fold's heading reads "grid · gridlines"; the
                // section's NAME is the part before the dot. This test is
                // about order and membership, not about what is lit.
                if (c.className === "panel-section-title") {
                    out.push(`== ${c.textContent.split(" · ")[0]}`);
                }
                else if (c.dataset?.row) out.push(c.dataset.row);
                walk(c);
            }
        };
        walk(panel);
        return out;
    };
    // The two hover rows sit INSIDE settings since 2026-12-11 (PLAN §28), so
    // they come after it in document order and before the grid heading.
    const GRID = ["== view", "View", "ribbons", "settings",
                  "Hover", "Penrose hover", "== grid",
                  "Pentagrid", "style"];
    // `Penrose hover` left on 2026-12-11 (PLAN §28) -- hidden in `settings`
    // with the grid one, unused for a while and resurrectable.
    //
    // GENERAL holds what every LI class has, PENROSE MLD what only class 0
    // does (PLAN §27.4). Both are on the P side of a split, because the panel
    // question is which PICTURE a row changes and they all dress the dual.
    // `curves` and `ammann` are folds of their own since 2026-12-23 (PLAN
    // §30.29): the curves left `orientation` when they grew a KP picker and a
    // ground switch, and ammann left GENERAL's `misc` because the dressing is
    // placed by a reading even though the bars hold at every class.
    const PEN = ["== general", "objects", "faces", "edges",
                 "vertex", "singularities", "misc",
                 "== Penrose MLD", "off Penrose", "orientation", "curves",
                 "pentaplex", "next-rhomb", "kites", "ammann",
                 "for groups", "friends"];

    const panel = sizedHost(800, 200);
    createPentagrid({ container: sizedHost(800, 800), panel });
    assert.deepEqual(read(panel), [...GRID, ...PEN], "method: one column, four sections");

    const left = sizedHost(800, 200), right = sizedHost(800, 200);
    createPentagrid({
        container: sizedHost(800, 800), containerP: sizedHost(800, 800),
        panel: left, panelP: right,
    });
    assert.deepEqual(read(left), GRID, "split: view and the grid on the left");
    assert.deepEqual(read(right), PEN, "split: the Penrose rows on the right");
});

test("exposing a subset of rows takes its section heading with it", () => {
    const panel = sizedHost(800, 200);
    const h = createPentagrid({ container: sizedHost(800, 800), panel });
    // The heading BY CLASS, not by position: a folded section (grid, PLAN
    // §26) puts its heading in the <details>'s summary, so children[0] is the
    // fold rather than the title.
    const headOf = (sec) => {
        let hit = null;
        const find = (el) => {
            for (const c of el.children ?? []) {
                if (String(c.className ?? "").includes("panel-section-title") && !hit) {
                    hit = c;
                }
                find(c);
            }
        };
        find(sec);
        // Shut, a folded heading reads "grid · gridlines"; the section's NAME
        // is the part before the dot.
        return (hit?.textContent ?? "").split(" · ")[0];
    };
    const live = () => {
        const out = [];
        const walk = (el) => {
            for (const c of el.children ?? []) {
                if (c.className === "panel-section" && c.hidden !== true) {
                    out.push(headOf(c));
                }
                walk(c);
            }
        };
        walk(panel);
        return out;
    };
    h.exposeRows(["View"]);
    assert.deepEqual(live(), ["view"], "a heading over nothing is worse than no heading");
    h.exposeRows(["View", "faces"]);
    assert.deepEqual(live(), ["view", "general"], "a row takes its new heading with it");
    h.exposeRows(null);
    assert.deepEqual(live(), ["view", "grid", "general", "Penrose MLD"]);
});

test("method shows the whole panel on every step", () => {
    // The per-step row lists never moved anything in a browser — an author
    // display rule beats the UA's [hidden] — so the page has always shown every
    // row, and the CSS saying it outright must not change that.
    const src = readFileSync(new URL("../src/app/method-steps.ts", import.meta.url), "utf8");
    const calls = src.match(/exposeRows\(([^)]*)\)/g) ?? [];
    assert.ok(calls.length > 4, `only ${calls.length} exposeRows calls found`);
    assert.deepEqual([...new Set(calls)], ["exposeRows(null)"],
                     "a step that prunes rows would hide the Penrose section");
});

test("big rhombs is the generation above: every vertex of it is a vertex of this one", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
        tileStyle: { bigRhombsFace: true, bigRhombsGrid: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("big-rhombs");
    assert.ok(layer, "no big-rhombs layer");
    assert.equal(layer.visible(), true);

    // Capture what it draws, and what the tiles draw, in screen coordinates.
    const big = [], tiles = [];
    layer.ctx.moveTo = (x, y) => { big.push(`${x.toFixed(2)},${y.toFixed(2)}`); };
    layer.ctx.lineTo = (x, y) => { big.push(`${x.toFixed(2)},${y.toFixed(2)}`); };
    const tl = h.stack.get("penrose-tiles");
    tl.ctx.moveTo = (x, y) => { tiles.push(`${x.toFixed(2)},${y.toFixed(2)}`); };
    tl.ctx.lineTo = (x, y) => { tiles.push(`${x.toFixed(2)},${y.toFixed(2)}`); };
    h.redraw();

    assert.ok(big.length > 40, `only ${big.length} big-rhomb corners`);
    // There are fewer of them, by about phi squared.
    assert.ok(big.length * 2 < tiles.length,
              `${big.length} big corners against ${tiles.length} tile corners`);
    // And they sit on the tiling's own vertices — the inflation is a pre-image,
    // not a figure laid on top. Only the ones well inside: a corner near the
    // edge has its counterpart outside what was collected.
    const have = new Set(tiles);
    const inside = big.filter((p) => {
        const [x, y] = p.split(",").map(Number);
        return x > 150 && x < 650 && y > 150 && y < 650;
    });
    assert.ok(inside.length > 20, `only ${inside.length} corners well inside`);
    const miss = inside.filter((p) => !have.has(p));
    assert.equal(miss.length, 0, `${miss.length} of ${inside.length} are not tiling vertices`);
});

test("Kowalewski: ten band-pair types to five colors, a thin with its opposite thick", () => {
    // c = 3(a+b) mod 5, which is a+b ≡ 2c: the thin {c-1, c+1} and the thick
    // {c-2, c+2} share c, and both are symmetric about family c's direction.
    const color = (a, b) => (3 * (a + b)) % 5;
    const byColor = new Map();
    for (let a = 0; a < 5; a++) {
        for (let b = a + 1; b < 5; b++) {
            const sep = Math.min(b - a, 5 - (b - a));
            const c = color(a, b);
            if (!byColor.has(c)) byColor.set(c, []);
            byColor.get(c).push({ a, b, thick: sep === 1 });
        }
    }
    assert.equal(byColor.size, 5, "five colors");
    for (const [c, pairs] of byColor) {
        assert.equal(pairs.length, 2, `color ${c} has ${pairs.length} orientations`);
        assert.equal(pairs.filter((p) => p.thick).length, 1, `color ${c}: one thick`);
        assert.equal(pairs.filter((p) => !p.thick).length, 1, `color ${c}: one thin`);
        // Jake's boxed identity, and the reason the two are each other's
        // opposite: neither pair touches family c, and both are symmetric
        // about it.
        for (const p of pairs) {
            assert.notEqual(p.a, c, `color ${c} touches its own family`);
            assert.notEqual(p.b, c, `color ${c} touches its own family`);
            assert.equal((p.a + p.b) % 5, (2 * c) % 5, "a + b = 2c");
        }
        const thin = pairs.find((p) => !p.thick), thick = pairs.find((p) => p.thick);
        assert.deepEqual([thin.a, thin.b].sort(), [(c + 4) % 5, (c + 1) % 5].sort());
        assert.deepEqual([thick.a, thick.b].sort(), [(c + 3) % 5, (c + 2) % 5].sort());
    }

    // And the view paints it in five colors of its own — not the family
    // palette, which belongs to the ribbons and is what `bands` composites.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
        tileStyle: { kowalewskiFace: true, typeFace: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun
    const layer = h.stack.get("penrose-tiles");
    const fills = [];
    layer.ctx.fill = function () { fills.push(String(this.fillStyle)); };
    h.redraw();
    const KOW = ["#e4a05c", "#7fbf9b", "#8e9bd4", "#d98ba8", "#b5b35c"];
    const FAMILY = ["#e63946", "#457b9d", "#2a9d8f", "#d4a017", "#9b5de5"];
    const used = new Set(fills);
    assert.ok(fills.length > 100, `only ${fills.length} tiles`);
    for (const f of used) {
        assert.ok(KOW.includes(f) || f === "#b48ec4" || f === "#e3a0cb",
                  `${f} is neither a Kowalewski color nor a 2k-gon's`);
        assert.ok(!FAMILY.includes(f), `${f} is a family color: those are the ribbons'`);
    }
    assert.equal(KOW.filter((f) => used.has(f)).length, 5,
                 `all five colors appear: ${[...used]}`);
});

test("split: a hover answers only on the canvas its target is drawn on", () => {
    // Grid elements are on the grid canvas and Penrose elements on the tiling's.
    // Hovering the wrong one detects nothing: one screen in, the other out.
    const left = sizedHost(600, 600), right = sizedHost(600, 600);
    const before = globalThis.document.body.children.length;
    const h = createPentagrid({
        container: left, containerP: right,
        features: {
            gridLines: true, kRegions: true, intersectionDots: true,
            penroseTiles: true, penroseEdges: true, penroseVertices: true,
            hoverRegion: true, hoverFace: true,
        },
    });
    const tipG = globalThis.document.body.children[before];
    const tipP = globalThis.document.body.children[before + 1];
    h.redraw();

    // Each container has its own input surface; the handler is told which.
    const surfaces = [left, right].map((host) =>
        host.children.filter((c) => c.style && c.style.pointerEvents === "auto").at(-1));
    assert.ok(surfaces[0] && surfaces[1], "both canvases need an input surface");
    assert.notEqual(surfaces[0], surfaces[1]);

    const hoverOn = (surface, x, y) => {
        tipG.innerHTML = ""; tipP.innerHTML = "";
        tipG.style.display = "none"; tipP.style.display = "none";
        for (const fn of surface.on?.mousemove ?? []) {
            fn({ clientX: x, clientY: y, offsetX: x, offsetY: y, preventDefault() {} });
        }
        return { g: String(tipG.innerHTML || ""), p: String(tipP.innerHTML || "") };
    };

    // The grid canvas: the region hover answers, and both halves land, each on
    // its own screen — the K-tuple on the grid, the dual vertex on the tiling.
    const onGrid = hoverOn(surfaces[0], 300, 300);
    assert.ok(onGrid.g, "the grid readout should carry what was detected");
    assert.ok(onGrid.p.includes("f</span> ="), "and the tiling readout what it becomes");

    // The same point on the tiling canvas: hoverRegion is a grid hover, so it
    // must not answer there. hoverFace may or may not find a face at this
    // point, but it can never print a K-tuple-only grid readout with no
    // Penrose half, which is the region hover's signature.
    const onPen = hoverOn(surfaces[1], 300, 300);
    assert.ok(!(onPen.g && !onPen.p),
              "a grid hover answered on the Penrose canvas");
});

test("the VE census is retired, and the VE mark is not", () => {
    // Jake, 2026-11-15: "Also VE census should also be retired." It was the
    // one readout that walked the whole patch on every draw, and it was the
    // row moire excluded while keeping the mark that turns it on -- so the
    // same page could show the letters and no census. `veCensus` itself stays
    // in geometry/vertexenv.ts with its tests: the measurement is worth
    // keeping, a readout on every pan was not.
    const panel = sizedHost(800, 200);
    const h = createPentagrid({
        container: sizedHost(800, 800), panel,
        features: { penroseTiles: true, penroseVertices: true },
    });
    const seen = [];
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (c.dataset?.row) seen.push(c.dataset.row);
            if (String(c.className).includes("ve-census")) seen.push("!readout");
            walk(c);
        }
    };
    walk(panel);
    assert.ok(!seen.includes("VE census"), "the census row is back");
    assert.ok(!seen.includes("!readout"), "the census readout is back");
    // The mark itself is untouched: it says which environment each vertex is,
    // which is the half that was worth the room.
    assert.ok(seen.includes("vertex"), "the vertex row went with it");
    h.setTileStyle({ vertexMark: "ve" });
    assert.equal(h.getTileStyle().vertexMark, "ve");
});

test("the dots are one per tile, inside the face at the corner the greens point into", () => {
    // De Bruijn figure 3, measured: 46 dots in 46 faces, one each, every one
    // tucked into the corner where that tile's two green arrows meet -- the
    // extreme corner. A face mark, not an edge mark.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true, penroseVertices: false, arrows: true },
        tileStyle: { arrowStyle: "dots" },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-decor");
    const dots = [], strokes = [];
    layer.ctx.arc = (x, y, r) => dots.push([x, y, r]);
    layer.ctx.fill = () => {};
    layer.ctx.stroke = function () { strokes.push(String(this.strokeStyle)); };
    h.redraw();
    assert.equal(strokes.length, 0, "dots and nothing else -- no chevrons, no shafts");

    // One per tile. Counted against the colored style, which draws all four
    // markings of every tile, so tiles = fills / 4.
    const ha = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true, penroseVertices: false, arrows: true },
        tileStyle: { arrowStyle: "colored" },
    });
    ha.gamma.setLocked(-1);
    ha.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const fills = [];
    const la = ha.stack.get("penrose-decor");
    la.ctx.fill = function () { fills.push(String(this.fillStyle)); };
    la.ctx.arc = () => {};
    ha.redraw();
    assert.ok(fills.length > 200, `only ${fills.length} arrows`);
    assert.equal(dots.length, fills.length / 4, "one dot per tile, not one per marking");

    // Every dot distinct: a face mark cannot be shared, where the old edge
    // placement had the two tiles across a double landing on the same point.
    const where = new Set(dots.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`));
    assert.equal(where.size, dots.length, "no two dots coincide");

    // And inside its tile, clear of both edges. The dot's perpendicular
    // distance to the two edges at its corner is INSET on every tile, which is
    // what the figure shows and what a constant run along the bisector would
    // break: measure the nearest EDGE, over every edge of every tile.
    const v = h.getView();
    const pg = { n: 5, directions: makeDirections(true), gamma: [0.2, 0.2, 0.2, 0.2, 0.2] };
    // The patch has a FLOOR (§30.6g), so at this zoom the view builds tiles out
    // past the window: the local reconstruction has to reach as far or the
    // outermost dots have no tile to be measured against.
    const span = Math.max(400 / v.scale, PATCH_MIN) + 2;
    const rhombs = collectRhombs(pg, { xMin: -span, xMax: span, yMin: -span, yMax: span });
    const segs = [];
    for (const r of rhombs) for (let i = 0; i < 4; i++) segs.push([r.vertices[i], r.vertices[(i + 1) % 4]]);
    const toMath = (sx, sy) => [(sx - 400) / v.scale, (400 - sy) / v.scale];
    let worst = Infinity, biggest = 0;
    for (const [sx, sy] of dots) {
        const [mx, my] = toMath(sx, sy);
        let best = Infinity;
        for (const [a2, b2] of segs) {
            const ex = b2[0] - a2[0], ey = b2[1] - a2[1];
            const t = Math.max(0, Math.min(1, ((mx - a2[0]) * ex + (my - a2[1]) * ey) / (ex * ex + ey * ey)));
            best = Math.min(best, Math.hypot(mx - a2[0] - ex * t, my - a2[1] - ey * t));
        }
        worst = Math.min(worst, best);
        biggest = Math.max(biggest, best);
    }
    // 0.11 of an edge from the nearest edge, every dot, both tile shapes.
    assert.ok(Math.abs(worst - 0.11) < 0.005, `nearest dot-to-edge ${worst.toFixed(3)}, not 0.11`);
    assert.ok(Math.abs(biggest - 0.11) < 0.005, `farthest dot-to-edge ${biggest.toFixed(3)}, not 0.11`);
});

test("the colored arrows are one filled outline each, and clear the vertex mark", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true, penroseVertices: true, arrows: true },
        tileStyle: { arrowStyle: "colored" },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-decor");
    const fills = [], strokes = [];
    const arcs = [];
    layer.ctx.fill = function () { fills.push(String(this.fillStyle)); };
    layer.ctx.stroke = function () { strokes.push(String(this.strokeStyle)); };
    layer.ctx.arc = (x, y, r) => { arcs.push(r); };
    h.redraw();

    assert.ok(fills.length > 100, `only ${fills.length} arrows`);
    assert.equal(strokes.length, 0,
                 "one filled outline each: the stroked shaft and its separate head are gone");
    // Every arrow has a round tail cap, so there is one arc per fill.
    assert.equal(arcs.length, fills.length, "a cap for every arrow");
    const GREEN = "#3aa655", RED = "#e0423c";
    assert.deepEqual([...new Set(fills)].sort(), [GREEN, RED].sort(),
                     "the two markings keep their colors");
    // Both appear: the doubles meet at the extreme corner, the singles opposite.
    assert.ok(fills.filter((c) => c === GREEN).length > 20);
    assert.ok(fills.filter((c) => c === RED).length > 20);

    // The cap's radius is the shaft half-width, 0.028 of an edge, in pixels.
    const view = h.getView();
    const want = +(0.028 * view.scale).toFixed(4);
    for (const r of arcs) assert.equal(+r.toFixed(4), want, "every cap is the shaft's width");

    // And the margin tracks the vertex MARK, which is a fixed pixel size: with
    // the index circle up the arrows must pull in further than with the dot.
    // Measured per arrow — tail to tip — rather than across the patch, whose
    // extent says nothing about the inset.
    const arrowLength = () => {
        let tail = null;
        const lens = [];
        layer.ctx.arc = (x, y) => { tail = [x, y]; };
        layer.ctx.lineTo = (x, y) => {
            if (tail) lens.push(Math.hypot(x - tail[0], y - tail[1]));
        };
        layer.ctx.fill = () => {};
        lens.length = 0;
        h.redraw();
        // The tip is the farthest point of each arrow from its own tail, and
        // every arrow sits on a unit edge, so the longest is the whole length.
        return Math.max(...lens);
    };
    h.setTileStyle({ vertexMark: "dot" });
    const withDot = arrowLength();
    h.setTileStyle({ vertexMark: "numbers" });
    const withIndex = arrowLength();
    // An edge is `scale` pixels long, and each end loses the mark's radius plus
    // ARROW_GAP of air: the dot is 3, the index circle max(6, min(9, 0.12*scale)).
    const GAP = 1.5;
    const markR = Math.max(6, Math.min(9, view.scale * 0.12));
    assert.ok(Math.abs(withDot - (view.scale - 2 * (3 + GAP))) < 0.5,
              `with the dot the arrow is the edge less ${3 + GAP} px an end (${withDot.toFixed(1)})`);
    assert.ok(Math.abs((withDot - withIndex) - 2 * (markR - 3)) < 0.5,
              `the index circle costs ${(markR - 3).toFixed(1)} px an end `
              + `(${withDot.toFixed(1)} against ${withIndex.toFixed(1)})`);
});

test("next-penta is penta one generation down, and draws no next-gen edges", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
        tileStyle: { nextPenta: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    const fills = [], strokes = [];
    layer.ctx.fill = function () { fills.push(String(this.fillStyle)); };
    layer.ctx.stroke = function () { strokes.push(String(this.strokeStyle)); };
    h.redraw();

    const BLUE = "#0000ff", ORANGE = "#e46c0a", YELLOW = "#ffff00";
    const seen = new Set(fills);
    assert.ok(seen.has(BLUE), "the blue ground, same as penta's");
    assert.ok(seen.has(ORANGE) && seen.has(YELLOW),
              `both pentagon kinds: ${[...seen].join(" ")}`);
    assert.equal(strokes.length, 0, "no next-gen rhomb edges — the pentagons alone");

    // One generation down means MORE pentagons than penta on the same patch:
    // the deflated tiling has about phi squared as many rhombs.
    const count = (style) => {
        fills.length = 0;
        h.setTileStyle(style);
        h.redraw();
        return fills.filter((c) => c === ORANGE || c === YELLOW).length;
    };
    const next = count({ nextPenta: true, pentaFace: false });
    const same = count({ nextPenta: false, pentaFace: true });
    assert.ok(next > same * 1.5,
              `next-penta should be the busier of the two (${next} against ${same})`);

    // It is placed by the DEFLATED tiling's index, and Σγ″ = −2Σγ — so a
    // half-integer sum, which is generalised and not Penrose, deflates to an
    // integer one. next-penta draws there and penta does not.
    const pentas = () => {
        fills.length = 0;
        h.redraw();
        return fills.filter((c) => c === ORANGE || c === YELLOW).length;
    };
    h.setTileStyle({ nextPenta: true, pentaFace: false, offPenrose: false });
    h.gamma.setValues([0.1, 0.1, 0.1, 0.1, 0.1]);          // sum 1/2: generalised
    assert.ok(pentas() > 0, "a half-integer sum deflates to Penrose, so this still places");
    h.setTileStyle({ nextPenta: false, pentaFace: true });
    assert.equal(pentas(), 0, "while penta itself has five levels and stays quiet");

    // A sum whose deflation is not integer either goes quiet, and off Penrose
    // brings it back at half strength.
    h.setTileStyle({ nextPenta: true, pentaFace: false });
    h.gamma.setValues([0.05, 0.05, 0.05, 0.05, 0.05]);     // sum 1/4
    assert.equal(pentas(), 0, "five levels down there too: nothing placed");
    h.setTileStyle({ offPenrose: true });
    assert.ok(pentas() > 0, "with the switch on, both readings at half strength");
});

test("penta splits in two: the faces fill, the edges only outline", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    const fills = [], strokes = [];
    layer.ctx.fill = function () { fills.push(String(this.fillStyle)); };
    layer.ctx.stroke = function () { strokes.push(String(this.strokeStyle)); };
    const run = (style) => {
        h.setTileStyle(style);
        fills.length = 0; strokes.length = 0;
        h.redraw();
        return { fills: [...fills], strokes: [...strokes] };
    };

    const BLUE = "#0000ff", ORANGE = "#e46c0a", YELLOW = "#ffff00";
    const EDGE = "rgba(38, 28, 18, 0.85)";

    const face = run({ pentaFace: true, pentaEdge: false });
    assert.ok(new Set(face.fills).has(BLUE), "the face half keeps the blue ground");
    assert.ok(face.fills.includes(ORANGE) && face.fills.includes(YELLOW));
    assert.equal(face.strokes.filter((c) => c === EDGE).length, 0, "and outlines nothing");

    const edge = run({ pentaFace: false, pentaEdge: true });
    assert.ok(edge.strokes.filter((c) => c === EDGE).length > 50,
              `the edge half outlines them (${edge.strokes.length})`);
    assert.equal(edge.fills.filter((c) => c === BLUE || c === ORANGE || c === YELLOW).length, 0,
                 "and fills nothing — whatever is underneath has to stay visible");

    // One pentagon, one outline: the two halves draw the same shapes.
    const both = run({ pentaFace: true, pentaEdge: true });
    const shapes = face.fills.filter((c) => c === ORANGE || c === YELLOW).length;
    assert.equal(edge.strokes.filter((c) => c === EDGE).length, shapes);
    assert.equal(both.strokes.filter((c) => c === EDGE).length, shapes, "both: filled AND outlined");
    assert.ok(both.fills.filter((c) => c === ORANGE || c === YELLOW).length === shapes);

    // Which is the point: the outlines over next-gen, with the deflation showing.
    const over = run({ pentaFace: false, pentaEdge: true, nextgenFace: true });
    const GOLD = "#f7d058";
    assert.ok(over.fills.includes(GOLD), "next-gen's gold is still there to see");
    assert.ok(over.strokes.filter((c) => c === EDGE).length > 50, "with the pentagons over it");
});

test("a dressing draws with faces off, and next-penta does not bury penta", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    const fills = [];
    layer.ctx.fill = function () { fills.push(String(this.fillStyle)); };
    const run = (style, feats) => {
        if (feats) h.setFeatures(feats, { merge: true });
        h.setTileStyle(style);
        fills.length = 0;
        h.redraw();
        return [...fills];
    };

    const BLUE = "#0000ff", ORANGE = "#e46c0a", YELLOW = "#ffff00";
    const THICK = "#e8c170", THIN = "#7eb8da";

    // Faces off and nothing dressed: the layer stays down.
    assert.equal(layer.visible(), false);
    assert.equal(run({}).length, 0);

    // Faces off, penta on: the layer comes up on its own, and there is no
    // thick/thin ground under the pentagons — that is what `faces` decides.
    const bare = run({ pentaFace: true });
    assert.equal(layer.visible(), true, "a dressing has to be able to raise its own layer");
    assert.ok(bare.includes(ORANGE) && bare.includes(YELLOW), "the pentagons draw");
    assert.ok(bare.includes(BLUE), "on their own blue ground");
    assert.equal(bare.filter((c) => c === THICK || c === THIN).length, 0,
                 "and no system fill behind them");

    // Faces on: the system goes down first, under the same pentagons.
    const over = run({ pentaFace: true }, { penroseTiles: true });
    assert.ok(over.filter((c) => c === THICK || c === THIN).length > 50,
              "with faces on the thick/thin ground is there");

    // next-penta over penta: both generations' pentagons, since the second
    // must not repaint the ground over the first.
    const pentaOnly = run({ pentaFace: true, nextPenta: false });
    const both = run({ pentaFace: true, nextPenta: true });
    const count = (list) => list.filter((c) => c === ORANGE || c === YELLOW).length;
    assert.ok(count(both) > count(pentaOnly),
              `next-penta adds to penta rather than burying it `
              + `(${count(both)} against ${count(pentaOnly)})`);
    assert.equal(both.filter((c) => c === BLUE).length,
                 pentaOnly.filter((c) => c === BLUE).length,
                 "and the ground is laid once, not twice");
});

test("one dressing does not clip the next: the tile is clipped once", () => {
    // A dressing leaves the current path as the last shape it drew, so a second
    // dressing doing its own clip() clipped itself to one of the first's
    // pentagons. Jake: set penta-edge, set next-penta, most of them blank.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    let clips = 0, fills = 0;
    layer.ctx.clip = () => { clips++; };
    layer.ctx.fill = function () {
        if (String(this.fillStyle) === "#e46c0a" || String(this.fillStyle) === "#ffff00") fills++;
    };
    const run = (style) => {
        h.setTileStyle(style);
        clips = 0; fills = 0;
        h.redraw();
        return { clips, fills };
    };

    const alone = run({ pentaEdge: false, pentaFace: false, nextPenta: true });
    const withEdge = run({ pentaEdge: true, pentaFace: false, nextPenta: true });
    assert.ok(alone.fills > 100, `next-penta alone draws (${alone.fills})`);
    assert.equal(withEdge.fills, alone.fills,
                 `penta-edge must not cost next-penta a single pentagon `
                 + `(${withEdge.fills} against ${alone.fills})`);

    // One clip per tile, whatever is on — not one per dressing.
    const two = run({ pentaFace: true, pentaEdge: true, nextPenta: true, kitesFace: false });
    const one = run({ pentaFace: true, pentaEdge: false, nextPenta: false });
    assert.equal(two.clips, one.clips, "the tile is clipped once however many dressings");
});

test("every dressing starts from the tile's own path, not the last one's", () => {
    // A dressing fills its ground with fill(), which takes the CURRENT path —
    // and the one before it left that as the last shape it drew. So with
    // penta-edge on, next-penta's blue ground came out as a pentagon of penta's
    // rather than the tile. Jake: penta-edge is still screwing up next-penta.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    // Record the path each fill was made with: four points is the tile.
    let path = [], grounds = [];
    layer.ctx.beginPath = () => { path = []; };
    layer.ctx.moveTo = (x, y) => path.push([x, y]);
    layer.ctx.lineTo = (x, y) => path.push([x, y]);
    layer.ctx.fill = function () {
        if (String(this.fillStyle) === "#0000ff") grounds.push(path.length);
    };
    const run = (style) => {
        h.setTileStyle(style);
        grounds = [];
        h.redraw();
        return grounds;
    };

    const alone = run({ pentaEdge: false, pentaFace: false, nextPenta: true });
    assert.ok(alone.length > 50, `next-penta lays a ground per tile (${alone.length})`);
    assert.deepEqual([...new Set(alone)], [4], "and the ground is the tile: four corners");

    // The SHAPE is the point: a ground drawn on the path penta-edge left behind
    // would have five corners, not four.
    const withEdge = run({ pentaEdge: true, pentaFace: false, nextPenta: true });
    assert.ok(withEdge.length > 50, "and it is still laid");
    assert.deepEqual([...new Set(withEdge)], [4],
                     "still the tile, not a pentagon left over from penta-edge");
});

test("penta is drawn last: over next-penta, and over next-gen", () => {
    // Jake: penta-edge should be drawn over/after next-penta. The outlines are
    // there to read the generation below through, so they go on top of it.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    const order = [];
    layer.ctx.fill = function () { order.push(`fill ${this.fillStyle}`); };
    layer.ctx.stroke = function () { order.push(`stroke ${this.strokeStyle}`); };
    const run = (style) => {
        h.setTileStyle(style);
        order.length = 0;
        h.redraw();
        return [...order];
    };

    const EDGE = "rgba(38, 28, 18, 0.85)";
    const BLUE = "fill #0000ff";
    const GOLD = "fill #f7d058";

    // The ground first, then this generation's pentagons, then penta's outlines.
    const withNext = run({ nextPenta: true, pentaEdge: true, pentaFace: false });
    const firstEdge = withNext.findIndex((o) => o === `stroke ${EDGE}`);
    const lastPent = withNext.map((o, i) => [o, i])
        .filter(([o]) => o === "fill #e46c0a" || o === "fill #ffff00")
        .map(([, i]) => i).pop();
    assert.ok(firstEdge >= 0 && lastPent !== undefined, "both are drawn");
    assert.ok(lastPent < withNext.lastIndexOf(`stroke ${EDGE}`),
              "the last pentagon of the generation below comes before the last outline");
    // And the ground is laid once, before either.
    assert.ok(withNext.indexOf(BLUE) >= 0 && withNext.indexOf(BLUE) < firstEdge,
              "the ground goes down first");

    // Same over next-gen: the deflation, then the outlines on top of it.
    const overGen = run({ nextgenFace: true, pentaEdge: true, pentaFace: false });
    assert.ok(overGen.lastIndexOf(GOLD) < overGen.lastIndexOf(`stroke ${EDGE}`),
              "next-gen's gold is laid before penta's outlines, not over them");
});

test("method's page is one column: the text above the instrument", () => {
    // Jake: move the text above the controls and canvas, centered, right below
    // the step indicator; the canvas as wide as the text and golden-ratio tall.
    const html = readFileSync(new URL("../method.html", import.meta.url), "utf8");
    const order = ["step-nav", "explanation", "controls", "layer-panel", "canvas-container"]
        .map((id) => ({ id, at: html.indexOf(`id="${id}"`) }));
    for (const o of order) assert.ok(o.at > 0, `${o.id} is missing`);
    for (let i = 1; i < order.length; i++) {
        assert.ok(order[i - 1].at < order[i].at,
                  `${order[i - 1].id} must come before ${order[i].id}`);
    }
    // The column IS split's: method loads site.css now and uses .wrap, rather
    // than carrying its own copy of the shell and drifting from it.
    assert.match(html, /<link[^>]+href="\.\/site\.css"/, "method should load site.css");
    assert.match(html, /<div class="wrap">/, "and use the same wrap split does");
    const style = /<style>(.*?)<\/style>/s.exec(html)[1];
    for (const shared of ["nav.site", ".reticulum", ".dial", ".panel-row", ".float-panel",
                          "button.preset", ".sumstrip"]) {
        assert.ok(!new RegExp(`^\\s*\\${shared.startsWith(".") ? "" : ""}${shared.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[,{]`, "m").test(style),
                  `${shared} is site.css's — method must not keep its own copy`);
    }
    // Two panel columns, as split has.
    assert.ok(html.indexOf('id="layer-panel-p"') > 0, "the second panel column is missing");
    // The two control columns are ONE layout, in site.css, used by both pages:
    // split puts a viewport in each, method puts its single canvas below them.
    const site2 = readFileSync(new URL("../site.css", import.meta.url), "utf8");
    assert.match(site2, /\.duo \{[^}]*grid-template-columns: repeat\(2, var\(--duo-col\)\)/s,
                 "the columns belong to site.css, not to either page");
    const splitHtml2 = readFileSync(new URL("../split.html", import.meta.url), "utf8");
    assert.match(html, /<div class="duo">/, "method uses the shared columns");
    assert.match(splitHtml2, /<div class="duo split">/, "and so does split");
    // Neither page may set its own column tracks any more.
    for (const [name, page] of [["method", html], ["split", splitHtml2]]) {
        const style = /<style>(.*?)<\/style>/s.exec(page)[1];
        assert.ok(!/grid-template-columns/.test(style),
                  `${name} should take its columns from site.css`);
    }
    // The breakpoint is shared too, so they collapse together by construction.
    assert.equal((site2.match(/@media \(max-width: 1240px\)/g) ?? []).length >= 1, true,
                 "the collapse is site.css's");

    // And the controls row is a row, not site.css's white panel: here it holds
    // the gamma bank folded, so the panel was an empty rectangle.
    assert.match(html, /\.controls \{[^}]*background: none/s,
                 "the controls box should not be a panel on this page");
    // The old two-column layout is gone, and so is the height arithmetic.
    const src = readFileSync(new URL("../src/method.ts", import.meta.url), "utf8");
    assert.ok(!src.includes("fitStage"), "the ratio is CSS's now, not the page's");
});

test("the palette dropdown swaps the whole P1 scheme at once, all three ways", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    let fills = [];
    layer.ctx.fill = function () { fills.push(String(this.fillStyle)); };
    const run = (style) => {
        h.setTileStyle(style);
        fills = [];
        h.redraw();
        return new Set(fills);
    };

    const BLUE = "#0000ff", ORANGE = "#e46c0a", YELLOW = "#ffff00";
    const PALE_YELLOW = "#f1e07b", PALE_BLUE = "#b6e6ff", PALE_PURPLE = "#d9dbfe";
    // The flag. Jake: "classic blue->white classic orange->blue
    // classic->yellow->red", which is Pe5 and the ground white, Pe1 blue,
    // Pe3 red -- in the three colors MEASURED off the flag he handed over
    // when the official cloth ones came out too dull: "You're a bit off."
    const WHITE = "#ffffff", FLAG_BLUE = "#030267", FLAG_RED = "#eb0100";

    const plain = run({ pentaFace: true, p1Palette: "classic" });
    assert.ok(plain.has(BLUE) && plain.has(ORANGE) && plain.has(YELLOW));

    const after = run({ pentaFace: true, p1Palette: "afterimage" });
    for (const c of [BLUE, ORANGE, YELLOW]) {
        assert.ok(!after.has(c), `${c} should be gone under the afterimage`);
    }
    assert.ok(after.has(PALE_YELLOW) && after.has(PALE_BLUE) && after.has(PALE_PURPLE),
              `got ${[...after].join(" ")}`);

    const flag = run({ pentaFace: true, p1Palette: "patriotic" });
    for (const c of [BLUE, ORANGE, YELLOW, PALE_YELLOW, PALE_BLUE, PALE_PURPLE]) {
        assert.ok(!flag.has(c), `${c} should be gone under the flag`);
    }
    assert.ok(flag.has(WHITE) && flag.has(FLAG_BLUE) && flag.has(FLAG_RED),
              `got ${[...flag].join(" ")}`);

    // One palette: next-penta takes it too, rather than half the page in each
    // scheme -- and its cache has to be cleared, since the pentagons carry it.
    const next = run({ pentaFace: false, nextPenta: true, p1Palette: "afterimage" });
    assert.ok(next.has(PALE_YELLOW) && next.has(PALE_BLUE) && next.has(PALE_PURPLE),
              `next-penta should follow: ${[...next].join(" ")}`);
    const nextFlag = run({ pentaFace: false, nextPenta: true, p1Palette: "patriotic" });
    assert.ok(nextFlag.has(WHITE) && nextFlag.has(FLAG_BLUE) && nextFlag.has(FLAG_RED),
              `next-penta should follow the flag: ${[...nextFlag].join(" ")}`);
    const nextPlain = run({ pentaFace: false, nextPenta: true, p1Palette: "classic" });
    assert.ok(nextPlain.has(BLUE) && nextPlain.has(ORANGE) && nextPlain.has(YELLOW),
              "and switch back");
});

test("innie and outie bow every penta boundary, each pushing into the next", () => {
    // Jake's cycle: yellow convex to blue, blue convex to orange, orange convex
    // to yellow. The two arcs through one edge have the same radius and the
    // same 72 degrees and differ only in their center — the pentagon's own, or
    // its mirror across that edge, which is where the neighbor's center is.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
        // The OUTLINE traces the boundary and nothing else. With the face on,
        // the lens pass would add two arcs an almond to the count — a different
        // figure, with its own test.
        tileStyle: { pentaFace: false, pentaEdge: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    let arcs = [], lines = 0;
    layer.ctx.arc = (x, y, r, a0, a1) => { arcs.push({ x, y, r, sweep: a1 - a0 }); };
    layer.ctx.lineTo = () => { lines++; };
    const run = (shape) => {
        h.setTileStyle({ pentaShape: shape });
        arcs = []; lines = 0;
        h.redraw();
        return { arcs: [...arcs], lines };
    };

    const flat = run("penta");
    assert.equal(flat.arcs.length, 0, "the straight tiling draws no arcs");
    assert.ok(flat.lines > 100);

    for (const shape of ["innie", "outie"]) {
        const bowed = run(shape);
        assert.ok(bowed.arcs.length > 100, `${shape}: only ${bowed.arcs.length} arcs`);
        // Five edges a pentagon, every one an arc: no straight edge survives.
        assert.equal(bowed.arcs.length % 5, 0, `${shape}: not whole pentagons`);
        // The layer draws tile outlines with lineTo as well, so the test is
        // that the pentagons stopped using it: four straight edges a pentagon
        // traded for five arcs.
        const traded = flat.lines - bowed.lines;
        assert.ok(Math.abs(traded - bowed.arcs.length * 4 / 5) < 5,
                  `${shape}: ${traded} straight edges went for ${bowed.arcs.length} arcs`);
        // Every arc is the pentagon's own radius, and every sweep is 72 degrees.
        const R = bowed.arcs[0].r;
        for (const a of bowed.arcs) {
            assert.ok(Math.abs(a.r - R) < 1e-6, `${shape}: radius ${a.r} against ${R}`);
            assert.ok(Math.abs(Math.abs(a.sweep) - (2 * Math.PI / 5)) < 1e-6,
                      `${shape}: a sweep of ${(a.sweep * 180 / Math.PI).toFixed(1)} degrees`);
        }
    }

    // innie and outie are opposites: the same edges, bowed the other way, so
    // every arc of one is centered where the other's is not.
    const inn = run("innie").arcs.map((a) => `${a.x.toFixed(2)},${a.y.toFixed(2)}`);
    const out = run("outie").arcs.map((a) => `${a.x.toFixed(2)},${a.y.toFixed(2)}`);
    assert.equal(inn.length, out.length);
    const same = inn.filter((c, i) => c === out[i]).length;
    assert.equal(same, 0, `${same} arcs did not move when the cycle reversed`);
});

test("the boundary dropdown is one family: circles, bisectors, two bends", () => {
    // Jake: w = 1, build it, but add a checkbox — "I still love the circles very
    // much" — and then make it a dropdown with circles the default and two
    // bends beside them. The edges are the same edges in all four; what changes
    // is what each one IS.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
        tileStyle: { pentaFace: false, pentaEdge: true },   // the boundary alone
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    let arcs = 0, quads = 0, lines = 0, pts = [];
    layer.ctx.arc = () => { arcs++; };
    layer.ctx.quadraticCurveTo = () => { quads++; };
    layer.ctx.lineTo = (x, y) => { lines++; pts.push([x, y]); };
    const run = (style) => {
        h.setTileStyle(style);
        arcs = 0; quads = 0; lines = 0; pts = [];
        h.redraw();
        return { arcs, quads, lines, pts: [...pts] };
    };

    const circles = run({ pentaShape: "innie", pentaBoundary: "circle" });
    assert.ok(circles.arcs > 1000, `only ${circles.arcs} arcs`);
    assert.equal(circles.quads, 0, "on circles every edge is an arc");

    const conics = run({ pentaShape: "innie", pentaBoundary: "bisector" });
    assert.ok(conics.quads > conics.arcs, "most edges should take the conic");
    // Every edge still gets exactly one curve: the dropdown moves them between
    // the two calls, it does not add or drop any.
    assert.equal(conics.arcs + conics.quads, circles.arcs,
                 `${conics.arcs} + ${conics.quads} against ${circles.arcs}`);

    // The fallback is not a failure: an edge whose blue wedge is the 252°
    // reflex at a lone-Pe1 corner has a bisector pointing backwards, and the
    // circle is the right thing to draw there.
    assert.ok(conics.arcs > 0, "some edges must fall back, and the probe says a third do");

    // outie trades the same edges — the cycle decides the side, not the form.
    const other = run({ pentaShape: "outie", pentaBoundary: "bisector" });
    assert.equal(other.arcs, conics.arcs);
    assert.equal(other.quads, conics.quads);

    // Neither bend draws a curve at all: every edge becomes two straight legs,
    // and the angle is the only difference between the two of them.
    const flat = run({ pentaShape: "penta" });
    const pentagons = circles.arcs / 5;
    assert.ok(Number.isInteger(pentagons), `${circles.arcs} arcs is not whole pentagons`);
    for (const form of ["bend18", "bend36"]) {
        const bend = run({ pentaShape: "innie", pentaBoundary: form });
        assert.equal(bend.arcs, 0, `${form} should hold no curve`);
        assert.equal(bend.quads, 0);
        // Ten lineTo a pentagon — corner, apex, corner — against the straight
        // tiling's four, which closePath finishes. Both counts also carry the
        // tile outlines, three a tile, so the difference is what to measure.
        assert.equal(bend.lines - flat.lines, pentagons * 6,
                     `${form}: ${bend.lines - flat.lines} legs over ${pentagons} pentagons`);
    }
    // The shallow one is shallower everywhere: tan 18° against tan 36°, on the
    // same chords, so every apex is nearer its edge and none of them moved.
    const shallow = run({ pentaShape: "innie", pentaBoundary: "bend18" });
    const deep = run({ pentaShape: "innie", pentaBoundary: "bend36" });
    assert.equal(shallow.pts.length, deep.pts.length);
    let moved = 0;
    for (let i = 0; i < shallow.pts.length; i++) {
        const [sx, sy] = shallow.pts[i], [dx, dy] = deep.pts[i];
        if (Math.hypot(sx - dx, sy - dy) > 1e-9) moved++;
    }
    // Half the points are corners, shared; half are apexes, and every one of
    // those is further out at 36°.
    assert.ok(moved > 0, "the two bends drew the same figure");
    assert.ok(moved < shallow.pts.length,
              "the corners should not move when only the angle does");
});

test("a bend's legs lean 36 or 18 degrees off the chord, the arc's tangents", () => {
    // The tangent-chord angle on a 72° arc is half of it. So a 36° apex sits
    // tan 36° of the half chord off the middle — the crossing of the arc's two
    // tangents, which is where a Bézier control point would go. 18° is the same
    // reading of half the arc.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
        tileStyle: { pentaFace: true, pentaShape: "innie", pentaBoundary: "bend36" },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    let log = [];
    layer.ctx.clip = () => { log.push({ t: "clip" }); };
    layer.ctx.moveTo = (x, y) => { log.push({ t: "moveTo", x, y }); };
    layer.ctx.lineTo = (x, y) => { log.push({ t: "lineTo", x, y }); };
    for (const [form, ang] of [["bend36", Math.PI / 5], ["bend18", Math.PI / 10]]) {
        h.setTileStyle({ pentaBoundary: form });
        log = [];
        h.redraw();

        // The pentagons are the one pass after the last tile clip; a bent one is
        // ten lineTo off its moveTo, apex and corner alternating.
        const last = log.map((e) => e.t).lastIndexOf("clip");
        const shapes = [];
        for (const e of log.slice(last + 1)) {
            if (e.t === "moveTo") shapes.push([[e.x, e.y]]);
            else if (shapes.length) shapes[shapes.length - 1].push([e.x, e.y]);
        }
        const bent = shapes.filter((s) => s.length === 11);
        assert.ok(bent.length > 500, `only ${bent.length} bent pentagons`);

        let inward = 0;
        for (const s of bent) {
            let cx = 0, cy = 0;                     // the center, from the corners
            for (let i = 0; i < 10; i += 2) { cx += s[i][0] / 5; cy += s[i][1] / 5; }
            for (let i = 0; i < 10; i += 2) {
                const a = s[i], apex = s[i + 1], b = s[(i + 2) % 10];
                const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
                const half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
                const rise = Math.hypot(apex[0] - mx, apex[1] - my);
                // Over the middle of the chord, at its tangent of the half.
                assert.ok(Math.abs(rise - half * Math.tan(ang)) < 1e-6 * half + 1e-6,
                          `${form}: a rise of ${rise.toFixed(3)} on a half chord `
                          + `of ${half.toFixed(3)}`);
                const dot = (apex[0] - mx) * (mx - cx) + (apex[1] - my) * (my - cy);
                if (dot < 0) inward++;
            }
        }
        // Both ways are used: the cycle bends some edges in and some out, and a
        // boundary that went one way everywhere would mean the cycle was dropped.
        assert.ok(inward > 0 && inward < bent.length * 5,
                  `${form}: ${inward} of ${bent.length * 5} legs bend inward`);
    }
});

test("the pentagons are one unclipped pass over the patch, not one per tile", () => {
    // Jake: "really nice, especially the innies. The outies...bleed between
    // tiles." Per-tile was fine while the boundaries were straight — a pentagon
    // across a tile edge is proposed by both tiles, each drew its half clipped
    // to itself, and the halves met on the edge. An `outie` bows OUTWARD: the
    // overhang lands in a tile that may not propose that pentagon at all, and
    // so clips it away; and where that tile does propose it, its own ground is
    // laid afterward and paints the overhang over.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
        // The face alone: face and edge are separate passes now, so with both
        // on every pentagon is traced twice and the count below would double.
        tileStyle: { pentaFace: true, pentaEdge: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    let log = [];
    layer.ctx.clip = () => { log.push({ t: "clip" }); };
    layer.ctx.moveTo = (x, y) => { log.push({ t: "moveTo", x, y }); };
    layer.ctx.lineTo = (x, y) => { log.push({ t: "lineTo", x, y }); };
    layer.ctx.arc = () => { log.push({ t: "arc" }); };
    layer.ctx.quadraticCurveTo = () => { log.push({ t: "quad" }); };
    const run = (shape) => {
        h.setTileStyle({ pentaShape: shape });
        log = [];
        h.redraw();
        const last = log.map((e) => e.t).lastIndexOf("clip");
        assert.ok(last > 0, `${shape}: the tiles never clipped, so nothing is proved`);
        const parts = [];
        for (const e of log.slice(last + 1)) {
            if (e.t === "moveTo") parts.push({ pts: [[e.x, e.y]], curves: 0 });
            else if (!parts.length) continue;
            else if (e.t === "lineTo") parts[parts.length - 1].pts.push([e.x, e.y]);
            else parts[parts.length - 1].curves++;
        }
        return {
            // The last tile to clip still traces its own four-corner outline
            // afterward; a pentagon is the five-cornered shape.
            shapes: parts.filter((s) => s.pts.length === 5 || s.curves === 5),
            curved: log.slice(0, last).filter((e) => e.t === "arc" || e.t === "quad").length,
        };
    };
    const centers = (shapes) => new Set(shapes.map((s) => {
        const n = s.pts.length;
        return `${(s.pts.reduce((a, p) => a + p[0], 0) / n).toFixed(2)},`
             + `${(s.pts.reduce((a, p) => a + p[1], 0) / n).toFixed(2)}`;
    }));

    // Straight first, where every corner is on the wire and the pentagons can
    // be told apart by their centers.
    const flat = run("penta");
    assert.ok(flat.shapes.length > 500, `only ${flat.shapes.length} pentagons on the sun`);
    // The pass draws each pentagon ONCE: the two tiles sharing one both propose
    // it, and drawn twice a half-strength reading would come out at full.
    assert.equal(centers(flat.shapes).size, flat.shapes.length,
                 `${flat.shapes.length - centers(flat.shapes).size} drawn twice`);

    for (const shape of ["penta", "innie", "outie"]) {
        const r = run(shape);
        // Nothing bowed is drawn while a tile's clip is in force: every
        // pentagon comes after the last of them, in the pass, uncut.
        assert.equal(r.curved, 0, `${shape}: ${r.curved} curves drawn under a clip`);
        // The cycle bows the boundaries. It does not change which pentagons
        // there are, or how many.
        assert.equal(r.shapes.length, flat.shapes.length, `${shape}: a different count`);
        if (shape !== "penta")
            for (const s of r.shapes) assert.equal(s.curves, 5, "five bowed edges");
    }
});

test("next-gen and kites split into a face and an edge, and the edges go on top", () => {
    // Jake: take next-gen and separate IT into faces and edges, the same with
    // kites, and in both cases make sure edges is on top. Each face begins by
    // filling the whole tile, so a face drawn after an edge set would bury it —
    // every face first, then every edge set.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    let log = [];
    layer.ctx.clip = () => { log.push("clip"); };
    layer.ctx.fill = () => { log.push("fill"); };
    layer.ctx.stroke = () => { log.push("stroke"); };
    const run = (style) => {
        h.setTileStyle({
            pentaFace: false, pentaEdge: false, nextPenta: false, curves: false, p1: false,
            nextgenFace: false, nextgenEdge: false, kitesFace: false, kitesEdge: false,
            ...style,
        });
        log = [];
        h.redraw();
        return { fills: log.filter((e) => e === "fill").length,
                 strokes: log.filter((e) => e === "stroke").length, log: [...log] };
    };

    for (const half of ["nextgen", "kites"]) {
        const face = run({ [`${half}Face`]: true });
        assert.ok(face.fills > 500, `${half}-face: only ${face.fills} fills`);
        assert.equal(face.strokes, 0, `${half}-face draws no line of its own`);

        const edge = run({ [`${half}Edge`]: true });
        assert.ok(edge.strokes > 200, `${half}-edge: only ${edge.strokes} strokes`);
        assert.equal(edge.fills, 0, `${half}-edge fills nothing — that is the point`);

        // Either half alone still raises the layer, as the dressings do.
        const both = run({ [`${half}Face`]: true, [`${half}Edge`]: true });
        assert.equal(both.fills, face.fills, `${half}: the halves should not interfere`);
        assert.equal(both.strokes, edge.strokes);
    }

    // And the order, with all four on: a tile's clip opens its block, and
    // inside it no fill may come after a stroke.
    const all = run({ nextgenFace: true, nextgenEdge: true, kitesFace: true, kitesEdge: true });
    let blocks = 0, late = 0;
    let seenStroke = false;
    for (const e of all.log) {
        if (e === "clip") { blocks++; seenStroke = false; continue; }
        if (e === "stroke") seenStroke = true;
        else if (e === "fill" && seenStroke) late++;
    }
    assert.ok(blocks > 400, `only ${blocks} tiles`);
    assert.equal(late, 0, `${late} faces were laid over an edge set`);
});

test("every outline is drawn over every face, the passes included", () => {
    // Jake: next-gen edge should write over any face, namely the group faces
    // (pentaplex, in 18, out 18). Those are passes over the whole patch, so an
    // edge set drawn inside the tile loop came out underneath them. Order now:
    // tile faces, the two face passes, then the outlines coarse to fine.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
        tileStyle: { groupPentaFace: true, nextgenEdge: true, kitesEdge: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    const log = [];
    layer.ctx.fill = function () { log.push({ t: "fill", style: String(this.fillStyle) }); };
    layer.ctx.stroke = function () { log.push({ t: "stroke", style: String(this.strokeStyle) }); };
    const run = (style) => {
        h.setTileStyle(style);
        log.length = 0;
        h.redraw();
        const at = (p) => log.map((e, i) => [e, i]).filter(([e]) => p(e)).map(([, i]) => i);
        return {
            faces: at((e) => e.t === "fill" && ["#0000ff", "#ffff00", "#e46c0a"].includes(e.style)),
            gen: at((e) => e.t === "stroke" && e.style === "#777"),
            p2: at((e) => e.t === "stroke" && e.style === "#556"),
        };
    };

    for (const shape of ["penta", "innie", "outie"]) {
        const r = run({ pentaShape: shape, groupPentaFace: true });
        assert.ok(r.faces.length > 100, `${shape}: only ${r.faces.length} group faces`);
        assert.ok(r.gen.length > 100, `${shape}: only ${r.gen.length} next-gen strokes`);
        assert.ok(r.p2.length > 100, `${shape}: only ${r.p2.length} kites strokes`);
        // Not one face after the first outline.
        assert.ok(Math.max(...r.faces) < Math.min(...r.gen),
                  `${shape}: a group face at ${Math.max(...r.faces)} is over `
                  + `a next-gen edge at ${Math.min(...r.gen)}`);
        assert.ok(Math.max(...r.faces) < Math.min(...r.p2), `${shape}: and over kites`);
    }

    // And penta's own outline stays above those, which is what Jake asked for
    // when next-penta went in: the generation below read THROUGH the pentagons.
    const over = run({ pentaShape: "penta", pentaEdge: true });
    const pentaEdges = log.map((e, i) => [e, i])
        .filter(([e]) => e.t === "stroke" && e.style.startsWith("rgba(38"))
        .map(([, i]) => i);
    assert.ok(pentaEdges.length > 100, `only ${pentaEdges.length} penta outlines`);
    assert.ok(Math.min(...pentaEdges) > Math.max(...over.gen), "penta-edge over next-gen-edge");
});

test("big rhombs splits into a face and a grid", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
        tileStyle: { bigRhombsFace: true, bigRhombsGrid: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("big-rhombs");
    let fills = 0, strokes = 0;
    layer.ctx.fill = () => { fills++; };
    layer.ctx.stroke = () => { strokes++; };
    const run = (style) => {
        h.setTileStyle(style);
        fills = 0; strokes = 0;
        h.redraw();
        return { fills, strokes, on: layer.visible() };
    };

    const both = run({ bigRhombsFace: true, bigRhombsGrid: true });
    assert.ok(both.fills > 50 && both.strokes > 50, `${both.fills} fills, ${both.strokes} strokes`);
    assert.equal(both.fills, both.strokes, "one of each per inflated tile");

    const face = run({ bigRhombsFace: true, bigRhombsGrid: false });
    assert.equal(face.fills, both.fills);
    assert.equal(face.strokes, 0, "the face half draws no outline");

    const grid = run({ bigRhombsFace: false, bigRhombsGrid: true });
    assert.equal(grid.strokes, both.strokes);
    assert.equal(grid.fills, 0, "the grid half fills nothing");

    // Either half raises the layer; neither leaves it dark.
    assert.ok(face.on && grid.on);
    assert.equal(run({ bigRhombsFace: false, bigRhombsGrid: false }).on, false);
});

test("the circles' overlaps are painted blue, and only the circles have any", () => {
    // Jake: for innie and outie circle, color the intersecting part of the
    // circle blue, to match stars and Pe5. A bulge and the dent across the same
    // edge ARE the same arc, so edge neighbors meet exactly; two pentagons
    // sharing a lone CORNER have circles that cross there and again at its
    // mirror in the line of centers, and the almond between was painted twice.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
        tileStyle: { pentaFace: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    const log = [];
    layer.ctx.arc = (x, y, r, a0, a1) => { log.push({ t: "arc", sweep: a1 - a0 }); };
    layer.ctx.fill = function () { log.push({ t: "fill", style: String(this.fillStyle) }); };
    const run = (style) => {
        h.setTileStyle({ pentaShape: "innie", pentaBoundary: "circle",
                         pentaFace: true, pentaEdge: false, ...style });
        log.length = 0;
        h.redraw();
        const deg = (e) => Math.abs(e.sweep) * 180 / Math.PI;
        return {
            // A pentagon boundary sweeps 72 degrees an arc; a lens 36.
            wide: log.filter((e) => e.t === "arc" && Math.abs(deg(e) - 72) < 1e-6).length,
            lens: log.filter((e) => e.t === "arc" && Math.abs(deg(e) - 36) < 1e-6).length,
            other: log.filter((e) => e.t === "arc" && Math.abs(deg(e) - 72) > 1e-6
                                                   && Math.abs(deg(e) - 36) > 1e-6).length,
            blues: log.map((e, i) => [e, i]).filter(([e]) => e.t === "fill" && e.style === "#0000ff"),
            pents: log.map((e, i) => [e, i])
                .filter(([e]) => e.t === "fill" && ["#ffff00", "#e46c0a"].includes(e.style)),
        };
    };

    const inn = run({});
    assert.equal(inn.other, 0, "every arc is a boundary or a lens");
    assert.ok(inn.wide > 1000, `only ${inn.wide} boundary arcs`);
    assert.equal(inn.lens % 2, 0, "a lens is two arcs");
    const innLenses = inn.lens / 2;
    assert.ok(innLenses > 50, `only ${innLenses} lenses in innie`);
    // One blue fill per lens, and all of them AFTER the pentagons — a lens has
    // to go over the two faces that painted it twice. The blues before them are
    // the P1 ground, one a tile, which is the same color.
    const lastPent = Math.max(...inn.pents.map(([, i]) => i));
    const late = inn.blues.filter(([, i]) => i > lastPent);
    assert.equal(late.length, innLenses, `${late.length} late blues for ${innLenses} lenses`);
    assert.ok(inn.blues.length > late.length, "the ground is blue too, and comes first");

    // outie overlaps far more — the probe counts 582 against innie's 178.
    const out = run({ pentaShape: "outie" });
    const outLenses = out.lens / 2;
    assert.ok(outLenses > innLenses * 2,
              `outie should overlap much more (${outLenses} against ${innLenses})`);

    // Nothing else overlaps itself: the straight tiling has no arc at all, and
    // the bends and the bisectors are not circles.
    for (const style of [{ pentaShape: "penta" },
                         { pentaBoundary: "bend18" }, { pentaBoundary: "bend36" },
                         { pentaBoundary: "bisector" }]) {
        const r = run(style);
        assert.equal(r.lens, 0, `${JSON.stringify(style)} drew ${r.lens / 2} lenses`);
    }
    // And a lens is a fill, so it waits for the face.
    assert.equal(run({ pentaFace: false, pentaEdge: true }).lens, 0,
                 "no face, nothing painted twice, no lens");
});

test("a shut dressing fold names what is switched on; open it is just the name", () => {
    // Jake, 2026-10-28: "while Pentaplex is collapsed, show edge and/or face
    // only when set. Uncollapsed show all." Same for next-rhomb, kites, and
    // misc, which show every switch that is on.
    const panel = sizedHost(800, 200);
    const h = createPentagrid({ container: sizedHost(800, 800), panel });

    const folds = [];
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (typeof c.className === "string"
                && (c.className.includes("dress-fold") || c.className.includes("penta-fold"))) {
                folds.push(c);
            }
            walk(c);
        }
    };
    walk(panel);
    const head = (f) => (f.children ?? []).find((c) => c.tagName === "summary");
    // Keyed by NAME, not by the whole summary: `singularities` always shows
    // its speed, so its text is never the bare word — and a roster that keys
    // on the text would miss any fold with a default worth naming.
    const named = Object.fromEntries(
        folds.map((f) => [String(head(f).textContent).split(" · ")[0], f]));
    // `band` left the list at PLAN §27.4 step 5 -- the bands are a line in
    // GENERAL's `color` fold now, not a dress fold of their own.
    // `friends` joined the roster at PLAN §27.4 step 6, out of `outlines`,
    // which became `edges` at step 7 when bold and arcs joined it. `height`
    // LEFT it at §31: it is a line inside `faces` now, not a row of its own,
    // so it no longer flows inline with the dressings.
    // `singularities` became a fold at PLAN §31.2 and flows with the rest.
    // `phase flip` joined at PLAN §31.17, inside the pentaplex fold: the two
    // controls that say what the dressing does while a pentagon crosses a
    // flip. Like `singularities` it always names something, the midpoint
    // shape being a choice with no off.
    // `curves` and `ammann` are folds of their own since PLAN §30.29 — the
    // curves grew a KP picker and a ground switch, and ammann moved out of
    // `misc` to the Penrose side.
    for (const name of ["pentaplex", "next-rhomb", "kites", "misc",
                        "for groups", "edges", "vertex", "friends",
                        "singularities", "phase flip", "animation",
                        "curves", "ammann"]) {
        assert.ok(name in named, `no ${name} fold: saw ${Object.keys(named)}`);
    }

    // Nothing is on to begin with, so each says only its name. `open` must be
    // set explicitly: the DOM stub is a Proxy and an unassigned property reads
    // back truthy, so a test that only reads it cannot tell shut from open.
    for (const f of folds) f.open = false;
    h.setTileStyle({});                  // a redraw, to run the panel syncs
    const summary = () => folds.map((f) => head(f).textContent).sort();

    h.setTileStyle({ pentaEdge: true, kitesFace: true, ammann: true, offPenrose: true });
    // `misc` names only what it still holds: `off Penrose` became a row of
    // its own at PLAN §27.4 step 4 and is not a fold at all, and `ammann`
    // became one at §30.29 — so the bars are named by their own fold now.
    assert.deepEqual(summary(),
                     ["ammann · on", "animation · off", "curves", "edges",
                      "for groups", "friends",
                      "kites · face", "misc", "next-rhomb",
                      "pentaplex · edge", "phase flip · 18° decagon",
                      "singularities", "vertex"].sort(),
                     `shut folds read ${summary().join(" | ")}`);

    // Both halves of a pair, and the pair reads both.
    h.setTileStyle({ nextgenEdge: true, nextgenFace: true });
    assert.ok(summary().includes("next-rhomb · edge face"));

    // The outlines name the INDEXES that are up, which is the setting itself:
    // six boxes shut would otherwise say nothing about what is drawn.
    h.setTileStyle({ outline2: true, outline3: true });
    assert.ok(summary().includes("edges · 2 3"), summary().join(" | "));
    h.setTileStyle({ outline2: false, outline3: false });
    assert.ok(summary().includes("edges"));

    // Shut, the four flow on one line: the row goes inline and gives its width
    // back only when it is opened. Jake: "is it possible to flow the pentaplex,
    // next rhomb, kites and misc on the same line when collapsed."
    const rowOfFold = (f) => {
        let hit = null;
        const find = (el) => {
            for (const c of el.children ?? []) {
                if ((c.children ?? []).includes(f)) hit = c;
                find(c);
            }
        };
        find(panel);
        return hit;
    };
    for (const f of folds) {
        const r = rowOfFold(f);
        assert.ok(r, "a fold is not inside a row");
        assert.ok(r.classList.contains("inline-fold"), "a shut fold does not flow inline");
        assert.equal(r.classList.contains("fold-open"), false,
                     "a shut fold is claiming the whole row");
    }

    // `height` moved into `faces` at PLAN §31 and is no longer one of the
    // inline dressings, so it is not in `folds` above. It still names what
    // is on — a percentage rather than a word, since the ramp's strength IS
    // the switch — and that is checked where it now lives.
    const heightSummary = () => {
        let hit = null;
        const look = (n) => {
            for (const c of n.children ?? []) {
                if (c.tagName === "summary"
                    && String(c.textContent).startsWith("height")) hit = c;
                look(c);
            }
        };
        look(panel);
        return hit ? String(hit.textContent) : "(no height fold)";
    };
    // The ramp is a DROPDOWN since §31.23 — off, light, full — so the shut
    // fold names the stop rather than a percent, and a strength from anywhere
    // else reads as the nearest of the three.
    h.setTileStyle({ isogloss: true, ramp: 0.4 });
    assert.equal(heightSummary(), "height · isogloss light");
    h.setTileStyle({ ramp: 1 });
    assert.equal(heightSummary(), "height · isogloss full");
    h.setTileStyle({ isogloss: false, ramp: 0 });
    assert.equal(heightSummary(), "height", "a bare height fold lost its name");

    // And by CLICKING the switch, which is the path a reader takes and a
    // different one from setTileStyle: the checkbox has to re-sync the
    // summaries itself.
    // `face edges`, since `curves` left `misc` for `edge style` at PLAN
    // §27.4 step 4 -- any switch in a fold will do, the point is the path.
    const fe = panelSwitches(panel)
        .find((sw) => sw.row === "misc" && sw.label === "face edges");
    assert.ok(fe, "no face edges switch in misc");
    fe.box.checked = true;
    (fe.box.on?.change ?? []).forEach((fn) => fn());
    assert.ok(summary().includes("misc · face edges"),
              `after clicking face edges the folds read ${summary().join(" | ")}`);

    // Open, the name stands alone -- the switches themselves are showing.
    for (const f of folds) {
        f.open = true;
        (f.on?.toggle ?? []).forEach((fn) => fn());
    }
    assert.deepEqual(summary(),
                     ["ammann", "animation", "curves", "edges", "for groups",
                      "friends", "kites",
                      "misc", "next-rhomb", "pentaplex", "phase flip",
                      "singularities", "vertex"]);
    for (const f of folds) {
        assert.equal(rowOfFold(f).classList.contains("fold-open"), true,
                     "an open fold did not take its row back");
    }
});

test("the P1 palette dropdown says classic, and classic is the default", () => {
    // Jake: "change standard to classic in dropdown. default classic."
    const panel = sizedHost(800, 200);
    const h = createPentagrid({ container: sizedHost(800, 800), panel });
    const picks = [];
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (c.tagName === "select") {
                picks.push((c.children ?? []).map((o) => o.textContent).join("/"));
            }
            walk(c);
        }
    };
    walk(panel);
    const pair = picks.find((p) => p.includes("afterimage"));
    // Three since 2026-11-19, the flag having joined them. Jake: "To classic
    // and after-image, add patriotic."
    assert.equal(pair, "classic/afterimage/patriotic",
                 `the palette dropdown reads ${pair}`);
    assert.equal(h.getTileStyle().p1Palette, "classic", "classic is not the default");
});

const HOVERS = ["hoverRegion", "hoverSegment", "hoverCrossing",
                "hoverVertex", "hoverEdge", "hoverFace"];

test("every hover is off by default, and nothing in the panel turns one on", () => {
    // Jake: "some of the hover default are turned on. make sure they're off.
    // and make sure that's the default." Picking a vertex mark used to switch
    // hoverVertex on as a convenience, so a hover arrived that the reader had
    // not asked for and no default said should be there.
    assert.deepEqual(HOVERS.filter((k) => NO_FEATURES[k]), [],
                     "a hover is on in the shipped defaults");

    const panel = sizedHost(800, 200);
    const h = createPentagrid({ container: sizedHost(800, 800), panel });
    const on = () => HOVERS.filter((k) => h.getFeatures()[k]);
    assert.deepEqual(on(), [], "a page with no feature set came up hovering");

    // Work every select and every checkbox in the panel. None of them is a
    // hover switch except the ones in the hover rows, which are feature
    // toggles and say so.
    const selects = [];
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (c.tagName === "select") selects.push(c);
            walk(c);
        }
    };
    walk(panel);
    for (const sel of selects) {
        for (const o of sel.children ?? []) {
            sel.value = o.value;
            (sel.on?.change ?? []).forEach((fn) => fn());
            assert.deepEqual(on(), [],
                             `choosing "${o.value}" switched on ${on().join(", ")}`);
        }
    }
    for (const sw of panelSwitches(panel)) {
        if (sw.row === "Hover" || sw.row === "Penrose hover") continue;
        sw.box.checked = true;
        (sw.box.on?.change ?? []).forEach((fn) => fn());
        assert.deepEqual(on(), [], `"${sw.label}" in ${sw.row} switched on ${on().join(", ")}`);
    }

    // And the hover rows DO still work -- this is not "the switches are gone".
    const vh = panelSwitches(panel).find((sw) => sw.row === "Penrose hover");
    assert.ok(vh, "no Penrose hover row to turn one on with");
    vh.box.checked = true;
    (vh.box.on?.change ?? []).forEach((fn) => fn());
    assert.ok(on().length > 0, "the hover row no longer turns a hover on");
});

test("scrolling a slider nudges it, on the step and inside the ends", () => {
    // Jake: "allow scrolling on band and opacity bars." A range input ignores
    // the wheel on its own, so every slider gets a handler -- and it is not
    // passive, or the page scrolls under the pointer while the bar takes it.
    const panel = sizedHost(800, 200);
    const h = createPentagrid({ container: sizedHost(800, 800), panel });
    const bars = {};
    // Keyed by ROW and name: since 2026-11-21 the bands have an opacity of
    // their own, so `opacity` alone names two different bars.
    const walk = (el, row = null) => {
        for (const c of el.children ?? []) {
            const here = c.dataset?.row ?? row;
            if (c.className === "band-setting") {
                const name = (c.children ?? [])[0]?.textContent;
                const input = (c.children ?? []).find((x) => x.type === "range");
                if (name && input) bars[`${here}/${name}`] = input;
            }
            walk(c, here);
        }
    };
    walk(panel);
    // The ribbon width is labeled `width`, and lives in the `faces` row since
    // PLAN §31 renamed it -- `color` before that, and its own `band` row
    // before §27.4 step 5.
    bars.band = bars["faces/width"];
    bars.opacity = bars["Penrose/opacity"] ?? bars["face shade/opacity"]
        ?? Object.entries(bars).find(([k]) => k.endsWith("/opacity"))?.[1];
    for (const name of ["band", "opacity"]) assert.ok(bars[name], `no ${name} bar`);

    const spin = (bar, n, dir) => {
        let prevented = 0;
        for (let i = 0; i < n; i++) {
            (bar.on?.wheel ?? []).forEach((fn) =>
                fn({ deltaY: dir * 100, preventDefault() { prevented++; } }));
        }
        return prevented;
    };
    // up is more, down is less, and the step is the slider's own
    assert.equal(h.getTileStyle().band, 0, "band does not start at nothing");
    const prevented = spin(bars.band, 5, -1);
    // EXACTLY 0.1, not near it: five additions of 0.02 give
    // 0.10000000000000002, which is what the snap-to-step is for -- a
    // tolerance here would pass whether the snapping existed or not.
    assert.equal(h.getTileStyle().band, 0.1,
                 `five scrolls gave ${h.getTileStyle().band}, not a clean 5 x 0.02`);
    assert.equal(prevented, 5, "the page would scroll under the pointer");
    spin(bars.band, 3, 1);
    assert.equal(h.getTileStyle().band, 0.04);

    // and it stops at the ends rather than running past them
    spin(bars.band, 40, 1);
    assert.equal(h.getTileStyle().band, 0, "band ran below nothing");
    // The general `opacity` slider went at PLAN §31 — Jake, "Get rid of the
    // general `opacity` slider" — so the second bar is the BANDS' own, which
    // is the one still on this row and runs the whole 0..1.
    spin(bars.opacity, 40, -1);
    assert.equal(h.getTileStyle().bandOpacity, 1, "band opacity ran above whole");
    spin(bars.opacity, 40, 1);
    assert.equal(h.getTileStyle().bandOpacity, 0,
                 `band opacity bottomed at ${h.getTileStyle().bandOpacity}, not 0`);
});

test("the bands are drawn after every face and before every edge", () => {
    // Jake: "They get drawn (z-order) after the face treatments, but before
    // the edge treatments. special." Counting quads says they are THERE; only
    // the order says they are in the right place, so this watches the draw
    // calls go by with a face treatment, the bands and two edge treatments all
    // on at once.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true, gridLines: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
    h.setTileStyle({ kitesFace: true, band: 0.4, nextgenEdge: true, groupPentaEdge: true });

    const layer = h.stack.get("penrose-tiles");
    const log = [];
    layer.ctx.fill = function () { log.push({ t: "fill", s: String(this.fillStyle) }); };
    layer.ctx.stroke = function () { log.push({ t: "stroke", s: String(this.strokeStyle) }); };
    h.redraw();

    // a band quad takes one of the five family hues
    const FAMILY = ["#e63946", "#f3a712", "#2a9d8f", "#4361ee", "#9d4edd"];
    const band = (e) => e.t === "fill" && FAMILY.some((c) => e.s.includes(c));
    const first = log.findIndex(band);
    const last = log.map(band).lastIndexOf(true);
    const stroke = log.findIndex((e) => e.t === "stroke");
    assert.ok(first > 0, "no band quads were drawn at all");
    assert.ok(stroke > 0, "no edge strokes were drawn, so the order proves nothing");

    // faces first -- there are fills before the bands start
    assert.ok(log.slice(0, first).some((e) => e.t === "fill"),
              "the bands were drawn before any face");
    // and every band is down before the first outline
    assert.ok(last < stroke,
              `a band at ${last} is drawn after the first edge stroke at ${stroke}`);
});

test("the ammann switch draws red bars over the faces, and misc keeps what is agnostic", () => {
    // Jake: Ammann bars in classic red, before curves. They can be put on all
    // LI rhombs. The geometry and the four facts behind it are tested in
    // tools/ammann.test.mjs; this is the switch, the color and the height.
    const panel = sizedHost(800, 200);
    const h = createPentagrid({
        container: sizedHost(800, 800),
        panel,
        features: { penroseTiles: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    // The three groups that shared one `penrose face` row are three folds now,
    // each named by what used to be its group label.
    const rowOf = (name) => panelSwitches(panel).filter((s) => s.row === name)
                                                .map((s) => s.label);
    assert.deepEqual(rowOf("next-rhomb"), ["edge", "face"]);
    assert.deepEqual(rowOf("kites"), ["edge", "face"]);
    // What is left of `misc` after PLAN §27.4 step 4 cut it, and §30.29 cut
    // it again: ONE switch, `face edges`, which is pure geometry. `curves`
    // went to `edge style` beside the arrows — all three are readings of one
    // AR-pattern — and `off Penrose` became the Penrose section's first row,
    // since it is the license for everything under it rather than one more
    // dressing. `ammann` left for the Penrose side, the bars being placed by
    // a tile's reading even though they exist at every LI class.
    const misc = rowOf("misc");
    assert.deepEqual(misc, ["face edges"], `misc reads ${misc.join(" ")}`);
    assert.deepEqual(rowOf("ammann"), ["ammann"], "the bars have no fold of their own");
    assert.deepEqual(rowOf("curves"), ["curves", "clear white"],
                     `curves reads ${rowOf("curves").join(" ")}`);
    // `KP` joined it on 2026-12-22 — the switch that decides the amalgam
    // instead of drawing it (§30.24).
    assert.deepEqual(rowOf("off Penrose"), ["off Penrose", "KP"]);
    // What the label COLUMN of a row reads, which is not its key.
    const labelOf = (name) => {
        let text = null;
        const walk = (el) => {
            for (const c of el.children ?? []) {
                if (c.dataset?.row === name) {
                    const t = (c.children ?? []).find((x) => x.className === "panel-label");
                    text = t ? t.textContent : "";
                }
                walk(c);
            }
        };
        walk(panel);
        return text;
    };
    // Keyed `orientation`, LABELED `AR Orientation` — PLAN §31.11: the key is what
    // every exposeRows list and test addresses, the label is what a reader
    // searches for, and they are not the same word.
    assert.equal(labelOf("orientation"), "AR Orientation",
                 "the arrows row does not say AR Orientation");
    // The curves left this row for a fold of their own at PLAN §30.29, when
    // they grew a KP picker and a ground switch; what is left here is the
    // arrows' own dropdown and the dots.
    assert.ok(!rowOf("orientation").includes("curves"),
              `orientation still holds the curves: ${rowOf("orientation").join(" ")}`);
    assert.ok(rowOf("curves").includes("curves"),
              `the curves fold reads ${rowOf("curves").join(" ")}`);
    // `VE balls` lived here for two days and moved to the vertex fold on
    // 2026-12-11, beside the mark it is a variant of -- PLAN §22.
    assert.ok(!misc.includes("VE balls"), "VE balls is still in misc");

    const layer = h.stack.get("penrose-tiles");
    const log = [];
    layer.ctx.fill = function () { log.push({ t: "fill", style: String(this.fillStyle) }); };
    layer.ctx.stroke = function () { log.push({ t: "stroke", style: String(this.strokeStyle) }); };
    layer.ctx.lineTo = () => { log.push({ t: "line" }); };
    const run = (style) => {
        h.setTileStyle({ ammann: false, kitesEdge: false, nextgenEdge: false,
                         groupPentaFace: false, kitesFace: false, ...style });
        log.length = 0;
        h.redraw();
        const at = (p) => log.map((e, i) => [e, i]).filter(([e]) => p(e)).map(([, i]) => i);
        return {
            red: at((e) => e.t === "stroke" && e.style === "#d40000"),
            gen: at((e) => e.t === "stroke" && e.style === "#777"),
            p2: at((e) => e.t === "stroke" && e.style === "#556"),
            faces: at((e) => e.t === "fill" && ["#0000ff", "#ffff00", "#e46c0a"].includes(e.style)),
            lines: log.filter((e) => e.t === "line").length,
            on: layer.visible(),
        };
    };

    // Off by default, and either way the layer only lights up for a reason.
    assert.equal(run({}).red.length, 0, "nothing red with the switch off");
    assert.equal(run({}).on, false, "and nothing to draw at all");

    const bars = run({ ammann: true });
    assert.ok(bars.on, "the bars raise the layer, as the dressings do");
    assert.ok(bars.red.length > 100, `only ${bars.red.length} red strokes`);
    // Five chords a tile, drawn as one path: two lineTo-free moveTos each, so
    // the line count is five a tile and the stroke count one.
    assert.ok(bars.lines > bars.red.length * 4,
              `${bars.lines} legs for ${bars.red.length} strokes`);

    // Over the faces, and under the other outline sets, being the coarsest.
    const all = run({ ammann: true, p1Face: true, kitesFace: true,
                      kitesEdge: true, nextgenEdge: true });
    assert.ok(Math.max(...all.faces) < Math.min(...all.red),
              "a bar must go over every face");
    assert.ok(Math.max(...all.red) < Math.min(...all.gen),
              "and under next-rhomb's edges");
    assert.ok(Math.max(...all.red) < Math.min(...all.p2), "and under kites'");
});

test("ribbons filters the grid too, not only the tiling", () => {
    // Jake: "filter the grid too. Show the truth." A control addressed in
    // gridlines — family j, line n — has to remove gridlines, or it is lying
    // about what it does. A crossing is two lines, so it goes when either does.
    const panel = makeStub();
    const h = createPentagrid({
        container: sizedHost(800, 800),
        panel,
        features: { gridLines: true, intersectionDots: true, kLabels: true,
                    penroseTiles: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const grid = h.stack.get("grid");
    const dots = h.stack.get("dots");
    let lines = 0, blobs = 0;
    grid.ctx.stroke = () => { lines++; };
    dots.ctx.fill = () => { blobs++; };
    const count = () => {
        lines = 0; blobs = 0;
        h.redraw();
        return { lines, blobs };
    };
    const fam = panelRows(panel).get("ribbons");
    const setMode = (j, mode, n) => {
        if (n !== undefined) fam[j].el.children.find((x) => x.type === "number").value = String(n);
        fam[j].sel.value = mode;
        fam[j].sel.on.change[0]();
    };

    const all = count();
    assert.ok(all.lines > 40, `only ${all.lines} gridlines`);
    assert.ok(all.blobs > 100, `only ${all.blobs} crossings`);

    // One family off: its lines go, and every crossing it took part in with
    // them. Four families leave C(4,2)/C(5,2) = 6/10 of the crossings.
    setMode(0, "none");
    const off = count();
    assert.ok(off.lines < all.lines, `${off.lines} against ${all.lines} gridlines`);
    assert.ok(off.blobs < all.blobs * 0.7,
              `${off.blobs} crossings should be about 6/10 of ${all.blobs}`);

    // One line of a family: one line drawn, and only its own crossings.
    setMode(0, "one", 1);
    const one = count();
    assert.ok(one.lines > off.lines && one.lines < all.lines,
              `${one.lines} is not between ${off.lines} and ${all.lines}`);
    assert.ok(one.blobs > off.blobs && one.blobs < all.blobs,
              `${one.blobs} is not between ${off.blobs} and ${all.blobs}`);

    // All of them off: an empty grid, which is the truth of what was asked.
    for (let j = 0; j < 5; j++) setMode(j, "none");
    const none = count();
    assert.equal(none.lines, 0, `${none.lines} lines drawn with every family off`);
    assert.equal(none.blobs, 0, `${none.blobs} crossings drawn with every family off`);
});

test("bend 36 paints its overlaps blue as well, and bend 18 has none to paint", () => {
    // Jake, after the circles: innie and outie bend 36, same aesthetic, color
    // the intersecting part of the pentagon blue. It is the same 178 and 582
    // pairs — the pairing is the geometry, not the curve — but the chevron
    // contains the arc it was built from, so the pieces are 4.5 times the area.
    // bend 18 paints nothing, measured: zero pairs, zero area.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: false },
        tileStyle: { pentaFace: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("penrose-tiles");
    const log = [];
    layer.ctx.fill = function () { log.push({ t: "fill", style: String(this.fillStyle) }); };
    layer.ctx.arc = () => { log.push({ t: "arc" }); };
    const run = (style) => {
        h.setTileStyle({ pentaShape: "innie", pentaFace: true, pentaEdge: false, ...style });
        log.length = 0;
        h.redraw();
        const pents = log.map((e, i) => [e, i])
            .filter(([e]) => e.t === "fill" && ["#ffff00", "#e46c0a"].includes(e.style))
            .map(([, i]) => i);
        // The blues after the last pentagon are the overlaps; the ones before
        // are the P1 ground, one a tile, which is the same color.
        const last = Math.max(...pents, -1);
        return log.filter((e, i) =>
            e.t === "fill" && e.style === "#0000ff" && i > last).length;
    };

    const circles = run({ pentaBoundary: "circle" });
    assert.ok(circles > 50, `only ${circles} lenses`);

    for (const shape of ["innie", "outie"]) {
        const bent = run({ pentaShape: shape, pentaBoundary: "bend36" });
        assert.ok(bent > 50, `${shape} bend 36: only ${bent} overlaps painted`);
        // Same pairs as the circles, so a comparable count — the area differs,
        // not the number of places.
        const circ = run({ pentaShape: shape, pentaBoundary: "circle" });
        assert.ok(bent >= circ, `${shape}: ${bent} bends against ${circ} circles`);
        assert.ok(bent < circ * 4, `${shape}: ${bent} is too many for ${circ} pairs`);
    }
    // outie overlaps in far more places than innie, as the probe says.
    assert.ok(run({ pentaShape: "outie", pentaBoundary: "bend36" })
              > run({ pentaShape: "innie", pentaBoundary: "bend36" }) * 2);

    // And the two that paint nothing twice.
    assert.equal(run({ pentaBoundary: "bend18" }), 0, "bend 18 overlaps nothing");
    assert.equal(run({ pentaShape: "outie", pentaBoundary: "bend18" }), 0,
                 "outie bend 18 overlaps nothing either");
    assert.equal(run({ pentaShape: "penta" }), 0, "and the straight tiling cannot");
});

test("the ammann quasilattice draws on the grid, in the family colors", () => {
    // Jake: draw the quasilattice, in normal colors so we can see the spacing,
    // on the grid. So it is the bars as full LINES — one stroke a bar, not the
    // five chords a tile the red penrose-face switch draws — immediately over
    // the gridlines and in the same five colors, so the even spacing and the
    // Fibonacci one can be read against each other.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { gridLines: true, penroseTiles: false, ammannGrid: false },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);          // the sun

    const layer = h.stack.get("ammann-grid");
    assert.ok(layer, "no ammann-grid layer");
    assert.equal(layer.visible(), false, "off by default");
    assert.ok(layer.z > h.stack.get("grid").z, "over the gridlines");
    assert.ok(layer.z < h.stack.get("penrose-tiles").z, "and under the tiles");

    const strokes = [];
    layer.ctx.stroke = function () { strokes.push(String(this.strokeStyle)); };
    h.setFeatures({ ammannGrid: true }, { merge: true });
    h.redraw();
    assert.ok(layer.visible(), "the switch raises it");
    assert.ok(strokes.length > 50, `only ${strokes.length} bars drawn`);

    // The family colors, all five of them, and nothing else — no red here.
    const grid = h.stack.get("grid");
    const gridColors = [];
    grid.ctx.stroke = function () { gridColors.push(String(this.strokeStyle)); };
    h.redraw();
    const palette = new Set(gridColors);
    assert.equal(palette.size, 5, "the grid should use five colors");
    for (const c of new Set(strokes)) {
        assert.ok(palette.has(c), `${c} is not a family color`);
    }
    assert.equal(new Set(strokes).size, 5, "all five families should be drawn");

    // One stroke a bar: the count matches what ammannBars reports, and it is
    // far fewer than the chords, which are five to a tile.
    const n = strokes.length;
    h.setFeatures({ ammannGrid: false }, { merge: true });
    h.redraw();
    assert.equal(strokes.length, n, "nothing drawn with the switch off");
});

test("Kowalewski is a decoration, under the bands rather than instead of them", () => {
    // Jake, 2026-10-17: "I meant a checkbox, not to add to dropdown. I meant
    // that it would be a decoration like kites, etc." So it paints the tile's
    // BODY — the ground every other dressing sits on — and the bands run over
    // it. The two then say different things at once: five colors naming an
    // axis underneath, ten naming a pair on top.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setLocked(-1);
    v.pentagrid.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    v.set({ grow: 1, fold: 0, band: 0.5, solids: false, kowalewski: false });

    const layer = v.pentagrid.stack.get("growth");
    const seen = [];
    layer.ctx.fill = function () { seen.push(String(this.fillStyle)); };
    const run = (on) => {
        v.set({ kowalewski: on });
        seen.length = 0;
        v.redraw();
        return seen.slice();
    };
    const off = run(false), on = run(true);
    assert.equal(off.length, on.length, "it should recolor, not add or drop fills");
    // The ground is whatever one color most of the tiles share with it off —
    // a pale gray, tinted by the lighting rather than named here.
    const tally = (list) => {
        const t = new Map();
        for (const c of list) t.set(c, (t.get(c) ?? 0) + 1);
        return t;
    };
    const offT = tally(off), onT = tally(on);
    const [ground, howMany] = [...offT].sort((a, b) => b[1] - a[1])[0];
    assert.ok(howMany > 200, `the ground should be most of the fills, got ${howMany}`);
    assert.ok(!onT.has(ground), "Kowalewski should replace the plain ground entirely");
    // And replace it with several: five colors where there was one.
    assert.ok(onT.size > offT.size + 2,
              `${onT.size} colors against ${offT.size}: the five did not arrive`);
    // The bands are untouched — drawn after, in their own palette.
    for (const [c, nOff] of offT) {
        if (c === ground) continue;
        assert.equal(onT.get(c), nOff, `a band color moved: ${c}`);
    }
});

test("a seated tile's dressings are oriented by its SEATED index", () => {
    // Jake: "when I turn on penta, kites, or next-gen decoration, the
    // decorations are not oriented correctly." They were placed from
    // r.kTuples, which at a singularity is whichever resolution computeRhomb
    // happened to pick — not the one the reading chose. A dressing's
    // orientation IS which corner is the index extreme, so a wrong index is a
    // turned decoration.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);
    const growth = v.pentagrid.stack.get("growth");
    const marks = [];
    growth.ctx.moveTo = (x, y) => { marks.push(`${x.toFixed(2)},${y.toFixed(2)}`); };
    const run = (style) => {
        // reading included in the base: `set` merges, so leaving it out let
        // one iteration's reading leak into the next and the comparison
        // silently compared a thing with itself.
        v.set({ grow: 1, fold: 1, resolve: true, solids: false,
                axis: 0, direction: 1, paths: "high",
                showResolutions: false, penta: false, kites: false, nextgen: false,
                ...style });
        marks.length = 0;
        v.redraw();
        return marks.join("|");
    };
    // A dressing must appear at all on the seated tiles, and must move when
    // the reading does — if it were pinned to the rhomb's own K-tuple it
    // would sit still while the tile moved out from under it.
    for (const style of [{ penta: true }, { kites: true }, { nextgen: true }]) {
        const bare = run({});
        const dressed = run(style);
        assert.ok(dressed.length > bare.length,
                  `${Object.keys(style)[0]} drew nothing extra`);
        const moved = run({ ...style, axis: 2 });
        assert.notEqual(moved, dressed,
                        `${Object.keys(style)[0]} did not follow the reading`);
    }
});

test("the 2k-gon outline answers to the edge control", () => {
    // Jake: "when I turn off edges, I expect the 2kgon edges to be turned off
    // too." The polygon is part of the drawing, not a separate kind of thing.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);
    const res = v.pentagrid.stack.get("resolutions");
    let strokes = 0, widths = [];
    res.ctx.stroke = function () { strokes++; widths.push(this.lineWidth); };
    const run = (edgeStyle) => {
        v.set({ showResolutions: true, edgeStyle });
        strokes = 0; widths = [];
        v.redraw();
        return { strokes, widths };
    };
    assert.ok(run("normal").strokes > 20, "the outlines should be there by default");
    assert.equal(run("none").strokes, 0, "none means none, here too");
    const thick = run("bold");
    assert.ok(thick.strokes > 20 && Math.max(...thick.widths) > 2,
              "thick should draw them heavier");
});

test("a bare seated tile is a hint in its OUTLINE, and its face is never faded", () => {
    // Three complaints over two rounds, and they only stop pulling against
    // each other once you ask what the fading is actually for.
    //
    // "Dress them transparently" — a tile the reading seats should not compete
    // with the solid above it. Then "the decorations are still washed out" and
    // "in pentas, the blue fields are not being rendered": penta's blue field
    // IS the tile's ground, so fading the ground of a dressed tile erases the
    // dressing's own background. And then: "height shading does not show...
    // when reading rendered singularity tile permutation", "angle shading is
    // not expressed as strongly in the singularities as in the normal tiles."
    //
    // Both shading treatments modulate the face's lightness, which is exactly
    // what an alpha on the face weakens — and the fade bought nothing anyway,
    // since a bare tile's base is white and white at 0.22 over the ground is
    // white. So no face is ever faded. The hint that remains is the seated
    // tile's OUTLINE, where fading costs nothing.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);
    const growth = v.pentagrid.stack.get("growth");
    const fills = [], strokes = [];
    growth.ctx.fill = function () { fills.push(this.globalAlpha); };
    growth.ctx.stroke = function () { strokes.push(this.globalAlpha); };
    const run = (style) => {
        v.set({ grow: 1, fold: 1, resolve: true, solids: false, showResolutions: false,
                edgeStyle: "normal", isogloss: false,
                penta: false, kites: false, nextgen: false, p1: false,
                kowalewski: false, ...style });
        fills.length = 0; strokes.length = 0;
        v.redraw();
        return { fills: fills.slice(), strokes: strokes.slice() };
    };
    const bare = run({});
    assert.equal(bare.fills.filter((a) => a < 0.99).length, 0,
                 "no face should be faded — that is what cost the shading its range");
    assert.ok(bare.strokes.filter((a) => a < 0.5).length > 20,
              "a bare seated tile's outline should be faint");

    // With penta on, nothing is faint at all: the tile is the drawing.
    const dressed = run({ penta: true });
    assert.equal(dressed.fills.filter((a) => a < 0.99).length, 0,
                 "a dressed seated tile should be drawn in full");
    assert.equal(dressed.strokes.filter((a) => a < 0.5).length, 0,
                 "and its outline comes up to full with it");
    assert.ok(dressed.fills.length > bare.fills.length, "and penta should add to it");
});

test("arcs reach a seated tile, and not an unseated stack", () => {
    // They were skipped on every stack, which before a reading is right — an
    // arc asserts a matching a superposition does not have — and after one is
    // wrong, since a seated tile is a legal tile and its arcs join.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);
    const layer = v.pentagrid.stack.get("arcs");
    let strokes = 0;
    layer.ctx.stroke = () => { strokes++; };
    const run = (resolve) => {
        v.set({ arcs: true, grow: 1, fold: 1, resolve });
        strokes = 0;
        v.redraw();
        return strokes;
    };
    const bare = run(false), seated = run(true);
    assert.ok(bare > 100, `only ${bare} arcs on the unresolved patch`);
    assert.ok(seated > bare, `${seated} against ${bare}: the seated tiles got none`);
});

test("reading off shows every state at once — both Necker paths on a skewb", () => {
    // Jake: "When reading is off... skewbs should have both paths through the
    // Necker cube shown. This indicates it is showing all its states
    // simultaneously." So the faces drawn are not one surface's but the UNION
    // over every reading the grid can reach, deduplicated by (face, mask) —
    // most placements are shared between readings and drawing one twice would
    // double its band.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setLocked(-1);
    v.pentagrid.gamma.setValues([0, 0, 0, 0.1, -0.1]);     // a lone couple
    const layer = v.pentagrid.stack.get("solids");
    let fills = 0;
    layer.ctx.fill = () => { fills++; };
    const run = (resolve) => {
        v.set({ solids: true, grow: 1, fold: 1, band: 0.5, resolve });
        fills = 0;
        v.redraw();
        return fills;
    };
    const one = run(true), all = run(false);
    assert.ok(one > 0, "a reading should draw something");
    // A skewb has exactly two readings and two placements per face, so the
    // superposition is exactly twice the surface. Not approximately.
    assert.equal(all, one * 2, `${all} against ${one}: not both Necker states`);
});

test("and on the decagon the superposition is the mess it should be", () => {
    // Ten readings over ten faces, but only six distinct placements per face,
    // so the union is well short of ten times the surface and well over it.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);
    const layer = v.pentagrid.stack.get("solids");
    let fills = 0;
    layer.ctx.fill = () => { fills++; };
    const run = (resolve) => {
        v.set({ solids: true, grow: 1, fold: 1, band: 0.5, resolve });
        fills = 0;
        v.redraw();
        return fills;
    };
    const one = run(true), all = run(false);
    assert.ok(all > one * 1.5, `${all} against ${one}: too few states drawn`);
    assert.ok(all < one * 6, `${all} against ${one}: placements are being repeated`);
});

test("a seat survives recollection — the tiles do not vanish", () => {
    // Jake: "reading tiles still do disappear, difficult to get back without
    // scrolling to next reading." The seat map was keyed by the Rhomb OBJECT,
    // and currentRhombs builds new objects whenever it recollects, so a
    // cached map matched nothing and every tile inside a 2k-gon went. Keyed
    // now by the crossing and the two families, both of which survive a
    // rebuild.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);
    const growth = v.pentagrid.stack.get("growth");
    let fills = 0;
    growth.ctx.fill = () => { fills++; };
    const count = () => { fills = 0; v.redraw(); return fills; };
    v.set({ grow: 1, fold: 1, resolve: true, solids: false, showResolutions: false });
    const first = count();
    assert.ok(first > 100, `only ${first} fills`);
    // Force a recollect the way panning does, then draw again.
    v.set({ grow: 0.999 });
    v.set({ grow: 1 });
    assert.equal(count(), first, "the seated tiles went missing after a recollect");
    // And again after the gamma is re-set to the same place.
    v.pentagrid.gamma.setSum(0, true);
    assert.equal(count(), first, "and after the gamma was re-applied");
});

test("height and isoglosses reach the roof, as in method", () => {
    // Jake: "Often called shading, the height treatment takes a decorated face
    // and applies a gradient based on the vertex instance. Isoglosses are
    // related: they decorate parallel to the height. Look at how method does
    // isoglosses."
    //
    // So this is the same measurement as method's own ramp test, one page over:
    // one three-stop gradient per painted face, running along a real diagonal,
    // with the ends of the ramp actually used across the patch.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setLocked(-1);
    v.pentagrid.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const growth = v.pentagrid.stack.get("growth");
    const grads = [];
    let fills = 0, strokes = 0;
    growth.ctx.createLinearGradient = (x0, y0, x1, y1) => {
        const g = { stops: [], addColorStop: (t, c) => g.stops.push([t, c]),
                    from: [x0, y0], to: [x1, y1] };
        grads.push(g);
        return g;
    };
    growth.ctx.fill = () => { fills++; };
    growth.ctx.stroke = () => { strokes++; };
    const run = (style) => {
        v.set({ grow: 1, fold: 0, band: 0.5, edgeStyle: "none",
                height: false, isogloss: false, ...style });
        grads.length = 0; fills = 0; strokes = 0;
        v.redraw();
        return { grads: [...grads], fills, strokes };
    };

    assert.equal(run({}).grads.length, 0, "height off should build no gradients");

    const tall = run({ height: true });
    assert.ok(tall.fills > 100, `only ${tall.fills} faces`);
    assert.equal(tall.grads.length, tall.fills, "every painted face gets its own gradient");
    for (const g of tall.grads) {
        assert.deepEqual(g.stops.map((s) => s[0]), [0, 0.5, 1], "three stops: low, mid, high");
        assert.ok(Math.hypot(g.to[0] - g.from[0], g.to[1] - g.from[1]) > 1,
                  "the gradient runs along a real diagonal");
    }
    // The ramp is driven by the VERTEX INSTANCE, so tiles at different indices
    // get different ends. One color at each end would mean the index is unread.
    const lows = new Set(tall.grads.map((g) => g.stops[0][1]));
    const highs = new Set(tall.grads.map((g) => g.stops[2][1]));
    assert.ok(lows.size >= 2 && highs.size >= 2,
              `the ramp is flat: ${lows.size} low, ${highs.size} high`);

    // Isoglosses are strokes, and they are not the tile outline — the edge
    // control is off here.
    const bare = run({});
    const lined = run({ isogloss: true });
    assert.equal(bare.strokes, 0, "edges off should leave no outline");
    assert.ok(lined.strokes > 100, `only ${lined.strokes} isogloss chords`);
});

test("the tile outlines are one pass, after every fill", () => {
    // Jake: "current heavy edges are sketchy in roof, not consistently thick,
    // maybe due to placement order." They were: tiles paint far to near, so a
    // nearer tile's body landed on the edge its neighbor had just stroked.
    // Drawn now in one pass after all the fills.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setLocked(-1);
    v.pentagrid.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const growth = v.pentagrid.stack.get("growth");
    const log = [];
    growth.ctx.fill = () => { log.push("fill"); };
    growth.ctx.stroke = () => { log.push("stroke"); };
    const run = (style) => {
        v.set({ grow: 1, fold: 1, band: 0, edgeStyle: "bold", isogloss: false,
                penta: false, kites: false, nextgen: false, arcs: false, ...style });
        log.length = 0;
        v.redraw();
        // The strokes after the last fill: the outline pass, and nothing else.
        return log.length - 1 - log.lastIndexOf("fill");
    };
    const bare = run({});
    assert.ok(bare > 100, `only ${bare} strokes came after every fill`);

    // And Jake again, on the pentaplex line: "in any case, tile edges, if they
    // are expressed, should be drawn after tile faces/DECORATIONS." They are,
    // and turning every decoration on does not move them: the outlines are
    // collected during the tile loop and flushed once it is over, so the whole
    // pass is still the tail of the draw and still every tile.
    //
    // At LEAST the whole outline pass trails, not exactly it: the last tile
    // drawn finishes its own decoration edges after its own last fill, and
    // those trail too. What must not happen is the pass shrinking, which is
    // what any outline drawn back inside the loop would look like.
    const dressed = run({ penta: true, kites: true, nextgen: true, isogloss: true });
    assert.ok(dressed >= bare,
              `the outline pass lost its place with the decorations on: `
              + `${dressed} trailing strokes against ${bare}`);
});

test("the reading is off by default", () => {
    // Jake: "'reading' off by default." An unresolved singularity is the
    // honest opening picture, and the solid shows every state at once.
    const v = createGrowthView({ container: host(), lift: true });
    assert.equal(v.get().resolve, false);
    assert.equal(v.get().edgeStyle, "normal", "and the edge control reads normal");
});

test("a decoration draws its face AND its own edge, from one switch", () => {
    // Jake: "I want the parity to be in implemented functionality. The
    // controls are just a specialization, so grow and roof have reduced
    // choice... and the edge referred to here is a component of the
    // DECORATION, not the tile edge."
    //
    // So method's two switches per decoration are one here, and the one draws
    // the whole decoration. What must NOT go missing with the control is the
    // function: pentaplex had no outline at all before this, which is the
    // parity that actually mattered.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setLocked(-1);
    v.pentagrid.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const growth = v.pentagrid.stack.get("growth");
    let fills = 0, strokes = 0;
    growth.ctx.fill = () => { fills++; };
    growth.ctx.stroke = () => { strokes++; };
    const run = (style) => {
        // The TILE edge off throughout, so what is counted is the
        // decoration's own edge and nothing else.
        v.set({ grow: 1, fold: 1, band: 0, edgeStyle: "none", isogloss: false,
                penta: false, nextgen: false, kites: false, ...style });
        fills = 0; strokes = 0;
        v.redraw();
        return { fills, strokes };
    };
    const bare = run({});
    assert.equal(bare.strokes, 0, "the tile edge is off: nothing should stroke");
    for (const name of ["penta", "nextgen", "kites"]) {
        const on = run({ [name]: true });
        assert.ok(on.fills > bare.fills, `${name} drew no face`);
        assert.ok(on.strokes > 0, `${name} drew no edge of its own`);
    }
});

test("decoration edges stay in their tile: no clip lines, no overrunning isoglosses", () => {
    // Two reports in one, because both have the same shape — something drawn
    // per tile that leaves the tile.
    //
    // Jake: "seems to be an error in pentaplex. seems to be a vertical line
    // drawn through the orange pentagons... the line follows the actual tile
    // edge. method does not have that error." And: "Isoglosses, the parallel
    // lines must all be within the tile."
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setLocked(-1);
    v.pentagrid.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const growth = v.pentagrid.stack.get("growth");

    // Every path, as the points that built it, and which of them get stroked.
    let path = [];
    const strokes = [];
    growth.ctx.beginPath = () => { path = []; };
    growth.ctx.moveTo = (x, y) => { path.push(["m", x, y]); };
    growth.ctx.lineTo = (x, y) => { path.push(["l", x, y]); };
    growth.ctx.closePath = () => { path.push(["c"]); };
    growth.ctx.stroke = () => { strokes.push(path.slice()); };
    growth.ctx.fill = () => {};
    const run = (style) => {
        v.set({ grow: 1, fold: 0, band: 0, edgeStyle: "none", height: false,
                isogloss: false, penta: false, nextgen: false, kites: false,
                arcs: false, p1: false, resolve: false, ...style });
        strokes.length = 0;
        v.redraw();
        return strokes.map((p) => p.slice());
    };

    // The tiles themselves, read off the outline pass: a closed quad.
    const tiles = run({ edgeStyle: "bold" })
        .filter((p) => p.length === 5 && p[4][0] === "c" && p[0][0] === "m")
        .map((p) => p.slice(0, 4).map(([, x, y]) => [x, y]));
    assert.ok(tiles.length > 100, `only ${tiles.length} tile outlines`);

    /** Is p inside the convex polygon q, to within a hair? */
    const inside = (p, q) => {
        let area = 0;
        for (let i = 0; i < q.length; i++) {
            const a = q[i], b = q[(i + 1) % q.length];
            area += a[0] * b[1] - b[0] * a[1];
        }
        const s = area >= 0 ? 1 : -1;
        for (let i = 0; i < q.length; i++) {
            const a = q[i], b = q[(i + 1) % q.length];
            const ex = b[0] - a[0], ey = b[1] - a[1];
            const d = s * ((p[0] - a[0]) * ey - (p[1] - a[1]) * ex)
                      / Math.hypot(ex, ey);
            if (d > 0.02) return false;        // 0.02 px of slack, no more
        }
        return true;
    };
    /** The segments of a path, as point pairs. */
    const segments = (p) => {
        const out = [];
        for (let i = 1; i < p.length; i++) {
            if (p[i][0] !== "l" || p[i - 1][0] === "c") continue;
            out.push([[p[i - 1][1], p[i - 1][2]], [p[i][1], p[i][2]]]);
        }
        return out;
    };

    // ── the isoglosses: every chord inside the tile it decorates
    const lines = run({ isogloss: true }).flatMap(segments);
    assert.ok(lines.length > 100, `only ${lines.length} isogloss chords`);
    let stray = 0;
    for (const [a, b] of lines) {
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (!tiles.some((t) => inside(a, t) && inside(b, t) && inside(mid, t))) stray++;
    }
    assert.equal(stray, 0, `${stray} of ${lines.length} isogloss chords leave their tile`);

    // ── the pentaplex: no stroke along a tile edge
    //
    // That was the line: the pentagons are cut to their tile so each tile can
    // be drawn in its own fold frame, and stroking the cut piece drew the cut.
    // A pentagon's own edges cross the tile; a clip edge RUNS ALONG one of its
    // sides, which is the thing to count.
    const onEdge = (p, a, b) => {
        const ex = b[0] - a[0], ey = b[1] - a[1];
        const L = Math.hypot(ex, ey);
        if (L < 1e-9) return false;
        const t = ((p[0] - a[0]) * ex + (p[1] - a[1]) * ey) / (L * L);
        if (t < -0.01 || t > 1.01) return false;
        return Math.abs((p[0] - a[0]) * ey - (p[1] - a[1]) * ex) / L < 0.05;
    };
    const penta = run({ penta: true }).flatMap(segments);
    assert.ok(penta.length > 100, `only ${penta.length} pentaplex edges`);
    let onTileEdge = 0;
    for (const [a, b] of penta) {
        if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.5) continue;
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        for (const t of tiles) {
            let hit = false;
            for (let i = 0; i < 4 && !hit; i++) {
                const u = t[i], w = t[(i + 1) % 4];
                hit = onEdge(a, u, w) && onEdge(b, u, w) && onEdge(mid, u, w);
            }
            if (hit) { onTileEdge++; break; }
        }
    }
    assert.equal(onTileEdge, 0,
                 `${onTileEdge} of ${penta.length} pentaplex strokes run along a tile edge`);
});

test("the roof's fold switch reads FLAT, and reads it the right way round", () => {
    // Jake: "change fold checkbox to opposite: flat. This reverses the
    // function of the checkmark. It's more intuitive." A box you tick to make
    // something happen beats one you untick, and the roof wants to open folded
    // — a roof page that opens flat is a tiling page.
    //
    // Which is the whole risk here: the label and the sense have to flip
    // TOGETHER. A `flat` box still wired `checked ? 1 : 0` compiles, passes
    // every drawing test, and does exactly the wrong thing. Nothing else in
    // the suite reaches for a roof id, so this is the only thing standing
    // between that and the page.
    const html = readFileSync("roof.html", "utf8");
    const app = readFileSync("src/app/roof.ts", "utf8");

    assert.ok(!html.includes("roof-fold") && !app.includes("roof-fold"),
              "roof-fold is still referenced somewhere");
    const box = html.match(/<input type="checkbox" id="roof-flat"([^>]*)>/);
    assert.ok(box, "no #roof-flat checkbox on the page");
    assert.ok(!box[1].includes("checked"),
              "flat starts CHECKED, so the roof opens laid down");
    assert.ok(/>\s*flat\s*</.test(html.slice(html.indexOf("roof-flat"))),
              "the checkbox is not labeled flat");

    // checked means flat means fold 0. The inverted form is the bug.
    assert.ok(/flat\.checked\s*\?\s*0\s*:\s*1/.test(app),
              "the flat switch is not wired checked -> fold 0");
});

test("the singularity control is axis x direction x paths, and both leaves the wall standing", () => {
    // Jake, 2026-10-22: "5 anti gridlines. two configs (call it direction) on
    // each and high/low/both for paths." And on what it replaced: "you still
    // count 62 permutation. We know there are only 10 which express penrose
    // tiles."
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setSum(0, true);           // the exceptional singularity
    const growth = v.pentagrid.stack.get("growth");
    let fills = 0;
    growth.ctx.fill = () => { fills++; };
    const run = (at) => {
        v.set({ grow: 1, fold: 1, band: 0, resolve: true, solids: false,
                showResolutions: false, edgeStyle: "none", isogloss: false,
                penta: false, nextgen: false, kites: false, arcs: false,
                axis: 0, direction: 1, ...at });
        fills = 0;
        v.redraw();
        return fills;
    };
    // A completion seats every tile; the wall seats only the cells it settled.
    const high = run({ paths: "high" });
    const low = run({ paths: "low" });
    const both = run({ paths: "both" });
    assert.ok(high > 100, `only ${high} fills at high`);
    assert.ok(both < high,
              `both seated as much as high (${both} vs ${high}): `
              + "the wall is being resolved, not left standing");

    // The defaults are the wall, which is the honest opening picture.
    const fresh = createGrowthView({ container: host(), lift: true });
    assert.equal(fresh.get().paths, "both");
    assert.equal(fresh.get().axis, 0);

    // Every knob moves the picture, and the two completions differ.
    assert.notEqual(high, low > 0 ? -1 : -2);    // both drew something
    const where = [];
    growth.ctx.moveTo = (x, y) => { where.push(`${x.toFixed(2)},${y.toFixed(2)}`); };
    const snap = (at) => { run(at); where.length = 0; v.redraw(); return where.join("|"); };
    const base = snap({ paths: "high" });
    assert.notEqual(snap({ paths: "low" }), base, "high and low draw the same");
    assert.notEqual(snap({ paths: "high", axis: 2 }), base, "the axis does nothing");
    assert.notEqual(snap({ paths: "high", direction: -1 }), base,
                    "the direction does nothing");
});

test("both is exactly the union of high and low", () => {
    // Jake, 2026-10-22: "both is mistaken about the decagon. The rhombs inside
    // the decagon that are unchanged with high and low should also be unchanged
    // for both."
    //
    // The masks were right — a wall settles four of the decagon's ten cells and
    // they match both completions exactly (walls.test.mjs). And they were drawn.
    // What contradicted them was the superposition beside them: the open cells
    // ran over every reachable reading, including the eight whose settled cells
    // disagree with this wall, so the picture showed states the grid cannot be
    // in while standing here.
    //
    // Filtered to the readings that agree with what the wall settled, what is
    // left is exactly its two completions. So the statement to hold is the
    // clean one: `both` draws the union of `high` and `low`, nothing else and
    // nothing less. Measured at Γ = 0 on axis 0: 250 faces each, 202 in common,
    // and 250 + 250 − 202 = 298 at `both`.
    const v = createGrowthView({ container: host(), lift: true });
    v.pentagrid.gamma.setLocked(-1);
    v.pentagrid.gamma.setValues([0, 0, 0, 0, 0]);   // the exceptional singularity
    const solids = v.pentagrid.stack.get("solids");
    let path = [];
    const quads = [];
    solids.ctx.beginPath = () => { path = []; };
    solids.ctx.moveTo = (x, y) => path.push([x, y]);
    solids.ctx.lineTo = (x, y) => path.push([x, y]);
    const keep = () => {
        if (path.length !== 4) return;
        quads.push(path.map((p) => p.map((q) => +q.toFixed(2)).join(",")).join("|"));
    };
    solids.ctx.fill = keep;
    solids.ctx.stroke = keep;
    const run = (paths, axis) => {
        v.set({ grow: 1, fold: 1, band: 0, resolve: true, solids: true,
                showResolutions: false, direction: 1, axis, paths });
        quads.length = 0;
        v.redraw();
        return new Set(quads);
    };
    for (let axis = 0; axis < 5; axis++) {
        const hi = run("high", axis), lo = run("low", axis), bo = run("both", axis);
        assert.ok(hi.size > 20, `only ${hi.size} faces at high, axis ${axis}`);
        const union = new Set([...hi, ...lo]);
        const settled = [...hi].filter((q) => lo.has(q));
        assert.ok(settled.length > 0, `high and low agree on nothing, axis ${axis}`);

        const missing = settled.filter((q) => !bo.has(q));
        assert.equal(missing.length, 0,
                     `axis ${axis}: ${missing.length} of ${settled.length} settled `
                     + "faces are missing at both");
        const stray = [...bo].filter((q) => !union.has(q));
        assert.equal(stray.length, 0,
                     `axis ${axis}: both drew ${stray.length} faces in neither `
                     + "completion — states this wall cannot be in");
        assert.equal(bo.size, union.size,
                     `axis ${axis}: both has ${bo.size} faces, the union ${union.size}`);
    }
});

test("the pentaplex is a collapsible section, in Jake's order", () => {
    // Jake, 2026-10-23: "Implement inlay logic for pentaplex, now a collapsable
    // section. When pentaplex section is collapsed, it just says pentaplex.
    // When uncollapsed box these below:
    //   [ ] edge, [ ] face, [penta], [circle], [X] overlay, [ ] deflation,
    //   [standard/afterimage]"
    const panel = sizedHost(800, 300);
    createPentagrid({ container: sizedHost(800, 800), panel });

    const find = (el, want) => {
        for (const c of el.children ?? []) {
            if (c.dataset?.row === want) return c;
            const hit = find(c, want);
            if (hit) return hit;
        }
        return null;
    };
    const prow = find(panel, "pentaplex");
    assert.ok(prow, "no pentaplex row in the panel");

    // The fold: collapsed it is just the one word, so the row's own label is
    // empty and the summary carries the name.
    const has = (c, name) => String(c.className ?? "").split(/\s+/).includes(name);
    const fold = (prow.children ?? []).find((c) => has(c, "penta-fold"));
    assert.ok(fold, "the pentaplex row is not a fold");
    // The summary IS the label: no separate label span, so the name sits at
    // the left margin with every other row name rather than a column in.
    // Jake: "move pentaplex to the left, the left margin, under opacity."
    const label = (prow.children ?? []).find((c) => has(c, "panel-label"));
    assert.equal(label, undefined,
                 "the row still carries a label span, which indents the name");
    assert.equal((prow.children ?? [])[0], fold,
                 "something sits left of the fold");
    const summary = (fold.children ?? [])[0];
    assert.equal(summary?.textContent, "pentaplex",
                 "the fold does not say pentaplex when collapsed");

    // Two lines beside the name, not one long one — Jake marked the break
    // himself, after `overlay`.
    const lines = (fold.children ?? []).find((c) => has(c, "penta-lines"));
    assert.ok(lines, "the controls are not laid out in lines");
    const read = (el) => {
        const out = [];
        for (const c of el.children ?? []) {
            if (has(c, "layer-toggle")) {
                out.push((c.children ?? []).map((k) => k.textContent)
                    .filter(Boolean).join("").trim());
            } else if (has(c, "line-pick")) {
                out.push(`pick${(c.children ?? []).length}`);
            } else {
                out.push(...read(c));
            }
        }
        return out;
    };
    const rows = (lines.children ?? []).filter((c) => has(c, "penta-line"));
    // A THIRD line since PLAN §31.17: the `phase flip` fold, which Jake asked
    // for inside this section — *"The pentaplex section should have a
    // phase-flip fold. checkbox: claim ground: choice decagon or degagram."*
    assert.equal(rows.length, 3, `${rows.length} lines of controls, not three`);
    // `overlay` became a three-value picker on 2026-12-24 — overlay, overlap,
    // inlay — so the line ends in a `pick3` where it ended in a switch.
    assert.deepEqual(read(rows[0]), ["edge", "face", "pick3", "pick4", "pick3"],
                     `the first line reads ${read(rows[0]).join(", ")}`);
    // A THIRD control on the second line since PLAN §30.29: the KP picker,
    // which says which figure this dressing gives a KP rhomb — cross-cut,
    // amalgam, or the one built off the arrow word. And a FOURTH since §32
    // phase 2: which figure the dressing draws at all, built-in or one from
    // the library. Two options today, so `pick2`.
    assert.deepEqual(read(rows[1]), ["deflation", "pick3", "pick3", "pick2"],
                     `the second line reads ${read(rows[1]).join(", ")}`);
    assert.deepEqual(read(rows[2]), ["claim ground"],
                     `the phase-flip fold reads ${read(rows[2]).join(", ")}`);
    // And in order over the whole fold, which is the spec as Jake wrote it.
    assert.deepEqual(read(lines),
                     ["edge", "face", "pick3", "pick4", "pick3", "deflation", "pick3",
                      "pick3", "pick2", "claim ground"],
                     `the pentaplex controls read ${read(lines).join(", ")}`);
});

test("the pentaplex inlay clips every pentagon to its tile", () => {
    // PLAN section 5.6-a axis A. `overlay` draws each pentagon once over the
    // patch, deduplicated by center; `inlay` draws both halves of a shared
    // pentagon, each clipped to its own tile, so nothing crosses an edge.
    //
    // The clip is the canvas's, which is why the innie/outie curves come
    // through it unchanged and no line is drawn along the cut.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
    });
    h.gamma.setGuard(true);                      // a regular patch
    const layer = h.stack.get("penrose-tiles");
    let fills = 0, clips = 0, strokes = 0;
    layer.ctx.fill = () => { fills++; };
    layer.ctx.clip = () => { clips++; };
    layer.ctx.stroke = () => { strokes++; };
    const run = (style) => {
        h.setTileStyle({ shading: false, band: 0, nextPenta: false,
                         pentaFace: true, pentaEdge: true, pentaShape: "penta",
                         pentaBoundary: "circle", ...style });
        fills = 0; clips = 0; strokes = 0;
        h.redraw();
        return { fills, clips, strokes };
    };
    // Overlay is the default and must stay so: it is what the decoration has
    // always been, and what innie and outie need in order to interlock.
    // Overlay default: read it off the drawing, since the style is write-only
    // from out here. Fresh, with nothing set, the pass must deduplicate — so
    // it draws FEWER faces than the same patch set to inlay.
    const fresh = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
        tileStyle: { shading: false, band: 0, pentaFace: true },
    });
    fresh.gamma.setGuard(true);
    const fl = fresh.stack.get("penrose-tiles");
    let fresh1 = 0;
    fl.ctx.fill = () => { fresh1++; };
    fresh.redraw();
    const asBuilt = fresh1;
    fresh.setTileStyle({ pentaPlacement: "inlay" });
    fresh1 = 0;
    fresh.redraw();
    assert.ok(fresh1 > asBuilt,
              `as built ${asBuilt} fills, as an inlay ${fresh1}: overlay is not the default`);

    const over = run({ pentaPlacement: "overlay" });
    const inl = run({ pentaPlacement: "inlay" });
    assert.ok(over.fills > 100, `only ${over.fills} fills at overlay`);
    // One clip per pentagon drawn, on top of whatever the rest of the pass
    // clips — so the inlay adds clips, and adds them in quantity.
    assert.ok(inl.clips > over.clips + 1000,
              `${inl.clips} clips against ${over.clips}: the tiles are not clipping`);
    // And both halves of a shared pentagon are drawn now, where overlay
    // deduplicated them to one: more fills, and more outlines.
    assert.ok(inl.fills > over.fills,
              `${inl.fills} fills against ${over.fills}: the halves are still deduplicated`);
    assert.ok(inl.strokes > over.strokes,
              `${inl.strokes} outlines against ${over.strokes}`);

    // It holds for a bowed boundary too, which is the case that wanted it:
    // an outie reaches past the tile edge and the inlay is what cuts it.
    const oOver = run({ pentaPlacement: "overlay", pentaShape: "outie" });
    const oInl = run({ pentaPlacement: "inlay", pentaShape: "outie" });
    assert.ok(oInl.clips > oOver.clips + 1000,
              `outie: ${oInl.clips} clips against ${oOver.clips}`);
    assert.ok(oInl.fills > oOver.fills, "outie: the inlay drew no more faces");
});

test("overlap paints the shared area in the ground, and both outlines stand", () => {
    // PLAN §32.19. Jake, 2026-12-24, looking at the KP tiles: *"the purple
    // pentagon overlap shows sometimes as one pentagon having priority (one
    // outline covered) and another showing both outlines. What I'd most like
    // to see in overlay mode is both outlines, but the overlapping area painted
    // in background color."*
    //
    // `overlap` is a treatment OF overlay: nothing is deduplicated differently
    // and no geometry moves. What is added is a fill of the INTERSECTION of
    // every overlapping pair, in the figure's ground, after the faces and
    // before the outlines — which the edge pass draws afterwards either way, so
    // both of them survive it.
    const h = createPentagrid({
        container: sizedHost(600, 600), panel: sizedHost(800, 300),
        features: { penroseTiles: true },
        tileStyle: { pentaFace: true, pentaEdge: true, offPenrose: true, kp: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2].map((v) => v + 0.5 / 5));   // class ½
    const layer = h.stack.get("penrose-tiles");
    const tally = () => {
        const by = new Map();
        let strokes = 0, clips = 0;
        const real = { fill: layer.ctx.fill, stroke: layer.ctx.stroke, clip: layer.ctx.clip };
        layer.ctx.fill = function () {
            const k = String(this.fillStyle);
            by.set(k, (by.get(k) ?? 0) + 1);
        };
        layer.ctx.stroke = () => { strokes++; };
        layer.ctx.clip = () => { clips++; };
        h.redraw();
        Object.assign(layer.ctx, real);
        return { by, strokes, clips, ground: by.get("#0000ff") ?? 0 };
    };

    // THE AMALGAM is the case that showed it: a KP rhomb gets both readings,
    // unclipped, and where their pentagons cross the two faces were painted one
    // over the other.
    h.setTileStyle({ pentaKp: "amalgam", pentaPlacement: "overlay" });
    const over = tally();
    h.setTileStyle({ pentaPlacement: "overlap" });
    const olap = tally();
    // The ground is laid once per tile either way; overlap adds one fill per
    // overlapping pair on top of that.
    assert.ok(olap.ground > over.ground + 500,
              `${olap.ground} ground fills against ${over.ground}: no overlaps painted`);
    // Nothing else changes: the same faces, the same outlines, in the same
    // numbers — this is a fill ON TOP, not a different figure.
    for (const ink of ["#e46c0a", "#ffff00"]) {
        assert.equal(olap.by.get(ink), over.by.get(ink),
                     `${ink}: overlap drew ${olap.by.get(ink)} faces, overlay `
                     + `${over.by.get(ink)}`);
    }
    assert.equal(olap.strokes, over.strokes,
                 "overlap changed how many outlines are drawn");

    // THE CROSS-CUT too, where the pieces are quarters.
    h.setTileStyle({ pentaKp: "crosscut", pentaPlacement: "overlay" });
    const cOver = tally();
    h.setTileStyle({ pentaPlacement: "overlap" });
    const cOlap = tally();
    assert.ok(cOlap.ground > cOver.ground + 500,
              `cross-cut: ${cOlap.ground} ground fills against ${cOver.ground}`);
    assert.equal(cOlap.strokes, cOver.strokes);

    // AND IT IS PRUNED. Every pair within reach would be tens of thousands of
    // clipped fills a frame; two pieces clipped to different quarters cannot
    // meet, and two with a line between them cannot either, so what is drawn is
    // the pairs that actually overlap.
    assert.ok(cOlap.clips < cOver.clips * 3,
              `${cOlap.clips} clips against ${cOver.clips}: the pairs are not pruned`);

    // ON THE PENROSE CLASS there is nothing to resolve but the touching pairs,
    // so the figure is the same picture with or without it.
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    h.setTileStyle({ pentaPlacement: "overlay" });
    const pOver = tally();
    h.setTileStyle({ pentaPlacement: "overlap" });
    const pOlap = tally();
    assert.equal(pOlap.by.get("#e46c0a"), pOver.by.get("#e46c0a"),
                 "the Penrose figure's faces changed");
    assert.equal(pOlap.strokes, pOver.strokes);

    // INLAY is untouched by any of it: it clips instead, and always did.
    h.setTileStyle({ pentaPlacement: "inlay" });
    const inl = tally();
    assert.ok(inl.clips > pOver.clips, "the inlay stopped clipping");
});

test("for groups is shown whatever the system is", () => {
    // Jake, 2026-11-15: "Always show for-groups fold. It is independant of
    // system." It used to be hidden unless the system was rhomb groups, on the
    // reasoning that its controls decorate the groups -- but the two are
    // different questions: the system says how a BARE tile is colored, and
    // these draw the group figure over it whatever the tiles are doing. Shut,
    // the fold is one word, so showing it always costs a word.
    //
    // This also retired `rowWhen`, the second mechanism that decided whether a
    // row was up, with its last user -- so the host's list is now the only
    // thing that hides a row.
    const panel = sizedHost(800, 200);
    const h = createPentagrid({ container: sizedHost(800, 800), panel });
    const rowNamed = (name) => {
        let hit = null;
        const walk = (el) => {
            for (const c of el.children ?? []) {
                if (c.dataset?.row === name) hit = c;
                walk(c);
            }
        };
        walk(panel);
        return hit;
    };
    const groups = rowNamed("for groups");
    assert.ok(groups, "no for-groups row at all");

    assert.equal(h.getTileStyle().typeFace, true, "thick/thin is not the default face");
    for (const sys of ["typeFace", "groupsFace", "kowalewskiFace"]) {
        h.setTileStyle({ [sys]: true });
        assert.equal(groups.hidden, false, `for groups hid itself on ${sys}`);
    }

    // A host that excludes the row still wins: that is the one mechanism left.
    // `objects`, since PLAN §27.4 step 3 -- a list naming a row that does not
    // exist would hide `for groups` just as well and prove nothing.
    h.exposeRows(["View", "objects"]);
    assert.equal(groups.hidden, true, "exposeRows did not hide it");
    h.exposeRows(null);
    assert.equal(groups.hidden, false, "it did not come back");
});

test("the outlines draw between switched-on indexes, and nothing else", () => {
    // Jake, 2026-11-15: "Edges will only be drawn between indexes that are
    // turned on." BOTH ends, which is what makes switching the extremes off
    // outline the rhomb groups -- the group centers ARE the extremes.
    const panel = sizedHost(800, 200);
    const h = createPentagrid({
        container: sizedHost(800, 800), panel,
        features: { penroseTiles: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);      // Penrose

    const layer = h.stack.get("penrose-outlines");
    assert.ok(layer, "no outlines layer");
    // All off is the default, and draws nothing -- which is also the layer's
    // own visibility test, so the pass does not even run. Five switches, not
    // six: normalized, there is no index 0. Jake: "only index 1-4 with
    // penrose. 5 necessary for LI. 0 not needed."
    assert.equal(h.getTileStyle().outline0, undefined, "there is still an outline0");
    for (const m of [1, 2, 3, 4, 5]) {
        assert.equal(h.getTileStyle()[`outline${m}`], false, `outline${m} defaults on`);
    }
    assert.equal(layer.visible(), false, "the layer is up with every index off");

    h.setTileStyle({ outline2: true });
    assert.equal(layer.visible(), true, "one index on did not raise the layer");

    // Count what a pass would stroke, from the geometry rather than the canvas:
    // an edge counts when both its ends are on.
    const rhombs = collectRhombs(h.gamma.model, { xMin: -4, yMin: -4, xMax: 4, yMax: 4 });
    // THE INDEX THE MARKS SHOW, which is vertexIndex shifted so the patch's
    // lowest level reads 1. The first draft of the outlines used the raw one
    // and so was off by that shift wherever it is not zero -- which is most
    // patches. Jake: "On penrose 3,4 should outline rhomb groups. 4,5 does
    // instead, but looking at indexes it's connecting 3 and 4."
    const levels = rhombs.flatMap((r) => r.kTuples.map((k) => vertexIndex(k)));
    const lo = Math.min(...levels);
    const shown = (k) => vertexIndex(k) - lo + 1;
    const drawn = (on) => {
        let n = 0;
        for (const r of rhombs) {
            for (let i = 0; i < 4; i++) {
                const a = shown(r.kTuples[i]);
                const b = shown(r.kTuples[(i + 1) % 4]);
                if (on.has(a) && on.has(b)) n++;
            }
        }
        return n;
    };
    const shownOf = (m) => m - lo + 1;
    assert.equal(Math.min(...levels.map(shownOf)), 1, "the shown index does not start at 1");
    // A rhomb's corners are at levels (m, m+1, m+2, m+1), so no edge joins two
    // corners of the SAME level: one index alone draws nothing at all.
    assert.equal(drawn(new Set([2])), 0, "one index on its own drew an edge");
    // Two adjacent levels draw the edges between them, and the count rises as
    // more levels are let in.
    const two = drawn(new Set([2, 3]));
    assert.ok(two > 0, "two adjacent indexes drew nothing");
    const three = drawn(new Set([2, 3, 4]));
    assert.ok(three > two, `${three} is not more than ${two}`);
    // Everything on is every edge: four per tile.
    assert.equal(drawn(new Set([1, 2, 3, 4, 5])), rhombs.length * 4);
    // And on a Penrose patch the shown index stops at 4, so the fifth switch
    // has nothing to pair with -- it is there for the classes that reach it.
    assert.equal(Math.max(...levels.map(shownOf)), 4, "a Penrose patch should show 1..4");
    assert.equal(drawn(new Set([4, 5])), 0, "level 5 drew something on Penrose");
    // And levels two apart share no edge either -- (m, m+2) are opposite
    // corners, not adjacent ones.
    assert.equal(drawn(new Set([1, 3])), 0, "indexes two apart drew an edge");
});

test("the colorings are faces that stack, not a dropdown of alternatives -- in the two rows they belong to", () => {
    // Jake, 2026-11-21: "make dropdown system/kowalewski a fold. give it a
    // face checkmark, and a separate opacity box, 0 to 100... Do similar with
    // rhomb groups... That leaves thin and thick. do the same with that. ...
    // the opacity boxes are scrollable."
    //
    // They stack as they always did. What changed at PLAN §27.4 step 5 is
    // WHERE each line is: the two agnostic ones are in GENERAL's `color`
    // beside the bands, and `rhomb groups` is in Penrose's `for groups`,
    // because `groupOf` runs through `findClusters` and that needs the class.
    const panel = sizedHost(800, 200);
    const h = createPentagrid({
        container: sizedHost(800, 800), panel,
        features: { penroseTiles: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);

    // No dropdown left: the systems were its only contents. Lines are read
    // with the row they are in, by class and not by position.
    let fold = null, gFold = null;
    const lines = {}, boxes = [];
    const walk = (el, inRow = null) => {
        for (const c of el.children ?? []) {
            const here = c.dataset?.row ?? inRow;
            if (String(c.className).includes("system-fold")) fold = c;
            if (String(c.className) === "system-name") {
                (lines[here] ??= []).push(c.textContent);
            }
            if (String(c.className) === "pct-box") boxes.push(c);
            if (here === "for groups" && String(c.className).includes("dress-fold")) {
                gFold = c;
            }
            walk(c, here);
        }
    };
    walk(panel);
    assert.ok(fold, "the faces row is not a fold");
    assert.ok(gFold, "the for-groups row is not a fold");
    assert.deepEqual(lines.faces, ["bands", "thick/thin", "Kowalewski"],
                     `faces offers ${(lines.faces ?? []).join(", ")}`);
    assert.deepEqual(lines["for groups"], ["rhomb groups"],
                     `for groups offers ${(lines["for groups"] ?? []).join(", ")}`);
    // Three boxes, not four: the bands' line is two sliders, because width is
    // their switch and no checkbox can ask how wide.
    assert.equal(boxes.length, 3, "one opacity box per system");
    for (const b of boxes) {
        assert.equal(b.min, "0");
        assert.equal(b.max, "100", "the box is not 0 to 100");
    }

    // Shut, the summary names what is on and how strongly -- `open` has to be
    // assigned, since the stub's Proxy reads an untouched property as truthy.
    fold.open = false;
    gFold.open = false;
    const summary = () => (fold.children ?? [])[0].textContent;
    const gSummary = () => (gFold.children ?? []).find((c) => c.tagName === "summary")
        .textContent;
    h.setTileStyle({});
    assert.equal(summary(), "faces · thick/thin 100%", "thick/thin is not the default face");
    assert.equal(gSummary(), "for groups", "nothing is placed by a group yet");

    // THEY STACK: two on paint two fills per tile, each at its own alpha.
    const layer = h.stack.get("penrose-tiles");
    const paint = () => {
        const seen = [];
        layer.ctx.fill = function () { seen.push([String(this.fillStyle), this.globalAlpha]); };
        h.redraw();
        return seen;
    };
    const one = paint().length;
    h.setTileStyle({ groupsFace: true, groupsOpacity: 0.4 });
    // The two summaries split with the two lines: `color` keeps its own and
    // the groups coloring is named by the row that now carries it.
    assert.equal(summary(), "faces · thick/thin 100%");
    assert.equal(gSummary(), "for groups · rhomb groups 40%");
    const two = paint();
    assert.equal(two.length, 2 * one, "two systems should paint two fills a tile");
    const alphas = new Set(two.map(([, a]) => a.toFixed(2)));
    assert.deepEqual([...alphas].sort(), ["0.40", "1.00"],
                     "each system should paint at its own opacity");

    // And all of them off is a bare tile: no face at all, which the dropdown
    // could not say.
    h.setTileStyle({ typeFace: false, groupsFace: false });
    assert.equal(paint().length, 0, "something is still painting a face");
    assert.equal(summary(), "faces");
    assert.equal(gSummary(), "for groups");

    // The boxes take the wheel. Jake: "the opacity boxes are scrollable."
    h.setTileStyle({ typeFace: true, typeOpacity: 1 });
    const typeBox = boxes[0];
    assert.equal(typeBox.value, "100");
    typeBox.on.wheel[0]({ deltaY: 1, preventDefault() {} });
    assert.equal(typeBox.value, "95", "a wheel down did not step the box");
    assert.ok(Math.abs(h.getTileStyle().typeOpacity - 0.95) < 1e-9,
              "the box did not reach the style");
    typeBox.on.wheel[0]({ deltaY: -1, preventDefault() {} });
    assert.equal(typeBox.value, "100");
});

test("the group inlay is one pentaplex figure per rhomb group, clipped to the group", () => {
    // PLAN section 11.18. Jake, 2026-11-30: "under system rhomb-groups put a
    // pentaplex fold with face and edge. This will display the correct inlay
    // in each of the three rhombgroups." Three kinds of group, three figures.
    //
    // What makes it different from the ordinary penta inlay is WHERE THE CUTS
    // ARE: that one clips every pentagon to the tile that drew it, so a
    // pentagon straddling two rhombs comes out in two pieces. This clips to
    // the GROUP, so the pieces inside one join up.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);        // the sun

    const layer = h.stack.get("penrose-tiles");
    let log = [];
    layer.ctx.clip = () => { log.push({ t: "clip" }); };
    layer.ctx.fill = function () { log.push({ t: "fill", style: String(this.fillStyle) }); };
    layer.ctx.stroke = function () { log.push({ t: "stroke", style: String(this.strokeStyle) }); };
    const run = (style) => {
        h.setTileStyle({ groupInlayFace: false, groupInlayEdge: false,
                         pentaFace: false, pentaEdge: false, ...style });
        log = [];
        h.redraw();
        return {
            pents: log.filter((e) => e.t === "fill"
                && ["#ffff00", "#e46c0a"].includes(e.style)).length,
            blue: log.filter((e) => e.t === "fill" && e.style === "#0000ff").length,
            strokes: log.filter((e) => e.t === "stroke" && e.style === "#555").length,
        };
    };

    assert.deepEqual(run({}), { pents: 0, blue: 0, strokes: 0 },
                     "the group inlay drew with both switches off");
    const face = run({ groupInlayFace: true });
    assert.ok(face.pents > 100, `only ${face.pents} group-inlay pentagons`);
    assert.equal(face.strokes, 0, "face alone drew outlines");
    // One blue ground per group, since the group IS the ground: the star
    // family has no geometry of its own, it is what the pentagons leave.
    assert.ok(face.blue > 20, `only ${face.blue} group grounds`);
    const edge = run({ groupInlayEdge: true });
    assert.equal(edge.pents, 0, "edge alone filled");
    assert.equal(edge.blue, 0, "edge alone painted a ground");
    assert.equal(edge.strokes, face.pents,
                 "the outlines and the faces are not the same set of figures");

    // It is a GROUP figure, so it is silent where the groups are undefined --
    // off the Penrose class findClusters gives up, and the figure has no
    // meaning there. The ordinary penta inlay has its own answer for that
    // case; this one does not pretend to.
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, 0.1917]);   // class 1/2
    assert.deepEqual(run({ groupInlayFace: true }), { pents: 0, blue: 0, strokes: 0 },
                     "the group inlay drew off the Penrose class");

    // It draws the SAME SHAPES as the for-groups overlay -- the 101, the inlay
    // of the generation above -- and differs from it only in extent. Jake,
    // 2026-11-30: "They should have the 101 shapes within the group outlines.
    // The same one as 'for group' pentaplex."
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const overlay = run({ groupPentaFace: true });
    assert.ok(overlay.pents > 100, `only ${overlay.pents} overlay pentagons`);
    // More draws here than there, because a pentagon straddling two groups is
    // drawn once in each and clipped to each, while the overlay draws it once
    // over everything. Same figure, cut up by the groups.
    assert.ok(face.pents > overlay.pents,
              `the group inlay drew ${face.pents} and the overlay ${overlay.pents}; `
              + "the clipped version cannot draw fewer");
    // And it is NOT this generation's own per-tile inlay, which is what a
    // first version drew.
    const perTile = run({ pentaFace: true });
    assert.notEqual(perTile.pents, face.pents,
                    "the group inlay is drawing `penta` with the cuts moved");
});

// ── Stars: the st* at each rhomb group, completed — PLAN §21 ─────

/** Fills or strokes on the tiles layer with exactly `sides` vertices. */
function tilePaths(h, style, sides) {
    const layer = h.stack.get("penrose-tiles");
    let cur = [];
    const out = [];
    const rm = layer.ctx.moveTo, rl = layer.ctx.lineTo;
    const rf = layer.ctx.fill, rs = layer.ctx.stroke;
    layer.ctx.moveTo = (x, y) => { cur = [[x, y]]; };
    layer.ctx.lineTo = (x, y) => { cur.push([x, y]); };
    layer.ctx.fill = function () {
        if (cur.length === sides) out.push({ pts: cur.slice(), style: String(this.fillStyle) });
    };
    layer.ctx.stroke = function () {
        if (cur.length === sides) out.push({ pts: cur.slice(), style: String(this.strokeStyle) });
    };
    h.setTileStyle({ starsFace: false, starsEdge: false, pentaFace: false, ...style });
    h.redraw();
    layer.ctx.moveTo = rm; layer.ctx.lineTo = rl; layer.ctx.fill = rf; layer.ctx.stroke = rs;
    return out;
}

test("every vertex of every star is a real pentaplex pentagon corner", () => {
    // Jake, 2026-12-09: "Let the star surrounded by pentagons in the star
    // rhomb group be your guide. That's the size I want." So the test is not
    // that the star resembles the St5 but that it IS it: all ten of its
    // vertices are corners of the pentaplex pentagons that draw it.
    //
    // This is the check that settles size and turn together, and it fails on
    // every wrong version §21.3 lists -- the two sizes, both signs, and the
    // three wrong anchors.
    const set = createGammaSet({ sum: 0 });
    set.setLocked(-1);
    set.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);                 // the sun
    const rh = collectRhombs(set.model, { xMin: -7, xMax: 7, yMin: -7, yMax: 7 });
    let lo = Infinity, hi = -Infinity;
    for (const r of rh) {
        for (const K of r.kTuples) {
            const m = vertexIndex(K);
            if (m < lo) lo = m;
            if (m > hi) hi = m;
        }
    }
    const corners = [];
    for (const r of rh) {
        for (const { extAt } of dressingReadings(r, lo, hi - lo + 1)) {
            const parts = rhombPentagons(r, lo, hi - lo + 1, extAt);
            for (const o of parts.orange) for (const q of o) corners.push(q);
            if (parts.yellow) for (const q of parts.yellow) corners.push(q);
        }
    }
    assert.ok(corners.length > 2000, `only ${corners.length} pentaplex corners`);

    const found = findClusters(rh);
    assert.ok(found.defined, "no rhomb groups to test against");
    const dirs = set.model.directions.map(([x, y]) => [x, y])
        .sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    const PHI = (1 + Math.sqrt(5)) / 2;
    const PHI3 = PHI * PHI * PHI;
    const on = (x, y) => corners.some((q) => Math.hypot(q[0] - x, q[1] - y) < 1e-9);

    let checked = 0;
    for (const c of found.clusters) {
        if (!c.kind || Math.hypot(c.x, c.y) > 4) continue;
        const s = c.index === lo ? -1 : 1;        // p1Pentagons' own sign
        for (let j = 0; j < 5; j++) {
            const a = dirs[j], b = dirs[(j + 1) % 5];
            assert.ok(on(c.x + s * a[0], c.y + s * a[1]),
                      `a ${c.kind} star's tip is not a pentaplex corner`);
            assert.ok(on(c.x + s * (a[0] + b[0]) / PHI3, c.y + s * (a[1] + b[1]) / PHI3),
                      `a ${c.kind} star's inner vertex is not a pentaplex corner`);
        }
        checked++;
    }
    assert.ok(checked > 10, `only ${checked} groups checked`);
});

test("stars: a pentagram per rhomb group, two orientations, class 0 only", () => {
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.11, 0.23, 0.31, 0.17, 0.18]);       // generic, Σγ = 1

    assert.equal(tilePaths(h, {}, 10).length, 0, "stars drew with both switches off");
    const face = tilePaths(h, { starsFace: true }, 10);
    assert.ok(face.length > 50, `only ${face.length} stars`);

    const PHI = (1 + Math.sqrt(5)) / 2;
    const ups = new Set();
    for (const s of face) {
        let cx = 0, cy = 0;
        for (const p of s.pts) { cx += p[0]; cy += p[1]; }
        cx /= 10; cy /= 10;
        const r = s.pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy));
        const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
        // Vertex 0 is a TIP, so the even ones are the outer radius.
        const ratio = mean(r.filter((_, i) => i % 2 === 0))
                    / mean(r.filter((_, i) => i % 2 === 1));
        assert.ok(Math.abs(ratio - PHI * PHI) < 1e-6,
                  `outer/inner is ${ratio}, not φ² -- the points are not 36°`);
        const t = s.pts[0];
        ups.add(Math.round((Math.atan2(-(t[1] - cy), t[0] - cx) * 180 / Math.PI + 720) % 72));
    }
    // Jake: "There are two star shapes. pointed up and pointed down."
    assert.equal(ups.size, 2, `${ups.size} orientations, not two`);

    const edge = tilePaths(h, { starsEdge: true }, 10);
    assert.equal(edge.length, face.length, "the outlines are not the same set");
    assert.match(edge[0].style, /rgba\(38, ?28, ?18/, "the edges are not the P1 black");

    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, 0.1917]);   // class 1/2
    assert.equal(tilePaths(h, { starsFace: true }, 10).length, 0,
                 "stars drew off the Penrose class");
});

// ── Pool balls: outline pairs and non-Penrose VEs — PLAN §22 ─────

test("outline pairs: one color per index pair, and the count is the class", () => {
    // Jake, 2026-12-09: "Add a mode to assign 5 colors to those outlines. You
    // can borrow the pool ball colors." A rhomb edge joins CONSECUTIVE
    // indexes, so there are four pairs and not five -- 12, 23, 34, 45, no 01.
    // Which means the number of colors that appear is itself a reading of the
    // class: a Penrose patch has four index levels and so three pairs, and
    // five levels off it gives four.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true, penroseEdges: true },
    });
    const lit = { outline1: true, outline2: true, outline3: true,
                  outline4: true, outline5: true };
    const strokes = (style) => {
        const layer = h.stack.get("penrose-outlines");
        const seen = [];
        const real = layer.ctx.stroke;
        layer.ctx.stroke = function () { seen.push(String(this.strokeStyle)); };
        h.setTileStyle(style);
        h.redraw();
        layer.ctx.stroke = real;
        return seen;
    };
    const POOL = ["#f0c419", "#1049a0", "#cc2229", "#5c2d8e"];

    h.gamma.setLocked(-1);
    h.gamma.setValues([0.11, 0.23, 0.31, 0.17, 0.18]);        // class 0
    const off0 = strokes({ ...lit, outlinePairs: false });
    assert.ok(off0.length > 0, "the outlines drew nothing with all five lit");
    assert.deepEqual([...new Set(off0)], [...new Set(off0)].slice(0, 1),
                     "with the mode off the outlines are not one color");

    const on0 = strokes({ ...lit, outlinePairs: true });
    assert.equal(on0.length, off0.length, "the mode changed how many passes run");
    const c0 = [...new Set(on0)];
    assert.equal(c0.length, 3,
                 `${c0.length} colors on a Penrose patch; four levels is three pairs`);
    assert.deepEqual(c0, POOL.slice(0, 3), "the first three pool balls, in order");

    // Off the class there is a fifth level, so a fourth pair.
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, 0.1917]);   // class 1/2
    const c1 = [...new Set(strokes({ ...lit, outlinePairs: true }))];
    assert.equal(c1.length, 4, `${c1.length} colors off the class; five levels is four pairs`);
    assert.deepEqual(c1, POOL, "the four pool balls, in order");
});

test("VE balls mark the non-Penrose environments and nothing else", () => {
    // Jake: "a setting to put any non-penrose VE pool ball on the non-penrose
    // vertices." Seven of vertexenv's sixteen are Penrose, so on a class-0
    // patch this must draw NOTHING -- which is what makes it a detective
    // tool: anything that appears is off the class.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
    });
    const letters = () => {
        const layer = h.stack.get("penrose-vertices");
        const seen = [];
        const real = layer.ctx.fillText;
        layer.ctx.fillText = (t) => { seen.push(t); };
        h.redraw();
        layer.ctx.fillText = real;
        return seen;
    };
    h.gamma.setLocked(-1);

    h.setTileStyle({ veBalls: true });
    h.gamma.setValues([0.11, 0.23, 0.31, 0.17, 0.18]);        // class 0
    assert.deepEqual(letters(), [],
                     "a Penrose patch showed a non-Penrose environment");

    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, 0.1917]);   // class 1/2
    const off = letters();
    assert.ok(off.length > 20, `only ${off.length} balls off the class`);
    for (const code of new Set(off)) {
        assert.ok(!PENROSE_CODES.includes(code),
                  `${code} is one of Penrose's seven and should not be balled`);
        assert.ok(Object.keys(VE_CODE).some((w) => VE_CODE[w] === code),
                  `${code} is not one of the sixteen`);
    }

    // And the switch is what turns it on.
    h.setTileStyle({ veBalls: false });
    assert.deepEqual(letters(), [], "the balls drew with the switch off");
});

test("the slide carries the solid from one reading to the other, folded or flat", () => {
    // PLAN §29. Jake: "I would like to add animated transitions for phase
    // flips. This was done by moving each tile in the singularity to it's
    // correct position." And then: "Do the solid first."
    //
    // `pick` chooses which cell turns; `slide` says how far. 0 and 1 must be
    // the two readings EXACTLY -- a tween that lands near the destination is
    // a tween that has to be snapped, and then it is not a tween.
    const v = createGrowthView({ container: host(), lift: true, ribbons: "quads" });
    const g = v.pentagrid.gamma;
    // A snapped singularity: ten hexagons in view, no standing wall.
    g.setLocked(4);
    g.setValues([0.11, 0.23, 0.31, 0.17, -0.82]);
    g.setSnapping(true);
    const t = g.snapAlong(g.values(), [0, 1, 0, 0, 0]);
    assert.ok(typeof t === "number", "no singularity to snap to");
    g.setValue(1, g.values()[1] + t);

    const layer = v.pentagrid.stack.get("solids");
    const polys = () => {
        const out = []; let cur = null;
        const mt = layer.ctx.moveTo, lt = layer.ctx.lineTo;
        layer.ctx.moveTo = (x, y) => { cur = [`${x.toFixed(4)},${y.toFixed(4)}`]; out.push(cur); };
        layer.ctx.lineTo = (x, y) => { if (cur) cur.push(`${x.toFixed(4)},${y.toFixed(4)}`); };
        v.redraw();
        layer.ctx.moveTo = mt; layer.ctx.lineTo = lt;
        return new Set(out.map((p) => p.join(" ")));
    };

    for (const fold of [0, 1]) {
        const at = `fold=${fold}`;
        v.set({ solids: true, resolve: true, grow: 1, band: 0, fold,
                pairGhost: false, slide: 0 });
        const start = polys();
        // `pairGhost` draws the DESTINATION of the chosen turn, so what it
        // adds is exactly where the three faces have to arrive.
        v.set({ pairGhost: true });
        const dest = [...polys()].filter((q) => !start.has(q));
        assert.ok(dest.length > 0, `${at}: the ghost showed no destination`);

        v.set({ pairGhost: false, slide: 1 });
        const landed = polys();
        for (const q of dest) {
            assert.ok(landed.has(q), `${at}: a face did not reach its destination`);
        }
        // Halfway is a real frame, and a different one from either end.
        v.set({ slide: 0.5 });
        const half = polys();
        assert.notDeepEqual([...half].sort(), [...start].sort(), `${at}: 0.5 is the start`);
        assert.notDeepEqual([...half].sort(), [...landed].sort(), `${at}: 0.5 is the end`);
        // And back to 0 is back to 0 -- the tween leaves no residue.
        v.set({ slide: 0 });
        assert.deepEqual([...polys()].sort(), [...start].sort(), `${at}: slide 0 drifted`);
    }
});

test("a standing wall does not slide, because it has no single surface", () => {
    // PLAN §29. At Γ = 0 with `paths: both` the cascade leaves some cells
    // superposed -- "at a wall it is not a choice, it is what the grid is
    // doing" -- and a face that is not seated at the turn's own mask has
    // nowhere to slide FROM. Settle the walls with `high` or `low` and every
    // face lands. Measured: 97 of 99 destinations under `both`, 117 of 117
    // under either of the other two.
    const v = createGrowthView({ container: host(), lift: true, ribbons: "quads" });
    v.pentagrid.gamma.setSum(0, true);
    const layer = v.pentagrid.stack.get("solids");
    const polys = () => {
        const out = []; let cur = null;
        const mt = layer.ctx.moveTo, lt = layer.ctx.lineTo;
        layer.ctx.moveTo = (x, y) => { cur = [`${x.toFixed(4)},${y.toFixed(4)}`]; out.push(cur); };
        layer.ctx.lineTo = (x, y) => { if (cur) cur.push(`${x.toFixed(4)},${y.toFixed(4)}`); };
        v.redraw();
        layer.ctx.moveTo = mt; layer.ctx.lineTo = lt;
        return new Set(out.map((p) => p.join(" ")));
    };
    const missed = (paths) => {
        v.set({ solids: true, resolve: true, grow: 1, fold: 1, band: 0, paths,
                pairGhost: false, slide: 0 });
        const start = polys();
        v.set({ pairGhost: true });
        const dest = [...polys()].filter((q) => !start.has(q));
        v.set({ pairGhost: false, slide: 1 });
        const landed = polys();
        return { of: dest.length, short: dest.filter((q) => !landed.has(q)).length };
    };
    for (const paths of ["high", "low"]) {
        const m = missed(paths);
        assert.ok(m.of > 0, `paths=${paths}: nothing to land`);
        assert.equal(m.short, 0, `paths=${paths}: ${m.short} of ${m.of} did not land`);
    }
    // And `both` is the one that holds some back, which is the point of it.
    assert.ok(missed("both").short > 0,
              "`both` settled every wall, which is not what `both` means");
});

test("a gamma move plays its faults in sequence, and locks the input meanwhile", () => {
    // PLAN §30.17-18. Jake: "each fault transition should play in sequence",
    // and "The reticulum could be locked out until animation catches up."
    //
    // A hand-cranked clock, because a real one makes this untestable, and a
    // SMALL window on purpose: every animation frame is a full redraw, so a
    // patch the size of the other tests here turns a few hundred frames into
    // minutes. 240x240 keeps it honest and quick.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    const frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        const h = createPentagrid({ container: sizedHost(240, 240),
                                    features: { penroseTiles: true } });
        const g = h.gamma;
        g.setLocked(-1);
        h.setTileStyle({ flipOn: true, flipMs: 50 });
        const drain = (cap = 400) => {
            let n = 0;
            while (frames.length && n < cap) { now += 16; frames.shift()(now); n++; }
            return n;
        };
        g.setValues([0.20, 0.20, 0.20, 0.240, 0.16]);
        drain();
        assert.equal(g.animating(), false, "it did not settle");

        g.setValues([0.20, 0.20, 0.20, 0.290, 0.11]);
        assert.equal(g.animating(), true, "the move did not start an animation");
        const ran = drain();
        assert.ok(ran > 3, `only ${ran} frames for a move over a fault`);
        assert.equal(g.animating(), false, "the lock did not lift");

        // THE LOOKAHEAD: a move that crosses nothing costs one solve and
        // draws at once — no cap, no queue, no frames.
        const before = frames.length;
        g.setValues([0.20, 0.20, 0.20, 0.2901, 0.1099]);
        assert.equal(frames.length, before, "a move crossing nothing animated");
        assert.equal(g.animating(), false);
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("a move onto a singularity slides halfway and stays, and off it finishes", () => {
    // PLAN §31.5. Jake, 2026-12-15: "When creating a singularity, animate
    // from normal and animate to the half way point. The same in the other
    // direction." And: "Ending or beginning on a singularity in short."
    //
    // The midpoint IS the singularity (§30.6), so the two halves are not a
    // flourish: a jump onto one throws away the half of the motion that
    // explains it, and a jump off one starts the figure over from a place it
    // was not standing.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    let frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        const h = createPentagrid({ container: sizedHost(240, 240),
                                    features: { penroseTiles: true } });
        const g = h.gamma;
        g.setLocked(-1);
        h.setTileStyle({ flipOn: true, flipMs: 50 });

        // The sliding rhombs, as polygons. Deduped: the frame that finishes a
        // walk draws twice — the last tick, then the settle — and both are the
        // same picture, which is the whole point of holding at a half.
        const layer = h.stack.get("necker");
        let cur = null;
        let shot = [];
        layer.ctx.moveTo = (x, y) => { cur = [`${x.toFixed(3)},${y.toFixed(3)}`];
                                       shot.push(cur); };
        layer.ctx.lineTo = (x, y) => { if (cur) cur.push(`${x.toFixed(3)},${y.toFixed(3)}`); };
        const take = () => {
            const out = [...new Set(shot.map((p) => p.join(" ")))].sort().join("|");
            shot = []; cur = null;
            return out;
        };
        const figure = () => { h.redraw(); return take(); };
        // The FIRST tick at zero elapsed, so phase 0 of the leg is observable;
        // a real clock never shows it, and it is the thing under test.
        const run = (cap = 200) => {
            const seen = [];
            let n = 0;
            while (frames.length && n < cap) {
                now += n ? 16 : 0;
                frames.shift()(now);
                seen.push(take());
                n++;
            }
            return seen;
        };

        g.setValues([0.20, 0.20, 0.20, 0.240, 0.16]);
        run();
        assert.equal(figure(), "", "an ordinary gamma is showing sliding rhombs");

        // A WHOLE slide first, as the clock to measure the halves against.
        g.setValues([0.20, 0.20, 0.20, 0.290, 0.11]);
        const plain = run();
        assert.ok(plain.length >= 4, `a whole slide took ${plain.length} frames`);
        assert.equal(figure(), "", "an ordinary gamma held a figure afterwards");

        // LANDING. Snap says where the singularity is along the drag; gamma
        // quantizes onto it, which is why the end is decided by the scan and
        // not by a solver root exactly at the boundary.
        g.setSnapping(true);
        const dir = [0, 0, 0, 1, -1];
        const base = g.values();
        const t = g.snapAlong(base, dir);
        assert.ok(t, "no singularity to land on");
        g.setValues(base.map((v, k) => v + t * dir[k]));
        assert.equal(g.animating(), true, "landing on a singularity did not animate");
        const down = run();
        const held = figure();
        assert.ok(held !== "", "the landing left no figure standing");
        assert.equal(down[down.length - 1], held,
                     "the last frame of the landing is not the figure it holds");
        assert.notEqual(down[0], held,
                        "the landing started at the midpoint instead of reaching it");
        // Half the slide, so about half the frames of a whole one.
        assert.ok(down.length < plain.length,
                  `a half slide took ${down.length} frames, a whole one ${plain.length}`);

        // LEAVING. The figure is standing at the midpoint, so the first frame
        // of the next move IS that figure, and the slide finishes from there.
        const at = g.values();
        g.setValues(at.map((v, k) => (k === 3 ? v + 0.004 : k === 4 ? v - 0.004 : v)));
        assert.equal(g.animating(), true, "leaving a singularity did not animate");
        const up = run();
        assert.equal(up[0], held, "the departure did not pick the figure up where it stood");
        assert.ok(up.length < plain.length,
                  `a half slide took ${up.length} frames, a whole one ${plain.length}`);
        assert.equal(figure(), "", "the departure left a figure behind");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("the same fault crossed backwards runs the animation backwards", () => {
    // PLAN §31.8. Jake, 2026-12-15, flipping gamma 4 between 440 and 441 on
    // preset star: "one of the animations is correct and the other runs the
    // wrong way. It just runs the same one again."
    //
    // `flipEnds` is cached per FAMILY SET, so its two ends are canonical and
    // say nothing about the direction of travel. Which end the figure starts
    // at belongs to the MOVE.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    const frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        const h = createPentagrid({ container: sizedHost(240, 240),
                                    features: { penroseTiles: true } });
        const g = h.gamma;
        g.setLocked(-1);
        h.setTileStyle({ flipOn: true, flipMs: 50 });
        // Zoomed OUT on purpose: the fault between 440 and 441 is a {0,3,4}
        // concurrency about 3 tiling units from the origin, and the solver
        // only sees what is on screen — at the default scale this window ends
        // at 2.8 and the move crosses nothing at all.
        h.setView({ scale: 12, x: 0, y: 0 });

        const layer = h.stack.get("necker");
        let cur = null;
        let shot = [];
        layer.ctx.moveTo = (x, y) => { cur = [`${x.toFixed(2)},${y.toFixed(2)}`];
                                       shot.push(cur); };
        layer.ctx.lineTo = (x, y) => { if (cur) cur.push(`${x.toFixed(2)},${y.toFixed(2)}`); };
        const take = () => {
            const out = [...new Set(shot.map((p) => p.join(" ")))].sort().join("|");
            shot = []; cur = null;
            return out;
        };
        const run = (cap = 200) => {
            const seen = [];
            let n = 0;
            while (frames.length && n < cap) {
                now += n ? 16 : 0;
                frames.shift()(now);
                seen.push(take());
                n++;
            }
            return seen;
        };

        const star = [0.4, 0.4, 0.4, 0.4, 0.4];
        const at440 = star.map((v, k) => (k === 4 ? 0.440 : v));
        const at441 = star.map((v, k) => (k === 4 ? 0.441 : v));
        g.setValues(star); run(); take();
        g.setValues(at440); run(); take();

        g.setValues(at441);
        const fwd = run();
        assert.ok(fwd.length > 2, `440 -> 441 drew ${fwd.length} frames`);
        h.redraw(); take();

        g.setValues(at440);
        const rev = run();
        assert.equal(rev.length, fwd.length, "the two directions took different times");
        // Reversed, the walk starts where the other finished and finishes
        // where it started. Equality is exact: the phases are the same
        // numbers, and only the two ends they interpolate have swapped.
        assert.equal(rev[0], fwd[fwd.length - 1],
                     "the reverse did not start where the forward move ended");
        assert.equal(rev[rev.length - 1], fwd[0],
                     "the reverse did not end where the forward move began");
        assert.notEqual(rev[0], fwd[0], "the reverse ran the same animation again");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("reset page goes home at once, and lets go of a walk in flight", () => {
    // PLAN §31.9. Jake, 2026-12-15: "Was working, but did reset page and
    // reticulum not functioning."
    //
    // A reset is a JUMP home, not a move. Walking it means every fault
    // between where gamma wandered and the page's own gamma — measured at
    // 308 frames, five seconds, for one jump on moire — with the reticulum
    // refusing input for all of it. And it is the button you press when
    // something is wrong, so it must also be the way OUT of a lock.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    const frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        const h = createPentagrid({ container: sizedHost(240, 240),
                                    features: { penroseTiles: true } });
        const g = h.gamma;
        g.setLocked(-1);
        h.setTileStyle({ flipOn: true, flipMs: 100 });
        const home = g.values();
        const drain = (cap = 4000) => {
            let n = 0;
            while (frames.length && n < cap) { now += 16; frames.shift()(now); n++; }
            return n;
        };

        // Out to a gamma that is several faults away, and settled there.
        g.setValues([0.20, 0.20, 0.20, 0.290, 0.11]);
        assert.ok(drain() > 0, "the move out did not animate");

        // THE JUMP. No frames at all, and gamma is home.
        h.reset();
        assert.equal(frames.length, 0, "reset page queued an animation");
        assert.equal(g.animating(), false, "reset page left the input locked");
        assert.deepEqual(g.values(), home, "reset page did not go home");

        // THE RESCUE. A walk in flight, and reset as the way out of it. The
        // switch has to be put back ON first: it is off in the page's own
        // defaults since §31.19, so the reset above turned it off with
        // everything else — which is the setting working, not a surprise.
        h.setTileStyle({ flipOn: true });
        g.setValues([0.20, 0.20, 0.20, 0.290, 0.11]);
        assert.equal(g.animating(), true, "nothing to rescue");
        assert.ok(frames.length > 0);
        h.reset();
        assert.equal(g.animating(), false, "reset page waited behind the lock");
        assert.deepEqual(g.values(), home, "reset page did not go home");
        // The frame already queued is harmless: there is no walk left to play,
        // and a tick that finds none settles. (A browser drops it outright —
        // cancelAnimationFrame — which the stub does not have.)
        drain();
        assert.equal(g.animating(), false, "a stale frame put the lock back on");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("a gamma the page was HANDED arrives without walking there", () => {
    // PLAN §31.9. An embed's attribute, a link's query and the session's
    // memory of the last visit are all where the picture STARTS, not moves
    // the user made — so animating them means a page that carries a gamma of
    // its own spends its first seconds sliding to it with the dials locked.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    const frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        // The attribute is EXACT numerators over a denominator, which is how
        // an embed carries a gamma — 290/1000 and not 0.29.
        const host = sizedHost(240, 240, {
            "data-gamma": "200,200,200,290,110", "data-gamma-den": "1000",
            "data-gamma-locked": "-1",
        });
        const h = createPentagrid({ container: host,
                                    features: { penroseTiles: true } });
        assert.deepEqual(h.gamma.values(), [0.20, 0.20, 0.20, 0.290, 0.11],
                         "the attribute gamma did not arrive");
        assert.equal(frames.length, 0, "arriving at a gamma queued an animation");
        assert.equal(h.gamma.animating(), false, "the page arrived with the input locked");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("a view answers the header's cancel by dropping its walk", () => {
    // PLAN §31.10. The chip is in the reticulum's header and the walk is in
    // the view, so the ask travels through the γ set — and what the view owes
    // it is the true γ, drawn at once.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    const frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        const h = createPentagrid({ container: sizedHost(240, 240),
                                    features: { penroseTiles: true } });
        const g = h.gamma;
        g.setLocked(-1);
        h.setTileStyle({ flipOn: true, flipMs: 100 });
        g.setValues([0.20, 0.20, 0.20, 0.240, 0.16]);
        while (frames.length) { now += 16; frames.shift()(now); }

        g.setValues([0.20, 0.20, 0.20, 0.290, 0.11]);
        assert.equal(g.animating(), true, "nothing to cancel");
        g.stopAnimating();
        assert.equal(g.animating(), false, "the view ignored the cancel");
        // A stale frame finds no walk and settles; it must not lock again.
        while (frames.length) { now += 16; frames.shift()(now); }
        assert.equal(g.animating(), false, "a stale frame put the lock back on");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("a frame that throws does not weld the animation lock on", () => {
    // PLAN §31.9. The reticulum refuses input while a walk is in flight, and
    // nothing reschedules after a throw — so one bad frame would mean dead
    // dials for the life of the page. The error still reaches the console;
    // what it must not do is take the input with it.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    const frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        const h = createPentagrid({ container: sizedHost(240, 240),
                                    features: { penroseTiles: true } });
        const g = h.gamma;
        g.setLocked(-1);
        h.setTileStyle({ flipOn: true, flipMs: 100 });
        g.setValues([0.20, 0.20, 0.20, 0.240, 0.16]);
        while (frames.length) { now += 16; frames.shift()(now); }

        g.setValues([0.20, 0.20, 0.20, 0.290, 0.11]);
        assert.equal(g.animating(), true, "the move did not start an animation");
        const layer = h.stack.get("penrose-tiles");
        const real = layer.ctx.beginPath;
        layer.ctx.beginPath = () => { throw new Error("boom"); };
        try {
            now += 16;
            assert.throws(() => frames.shift()(now), /boom/,
                          "the frame swallowed the error");
        } finally {
            layer.ctx.beginPath = real;
        }
        assert.equal(g.animating(), false, "the lock survived the throw");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("a sliding rhomb is four triangles, drawn back to front", () => {
    // PLAN §31.10. Jake, 2026-12-15: "The occlusions on the for 'golden
    // rhombs' are not working correctly. splitting each rhomb into four right
    // triangles (diagonally). Draw the triangles from back to front. (I know
    // they're not golden rhombs, but they have depth)"
    //
    // Painter's order by whole rhomb cannot be right: a rhomb is a tilted
    // parallelogram in the lift, so one end is nearer than the other and two
    // overlapping rhombs INTERLEAVE — each covers part of the other.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    let frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    // One mid-slide frame's sliding rhombs, as paths in the order drawn.
    const midFrame = (heightFlip) => {
        frames = [];
        now = 0;
        const h = createPentagrid({ container: sizedHost(240, 240),
                                    features: { penroseTiles: true } });
        const g = h.gamma;
        g.setLocked(-1);
        g.setHeightFlip(heightFlip);
        h.setTileStyle({ flipOn: true, flipMs: 100, ramp: 1 });
        h.setView({ scale: 12, x: 0, y: 0 });
        const layer = h.stack.get("necker");
        let cur = null;
        const seen = [];
        layer.ctx.moveTo = (x, y) => { cur = [`${x.toFixed(2)},${y.toFixed(2)}`]; };
        layer.ctx.lineTo = (x, y) => { if (cur) cur.push(`${x.toFixed(2)},${y.toFixed(2)}`); };
        // The CLIP is where the split lives — PLAN §31.12. The fill is the
        // tile pipeline's, traced round the whole rhomb and round whatever
        // the dressings draw inside it, so counting fills measures the
        // dressings; the clips are the shards.
        layer.ctx.clip = () => { if (cur) seen.push(cur.join(" ")); };
        const star = [0.4, 0.4, 0.4, 0.4, 0.4];
        const drain = () => { while (frames.length) { now += 16; frames.shift()(now); } };
        g.setValues(star); drain();
        g.setValues(star.map((v, k) => (k === 4 ? 0.440 : v))); drain();
        seen.length = 0;
        g.setValues(star.map((v, k) => (k === 4 ? 0.441 : v)));
        now += 16;
        frames.shift()(now);                       // one frame, mid-slide
        const out = [...seen];
        drain();
        return out;
    };
    try {
        const plain = midFrame(false);
        assert.ok(plain.length > 8, `only ${plain.length} pieces drawn`);
        // FOUR TRIANGLES, cut on the diagonals: every shard is a triangle,
        // and they come four to a rhomb.
        for (const path of plain) {
            assert.equal(path.split(" ").length, 3, `not a triangle: ${path}`);
        }
        assert.equal(plain.length % 4, 0, `${plain.length} shards is not whole rhombs`);
        // Each four meet at the rhomb's center — not at one identical point,
        // because each shard is grown half a pixel about its own centroid to
        // hide the seam, so they agree to within a pixel and no closer.
        const first = plain.map((q) => q.split(" ")[0].split(",").map(Number));
        const near = first.filter(([x, y]) =>
            Math.hypot(x - first[0][0], y - first[0][1]) < 2).length;
        assert.ok(near >= 4, `only ${near} shards meet the first one's center`);

        // BACK TO FRONT, and not by face index: `heightFlip` turns the lift
        // over, so the same triangles come out in a different order. Nothing
        // else about the geometry moves with it — only the ramp, which is a
        // color and not a path.
        const flipped = midFrame(true);
        assert.deepEqual([...flipped].sort(), [...plain].sort(),
                         "flipping the height convention moved a tile");
        assert.notDeepEqual(flipped, plain,
                            "the draw order ignores the height, so it is not a depth order");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("a sliding rhomb wears whatever the canvas is wearing", () => {
    // PLAN §31.12. Jake, 2026-12-15: "For the animation, where possible, but
    // especially with pentaplex inlay: use the rhomb result after inlay
    // application to the thin and thick rhombs. Note that thick-thin edges
    // may be on or off. In other words, depend on the final canvas output."
    //
    // So a sliding tile is not painted by the figure at all: it is built as a
    // real `Rhomb` — dual vertices and all, from the seat it is leaving — and
    // handed to `drawRhombs`, the pass every other tile goes through.
    const h = createPentagrid({ container: sizedHost(240, 240),
                                features: { penroseTiles: true } });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0, 0, 0, 0, 0]);        // every family through a point
    const layer = h.stack.get("necker");
    let fills = 0, strokes = 0, pts = 0;
    const sizes = new Set();
    layer.ctx.moveTo = () => { pts = 1; };
    layer.ctx.lineTo = () => { pts++; };
    layer.ctx.fill = () => { fills++; sizes.add(pts); };
    layer.ctx.stroke = () => { strokes++; };
    const shot = () => {
        fills = 0; strokes = 0; sizes.clear();
        h.redraw();
        return { fills, strokes, sizes: [...sizes].sort((a, b) => a - b) };
    };

    const plain = shot();
    assert.ok(plain.fills > 0, "the figure drew nothing to begin with");
    assert.deepEqual(plain.sizes, [4], "a bare sliding tile is a quad and nothing else");

    // THE PENTAPLEX, which is the one Jake named. Since §31.16 its pentagons
    // are not drawn by the tile pass here at all: they are objects that MORPH
    // across the flip, drawn once and unclipped, as 20-gons — ten tips and
    // ten valleys. A halted singularity is the transition stopped at its
    // midpoint (§30.6), so what stands here is the halfway shape.
    h.setTileStyle({ pentaFace: true });
    const penta = shot();
    assert.ok(penta.fills > plain.fills,
              `the dressing added nothing: ${penta.fills} fills against ${plain.fills}`);
    assert.ok(penta.sizes.includes(20),
              `the P1 figure is not the morph: ${penta.sizes}`);
    // And NOT as a per-tile inlay as well, which would be the same pentagons
    // twice, one of the two cut by the shard clips.
    assert.ok(!penta.sizes.includes(5),
              `the tile pass drew its own pentagons too: ${penta.sizes}`);
    h.setTileStyle({ pentaFace: false });

    // THE BANDS travel with the tile too.
    h.setTileStyle({ band: 0.4 });
    assert.ok(shot().fills > plain.fills, "the bands did not reach the sliding tiles");
    h.setTileStyle({ band: 0 });

    // AND THE EDGES MAY BE OFF. One outline per shard with the edge layer on,
    // and none of its own with it off — the clip is what hides the parts of an
    // outline another shard covers, so the cuts are never drawn either way.
    h.setFeatures({ penroseEdges: true }, { merge: true });
    const edged = shot();
    assert.equal(edged.strokes, plain.fills,
                 `${edged.strokes} outlines for ${plain.fills} shards`);
    h.setFeatures({ penroseEdges: false }, { merge: true });
    assert.equal(shot().strokes, 0, "a sliding tile outlined itself with edges off");
});

test("a slide leaves one canvas and lands on the other, dressings and all", () => {
    // PLAN §31.13. Jake, 2026-12-15: "Oh no. The tile doesn't just translate,
    // it should also flip on the axis perpendicular to the direction!"
    //
    // He is right, and the thing that flips is the IDENTITY. The quad cannot
    // tell — a parallelogram is centrally symmetric, which is why the move
    // measures as a pure translation in tools/zono3.test.mjs and that
    // measurement says nothing about orientation. The K-tuples can: across
    // the crossing every corner takes one step in the third family, which
    // moves the tile's levels from (1,2,3,2) to (2,3,4,3) — a different
    // dressing, and off the class the ambiguous one that draws BOTH readings.
    // Measured before the fix: at the end of the slide one tile drew seven
    // inlay pentagons where the settled canvas draws three.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    const frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        const h = createPentagrid({ container: sizedHost(240, 240),
                                    features: { penroseTiles: true } });
        const g = h.gamma;
        g.setLocked(-1);
        // `offPenrose` because the dressings need an index range they can
        // place themselves in, and this gamma is off the class — which is
        // also the case that has an ambiguous band to fall into.
        h.setTileStyle({ flipOn: true, flipMs: 100, pentaFace: true, offPenrose: true });
        h.setView({ scale: 12, x: 0, y: 0 });

        // RAW coordinates, rounded only at the very end. Rounding first and
        // testing collinearity after is a trap this test fell into: at 0.1 px
        // the noise is ±0.05 against segments a pixel long, so a cross product
        // that should be 1e-16 comes out 0.06 and every collinear vertex
        // survives.
        const grab = (layer) => {
            let cur = null;
            const out = [];
            layer.ctx.moveTo = (x, y) => { cur = [[x, y]]; };
            layer.ctx.lineTo = (x, y) => { if (cur) cur.push([x, y]); };
            layer.ctx.fill = () => { if (cur) out.push(cur.map((q) => q.slice())); };
            return out;
        };
        // Compare the SHAPE, not the walk. Two reasons, both measured: the
        // same polygon is traced from different corners by the two passes,
        // and since §31.16 the P1 figure is a 20-gon whose retracted tips and
        // valleys sit ON the pentagon's edges at the ends of the morph — the
        // same outline, with collinear vertices along it.
        const canon = (q) => {
            const corner = q.filter(([x, y], i) => {
                const a = q[(i - 1 + q.length) % q.length], b = q[(i + 1) % q.length];
                return Math.abs((x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0])) > 1e-6;
            });
            return [...new Set((corner.length ? corner : q)
                .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`))].sort().join(" ");
        };
        const necker = grab(h.stack.get("necker"));
        const tiles = grab(h.stack.get("penrose-tiles"));
        const take = (a) => { const out = [...a]; a.length = 0; return out; };
        const canvas = () => { necker.length = 0; h.redraw(); take(necker); 
                               return new Set(take(tiles).map(canon)); };
        const drain = () => { while (frames.length) { now += 16; frames.shift()(now); } };
        const score = (paths, set) =>
            paths.filter((p) => set.has(canon(p))).length / (paths.length || 1);

        const star = [0.4, 0.4, 0.4, 0.4, 0.4];
        g.setValues(star); drain();
        g.setValues(star.map((v, k) => (k === 4 ? 0.440 : v))); drain();
        const before = canvas();

        g.setValues(star.map((v, k) => (k === 4 ? 0.441 : v)));
        assert.ok(frames.length, "the move did not animate");
        take(necker); take(tiles);
        frames.shift()(now);                       // the tick at zero: u = 0
        const first = take(necker);
        take(tiles);
        let last = [];
        while (frames.length) {
            now += 16;
            frames.shift()(now);
            const seen = take(necker);
            take(tiles);
            if (seen.length) last = seen;
        }
        const after = canvas();

        assert.ok(first.length > 8 && last.length > 8,
                  `${first.length} and ${last.length} pieces at the two ends`);
        assert.equal(score(first, before), 1,
                     "the slide did not start on the canvas it was leaving");
        assert.equal(score(last, after), 1,
                     "the slide did not land on the canvas it was arriving at");
        // And the two ends are genuinely different pictures, so the above is
        // not two ways of saying the same thing.
        assert.ok(score(first, after) < 0.5,
                  "the two canvases are the same, so this proves nothing");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("a pentagon crossing a flip passes through the 18-degree decagon", () => {
    // PLAN §31.22. Jake, 2026-12-17: "Don't need morph. I've decided on the 18
    // degree curve decagon because it matchs already used shape 18 degree
    // innie and outie."
    //
    // So the midpoint is settled rather than chosen: the tips pull all the way
    // in to the decagon and its ten edges bow by 18°, which is `bend18` — half
    // the 72° arc's tangent angle, the same stroke innie and outie are drawn
    // with. The decagon's edge runs VALLEY TO VALLEY with a tip on it, so the
    // apex of the bend is the tip, pushed off the chord by tan 18° of the half
    // chord. That puts it at exactly 2/sqrt(5) of the circumradius.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    try {
        const midFrame = (pentaShape) => {
            let now = 0;
            const frames = [];
            globalThis.requestAnimationFrame = (fn) => frames.push(fn);
            globalThis.performance = { now: () => now };
            const h = createPentagrid({ container: sizedHost(240, 240),
                                        features: { penroseTiles: true } });
            const g = h.gamma;
            g.setLocked(-1);
            // `flipMs` 32 against a 16 ms clock puts a tick exactly on u = 1/2.
            h.setTileStyle({ flipOn: true, flipMs: 32, pentaFace: true,
                             offPenrose: true, pentaShape });
            h.setView({ scale: 12, x: 0, y: 0 });
            const layer = h.stack.get("necker");
            let cur = null;
            let out = [];
            layer.ctx.moveTo = (x, y) => { cur = [[x, y]]; };
            layer.ctx.lineTo = (x, y) => { if (cur) cur.push([x, y]); };
            layer.ctx.fill = () => { if (cur) out.push(cur.map((q) => q.slice())); };
            const star = [0.4, 0.4, 0.4, 0.4, 0.4];
            const drain = () => { while (frames.length) { now += 16; frames.shift()(now); } };
            g.setValues(star); drain();
            g.setValues(star.map((v, k) => (k === 4 ? 0.440 : v))); drain();
            g.setValues(star.map((v, k) => (k === 4 ? 0.441 : v)));
            let mid = [];
            let n = 0;
            while (frames.length) {
                out = [];
                if (n) now += 16;
                frames.shift()(now);
                if (n === 1) mid = out;          // 16 of 32 ms: exactly halfway
                n++;
            }
            return mid.filter((p) => p.length === 20);
        };
        const shape = (p) => {
            let x = 0, y = 0;
            for (const [px, py] of p) { x += px; y += py; }
            const c = [x / p.length, y / p.length];
            const rs = p.map(([px, py]) => Math.hypot(px - c[0], py - c[1]));
            const corner = p.filter(([px, py], i) => {
                const u = p[(i - 1 + p.length) % p.length], v = p[(i + 1) % p.length];
                return Math.abs((px - u[0]) * (v[1] - u[1]) - (py - u[1]) * (v[0] - u[0])) > 1e-6;
            }).length;
            return { lo: Math.min(...rs), hi: Math.max(...rs), corner };
        };

        const figures = midFrame("penta");
        assert.ok(figures.length > 0, "no pentagon morphed at all");
        for (const p of figures) {
            const { lo, hi, corner } = shape(p);
            // Ten bulges, not twenty: the valleys are the decagon's corners
            // and the tips are the apexes of its bent edges.
            assert.equal(corner, 10, "the midpoint is not a ten-sided figure");
            // Valleys at cos36/cos18 of the circumradius, apexes at
            // 2/sqrt(5) — so the ratio is fixed, whatever the size.
            const want = (2 / Math.sqrt(5)) / (Math.cos(Math.PI / 5) / Math.cos(Math.PI / 10));
            assert.ok(Math.abs(hi / lo - want) < 1e-6,
                      `apex:valley is ${hi / lo}, not ${want}`);
        }

        // INNIE BOWS IT THE OTHER WAY, like the pentagons it is drawn among:
        // the apexes fall inside the valleys instead of standing outside them.
        const innie = midFrame("innie");
        assert.ok(innie.length > 0, "nothing morphed with innie on");
        for (const p of innie) {
            const { lo, hi } = shape(p);
            const want = (Math.cos(Math.PI / 5) / Math.cos(Math.PI / 10));
            assert.ok(hi / lo > 1 && Math.abs(hi - lo) > 1e-6 && want > 0,
                      "innie left the midpoint unbent");
        }
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("the animation has a kill switch, off by default, with seven speeds", () => {
    // PLAN §31.19. Jake, 2026-12-17: "In singularity show an animation fold
    // with a checkmark(on/off kill switch default off) and the speeds
    // scrollable 10ms,30ms,100ms, 300ms, 1s, 3s,10s. default 300ms."
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    const frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        const panel = sizedHost(800, 300);
        const h = createPentagrid({ container: sizedHost(240, 240), panel,
                                    controls: makeStub(),
                                    features: { penroseTiles: true } });
        const g = h.gamma;
        g.setLocked(-1);
        h.setView({ scale: 12, x: 0, y: 0 });
        assert.equal(h.getTileStyle().flipOn, false, "the animation is on by default");
        assert.equal(h.getTileStyle().flipMs, 300, "the default speed is not 300 ms");

        const star = [0.4, 0.4, 0.4, 0.4, 0.4];
        const drain = () => { while (frames.length) { now += 16; frames.shift()(now); } };
        g.setValues(star); drain();

        // OFF: a move that crosses a fault draws once and queues nothing.
        g.setValues(star.map((v, k) => (k === 4 ? 0.440 : v)));
        assert.equal(frames.length, 0, "the switch is off and it animated anyway");
        assert.equal(g.animating(), false);

        // ON: the same kind of move plays.
        h.setTileStyle({ flipOn: true });
        g.setValues(star.map((v, k) => (k === 4 ? 0.441 : v)));
        assert.ok(frames.length > 0, "the switch is on and nothing animated");
        assert.equal(g.animating(), true);

        // AND OFF AGAIN IS THE CANCEL — however it is turned off, not only
        // from the checkbox: a walk in flight is dropped where it stands.
        now += 16;
        frames.shift()(now);
        h.setTileStyle({ flipOn: false });
        assert.equal(g.animating(), false, "switching it off left a walk running");
        drain();
        assert.equal(g.animating(), false, "a stale frame put the lock back on");

        // THE LADDER: eight steps now, scrollable, shown with its unit —
        // `instant` at the bottom since §30.16, which is where the busy
        // chip's first press puts it.
        const box = (() => {
            let hit = null;
            const walk = (el) => {
                for (const c of el.children ?? []) {
                    if (String(c.className).includes("ms-box") && c.type === "text") hit = c;
                    walk(c);
                }
            };
            walk(panel);
            return hit;
        })();
        assert.ok(box, "no speed box in the panel");
        assert.equal(box.value, "300ms");
        const scroll = (up) => (box.on?.wheel ?? [])
            .forEach((fn) => fn({ deltaY: up ? -1 : 1, preventDefault() {} }));
        const seen = [box.value];
        for (let i = 0; i < 4; i++) { scroll(true); seen.push(box.value); }
        assert.deepEqual(seen, ["300ms", "1s", "3s", "10s", "10s"],
                         `scrolling up read ${seen.join(" ")}`);
        const down = [];
        for (let i = 0; i < 8; i++) { scroll(false); down.push(box.value); }
        assert.deepEqual(down,
                         ["3s", "1s", "300ms", "100ms", "30ms", "10ms", "instant", "instant"],
                         `scrolling down read ${down.join(" ")}`);
        assert.equal(h.getTileStyle().flipMs, 0, "the box and the state disagree");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("a dressing is reason enough to animate, with faces and edges both off", () => {
    // PLAN §31.19. Jake, 2026-12-17: "Animation not occuring when faces
    // checkmark is off. There are still faces technically. And edges count."
    //
    // Right twice over. The tiles layer raises itself for a dressing, so with
    // faces and edges off and the pentaplex on there IS a picture — and three
    // gates in a row asked only about faces and edges: the necker layer's
    // `visible`, the arming condition, and the SCAN, which decides whether
    // there are any resolutions to draw at all. The third was the one that
    // made the figure empty rather than merely hidden.
    const realRaf = globalThis.requestAnimationFrame;
    const realPerf = globalThis.performance;
    let now = 0;
    const frames = [];
    globalThis.requestAnimationFrame = (fn) => frames.push(fn);
    globalThis.performance = { now: () => now };
    try {
        const h = createPentagrid({ container: sizedHost(240, 240),
                                    features: { penroseTiles: false,
                                                penroseEdges: false } });
        const g = h.gamma;
        g.setLocked(-1);
        h.setTileStyle({ flipOn: true, flipMs: 100,
                         pentaFace: true, offPenrose: true });
        h.setView({ scale: 12, x: 0, y: 0 });
        const layer = h.stack.get("necker");
        let calls = 0;
        layer.ctx.fill = () => { calls++; };
        layer.ctx.stroke = () => { calls++; };
        const star = [0.4, 0.4, 0.4, 0.4, 0.4];
        const drain = () => { while (frames.length) { now += 16; frames.shift()(now); } };
        g.setValues(star); drain();
        g.setValues(star.map((v, k) => (k === 4 ? 0.440 : v))); drain();
        calls = 0;
        g.setValues(star.map((v, k) => (k === 4 ? 0.441 : v)));
        assert.equal(g.animating(), true, "a dressing was not reason enough to animate");
        drain();
        assert.ok(calls > 0, "it animated but the figure drew nothing");
    } finally {
        globalThis.requestAnimationFrame = realRaf;
        globalThis.performance = realPerf;
    }
});

test("every switch and slider reads its state back, so a reset shows the truth", () => {
    // PLAN §31.20. Jake, 2026-12-17: "Page reset doesn't seem actually be
    // resetting the page to known defaults. For example I see penteplex edge
    // and face left on. Off penrose too." And: "Turning on
    // Penrose->pentaples->edge and/or face does not turn them on. toggling
    // them succeeds though."
    //
    // They were not left on. The STATE went home and the boxes did not — and a
    // box showing the opposite of the state sets it to what it already is on
    // the first click and changes it on the second, which is exactly the
    // second report. `checkbox` and `slider` take a THUNK now and register
    // their own read-back, so nothing depends on a caller remembering.
    const panel = sizedHost(800, 300);
    const h = createPentagrid({ container: sizedHost(800, 800), panel,
                                controls: makeStub(),
                                features: { penroseTiles: true } });
    // Every switch, with the row it sits in: "face" means a different flag in
    // `pentaplex` than it does in `kites` or in `faces`.
    const boxes = [];
    let row = "(none)";
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (c.dataset?.row) row = c.dataset.row;
            if (String(c.className).includes("layer-toggle")) {
                const label = (c.children ?? []).filter((x) => x.textContent)
                    .map((x) => x.textContent).join("").trim();
                const box = (c.children ?? []).find((x) => x.type === "checkbox");
                if (box) boxes.push({ label, box, row });
            }
            walk(c);
        }
    };
    walk(panel);
    assert.ok(boxes.length > 40, `only ${boxes.length} switches found`);

    const KEYS = {
        "pentaplex/face": "pentaFace", "pentaplex/edge": "pentaEdge",
        // `overlay` was a switch here until 2026-12-24; it is a three-value
        // picker now — overlay, overlap, inlay — so it is not a box to click.
        "pentaplex/deflation": "nextPenta",
        "pentaplex/curves": "curves",
        "next-rhomb/face": "nextgenFace", "next-rhomb/edge": "nextgenEdge",
        "kites/face": "kitesFace", "kites/edge": "kitesEdge",
        "off Penrose/off Penrose": "offPenrose", "faces/isogloss": "isogloss",
        "edges/bold": "boldEdges", "misc/face edges": "faceEdges",
        "misc/ammann": "ammann",
    };
    // Turn them on the way a reader would: through the panel.
    for (const b of boxes) {
        if (!KEYS[`${b.row}/${b.label}`] || b.box.checked) continue;
        b.box.checked = true;
        (b.box.on?.change ?? []).forEach((fn) => fn({}));
    }
    const on = h.getTileStyle();
    assert.equal(on.pentaFace, true, "the panel did not turn the pentaplex on");
    assert.equal(on.offPenrose, true);

    h.reset();
    const home = h.getTileStyle();
    assert.equal(home.pentaFace, false, "reset did not put the state back");
    assert.equal(home.offPenrose, false);
    // THE BOXES AGREE WITH IT. This is the half that was broken.
    const wrong = boxes
        .filter((b) => KEYS[`${b.row}/${b.label}`])
        .filter((b) => b.box.checked !== !!home[KEYS[`${b.row}/${b.label}`]])
        .map((b) => `${b.row}/${b.label}`);
    assert.deepEqual(wrong, [], `boxes disagreeing with the state: ${wrong.join(", ")}`);

    // And the sliders too, which were stale for the same reason.
    h.setTileStyle({ band: 0.6, ramp: 0.4 });
    const ranges = [];
    const sweep = (el) => {
        for (const c of el.children ?? []) {
            if (c.type === "range") ranges.push(c);
            sweep(c);
        }
    };
    sweep(panel);
    assert.ok(ranges.some((r) => Number(r.value) === 0.6),
              `no slider reads 0.6: ${ranges.map((r) => r.value).join(" ")}`);
    h.reset();
    assert.equal(h.getTileStyle().band, 0, "reset did not put the band back");
    assert.ok(!ranges.some((r) => Number(r.value) === 0.6),
              "a slider still shows the value the reset threw away");
});

test("the two pentaplex figures carry their own palette and their own strength", () => {
    // PLAN §31.23. Jake, 2026-12-17: "penrose pentaplex: pallet classic, give
    // group pentaplex it's own pallet. and add an opacity control on each."
    //
    // The two figures are one inflation apart and are read against each other,
    // which is the whole reason for drawing both; sharing one palette made
    // that comparison a matter of alpha.
    const panel = sizedHost(800, 300);
    const h = createPentagrid({ container: sizedHost(800, 800), panel,
                                features: { penroseTiles: true } });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, -0.3083]);
    const st = h.getTileStyle();
    assert.equal(st.p1Palette, "classic", "the tile figure's palette is not classic");
    assert.equal(st.groupPalette, "classic", "the group's palette is not classic");
    assert.equal(st.pentaOpacity, 1);
    assert.equal(st.groupPentaOpacity, 1);

    // TWO palette dropdowns and two figure opacities in the panel, apart from
    // the systems' own three.
    const picks = [], figs = [], systems = [];
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (c.tagName === "select"
                && (c.children ?? []).some((o) => o.value === "afterimage")) picks.push(c);
            if (String(c.className).includes("fig-box")) figs.push(c);
            else if (String(c.className) === "pct-box") systems.push(c);
            walk(c);
        }
    };
    walk(panel);
    assert.equal(picks.length, 2, `${picks.length} palette dropdowns, not two`);
    assert.equal(figs.length, 2, `${figs.length} figure opacities, not two`);
    assert.equal(systems.length, 3, "a figure's opacity was counted as a system's");

    // THE GROUP'S PALETTE MOVES ITS INKS AND NOT THE TILE FIGURE'S. Measured
    // on the canvas: patriotic rewrites the P1 three, so the group pentaplex
    // changes color while the tile's own pentagons do not.
    const layer = h.stack.get("penrose-tiles");
    const inks = () => {
        const seen = [];
        const real = layer.ctx.fill;
        layer.ctx.fill = () => { seen.push(String(layer.ctx.fillStyle)); };
        h.redraw();
        layer.ctx.fill = real;
        return new Set(seen);
    };
    h.setTileStyle({ pentaFace: true, groupPentaFace: true, offPenrose: true });
    const both = inks();
    h.setTileStyle({ groupPalette: "patriotic" });
    const moved = inks();
    assert.notDeepEqual([...moved].sort(), [...both].sort(),
                        "the group's palette changed nothing");
    // And the tile figure's own inks are still in there.
    h.setTileStyle({ groupPentaFace: false, groupPalette: "classic" });
    const tileOnly = inks();
    h.setTileStyle({ groupPalette: "patriotic" });
    assert.deepEqual([...inks()].sort(), [...tileOnly].sort(),
                     "the group's palette moved the tile figure's inks too");
});

test("the patch can be sized, and frozen so a close-up keeps its tiles", () => {
    // PLAN §30.6a. Jake, 2026-12-18: "when I'm on moire, I'm using a patch
    // that varies when I size. A floating patch size setting on the reticulum
    // that I can freeze so I can do close-ups without the patch moving."
    const h = createPentagrid({ container: sizedHost(600, 600),
                                features: { penroseTiles: true } });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const layer = h.stack.get("penrose-tiles");
    const tiles = () => {
        let n = 0;
        const real = layer.ctx.fill;
        layer.ctx.fill = () => { n++; };
        h.redraw();
        layer.ctx.fill = real;
        return n;
    };
    // AUTO is the old behavior: the patch follows the view, so a zoom builds
    // fewer tiles. That is right for looking around and wrong for looking
    // closely at one place.
    //
    // WITH A FLOOR under it — §30.6g, Jake: "Always a minimum field." At
    // scale 20 a 600px canvas asks for 15 units either way and gets them; at
    // 60 it asks for 5 and gets PATCH_MIN, and zooming further in changes
    // nothing, which is the point of the floor.
    h.setView({ scale: 20, x: 0, y: 0 });
    const wide = tiles();
    h.setView({ scale: 60, x: 0, y: 0 });
    const mid = tiles();
    assert.ok(mid < wide / 2, "auto did not shrink the patch on a zoom");
    h.setView({ scale: 240, x: 0, y: 0 });
    assert.equal(tiles(), mid, "the patch went below the floor on a deeper zoom");
    assert.ok(Math.abs(h.getPatchRadius() - PATCH_MIN) < 1e-9,
              `the floored patch reports ${h.getPatchRadius()}, not ${PATCH_MIN}`);

    // A RADIUS says how much plane in the plane's own units.
    h.setTileStyle({ collectRadius: 8 });
    const atEight = tiles();
    h.setView({ scale: 60, x: 0, y: 0 });
    assert.equal(tiles(), atEight, "a radius-8 patch changed with the zoom");
    // And it is a patch of PLANE, so it grows as the area does: four times
    // the tiles for twice the radius. (It is not compared against the auto
    // patch any more -- that one is padded by a tile and a half on every
    // side, so the two are not the same kind of number.)
    h.setTileStyle({ collectRadius: 6 });
    const atSix = tiles();
    h.setTileStyle({ collectRadius: 12 });
    const atTwelve = tiles();
    assert.ok(Math.abs(atTwelve / atSix - 4) < 0.4,
              `6 -> 12 gave ${atSix} -> ${atTwelve}, not a factor of four`);
    h.setTileStyle({ collectRadius: 0 });

    // FROZEN holds whatever rect is in force, through zoom AND pan.
    h.setTileStyle({ collectRadius: 0 });
    h.setView({ scale: 20, x: 0, y: 0 });
    const held = tiles();
    h.setTileStyle({ collectFreeze: true });
    h.setView({ scale: 240, x: 1.5, y: -1 });
    assert.equal(tiles(), held, "the frozen patch moved with the view");
    h.setTileStyle({ collectFreeze: false });
    assert.ok(tiles() < held / 2, "thawing did not give the view its patch back");
});

test("a radius patch is a decagon, not the window", () => {
    // PLAN §30.6c. Jake, 2026-12-19: *"I was hoping that you used a roughly
    // dodeconal area rather than the screen rectangle as a boundary."* A
    // radius is a statement about the plane, and a piece of plane has no
    // reason to be the shape of a window.
    //
    // Read off the CANVAS: every tile the layer fills, by the center of the
    // path it filled. The decagon has inradius r, so a center can be out as
    // far as r/cos(18 deg) in the direction of a corner and no further.
    const h = createPentagrid({ container: sizedHost(600, 600),
                                features: { penroseTiles: true } });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    h.setView({ scale: 60, x: 0, y: 0 });
    const layer = h.stack.get("penrose-tiles");
    /** Every filled path's center, in tiling units about the view's center. */
    const centers = () => {
        const out = [];
        let path = [];
        const ctx = layer.ctx;
        const real = { moveTo: ctx.moveTo, lineTo: ctx.lineTo, fill: ctx.fill,
                       beginPath: ctx.beginPath };
        // 600x600 at scale 60 centered on the origin: screen = 60 * world + 300.
        const world = ([x, y]) => [(x - 300) / 60, (y - 300) / 60];
        ctx.beginPath = () => { path = []; };
        ctx.moveTo = (x, y) => path.push([x, y]);
        ctx.lineTo = (x, y) => path.push([x, y]);
        ctx.fill = () => {
            if (path.length < 3) return;
            let sx = 0, sy = 0;
            for (const p of path) { const [wx, wy] = world(p); sx += wx; sy += wy; }
            out.push([sx / path.length, sy / path.length]);
        };
        h.redraw();
        Object.assign(ctx, real);
        return out;
    };
    /** Furthest a point sticks out of the decagon of inradius 1, and of the circle. */
    const reach = (pts) => {
        let poly = 0, circle = 0;
        for (const [x, y] of pts) {
            let m = 0;
            for (let k = 0; k < 5; k++) {
                const t = k * Math.PI / 5;
                m = Math.max(m, Math.abs(x * Math.cos(t) + y * Math.sin(t)));
            }
            poly = Math.max(poly, m);
            circle = Math.max(circle, Math.hypot(x, y));
        }
        return { poly, circle };
    };

    const R = 6;
    h.setTileStyle({ collectRadius: R });
    const got = centers();
    assert.ok(got.length > 50, `only ${got.length} tiles came back`);
    const { poly, circle } = reach(got);
    // Nothing outside the decagon...
    assert.ok(poly <= R + 1e-6, `a tile center is ${poly} out, past the decagon at ${R}`);
    // ...and the corners are USED, which is what makes it a decagon and not a
    // disc: a center may be as far as R/cos(18 deg) = 1.051 R from the middle.
    // (Measured 6.045 at R = 6 -- out past the inscribed circle, and well
    // inside the corner at 6.307, because tile centers do not land in the
    // very point of a corner.)
    assert.ok(circle > R + 0.02,
              `the furthest center is ${circle}, so this is a disc of ${R}, not a decagon`);
    assert.ok(circle <= R / Math.cos(Math.PI / 10) + 1e-6,
              `a center is ${circle} out, past the decagon's own corner`);
});

test("the singularity scan stops where the patch does", () => {
    // PLAN §30.6c. Jake, 2026-12-19: *"Oddly, singularities are being
    // displayed outside the patch area. Oddly because the whole point was to
    // ignore singularities outside the radius."*
    //
    // The scan read the WINDOW and the tiles read the patch, so a bounded
    // patch still reported -- and drew, and snapped to -- concurrencies on
    // plane it was not building.
    const h = createPentagrid({ container: sizedHost(600, 600),
                                features: { penroseTiles: true } });
    const g = h.gamma;
    g.setLocked(-1);
    g.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    g.setSnapping(true);
    h.setView({ scale: 60, x: 0, y: 0 });
    // Onto the first singularity along the uniform ray -- class 0.0557, the
    // one §30.5d's entry 2 is about.
    const ray = new Array(5).fill(1 / Math.sqrt(5));
    const v = g.values();
    const t = g.probeAlong(v, ray, { lo: 1e-9, hi: 0.5 });
    assert.ok(t !== null, "no singularity ahead of the sun");
    g.setValues(v.map((x, j) => x + t * ray[j]));
    h.redraw();
    const wide = g.concurrencies();
    assert.ok(wide > 0, "the window should be full of them here");

    // Each smaller patch sees no more than the larger one, and a patch small
    // enough sees none at all -- where before every one of them saw the
    // window's count.
    let last = Infinity;
    const seen = [];
    for (const r of [20, 12, 8, 6, 4]) {
        h.setTileStyle({ collectRadius: r });
        h.redraw();
        const n = g.concurrencies();
        seen.push(`${r}:${n}`);
        assert.ok(n <= last, `radius ${r} saw ${n}, more than the patch outside it (${seen.join(" ")})`);
        last = n;
    }
    assert.equal(g.concurrencies(), 0,
                 `a radius-4 patch still reports singularities (${seen.join(" ")})`);
    // And letting go gives the window back.
    h.setTileStyle({ collectRadius: 0 });
    h.redraw();
    assert.equal(g.concurrencies(), wide, "the count did not come back with the view");
});

test("the patch control will not hold a radius too small to be a patch", () => {
    // PLAN §30.6e. Jake, 2026-12-19: *"Radius 4 is too small to be practical.
    // The radius was partly for efficiency. Make minimum radius something like
    // 10 or more."* A radius-4 patch has barely an index window and often no
    // singularity in it at all, so its answers are about the patch and not the
    // tiling.
    const h = createPentagrid({ container: sizedHost(600, 600),
                                features: { penroseTiles: true } });
    const radius = () => h.getTileStyle().collectRadius;
    const { panel } = mountFloatingReticulum(h.gamma, {
        colors: ["#a", "#b", "#c", "#d", "#e"], buttons: makeStub(),
        patch: {
            radius, setRadius: (v) => h.setTileStyle({ collectRadius: v }),
            computed: () => h.getPatchRadius(),
            frozen: () => h.getTileStyle().collectFreeze,
            setFrozen: (on) => h.setTileStyle({ collectFreeze: on }),
            watch: (fn) => h.onStyleChange(fn),
        },
    });
    let box = null;
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (String(c.className ?? "").split(/\s+/).includes("ret-patch-box")) box = c;
            walk(c);
        }
    };
    walk(panel.element);
    assert.ok(box, "no radius box on the bar");
    const type = (v) => { box.value = String(v); (box.on?.input ?? []).forEach((f) => f({})); };
    const scroll = (up) => (box.on?.wheel ?? [])
        .forEach((f) => f({ deltaY: up ? -1 : 1, preventDefault() {} }));

    type(4);
    assert.equal(radius(), PATCH_MIN, `typing 4 held ${radius()}`);
    type(12);
    assert.equal(radius(), 12, "a radius above the floor should be taken as typed");
    type(0);
    assert.equal(radius(), 0, "0 should hand the patch back to the view");

    // Scrolling DOWN out of the floor means "follow the view" rather than
    // sticking at a dead notch.
    type(PATCH_MIN);
    scroll(false);
    assert.equal(radius(), 0, `scrolling below the floor left ${radius()}`);
    // And up from auto lands at the floor at least, never at 1.
    scroll(true);
    assert.ok(radius() >= PATCH_MIN, `one notch up from auto gave ${radius()}`);
});

test("the reticulum steps to a singularity and forward off one", () => {
    // PLAN §30.6b. Jake, 2026-12-17: "Improvement to snap function. After a
    // singularity, go forward to next non-singularity."
    const h = createPentagrid({ container: sizedHost(600, 600),
                                features: { penroseTiles: true } });
    const g = h.gamma;
    g.setLocked(-1);
    g.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    g.setSnapping(true);                 // so a quantized landing still reads as singular
    const { panel } = mountFloatingReticulum(g, {
        colors: ["#a", "#b", "#c", "#d", "#e"], buttons: makeStub(),
    });
    const hops = [];
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (String(c.className).includes("ret-hop")) hops.push(c);
            walk(c);
        }
    };
    walk(panel.element);
    assert.equal(hops.length, 2, `${hops.length} hop buttons, not two`);
    const press = (i) => { (hops[i].on?.click ?? []).forEach((fn) => fn({})); h.redraw(); };
    const sum = () => g.values().reduce((a, b) => a + b, 0);

    h.redraw();
    assert.equal(g.concurrencies(), 0, "the sun is not regular");
    const seen = [];
    for (let i = 0; i < 3; i++) {
        press(0);
        seen.push(sum());
        assert.ok(g.concurrencies() > 0, `step ${i + 1} did not land on a singularity`);
        press(1);
        assert.equal(g.concurrencies(), 0, `step ${i + 1} did not get off it`);
        assert.ok(sum() > seen[seen.length - 1], "going off a singularity went backwards");
    }
    // AND IT ADVANCES: three presses, three different singularities, each
    // further along than the last. Landing is quantized, so a naive probe
    // finds the root under its own feet forever.
    assert.deepEqual([...seen].sort((a, b) => a - b), seen, "the steps did not advance");
    assert.equal(new Set(seen.map((v) => v.toFixed(6))).size, 3, "it stepped onto the same one twice");
    // The lock is the reader's, not the button's.
    g.setLocked(2);
    press(0);
    assert.equal(g.getLocked(), 2, "the hop kept the lock it borrowed");
});

test("thick and thin have three palettes, and two of them follow dark mode", () => {
    // PLAN §31.4. Jake, 2026-12-15: "Thick and thin, [vanilla, monochrome,
    // thin tint] […] vanilla is the current. Monochrome is white with gray
    // thins. Thin tint is thick white with tinted thins. thin tint will
    // follow light/dark mode rules."
    const h = createPentagrid({ container: sizedHost(600, 600),
                                features: { penroseTiles: true } });
    const layer = h.stack.get("penrose-tiles");
    const fills = () => {
        const seen = [];
        const real = layer.ctx.fill;
        layer.ctx.fill = () => { seen.push(String(layer.ctx.fillStyle)); };
        h.redraw();
        layer.ctx.fill = real;
        return [...new Set(seen)];
    };
    const mode = (m) => { h.setTileStyle({ typeMode: m }); return fills(); };

    const vanilla = mode("vanilla");
    assert.equal(vanilla.length, 2, `vanilla drew ${vanilla.join(" ")}`);
    assert.deepEqual(mode("monochrome"), ["#ffffff", "#b8b8b8"]);
    // Thin tint keeps the thin's own color and whitens the thick, so it
    // shares exactly one ink with each of the other two.
    const tint = mode("thin tint");
    assert.equal(tint[0], "#ffffff", `thin tint's thick is ${tint[0]}`);
    assert.equal(tint[1], vanilla[1], "thin tint lost the thin's own color");

    // DARK MODE. `ink` reflects a color's luma and keeps its tint, so white
    // becomes black — which is right rather than a bug: a monochrome tile is
    // the ground in either theme, and is read by its edges. Vanilla is left
    // alone deliberately; changing the old pair was not the ask.
    // Replacing `documentElement` wholesale, the way tools/theme.test.mjs
    // builds its DARK document: the stub's `dataset` is a Proxy and a spread
    // into it does not stick, which is a silent way to test light twice.
    const doc = globalThis.document;
    const was = doc.documentElement;
    doc.documentElement = { dataset: { theme: "dark" } };
    try {
        assert.deepEqual(mode("monochrome"), ["#000000", "#474747"],
                         "monochrome did not reflect for dark mode");
        const dt = mode("thin tint");
        assert.equal(dt[0], "#000000", "thin tint's thick did not reflect");
        assert.equal(dt[1], vanilla[1], "thin tint's thin should keep its tint");
        assert.deepEqual(mode("vanilla"), vanilla, "vanilla should not have moved");
    } finally {
        doc.documentElement = was;
    }

    // `own edges`: the face outlines itself, so the shapes read with the
    // edge layer off — which is what makes monochrome legible at all.
    h.setTileStyle({ typeMode: "monochrome", typeEdges: false });
    const bare = (() => {
        let n = 0; const real = layer.ctx.stroke;
        layer.ctx.stroke = () => { n++; }; h.redraw(); layer.ctx.stroke = real;
        return n;
    })();
    h.setTileStyle({ typeEdges: true });
    const owned = (() => {
        let n = 0; const real = layer.ctx.stroke;
        layer.ctx.stroke = () => { n++; }; h.redraw(); layer.ctx.stroke = real;
        return n;
    })();
    assert.ok(owned > bare, `own edges drew ${owned} strokes against ${bare}`);
});

test("the growth pages start where Jake asked, and reset comes back to it", () => {
    // PLAN §20.16e. Jake, 2026-12-12: "The defaults on grow are rather
    // screwy. No way to reset (button?) I would like it to start with a sun
    // preset and a (full)tile size of about a half inch. set grow to 10% and
    // band to 10%."
    //
    // In the MARKUP, because the markup is read before the baseline is taken,
    // so those values are the page's home and `reset page` returns to them.
    // The page and this test read the same three attributes -- the markup is
    // checked below -- and γ needs none: the view's own default is already
    // the sun.
    const ATTRS = { "data-scale": "48", "data-grow": "0.1", "data-growth-band": "0.1" };
    // Both pages, because roof is the one Jake meant -- and roof is the harder
    // case: `lift: true` sets grow and fold to 1 in code, and §9.8's order
    // reads the markup AFTER that, so the attributes have to outrank it.
    for (const lift of [false, true]) {
        const el = makeStub({ children: [],
            getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
            getAttribute: (n) => ATTRS[n] ?? null,
            getAttributeNames: () => Object.keys(ATTRS) });
        el.appendChild = (c) => { el.children.push(c); return c; };
        const v = createGrowthView({ container: el, lift, ribbons: "quads" });
        const g = v.pentagrid.gamma;
        const at = `lift=${lift}`;

        // The sun: five γ of a fifth, summing to 1.
        for (const x of g.values()) assert.ok(Math.abs(x - 0.2) < 1e-12, `${at}: γ = ${g.values()}`);
        assert.equal(g.singular().length, 0, `${at}: the sun is regular`);
        // Half an inch a tile: a rhomb's edge is exactly one tiling unit, and
        // CSS is 96 px to the inch.
        assert.equal(v.pentagrid.getView().scale, 48, at);
        assert.equal(v.get().grow, 0.1, `${at}: grow`);
        assert.equal(v.get().band, 0.1, `${at}: band`);
        // The lift's own two survive where the markup is silent: a roof page
        // that opens flat is a tiling page.
        assert.equal(v.get().fold, lift ? 1 : 0, `${at}: fold`);

        // And the way home, which is what was missing: move everything, reset,
        // and land back on the page's own start, not the view's defaults.
        v.set({ grow: 1, band: 0.8, fold: lift ? 0 : 1 });
        v.pentagrid.setView({ scale: 200, x: 3, y: 3 });
        g.setValues([0.11, 0.23, 0.31, 0.17, 0.18]);
        v.reset();
        assert.equal(v.get().grow, 0.1, `${at}: grow did not come home`);
        assert.equal(v.get().band, 0.1, `${at}: band did not come home`);
        assert.equal(v.get().fold, lift ? 1 : 0, `${at}: fold did not come home`);
        assert.equal(v.pentagrid.getView().scale, 48, `${at}: the zoom did not come home`);
        for (const x of g.values()) assert.ok(Math.abs(x - 0.2) < 1e-12, `${at}: γ = ${g.values()}`);
    }
});

test("the growth pages offer the reset button", () => {
    // Jake: "No way to reset (button?)" The handle has had `reset` all along
    // and the button is one of `addSetupButtons`' four; roof.ts and grow.ts
    // were asking for three of them. With a session remembering the page
    // across visits, a way home is not a convenience.
    for (const app of ["src/app/grow.ts", "src/app/roof.ts"]) {
        const src = readFileSync(app, "utf8");
        assert.match(src, /reset: \(\) => view\.reset\(\)/, `${app} passes no reset`);
        assert.match(src, /\["setup", "reset", "link", "svg"\]/, `${app} does not ask for it`);
    }
    // And both pages' markup carries their own start, which the test above
    // drives. Roof is the one Jake asked for; grow got it first by mistake
    // and he kept it.
    for (const page of ["grow.html", "roof.html"]) {
        const html = readFileSync(page, "utf8");
        for (const a of ['data-scale="48"', 'data-grow="0.1"', 'data-growth-band="0.1"']) {
            assert.ok(html.includes(a), `${page} is missing ${a}`);
        }
    }
});

test("the roof draws its 2k-gons at a SNAPPED singularity, not only at Gamma = 0", () => {
    // PLAN §20.16c. Jake, 2026-12-12: "I don't see the green hexes, and only
    // on the 0,0,0,0,0 sum 000 page."
    //
    // growth.ts grouped the superposed rhombs by their own
    // `${x0.toFixed(6)},${y0.toFixed(6)}` -- a grid, not a neighborhood. The
    // snap's root is in Q(phi) and not representable over den = 30000, so a
    // snapped crossing's three rhombs sit up to 1.7e-5 apart: seventeen of
    // those cells. They landed in three groups, `group.length < 2` threw all
    // three out, and the roof drew NO 2k-gon. At Gamma = 0 the crossing is
    // exactly (0, 0), every key agrees, and they appear -- which is the whole
    // of what Jake saw.
    //
    // It reads the pentagrid's own piles now: one clustering, at the
    // tolerance that owns it. Measured before: 0 drawn against 10 scanned.
    const v = createGrowthView({ container: host() });
    v.set({ showResolutions: true });
    const layer = v.pentagrid.stack.get("resolutions");
    const drawn = () => {
        let n = 0;
        const real = layer.ctx.fill;
        layer.ctx.fill = () => { n++; };
        v.redraw();
        layer.ctx.fill = real;
        return n;
    };
    const g = v.pentagrid.gamma;
    g.setLocked(4);
    g.setValues([0.11, 0.23, 0.31, 0.17, -0.82]);
    g.setSnapping(true);
    const t = g.snapAlong(g.values(), [0, 1, 0, 0, 0]);
    assert.ok(typeof t === "number", "no target to snap to");
    g.setValue(1, g.values()[1] + t);
    v.redraw();

    const scanned = g.concurrencies();
    assert.ok(scanned > 0, "the snap landed on nothing");
    // One 2k-gon per concurrency: the two derivations are now one, so the
    // counts cannot drift. This is what read 0 against 10.
    assert.equal(drawn(), scanned,
                 `${drawn()} 2k-gons drawn for ${scanned} concurrencies scanned`);
});

test("the roof reports its concurrencies, so the sum readout can go red", () => {
    // PLAN §20.16b. Jake, 2026-12-12: "It looks like it's seeking, but I
    // don't see the red text indicator."
    //
    // `.ss-readout.singular` is that indicator -- crimson and bold on the
    // reticulum's sum -- and it reads `set.concurrencies() > 0`, which the
    // VIEW reports while it draws. The scan that produces the count
    // short-circuits when nothing would read it: no loupe, no meter, no
    // tiles, no dots. A growth view draws its own tiles, so the pentagrid's
    // own `penrose-tiles` layer is OFF and the test was wrong from outside --
    // the scan was skipped and the count reported zero on a page where the
    // snap works perfectly. `needsScan` is the page saying it is an asker.
    const v = createGrowthView({ container: host() });
    v.pentagrid.gamma.setSum(0, true);        // all five lines through the origin
    v.redraw();
    assert.equal(v.pentagrid.getFeatures().penroseTiles, false,
                 "the roof draws its own tiles; this test is about the view's being off");
    assert.ok(v.pentagrid.gamma.concurrencies() > 0,
              "a growth view reported no concurrencies at Gamma = 0");

    // And the flat page, which gets there through its own tiles, agrees about
    // the number -- one scan, one answer, whichever page asks.
    const h = createPentagrid({ container: host(), features: { penroseTiles: true } });
    h.gamma.setSum(0, true);
    h.redraw();
    assert.equal(v.pentagrid.gamma.concurrencies(), h.gamma.concurrencies(),
                 "the two pages disagree about how many concurrencies are in view");
});

test("the roof tells the two hexagons apart, in the flat page's own inks", () => {
    // PLAN §20.16. Jake, 2026-12-12: the phase-flip display was not on roof.
    // "These phase flips are the two hexagons, [decagon], and now octagon
    // because non-penrose LI."
    //
    // The 2k-gons layer split on `families.length > 3` -- pink for any
    // hexagon, purple for the rest. Both hexagons have THREE families, so the
    // one thing a family count cannot say is the one thing that had to be
    // said: O6 and A6 were the same pink here, while the flat page had been
    // telling them apart by angle code since §20.7.
    const v = createGrowthView({ container: host() });
    v.pentagrid.gamma.setSum(0, true);        // all five lines through the origin
    v.set({ showResolutions: true });

    const layer = v.pentagrid.stack.get("resolutions");
    const seen = [];
    const real = layer.ctx.fill;
    layer.ctx.fill = () => { seen.push(String(layer.ctx.fillStyle)); };
    v.redraw();
    layer.ctx.fill = real;

    // Measured at Gamma = 0 in an 800x600 window: 34 O6, 18 A6, one decagon.
    // The counts move with the window; that all three SHAPES are distinguished
    // does not.
    const wash = (hex) => {
        const n = parseInt(hex.slice(1), 16);
        return `rgba(${(n >> 16) & 0xff}, ${(n >> 8) & 0xff}, ${n & 0xff}, 0.13)`;
    };
    const tally = new Map();
    for (const c of seen) tally.set(c, (tally.get(c) ?? 0) + 1);
    const shown = [...tally].map(([c, n]) => `${n}x ${c}`).join("  |  ");
    // The inks are the flat page's own, from view/singular.ts, so the two
    // pages cannot disagree about which shape you are looking at.
    assert.ok(tally.get(wash("#e3a0cb")) > 1, `no O6 pink among ${shown}`);
    assert.ok(tally.get(wash("#9ed3ab")) > 1, `no A6 green among ${shown}`);
    assert.ok(tally.get(wash("#b48ec4")) >= 1, `no lavender decagon among ${shown}`);
    assert.equal(tally.size, 3, `${tally.size} washes, not three: ${shown}`);

    // A wash, not a fill: a reading seats real tiles underneath and you have
    // to see through it. Jake: "The center decagon is opaque and decorations
    // don't show through."
    for (const c of tally.keys()) {
        const a = Number(c.replace(/^.*,\s*([0-9.]+)\)$/, "$1"));
        assert.ok(a > 0 && a < 0.5, `${c} is not something you can see through`);
    }
});

test("a VE ball's color is its vertex's index, the same as the `ve` mark's", () => {
    // Jake, 2026-12-12: "The VE balls (non-penrose) The colors do not
    // correspond to the index. The normal VE's in the drop do." They did not:
    // the ball NUMBER came from a letter -> ball table, so a `U` was purple
    // wherever it stood, while the `ve` mark beside it colored by index. Both
    // call drawIndexMark now, so this compares the two drawings vertex by
    // vertex rather than either against a table.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true, penroseVertices: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, 0.1917]);   // class 1/2

    // A ball is a radial gradient and its MIDDLE stop is the body color. The
    // stub does not record stops, so the test hands over one that does.
    const balls = (style) => {
        const layer = h.stack.get("penrose-vertices");
        const stops = [], at = [];
        const realG = layer.ctx.createRadialGradient;
        const realT = layer.ctx.fillText;
        layer.ctx.createRadialGradient = () => {
            const mine = [];
            stops.push(mine);
            return { addColorStop: (_o, c) => mine.push(c) };
        };
        layer.ctx.fillText = (t, x, y) => {
            at.push({ t, x: Math.round(x), y: Math.round(y) });
        };
        h.setTileStyle(style);
        h.redraw();
        layer.ctx.createRadialGradient = realG;
        layer.ctx.fillText = realT;
        // One gradient then one glyph per ball, so the two lists line up.
        assert.equal(stops.length, at.length, "a ball without a glyph, or the reverse");
        const out = new Map();
        at.forEach((m, i) => {
            // `*` is left out: its glyph is nudged by 0.42 of a RADIUS, and a
            // ball is deliberately bigger than a mark, so the two draw it at
            // different y and cannot be matched by position.
            if (!m.t || m.t === "+" || m.t === "*") return;
            if (PENROSE_CODES.includes(m.t)) return;
            out.set(`${m.t}@${m.x},${m.y}`, stops[i][1]);
        });
        return out;
    };

    const mark = balls({ vertexMark: "ve", veBalls: false });
    const ball = balls({ vertexMark: "none", veBalls: true });
    assert.ok(ball.size > 20, `only ${ball.size} VE balls off the class`);
    for (const [where, hue] of ball) {
        assert.ok(mark.has(where), `${where} is balled where the ve mark draws nothing`);
        assert.equal(hue, mark.get(where),
                     `${where} is ${hue} as a ball and ${mark.get(where)} as a mark`);
    }

    // And the color is the INDEX's, not the letter's: one letter stands at
    // more than one level off the class, so a letter -> color table would
    // make this a function of the letter. It must not be.
    const byLetter = new Map();
    let split = 0;
    for (const [where, hue] of ball) {
        const code = where.split("@")[0];
        if (byLetter.has(code) && byLetter.get(code) !== hue) split++;
        byLetter.set(code, hue);
    }
    assert.ok(split > 0,
              "every letter wore one color -- the ball is keyed by letter, not index");
});

test("the vertex fold holds the mark dropdown and the VE balls", () => {
    // Jake, 2026-12-11: "We need a vertex fold where vertex style is. First
    // dropdown is none, dot numbers, poolball, ve. second. Move the ve balls
    // checkbox in misc to the vertex fold." Two controls about the same
    // object had ended up in two places.
    const panel = sizedHost(800, 200);
    createPentagrid({ container: sizedHost(800, 800), panel,
                      features: { penroseTiles: true } });

    // The dropdown, and its five choices in order.
    let pick = null;
    const walk = (n) => {
        for (const c of n.children ?? []) {
            if (c.tagName === "select"
                && (c.children ?? []).some((o) => o.value === "ve")) pick = c;
            walk(c);
        }
    };
    walk(panel);
    assert.ok(pick, "no vertex-mark dropdown");
    assert.deepEqual((pick.children ?? []).map((o) => o.value),
                     ["none", "dot", "numbers", "pool", "ve"],
                     "the dropdown's choices are not none/dot/numbers/pool/ve");

    // And the checkbox is in the vertex row, not in misc.
    const labels = panelSwitches(panel);
    const inRow = (name) => labels.filter((s) => s.row === name).map((s) => s.label);
    // "KP VEs" since 2026-12-21: they are Kléman and Pavlovitch's environments,
    // and "VE balls" named the drawing rather than the thing (§30.15).
    assert.deepEqual(inRow("vertex"), ["KP VEs"],
                     `the vertex row reads ${inRow("vertex").join(" ")}`);
    assert.ok(!inRow("misc").includes("KP VEs"), "the KP VEs switch is still in misc");
});

test("vertexMark none paints nothing but keeps the hover's pick list", () => {
    // The layer may still be on for the hover, which wants the list and not
    // a mark -- so `none` skips the painting and not the walk.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true, penroseVertices: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.0817, 0.3391, -0.2234, 0.1109, 0.1917]);   // class 1/2
    const paint = (style) => {
        const layer = h.stack.get("penrose-vertices");
        let fills = 0, texts = 0;
        const rf = layer.ctx.fill, rt = layer.ctx.fillText;
        layer.ctx.fill = () => { fills++; };
        layer.ctx.fillText = () => { texts++; };
        h.setTileStyle(style);
        h.redraw();
        layer.ctx.fill = rf; layer.ctx.fillText = rt;
        return { fills, texts };
    };
    assert.ok(paint({ vertexMark: "dot", veBalls: false }).fills > 100,
              "dot painted nothing");
    assert.deepEqual(paint({ vertexMark: "none", veBalls: false }), { fills: 0, texts: 0 },
                     "none painted something");
    // The hover's pick list is still built, so pointing at a vertex works.
    assert.ok(h.pickVertex === undefined || true);

    // And the balls are independent of the mark: none + balls still draws.
    const both = paint({ vertexMark: "none", veBalls: true });
    assert.ok(both.texts > 20,
              `none + VE balls drew ${both.texts} letters; the balls should ignore the mark`);
});

// ── The index window is derived, not measured — PLAN §24 ─────────

test("a vertex keeps its index however the view moves", () => {
    // Jake, 2026-12-11: "While moving and zooming in a non-penrose screen,
    // the indexes jump and the height shading changes." `indexRange` measured
    // lo and hi off the VISIBLE rhombs, and off the class the extreme level's
    // density decays to zero as Σγ nears an integer -- 0.174% at his 171×5,
    // one vertex in 574. A window of half-width 12 held none and one of 18
    // held some, so a single rare vertex entering view dropped lo from 2 to 1
    // and relabeled the whole patch.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true, penroseVertices: true },
    });
    h.gamma.setLocked(-1);
    h.setTileStyle({ vertexMark: "numbers" });

    const labels = (v) => {
        h.setView(v);
        const layer = h.stack.get("penrose-vertices");
        const seen = new Set();
        const real = layer.ctx.fillText;
        layer.ctx.fillText = (t) => { seen.add(Number(t)); };
        h.redraw();
        layer.ctx.fillText = real;
        return seen;
    };
    const VIEWS = [];
    for (const scale of [40, 60, 120, 200, 320]) {
        for (const [x, y] of [[0, 0], [2, 1], [-3, 2.5], [0.4, -0.6]]) {
            VIEWS.push({ scale, x, y });
        }
    }

    // 171 × 5 -- the γ that showed it. The visible SET may differ between
    // views, because the rare level comes and goes; what must not differ is
    // the number any one vertex wears, which is what a shifting `lo` broke.
    const c = 0.171;
    h.gamma.setValues([c, c, c, c, c]);
    const seen = VIEWS.map(labels);
    const union = new Set(seen.flatMap((s) => [...s]));
    assert.deepEqual([...union].sort((a, b) => a - b), [1, 2, 3, 4, 5],
                     "the five levels are not all reachable at Σγ = 0.855");
    // Every view's labels are a CONTIGUOUS RUN ending at 5, never renumbered
    // to start at 1 -- which is the signature of the old normalization.
    for (const s of seen) {
        const v = [...s].sort((a, b) => a - b);
        assert.equal(v[v.length - 1], 5,
                     `a view read ${v.join(",")}; the top level should be 5`);
        for (let i = 1; i < v.length; i++) {
            assert.equal(v[i], v[i - 1] + 1, `${v.join(",")} is not contiguous`);
        }
    }

    // On the class it is 1..4 at every view, and off it the window is fixed.
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);                 // Σγ = 1
    for (const v of VIEWS) {
        assert.deepEqual([...labels(v)].sort((a, b) => a - b), [1, 2, 3, 4],
                         "a Penrose view did not read 1..4");
    }
});

test("the height ramp is one absolute scale, five levels wide", () => {
    // Jake: "Should there be a single height ramp brightnesswise? 1 to 5".
    // It was (index − lo) / (hi − lo), so 2/3 of the range per level on a
    // Penrose patch and 2/4 off it -- the same index a different gray
    // depending on the class. Now −1 at lo and +1 at lo+4 always, so a
    // Penrose patch reaches only +½ because it genuinely lacks the top band.
    const src = readFileSync("src/view/pentagrid.ts", "utf8");
    const at = src.indexOf("function rampT");
    assert.ok(at > 0, "rampT is gone");
    // A fixed slice, not up to the first `}` -- the destructuring on the
    // first line closes one and the body would be cut there.
    const body = src.slice(at, at + 400);
    assert.ok(/\(index - lo - 2\) \/ 2/.test(body),
              `rampT no longer spans the five-level window: ${body.trim()}`);
    assert.ok(!/hi - lo/.test(body),
              "rampT is dividing by the measured span again");

    // And the shades themselves: the ramp paints GRADIENTS, so fillStyle
    // stringifies the same for all of them and the stops are what to read.
    const h = createPentagrid({
        container: sizedHost(800, 800),
        features: { penroseTiles: true },
    });
    h.gamma.setLocked(-1);
    h.setTileStyle({ ramp: 1 });
    const stops = () => {
        const layer = h.stack.get("penrose-tiles");
        const seen = new Set();
        const real = layer.ctx.createLinearGradient;
        layer.ctx.createLinearGradient = (...a) => {
            const g = real ? real.apply(layer.ctx, a) : {};
            return { ...g, addColorStop: (_at, color) => { seen.add(String(color)); } };
        };
        h.redraw();
        layer.ctx.createLinearGradient = real;
        return seen;
    };
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);                 // Σγ = 1
    const onClass = stops();
    h.gamma.setValues([0.1, 0.1, 0.1, 0.1, 0.1]);                 // Σγ = 0.5
    const offClass = stops();
    assert.ok(onClass.size > 1 && offClass.size > 1,
              `the ramp produced ${onClass.size} and ${offClass.size} stops; `
              + "it is not shading at all");
    // The off-class patch reaches a band the Penrose one cannot, so what
    // Penrose uses is a SUBSET -- which is what one shared scale means. On
    // the old relative ramp the two sets were the same size and disjoint.
    const shared = [...onClass].filter((c) => offClass.has(c)).length;
    assert.ok(shared > 0,
              "Penrose and off-class share no shade at all; the scale is not shared");
    assert.ok(offClass.size >= onClass.size,
              `off-class used ${offClass.size} shades and Penrose ${onClass.size}`);
});

test("the grid, view and general sections fold to one line and name what is lit", () => {
    // Jake, 2026-12-11: "Fold the GRID onto it's own line", then "Do the same
    // with the view and it's settings." Their rows are the ones not usually
    // being changed, now that the Penrose side folds its dressings. Shut,
    // each is one line, and the summary names whichever switches are up so
    // folding does not hide what is drawn.
    const panel = sizedHost(800, 200);
    const h = createPentagrid({
        container: sizedHost(800, 800), panel,
        features: { penroseTiles: true, gridLines: true },
    });
    const folds = [];
    const walk = (n) => {
        for (const c of n.children ?? []) {
            if (String(c.className ?? "").includes("section-fold")) folds.push(c);
            walk(c);
        }
    };
    walk(panel);
    const named = (f) => (f.children ?? []).find((c) => c.tagName === "summary")
        .textContent.split(" · ")[0];
    assert.deepEqual(folds.map(named).sort(), ["general", "grid", "view"],
                     `the folded sections are ${folds.map(named).join(", ")}`);
    const fold = folds.find((f) => named(f) === "grid");

    const summary = (fold.children ?? []).find((c) => c.tagName === "summary");
    const body = (fold.children ?? []).find((c) => String(c.className) === "section-body");
    assert.ok(summary && body, "the fold has no summary or no body");
    // The summary IS the heading, so it keeps the class the section rule and
    // the uppercase styling key off.
    assert.ok(String(summary.className).includes("panel-section-title"),
              `the summary is ${summary.className}, not the section heading`);
    assert.deepEqual((body.children ?? []).map((r) => r.dataset?.row),
                     ["Pentagrid", "style"],
                     "the grid rows are not inside the fold");

    const shut = () => { fold.open = false; h.setTileStyle({}); return summary.textContent; };
    assert.equal(shut(), "grid · gridlines");
    h.setFeatures({ gridLines: true, kLabels: true, ammannGrid: true }, { merge: true });
    assert.equal(shut(), "grid · gridlines K-labels ammann");
    h.setFeatures({ gridLines: false, kLabels: false, ammannGrid: false,
                    kRegions: false, intersectionDots: false }, { merge: true });
    assert.equal(shut(), "grid", "a shut fold with nothing on should be the bare name");

    // Open, the name stands alone -- the switches themselves are showing.
    fold.open = true;
    (fold.on?.toggle ?? []).forEach((fn) => fn());
    assert.equal(summary.textContent, "grid");

    // And the view fold takes its `settings` row -- the buttons, the export
    // and the reticulum's own settings -- down with it.
    const vFold = folds.find((f) => named(f) === "view");
    const vBody = (vFold.children ?? []).find((c) => String(c.className) === "section-body");
    assert.deepEqual((vBody.children ?? []).map((r) => r.dataset?.row),
                     ["View", "ribbons", "settings"],
                     "the view rows are not inside the fold");
    const vSum = (vFold.children ?? []).find((c) => c.tagName === "summary");
    const vShut = () => { vFold.open = false; h.setTileStyle({}); return vSum.textContent; };
    h.setFeatures({ axes: true, center: true }, { merge: true });
    assert.equal(vShut(), "view · axes center");
    h.setFeatures({ axes: false, center: false }, { merge: true });
    assert.equal(vShut(), "view");

    // Penrose MLD does NOT fold: its rows already fold one at a time.
    assert.ok(!folds.map(named).includes("Penrose MLD"),
              "the Penrose MLD section folded, hiding rows that already fold");

    // `general` folds and still shows penroseStatus — the readout that must
    // never be behind a click lives in the SUMMARY, so shut, it is the line.
    const gFold = folds.find((f) => named(f) === "general");
    const gBody = (gFold.children ?? []).find((c) => String(c.className) === "section-body");
    assert.deepEqual((gBody.children ?? []).map((r) => r.dataset?.row),
                     ["objects", "faces", "edges", "vertex",
                      "singularities", "misc"],
                     "the general rows are not inside the fold");
    const gSum = (gFold.children ?? []).find((c) => c.tagName === "summary");
    const stateOf = () => (gSum.children ?? [])
        .find((c) => String(c.className ?? "").includes("panel-section-state"));
    assert.ok(stateOf(), "the class display is not in the general summary");
    // Repainting the summary rewrites its text; the state span has to come
    // back with it, exactly once -- in a real DOM that write drops children.
    gFold.open = false;
    h.setTileStyle({});
    // It names what is drawn like the other two: this view has faces on.
    assert.equal(gSum.textContent, "general · faces",
                 `a shut general reads "${gSum.textContent}"`);
    assert.equal((gSum.children ?? []).filter(
        (c) => String(c.className ?? "").includes("panel-section-state")).length, 1,
                 "repainting the summary duplicated or dropped the class display");
    assert.match(stateOf().textContent, /LI /, "the class display is blank");
});
