// Snap to singularity — PLAN §20.
//
// Jake: "In the reticulum, changing the gammas result in phase shifts… I would
// like a setting on the reticulum that would jump to that setting while moving,
// and show the singularities in the current manner. (usually just pink
// hexagons). If we are staying in LI class 0."
//
// The whole design turns on one fact, and the test for it is the long one
// below: the concurrency can be SOLVED exactly and cannot be STORED. The root
// lies in Q(φ) and γ is carried as rationals over 30000 on purpose, so landing
// on the nearest representable offset leaves the three lines ~1e-5 apart — a
// tiny triangle, not a crossing, as far as the default 1e-9 is concerned. That
// is why the view loosens its tolerance while the mode is on, and why these
// numbers are pinned here rather than left to drift.
import test from "node:test";
import assert from "node:assert/strict";
import "./domstub.mjs";
import { makeStub } from "./domstub.mjs";

import { createGammaSet } from "../dist/geometry/gamma.js";
import { nearestConcurrency, scanRegions } from "../dist/geometry/regularity.js";
import { resolveConcurrency } from "../dist/geometry/resolve.js";
import { mountReticulum } from "../dist/view/controls.js";
import { createPentagrid } from "../dist/view/pentagrid.js";

const VIS = { xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
// Must track view/pentagrid.ts. Loosening them is the design, not an oversight,
// and the figures are measured — see the long test at the bottom.
const SNAP_TOL = 1e-4;
const SNAP_CLUSTER = 3 * SNAP_TOL;

/** A set in the Penrose class with γ4 absorbing, which is the normal reticulum. */
function penroseSet(g = [0.11, 0.23, 0.31, 0.17]) {
    const set = createGammaSet({ sum: 0 });
    set.setLocked(4);
    set.setValues([...g, -g.reduce((a, b) => a + b, 0)]);
    return set;
}
/** Dragging axis j with the total held: one up, the absorber down. */
const dragDir = (j, locked = 4, n = 5) => {
    const d = new Array(n).fill(0);
    d[j] = 1;
    d[locked] = -1;
    return d;
};
const scan = (model, opts = {}) => scanRegions(model, VIS,
    { candidate: 24, scale: 60, ...opts });

// ── the solve ─────────────────────────────────────────────────────

test("the root is a real concurrency, not a near one", () => {
    // Taken in floats, where the answer can be held exactly: three lines
    // through one point to machine precision.
    const set = penroseSet();
    const dir = dragDir(1);
    const hit = nearestConcurrency(set.model, set.values(), dir, VIS);
    assert.ok(hit, "nothing found in a window this size");

    const g = set.values().map((v, j) => v + hit.t * dir[j]);
    const at = { ...set.model, gamma: g };
    const found = scan(at, { concurrentTol: 1e-9 });
    assert.ok(found.concurrencies.length > 0,
              "the exact root is not concurrent by the scan's own reckoning");
    const c = found.concurrencies.find(
        (p) => Math.hypot(p.x - hit.x, p.y - hit.y) < 1e-6);
    assert.ok(c, `the scan found concurrencies but not the one reported at ${hit.x},${hit.y}`);
    assert.equal(c.lines, 3, "three lines were asked for");
    assert.deepEqual([...c.families].sort(), hit.families);
});

test("one root lights the whole patch, which is what you came to look at", () => {
    // Measured, and the reason the mode is worth having at all: quasiperiodicity
    // fires a crossing's repeats together, so landing on one is not one hexagon.
    const set = penroseSet();
    const dir = dragDir(1);
    const hit = nearestConcurrency(set.model, set.values(), dir, VIS);
    const at = { ...set.model, gamma: set.values().map((v, j) => v + hit.t * dir[j]) };
    assert.ok(scan(at, { concurrentTol: 1e-9 }).concurrencies.length > 5,
              "a root in a 10x10 window lit fewer than six points");
});

test("the target is inside the window, because one outside shows nothing", () => {
    // Not a nicety. The roots lie on a rank-3 lattice whose generators have
    // irrational ratios, so they are DENSE: with no bound on which lines count
    // there is always one arbitrarily close, and the drag would seize. The
    // window is the bound, and it is the honest one.
    for (const r of [2, 3, 5, 8]) {
        const vis = { xMin: -r, xMax: r, yMin: -r, yMax: r };
        const set = penroseSet();
        const dir = dragDir(2);
        const hit = nearestConcurrency(set.model, set.values(), dir, vis);
        if (!hit) continue;
        assert.ok(hit.x >= vis.xMin && hit.x <= vis.xMax
                  && hit.y >= vis.yMin && hit.y <= vis.yMax,
                  `radius ${r}: target at ${hit.x},${hit.y} is off window`);
    }
});

test("a wider window brings the nearest root closer", () => {
    // The density claim, as an ordering rather than a number: more lines in
    // view is more triples, so the reach needed shrinks. It is why a zoomed-in
    // view needs a generous reach and a zoomed-out one never uses it.
    const far = [], near = [];
    for (let i = 0; i < 40; i++) {
        const g = [0, 1, 2, 3].map(() => Math.random() - 0.5);
        const dir = dragDir(1);
        const push = (r, into) => {
            const set = penroseSet(g);
            const hit = nearestConcurrency(set.model, set.values(), dir,
                { xMin: -r, xMax: r, yMin: -r, yMax: r }, 0.5);
            if (hit) into.push(Math.abs(hit.t));
        };
        push(2, far);
        push(8, near);
    }
    const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    assert.ok(mean(near) < mean(far),
              `radius 8 mean ${mean(near)} was not nearer than radius 2's ${mean(far)}`);
});

test("nothing in reach is a null, and the caller leaves γ alone", () => {
    const set = penroseSet();
    assert.equal(nearestConcurrency(set.model, set.values(), dragDir(1), VIS, 0), null,
                 "a reach of zero still found something");
    const hit = nearestConcurrency(set.model, set.values(), dragDir(1), VIS, 1e-9);
    assert.equal(hit, null);
});

test("it is pure: the model it was asked about is untouched", () => {
    const set = penroseSet();
    const before = set.model.gamma.slice();
    nearestConcurrency(set.model, [0.4, 0.1, 0.2, 0.3, -1], dragDir(1), VIS);
    assert.deepEqual(set.model.gamma, before);
});

// ── the blocker, and the tolerance that answers it ────────────────

test("the exact root cannot be stored, so the view's tolerance has to give", () => {
    // THE test. Keep it passing and the feature works; let the tolerance slip
    // back to 1e-9 and the pink hexagon silently stops appearing.
    const set = penroseSet();
    const dir = dragDir(1);
    const hit = nearestConcurrency(set.model, set.values(), dir, VIS);
    assert.ok(hit);

    // Taking it: γ rounds to the nearest numerator over its denominator.
    const want = set.values()[1] + hit.t;
    set.setValue(1, want);
    const residual = Math.abs(set.values()[1] - want);
    assert.ok(residual > 0, "the root was representable, which it cannot be");
    assert.ok(residual <= 1 / (2 * set.denominator) + 1e-12,
              `rounding moved γ by ${residual}, more than half a numerator`);

    // And the consequence: at the default tolerance the crossing is gone.
    assert.equal(scan(set.model, { concurrentTol: 1e-9 }).concurrencies.length, 0,
                 "a snapped γ was concurrent at 1e-9, which would make all this moot");

    // At the loosened one it is back, named correctly, and resolvable.
    const found = scan(set.model,
        { concurrentTol: SNAP_TOL, cluster: SNAP_CLUSTER });
    assert.ok(found.concurrencies.length > 0, "the snapped crossing is not reported");
    for (const c of found.concurrencies) {
        assert.equal(c.lines, 3, `${c.lines} families named, not three`);
        assert.ok(resolveConcurrency(set.model, c),
                  "a reported concurrency would not resolve into a 2k-gon");
    }
});

test("every snap in a sweep is reported, and the cluster figure is the measured one", () => {
    // 1x under-counts the families and 2x under-counts MORE, by merging more
    // points onto one representative; 3x was clean over thousands. The numbers
    // in the view's comment come from here.
    let hits = 0, missed = 0;
    const under = new Map([[1, 0], [2, 0], [3, 0]]);
    for (let i = 0; i < 120; i++) {
        const g = [0, 1, 2, 3].map(() => Math.random() - 0.5);
        const set = penroseSet(g);
        const j = 1 + (i % 3);
        const dir = dragDir(j);
        const hit = nearestConcurrency(set.model, set.values(), dir, VIS);
        if (!hit) continue;
        set.setValue(j, set.values()[j] + hit.t);
        const found = scan(set.model,
            { concurrentTol: SNAP_TOL, cluster: SNAP_CLUSTER });
        if (found.concurrencies.length) hits++; else missed++;
        for (const f of under.keys()) {
            for (const c of scan(set.model,
                { concurrentTol: SNAP_TOL, cluster: f * SNAP_TOL }).concurrencies) {
                if (c.lines < 3) under.set(f, under.get(f) + 1);
            }
        }
    }
    assert.ok(hits > 100, `only ${hits} of 120 snaps were reported`);
    assert.equal(missed, 0, `${missed} snaps landed on nothing the view can see`);
    assert.equal(under.get(3), 0,
                 `3x under-counted ${under.get(3)} family lists; the comment says 0`);
});

// ── the mode, and the drag ────────────────────────────────────────

test("off by default, and off means the solver is never consulted", () => {
    const set = penroseSet();
    let asked = 0;
    set.setSnapProvider(() => { asked++; return 0.01; });
    assert.equal(set.snapping(), false, "snapping starts on");
    assert.equal(set.snapAlong(set.values(), dragDir(1)), null);
    assert.equal(asked, 0, "the provider ran while the mode was off");
    set.setSnapping(true);
    assert.equal(set.snapAlong(set.values(), dragDir(1)), 0.01);
    assert.equal(asked, 1);
});

test("with no provider installed it is a null, not a throw", () => {
    const set = penroseSet();
    set.setSnapping(true);
    assert.equal(set.snapAlong(set.values(), dragDir(1)), null);
});

test("turning it on redraws, since the same γ reports differently either way", () => {
    const set = penroseSet();
    let changes = 0;
    set.onChange(() => { changes++; });
    set.setSnapping(true);
    assert.equal(changes, 1, "no listener ran, so the view would not repaint");
    set.setSnapping(true);
    assert.equal(changes, 1, "a no-op change repainted");
    set.setSnapping(false);
    assert.equal(changes, 2);
});

test("the view installs the provider, closing over its own window", () => {
    const el = () => {
        const n = makeStub({
            children: [],
            getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 800 }),
            getAttribute: () => null,
            getAttributeNames: () => [],
        });
        n.appendChild = (c) => { n.children.push(c); return c; };
        return n;
    };
    const h = createPentagrid({ container: el(), panel: el() });
    h.gamma.setLocked(4);
    h.gamma.setValues([0.11, 0.23, 0.31, 0.17, -0.82]);
    h.gamma.setSnapping(true);
    const t = h.gamma.snapAlong(h.gamma.values(), dragDir(1));
    assert.equal(typeof t, "number",
                 "the view did not install a snap provider, so the checkbox does nothing");
    assert.ok(Math.abs(t) <= 0.05, `t = ${t} is outside the reach`);
});

/** The mounted reticulum, and its drag target. */
function mounted(set) {
    const container = makeStub({ children: [] });
    container.appendChild = (c) => { container.children.push(c); return c; };
    mountReticulum(set, container, { colors: ["#0", "#1", "#2", "#3", "#4"] });
    // SVG nodes carry their class as an attribute in the stub and HTML ones on
    // className, so ask for both. The checkboxes have no class to tell them
    // apart; their titles do, which is what a reader would go by too.
    let hit = null;
    const boxes = [], labels = [];
    const walk = (n) => {
        if (!n || !n.children) return;
        for (const c of n.children) {
            const cls = c.getAttribute?.("class") || c.className || "";
            if (cls === "ret-hit") hit = c;
            if (cls === "ret-check") labels.push(c);
            if (c.type === "checkbox") boxes.push(c);
            walk(c);
        }
    };
    walk(container);
    // By the words beside it, which is how anyone finds it on screen. The label
    // is a `ret-check` with a checkbox and a text node in it.
    const named = (word) => {
        for (const l of labels) {
            const text = l.children.map((c) => c.textContent ?? "").join("");
            if (text.trim() === word) return l.children.find((c) => c.type === "checkbox");
        }
        return undefined;
    };
    return {
        container, hit, boxes,
        snap: named("snap"),
        symmetric: named("symmetric"),
        mirror: named("mirror"),
    };
}
const ev = (x, y) => ({
    clientX: x, clientY: y, preventDefault() {}, stopPropagation() {},
});

test("the reticulum has a snap box, and it drives the mode", () => {
    const set = penroseSet();
    const { snap } = mounted(set);
    assert.ok(snap, "no snap checkbox in the reticulum's tools");
    snap.checked = true;
    snap.on.change[0]({});
    assert.equal(set.snapping(), true, "checking the box did not turn snapping on");
    snap.checked = false;
    snap.on.change[0]({});
    assert.equal(set.snapping(), false);
});

test("a drag lands on a singularity; the same drag without snap does not", () => {
    const run = (snap) => {
        const set = penroseSet();
        set.setSnapProvider((g, dir) =>
            nearestConcurrency(set.model, g, dir, VIS)?.t ?? null);
        set.setSnapping(snap);
        const { hit } = mounted(set);
        // Axis 1's end of the decagon, then a nudge along it.
        hit.on.pointerdown[0](ev(400, 400));
        hit.on.pointermove[0](ev(420, 408));
        hit.on.pointerup[0](ev(420, 408));
        return set;
    };
    const free = run(false);
    assert.equal(scan(free.model, { concurrentTol: SNAP_TOL, cluster: SNAP_CLUSTER })
                 .concurrencies.length, 0,
                 "an unsnapped drag landed on a singularity by luck; pick another nudge");
    const snapped = run(true);
    assert.ok(scan(snapped.model, { concurrentTol: SNAP_TOL, cluster: SNAP_CLUSTER })
              .concurrencies.length > 0,
              "a snapped drag did not land on a singularity");
});

test("the class is held, so staying in Penrose costs nothing", () => {
    // Jake: "If we are staying in LI class 0." It falls out of the direction
    // rather than being enforced: with the total held, one axis goes up and the
    // absorber goes down, so Σγ does not move and the LI class cannot either.
    const set = penroseSet();
    set.setSnapProvider((g, dir) =>
        nearestConcurrency(set.model, g, dir, VIS)?.t ?? null);
    set.setSnapping(true);
    const before = set.getSum();
    const { hit } = mounted(set);
    hit.on.pointerdown[0](ev(400, 400));
    for (let i = 1; i <= 8; i++) hit.on.pointermove[0](ev(400 + i * 9, 400 + i * 4));
    hit.on.pointerup[0](ev(472, 432));
    assert.ok(Math.abs(set.getSum() - before) < 1e-12,
              `Σγ moved from ${before} to ${set.getSum()}`);
    const frac = ((set.getSum() % 1) + 1) % 1;
    assert.ok(frac < 1e-9 || frac > 1 - 1e-9, `left LI class 0: Σγ = ${set.getSum()}`);
});

test("a wheel notch is left alone: it is a step onto a round offset", () => {
    const set = penroseSet([0, 0.2, 0.2, 0.2]);
    let asked = 0;
    set.setSnapProvider((g, dir) => { asked++; return 0.013; });
    set.setSnapping(true);
    const { hit } = mounted(set);
    hit.on.pointerdown[0](ev(400, 400));
    hit.on.pointerup[0](ev(400, 400));
    const live = set.values().slice();
    hit.on.wheel[0]({ deltaY: -100, clientX: 400, clientY: 400,
                      preventDefault() {}, stopPropagation() {} });
    assert.equal(asked, 0, "a wheel notch was sent through the snap");
    assert.notDeepEqual(set.values(), live, "the notch did nothing at all");
});

test("symmetric mode is not snapped: its moves are whole steps, not a path", () => {
    const set = penroseSet();
    let asked = 0;
    set.setSnapProvider(() => { asked++; return 0.01; });
    set.setSnapping(true);
    const { hit, symmetric } = mounted(set);
    symmetric.checked = true;
    symmetric.on.change[0]({});
    hit.on.pointerdown[0](ev(400, 400));
    hit.on.pointermove[0](ev(430, 412));
    hit.on.pointerup[0](ev(430, 412));
    assert.equal(asked, 0, "symmetric mode consulted the snap");
});
