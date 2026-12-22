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
import { readFileSync } from "node:fs";

const VIS = { xMin: -5, xMax: 5, yMin: -5, yMax: 5 };
// Must track view/pentagrid.ts. Loosening them is the design, not an oversight,
// and the figures are measured — see the long test at the bottom.
const SNAP_TOL = 1e-4;
const SNAP_CLUSTER = 5 * SNAP_TOL;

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
    // SEEDED, deliberately. This ran on Math.random() and failed about one time
    // in three — which was not flakiness to paper over but the finding that 3x
    // does not hold: the census was measured from an arbitrary corner of the
    // residual triangle, so the right factor depended on which corner came
    // first. scanRegions now averages the cluster, the progression became
    // monotonic, and 5x is clean over 15598 points. A fixed seed means a
    // regression here is a regression and not a bad afternoon.
    let seed = 12345;
    const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    let hits = 0, missed = 0;
    const under = new Map([[1, 0], [3, 0], [5, 0]]);
    for (let i = 0; i < 120; i++) {
        const g = [0, 1, 2, 3].map(() => rnd() - 0.5);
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
    assert.equal(under.get(5), 0,
                 `5x under-counted ${under.get(5)} family lists; the comment says 0`);
    // And the ordering, which is the property that was missing before the mean:
    // a looser tolerance must never do worse than a tighter one.
    assert.ok(under.get(5) <= under.get(3) && under.get(3) <= under.get(1),
              `not monotonic: 1x ${under.get(1)}, 3x ${under.get(3)}, 5x ${under.get(5)}`);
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
    let hit = null, sigma = null;
    const boxes = [], labels = [];
    const walk = (n) => {
        if (!n || !n.children) return;
        for (const c of n.children) {
            const cls = c.getAttribute?.("class") || c.className || "";
            if (cls === "ret-hit") hit = c;
            if (cls === "ss-sigma") sigma = c;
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
        container, hit, boxes, sigma,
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

test("a notch stops at a singularity in its way, and leaves it on the next one", () => {
    // Jake, 2026-12-07: "I expect the sum to show a warning color indicating
    // that it's stopping and smelling the roses, then, when I go forward, I
    // expect either 41 * 5 in the sum or another (unlikely) singularity."
    //
    // This is `snapStepWith` applied to singularities -- the rule already
    // written for the thirds in ui/wheel.ts. I had excluded notches outright,
    // which made the mode untestable the way Jake was testing it: wheeling one
    // thousandth at a time and watching the hexes flip.
    const set = penroseSet();
    const seen = [];
    set.setSnapProvider((g, dir, window) => {
        seen.push(window);
        return nearestConcurrency(set.model, g, dir, VIS, window)?.t ?? null;
    });
    set.setSnapping(true);
    const { hit } = mounted(set);
    hit.on.pointerdown[0](ev(400, 400));
    hit.on.pointerup[0](ev(400, 400));
    hit.on.wheel[0]({ deltaY: -100, clientX: 400, clientY: 400,
                      preventDefault() {}, stopPropagation() {} });
    assert.equal(seen.length, 1, "the notch did not consult the snap");
    // ONE-SIDED, which is what makes it a tour and not a magnet.
    const w = seen[0];
    assert.ok(w && typeof w === "object", `the window was not a range: ${w}`);
    assert.ok(w.lo > 0, `the window reaches backwards: lo = ${w.lo}`);
    assert.ok(w.lo >= 1 / set.denominator - 1e-15,
              "the window starts inside the rounding of the value underfoot, "
              + "so the wheel could rediscover the root it is parked on");
});

test("a singularity is three stops: before, at, after — and back again", () => {
    // PLAN §30.17. Jake, 2026-12-22: "When in snap mode, when you hit the
    // singularity, record the before during and after points and stop and
    // display the before point pattern with the sum indicator green, scrolling
    // forwards will then show the during (red) and after (green). then the
    // scrolling will continue normally. The previous values will be reusable
    // for scrolling back."
    //
    // The interesting thing about a flip is the pair of tilings either side of
    // it, and those used to be a notch away in each direction with nothing
    // marking them. The sum strip's color is the readout -- it follows the
    // concurrency count -- so what this measures is the count at each stop.
    const set = createGammaSet({ n: 5 });
    set.setLocked(-1);
    set.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    set.setSnapProvider((g, dir, window) =>
        nearestConcurrency(set.model, g, dir, VIS, window)?.t ?? null);
    set.setSnapping(true);
    const { hit } = mounted(set);
    hit.on.pointerdown[0](ev(400, 400));
    hit.on.pointerup[0](ev(400, 400));
    const wheel = (up) => hit.on.wheel[0]({ deltaY: up ? -100 : 100, clientX: 400,
        clientY: 400, preventDefault() {}, stopPropagation() {} });
    const singular = () => scan({ ...set.model, gamma: set.values() },
        { concurrentTol: SNAP_TOL, cluster: SNAP_CLUSTER }).concurrencies.length;
    const at = () => set.values()[0];

    assert.equal(singular(), 0, "the sun is not regular");
    const stops = [];
    for (let i = 0; i < 3; i++) { wheel(true); stops.push([at(), singular()]); }
    const [[v0, c0], [v1, c1], [v2, c2]] = stops;
    // GREEN, RED, GREEN: the flip is stopped at, not stepped over.
    assert.equal(c0, 0, `the before stop reports ${c0} concurrencies`);
    assert.ok(c1 > 0, "the middle stop is not the singularity");
    assert.equal(c2, 0, `the after stop reports ${c2} concurrencies`);
    // Three distinct γ, in order, a hair apart -- and the root between them.
    assert.ok(v0 < v1 && v1 < v2, `the stops are out of order: ${v0} ${v1} ${v2}`);
    assert.ok(v2 - v0 < 0.002, `the three stops span ${v2 - v0}, which is not a hair`);

    // THEN NORMAL: the fourth notch is nobody's stop -- here it is the next
    // encounter's own before, which is the gate re-arming.
    wheel(true);
    assert.ok(at() > v2 + 0.002, "the wheel stayed in the gate it had walked out of");

    // AND BACK THROUGH THE SAME THREE. Nothing is remembered to do it: a step
    // back leaves the gate it is in and finds the same root again, because the
    // stops are less than a notch apart.
    const back = [];
    for (let i = 0; i < 3; i++) { wheel(false); back.push([at(), singular()]); }
    assert.deepEqual(back.map(([v]) => +v.toFixed(5)),
                     [v2, v1, v0].map((v) => +v.toFixed(5)),
                     "scrolling back did not retrace the three stops");
    assert.deepEqual(back.map(([, c]) => c > 0), [false, true, false],
                     "the colors did not come back green, red, green");
});

test("the dead zone is a whole numerator, so a parked wheel still advances", () => {
    // The hazard the window's `lo` exists for. A γ sitting on a singularity is
    // the nearest REPRESENTABLE value to it, up to half a numerator away, so a
    // hairline window would find that same root again and the wheel would
    // seize. Real gaps are a thousand numerators wide (§20.8, §20.10).
    const set = penroseSet();
    set.setSnapProvider((g, dir, window) =>
        nearestConcurrency(set.model, g, dir, VIS, window)?.t ?? null);
    set.setSnapping(true);
    // Park it exactly on one.
    const t = nearestConcurrency(set.model, set.values(), dragDir(1), VIS).t;
    set.setValue(1, set.values()[1] + t);
    const parked = set.values()[1];
    assert.ok(scan(set.model, { concurrentTol: SNAP_TOL, cluster: SNAP_CLUSTER })
              .concurrencies.length > 0, "the setup is not on a singularity");

    const before = set.exact().join(",");
    const { hit } = mounted(set);
    // The center selects axis 0 -- every axis is zero distance from it -- so
    // the wheel drives that one. Which axis does not matter here: what matters
    // is that a wheel sitting on a singularity is not stuck on it.
    hit.on.pointerdown[0](ev(400, 400));
    hit.on.pointerup[0](ev(400, 400));
    for (let i = 0; i < 3; i++) {
        hit.on.wheel[0]({ deltaY: -100, clientX: 400, clientY: 400,
                          preventDefault() {}, stopPropagation() {} });
    }
    assert.notEqual(set.exact().join(","), before,
                    `three notches moved nothing: still ${before}`);
    void parked;
});

test("a notch with nothing in its way lands on the round offset it meant to", () => {
    // The other half of the contract: the detent must not cost the notch its
    // own job. With no provider installed -- the same as nothing in reach --
    // the wheel lands exactly where it always did.
    const plain = penroseSet();
    const snapOn = penroseSet();
    snapOn.setSnapping(true);
    snapOn.setSnapProvider(() => null);          // nothing in reach, ever
    for (const set of [plain, snapOn]) {
        const { hit } = mounted(set);
        hit.on.pointerdown[0](ev(400, 400));
        hit.on.pointerup[0](ev(400, 400));
        hit.on.wheel[0]({ deltaY: -100, clientX: 400, clientY: 400,
                          preventDefault() {}, stopPropagation() {} });
    }
    assert.deepEqual(snapOn.exact(), plain.exact(),
                     "snapping changed where an uncaught notch landed");
});

test("symmetric mode with the sum FLOATING is snapped — it is a path", () => {
    // Jake's report: "symmetry, snap, Sum floating. Not showing singularity.
    // gamma moving 40 * 5 to 41 * 5, Sum = 200." All five offsets move
    // together there, so (1,1,1,1,1) is the direction and the roots are real.
    // The guard had been written for the HELD case and applied to both.
    const set = penroseSet();
    set.setSnapProvider((g, dir) =>
        nearestConcurrency(set.model, g, dir, VIS, 0.5)?.t ?? null);
    set.setSnapping(true);
    const { hit, symmetric, sigma } = mounted(set);
    symmetric.checked = true;
    symmetric.on.change[0]({});
    // Float the total the way the page does: a press on the Σ of the sum
    // strip, which is the control the reticulum wires `sumFloat` to.
    assert.ok(sigma, "no Σ handle on the sum strip");
    sigma.on.pointerdown[0]({ stopPropagation() {}, preventDefault() {} });
    set.setValues([0.04, 0.04, 0.04, 0.04, 0.04]);

    hit.on.pointerdown[0](ev(400, 400));
    hit.on.pointermove[0](ev(418, 406));
    hit.on.pointerup[0](ev(418, 406));
    const g = set.values();
    assert.ok(g.every((v) => Math.abs(v - g[0]) < 1e-12),
              `symmetric mode broke uniformity: ${g.join(",")}`);
    assert.ok(scan(set.model, { concurrentTol: SNAP_TOL, cluster: SNAP_CLUSTER })
              .concurrencies.length > 0,
              "a drag in symmetric + sum floating landed on no singularity");
});

test("the uniform ray's singularities are all K113, and there are many", () => {
    // Measured while chasing the report above, and worth keeping: along the
    // uniform ray every concurrency is a thin hexagon and they come 30 at a
    // time, the five-fold symmetry multiplying one crossing into its orbit.
    const uniform = (c) => {
        const s = createGammaSet({ sum: 0 });
        s.setLocked(-1);
        s.setValues([c, c, c, c, c]);
        return s;
    };
    const set = uniform(0.04);
    const dir = [1, 1, 1, 1, 1];
    const t = nearestConcurrency(set.model, set.values(), dir, VIS, 0.5);
    assert.ok(t, "no root along the uniform ray at γ = 0.040");
    assert.ok(Math.abs(t.t) < 0.001,
              `the nearest root is ${t.t} away, further than one thousandth`);

    const at = uniform(0.04 + t.t);
    const found = scan(at.model, { concurrentTol: SNAP_TOL, cluster: SNAP_CLUSTER });
    assert.ok(found.concurrencies.length > 20,
              `only ${found.concurrencies.length} points; the orbit should be 30`);
    for (const c of found.concurrencies) {
        const r = resolveConcurrency(at.model, c);
        assert.ok(r, "a uniform-ray concurrency would not resolve");
        assert.equal(r.code, "113",
                     `the uniform ray produced a K${r.code}, not the thin hexagon`);
    }
});

test("symmetric mode with the sum HELD is not snapped: whole steps, not a path", () => {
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

// ── the hexagon actually draws — PLAN §20.6 ───────────────────────

/** A sized host, as containers.test.mjs builds them. */
function sizedHost(w = 800, h = 800) {
    const el = makeStub({
        children: [],
        getBoundingClientRect: () => ({ left: 0, top: 0, width: w, height: h }),
        getAttribute: () => null,
        getAttributeNames: () => [],
    });
    return el;
}

/** Count calls to one canvas op on one layer over a redraw. */
function tally(h, id, op) {
    const layer = h.stack.get(id);
    let n = 0;
    const real = layer.ctx[op];
    layer.ctx[op] = () => { n++; };
    h.redraw();
    layer.ctx[op] = real;
    return n;
}

/** A view snapped onto a singularity, and the same one left alone. */
function snappedView(snap) {
    const h = createPentagrid({
        container: sizedHost(),
        features: { penroseTiles: true, penroseEdges: true, pseudoEdges: true },
        // The 2k-gon's own background is OFF by default since PLAN §31.3 —
        // Jake, "defaulted to off (0)" — and these tests are about the ink
        // it paints, so they ask for it.
        tileStyle: { bgTint: 1 },
    });
    h.gamma.setLocked(4);
    h.gamma.setValues([0.11, 0.23, 0.31, 0.17, -0.82]);
    h.gamma.setSnapping(true);
    const dir = dragDir(1);
    const t = h.gamma.snapAlong(h.gamma.values(), dir);
    assert.ok(typeof t === "number", "no target to snap to");
    if (snap) h.gamma.setValue(1, h.gamma.values()[1] + t);
    return h;
}

test("a snapped singularity superposes rhombs, so the pseudo edges appear", () => {
    // THE regression Jake found: "when I reach a singularity in the thousandths
    // mode, I don't see the spokes displayed." The three rhombs of a crossing
    // are stacked and the pseudo-edge layer is what draws them as such. Keyed
    // by toFixed(6) they landed in three different cells — the residual is ten
    // times that — so nothing was stacked and three overlapping rhombs were
    // drawn where the hexagon belonged.
    const off = tally(snappedView(false), "penrose-pseudo", "stroke");
    assert.equal(off, 0, "something was superposed before the snap; pick another γ");
    const on = tally(snappedView(true), "penrose-pseudo", "stroke");
    assert.ok(on > 0,
              "a snapped singularity drew no pseudo edges, so nothing was stacked");
});

test("the stacked set is clustered, not quantized: a tolerance apart still piles", () => {
    // The latent flaw the clustering also fixes. Two crossings a hair apart can
    // straddle a cell boundary, so a grid is not a neighborhood. Exercised
    // through the real path: the snapped crossing's three rhombs are ~1.7e-5
    // apart, which no 1e-6 cell can hold together however the rounding goes.
    const h = snappedView(true);
    const pseudo = tally(h, "penrose-pseudo", "stroke");
    // Turning the mode off tightens the tolerance back, and the same γ stops
    // counting as singular — the point being that the figure follows the mode
    // rather than being baked into a format string.
    h.gamma.setSnapping(false);
    assert.equal(tally(h, "penrose-pseudo", "stroke"), 0,
                 "the tolerance did not tighten when the mode went off");
    h.gamma.setSnapping(true);
    assert.equal(tally(h, "penrose-pseudo", "stroke"), pseudo,
                 "turning it back on did not restore the stack");
});

test("an exact singularity still stacks, with the mode off", () => {
    // What must not regress: Σγ = 0 puts all five lines through the origin and
    // the old quantized key handled it. The clustering has to agree.
    const h = createPentagrid({
        container: sizedHost(),
        features: { penroseTiles: true, penroseEdges: true, pseudoEdges: true },
    });
    h.gamma.setSum(0, true);
    assert.ok(tally(h, "penrose-pseudo", "stroke") > 50,
              "the exact star at Σγ = 0 stopped superposing");
});

// ── how a 2k-gon is colored and reported — PLAN §20.7 ─────────────

/** Every fillStyle used on one layer over a redraw. */
function fillsOn(h, id) {
    const layer = h.stack.get(id);
    const seen = [];
    const real = layer.ctx.fill;
    layer.ctx.fill = () => { seen.push(layer.ctx.fillStyle); };
    h.redraw();
    layer.ctx.fill = real;
    return seen;
}

test("A6 is green and O6 is pink, the roof's convention", () => {
    // Jake, from wieringa-roof/EXCEPTIONAL.md: "O6 is the thick hex/Long/L …
    // filled with pink gas. A6 is the thin hex/Short/S … filled with green
    // gas." The angle codes line up: 122 is 2 thick + 1 thin, so 122 is O6,
    // and 113 is A6. Both are present at the measured snap below — 7 A6 and
    // 12 O6 — so one redraw sees both colors.
    const h = snappedView(true);
    const used = new Set(fillsOn(h, "penrose-tiles"));
    assert.ok(used.has("#9ed3ab"), `no A6 green among ${[...used].join(" ")}`);
    assert.ok(used.has("#e3a0cb"), `no O6 pink among ${[...used].join(" ")}`);
});

test("the two hexagons are told apart by code, not by family count", () => {
    // Both have three families, so a split on `families.length` would color
    // them the same — which is what it did before. The test that would have
    // caught it: at one γ, both codes appear and the fills must differ.
    const h = snappedView(true);
    const used = new Set(fillsOn(h, "penrose-tiles"));
    assert.notEqual("#9ed3ab", "#e3a0cb");
    assert.equal([...used].filter((c) => c === "#9ed3ab" || c === "#e3a0cb").length,
                 2, "the two hexagon colors did not both appear");
});

/** The Penrose heading's state span. */
function statusOf(h, controls) {
    let found = null;
    const walk = (n) => {
        if (!n || !n.children) return;
        for (const c of n.children) {
            if (String(c.className ?? "").includes("panel-section-state")) found = c;
            walk(c);
        }
    };
    h.redraw();
    walk(controls);
    return found;
}

test("the sum text flags a detected singularity, colored and counted", () => {
    // Jake: "I would like to see a colored indication in the sum text
    // indicating that we have detected one." The color is a class, since the
    // value belongs in the stylesheet where dark mode can reach it.
    const panel = sizedHost();
    const h = createPentagrid({
        container: sizedHost(), panel, controls: sizedHost(),
        features: { penroseTiles: true },
    });
    h.gamma.setLocked(4);
    h.gamma.setValues([0.11, 0.23, 0.31, 0.17, -0.82]);
    h.gamma.setSnapping(true);

    const flagIn = (node) => {
        let f = null;
        const walk = (n) => {
            if (!n || !n.children) return;
            for (const c of n.children) {
                if (String(c.className ?? "").includes("singular-flag")) f = c;
                walk(c);
            }
        };
        walk(node);
        return f;
    };

    h.redraw();
    const before = flagIn(panel);
    assert.ok(before, "no singular flag in the Penrose heading");
    assert.ok(!String(before.className).includes("on"),
              "the flag was lit on a regular γ");

    const t = h.gamma.snapAlong(h.gamma.values(), dragDir(1));
    h.gamma.setValue(1, h.gamma.values()[1] + t);
    h.redraw();
    const after = flagIn(panel);
    assert.ok(String(after.className).includes("on"),
              "the flag did not light on a snapped singularity");
    assert.match(after.textContent, /singular \d+/,
                 `the count is missing: ${after.textContent}`);
    assert.match(after.title, /A₆|O₆/, `the hover does not name the shapes: ${after.title}`);
});

test("Jake's sequence: 40 stops either side of the root, then 41 × 5 on the nose", () => {
    // The whole thing end to end, as he described wanting it: "I expect the
    // sum to show a warning color indicating that it's stopping and smelling
    // the roses, then, when I go forward, I expect either 41 * 5 in the sum or
    // another (unlikely) singularity."
    //
    // Since §30.17 the stop at the root is three stops -- before it, on it,
    // past it -- so the roses take two notches longer to leave. The sum still
    // lands on 41 × 5 the notch after, which is the half he was counting.
    const h = createPentagrid({
        container: sizedHost(), panel: sizedHost(), controls: sizedHost(),
        features: { penroseTiles: true, gridLines: true },
    });
    const set = h.gamma;
    const container = makeStub({ children: [] });
    container.appendChild = (c) => { container.children.push(c); return c; };
    mountReticulum(set, container, { colors: ["#0", "#1", "#2", "#3", "#4"] });
    let hit = null, sigma = null, sym = null;
    const walk = (n) => {
        if (!n || !n.children) return;
        for (const c of n.children) {
            const cl = c.getAttribute?.("class") || c.className || "";
            if (cl === "ret-hit") hit = c;
            if (cl === "ss-sigma") sigma = c;
            if (cl === "ret-check" && !sym) {
                const i = c.children.find((x) => x.type === "checkbox");
                if (i) sym = i;
            }
            walk(c);
        }
    };
    walk(container);

    sym.checked = true;
    sym.on.change[0]({});                              // symmetric
    sigma.on.pointerdown[0]({ stopPropagation() {}, preventDefault() {} });  // sum floats
    set.setSnapping(true);
    set.setValues([0.04, 0.04, 0.04, 0.04, 0.04]);     // γ = 40 × 5, Σγ = 200
    hit.on.pointerdown[0](ev(400, 400));
    hit.on.pointerup[0](ev(400, 400));

    const units = () => Math.round(set.values()[0] * 1e6) / 1e3;
    const sum = () => Math.round(set.getSum() * 1e5) / 1e2;
    const notch = () => {
        hit.on.wheel[0]({ deltaY: -100, shiftKey: true, clientX: 400, clientY: 400,
                          preventDefault() {}, stopPropagation() {} });
        h.redraw();
    };

    // ONE: just before the root, and regular -- the sum strip stays green.
    notch();
    assert.ok(Math.abs(units() - 40.3333) < 0.9 && units() < 40.3333,
              `the first notch went to ${units()}, not to the near side of 40.333`);
    assert.equal(set.concurrencies(), 0,
                 "the before stop is singular, so the strip would already be red");

    // TWO: on it, and red.
    notch();
    assert.ok(Math.abs(units() - 40.3333) < 0.001,
              `the second notch went to ${units()}, not the root at 40.333`);
    assert.ok(set.concurrencies() > 0,
              "stopped off a singularity, so the sum would not color");

    // THREE: just past it, and green again.
    notch();
    assert.ok(units() > 40.3333 && units() < 41,
              `the third notch went to ${units()}, not past the root and short of 41`);
    assert.equal(set.concurrencies(), 0, "the after stop is still singular");

    notch();
    assert.equal(units(), 41, `the fourth notch went to ${units()}, not 41`);
    assert.equal(sum(), 205, `Σγ is ${sum()}, not 41 × 5`);
    assert.equal(set.concurrencies(), 0, "41 × 5 is singular, which it should not be");

    notch();
    assert.equal(units(), 42, `and then ${units()}, not 42`);
});

// ── no holes in the tiling — PLAN §20.12 ──────────────────────────

/** Fills on the tiles layer, counted by how many vertices the path had. */
function tileShapes(h) {
    const L = h.stack.get("penrose-tiles");
    let v = 0;
    const byN = new Map();
    const rm = L.ctx.moveTo, rl = L.ctx.lineTo, rf = L.ctx.fill;
    L.ctx.moveTo = () => { v = 1; };
    L.ctx.lineTo = () => { v++; };
    L.ctx.fill = () => { byN.set(v, (byN.get(v) ?? 0) + 1); };
    h.redraw();
    L.ctx.moveTo = rm; L.ctx.lineTo = rl; L.ctx.fill = rf;
    return { rhombs: byN.get(4) ?? 0, hex: byN.get(6) ?? 0,
             oct: byN.get(8) ?? 0, dec: byN.get(10) ?? 0 };
}

test("nothing is suppressed without a K-gon to cover it", () => {
    // Jake, 2026-12-07: "There's a bug where the K-gons are not completely
    // filled or drawn. black diagonals in some settings." They were holes --
    // rhombs taken out of the tiling with nothing drawn over them, so the
    // ground showed through. Measured at one snapped γ before the fix: ten
    // hexagons, which account for thirty rhombs, and FIFTY-TWO removed.
    //
    // The invariant is one-sided on purpose. Removing fewer than the K-gons
    // cover is survivable -- the K-gon paints over the leftovers -- and
    // happens honestly when a rhomb of a crossing was never collected. More
    // is a hole, and there is no honest reason for one.
    let seed = 7;
    const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    const make = () => createPentagrid({
        container: sizedHost(), panel: sizedHost(), controls: sizedHost(),
        features: { penroseTiles: true },
        // §31.3: the 2k-gon background is off by default, and this counts
        // K-gon fills against the rhombs they cover.
        tileStyle: { bgTint: 1 },
    });
    let tested = 0, holes = 0, kgons = 0;
    for (let i = 0; i < 24; i++) {
        const sym = i % 2 === 0;
        const p = make();
        p.gamma.setSnapping(true);
        let dir;
        if (sym) {
            p.gamma.setLocked(-1);
            const c = 0.02 + rnd() * 0.4;
            p.gamma.setValues([c, c, c, c, c]);
            dir = [1, 1, 1, 1, 1];
        } else {
            p.gamma.setLocked(4);
            const g = [0, 1, 2, 3].map(() => rnd() - 0.5);
            p.gamma.setValues([...g, -g.reduce((a, b) => a + b, 0)]);
            dir = dragDir(1);
        }
        const t = p.gamma.snapAlong(p.gamma.values(), dir);
        if (t === null) continue;
        const v = p.gamma.values().map((x, j) => x + t * dir[j]);

        const off = make();
        off.gamma.setLocked(sym ? -1 : 4);
        off.gamma.setSnapping(false);
        off.gamma.setValues(v);
        const on = make();
        on.gamma.setLocked(sym ? -1 : 4);
        on.gamma.setSnapping(true);
        on.gamma.setValues(v);

        const a = tileShapes(off), b = tileShapes(on);
        const removed = a.rhombs - b.rhombs;
        const covered = 3 * b.hex + 6 * b.oct + 10 * b.dec;
        tested++;
        kgons += b.hex + b.oct + b.dec;
        if (removed > covered) {
            holes++;
            if (holes < 3) {
                console.error(`  hole: removed ${removed}, K-gons cover ${covered}`
                              + ` (${b.hex} hex, ${b.oct} oct, ${b.dec} dec)`);
            }
        }
    }
    assert.ok(tested > 20, `only ${tested} settings had anything to snap to`);
    assert.ok(kgons > 100, `only ${kgons} K-gons drawn across ${tested} settings`);
    assert.equal(holes, 0, `${holes} of ${tested} settings left holes in the tiling`);
});

test("the K-gons that appear include octagons, not only hexagons", () => {
    // Jake: "This is working beautifully, There are even octagons." Worth a
    // test because §20.8 said a ray meets only triple points -- true of the
    // single-offset drag it measured, and not of the uniform ray, where the
    // five-fold symmetry brings four lines together often enough to see.
    let seed = 99;
    const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    let oct = 0;
    for (let i = 0; i < 20 && oct === 0; i++) {
        const h = createPentagrid({
            container: sizedHost(), panel: sizedHost(), controls: sizedHost(),
            features: { penroseTiles: true },
            tileStyle: { bgTint: 1 },        // §31.3
        });
        h.gamma.setLocked(-1);
        h.gamma.setSnapping(true);
        const c = 0.02 + rnd() * 0.4;
        h.gamma.setValues([c, c, c, c, c]);
        const t = h.gamma.snapAlong(h.gamma.values(), [1, 1, 1, 1, 1]);
        if (t === null) continue;
        h.gamma.setValues(h.gamma.values().map((x) => x + t));
        oct += tileShapes(h).oct;
    }
    assert.ok(oct > 0, "twenty uniform-ray snaps produced no octagon");
});

test("a snapped K-gon has the same corners as the exact one", () => {
    // Jake, 2026-12-07: "White isoceles triangle. You saw. Like a side was
    // missed on. The hexagon leaving a blank triangle. Kind of rare" -- on
    // green hexes, which is the tell: `113` has the narrowest sectors.
    //
    // resolveConcurrency samples each sector at a fixed radius and reads the
    // K-tuple there. At an exact concurrency any radius inside the sector
    // gives the same answer. At a snapped one the lines are displaced by up to
    // ~5e-5, which a probe at radius d sees as about ε/d of angle: at 1e-4
    // that is 29° against an 18° half-sector, so the probe crosses into the
    // next sector and the corner lands one whole generator out. 162 of 750
    // before the fix, every one a 113.
    const vis = { xMin: -8, xMax: 8, yMin: -8, yMax: 8 };
    const uni = (c) => {
        const s = createGammaSet({ sum: 0 });
        s.setLocked(-1);
        s.setValues([c, c, c, c, c]);
        return s;
    };
    let seed = 5;
    const rnd = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
    let compared = 0, deformed = 0, worst = 0;
    for (let i = 0; i < 8; i++) {
        const base = uni(0.02 + rnd() * 0.4);
        const hit = nearestConcurrency(base.model, base.values(), [1, 1, 1, 1, 1], vis, 0.5);
        if (!hit) continue;
        const c0 = base.values()[0] + hit.t;
        const exact = { ...base.model, gamma: [c0, c0, c0, c0, c0] };
        const snap = uni(c0);
        const E = scanRegions(exact, vis, { candidate: 24, concurrentTol: 1e-9, scale: 60 });
        const S = scanRegions(snap.model, vis,
            { candidate: 24, concurrentTol: SNAP_TOL, cluster: SNAP_CLUSTER, scale: 60 });
        for (const cs of S.concurrencies) {
            const ce = E.concurrencies.find((p) => Math.hypot(p.x - cs.x, p.y - cs.y) < 1e-3);
            if (!ce) continue;
            const re = resolveConcurrency(exact, ce);
            const rs = resolveConcurrency(snap.model, cs, 100 * SNAP_TOL);
            if (!re || !rs) continue;
            compared++;
            if (re.outline.length !== rs.outline.length) { deformed++; continue; }
            let off = 0;
            for (const p of re.outline) {
                let best = Infinity;
                for (const q of rs.outline) {
                    best = Math.min(best, Math.hypot(p[0] - q[0], p[1] - q[1]));
                }
                off = Math.max(off, best);
            }
            worst = Math.max(worst, off);
            if (off > 0.01) deformed++;
        }
    }
    assert.ok(compared > 300, `only ${compared} K-gons compared`);
    assert.equal(deformed, 0,
                 `${deformed} of ${compared} K-gons deformed; worst corner off by ${worst}`);
});

test("the default probe is still the tight one, for callers with an exact γ", () => {
    // The parameter defaults to what it always was: growth.ts and anything
    // else resolving an exactly singular γ keeps the smaller probe, which is
    // less likely to meet a fourth line on its way out.
    const src = readFileSync("src/geometry/resolve.ts", "utf8");
    assert.match(src, /const PROBE = 1e-4;/, "the default probe moved");
    assert.match(src, /probe: number = PROBE/, "the probe is not a parameter");
});

// ── concurrency dots on the grid — PLAN §20.15 ────────────────────

/** Every arc filled on the dots layer, with its radius and color. */
function dotsOn(h) {
    const L = h.stack.get("dots");
    const got = [];
    let r = 0;
    const ra = L.ctx.arc, rf = L.ctx.fill, rs = L.ctx.stroke;
    L.ctx.arc = (x, y, rad) => { r = rad; };
    L.ctx.fill = () => { got.push({ r, style: String(L.ctx.fillStyle) }); };
    L.ctx.stroke = () => {};
    h.redraw();
    L.ctx.arc = ra; L.ctx.fill = rf; L.ctx.stroke = rs;
    return { plain: got.filter((d) => d.r <= 3), big: got.filter((d) => d.r > 3) };
}

const dotView = () => createPentagrid({
    container: sizedHost(), panel: sizedHost(), controls: sizedHost(),
    features: { intersectionDots: true, gridLines: true },
});

test("a regular γ marks no dot; the star at Σγ = 0 marks every concurrency", () => {
    // Jake, 2026-12-08: "Grid intersection dots are all one color. Highlight
    // them when the intersection dots are a singularity 3 or more."
    const plainGrid = dotView();
    plainGrid.gamma.setLocked(4);
    plainGrid.gamma.setValues([0.11, 0.23, 0.31, 0.17, -0.82]);
    const regular = dotsOn(plainGrid);
    assert.ok(regular.plain.length > 100, "the dots layer drew almost nothing");
    assert.equal(regular.big.length, 0, "a regular γ marked a dot as singular");

    const star = dotView();
    star.gamma.setSum(0, true);
    const sing = dotsOn(star);
    assert.ok(sing.big.length > 20, `only ${sing.big.length} marked at Σγ = 0`);
});

test("the mark is the K-gon's own color, so the grid says what the tiling has", () => {
    // Worth more than a generic warning dot, and it is what moiré's `sync` is
    // for: grid on one side, tiling on the other, reading the same thing.
    const star = dotView();
    star.gamma.setSum(0, true);
    const used = new Set(dotsOn(star).big.map((d) => d.style));
    assert.ok(used.has("#e3a0cb"), `no O₆ pink among ${[...used].join(" ")}`);
    assert.ok(used.has("#9ed3ab"), `no A₆ green among ${[...used].join(" ")}`);
    // Σγ = 0 puts all five families through the origin: one decagon, lavender,
    // and drawn larger than a hexagon's mark.
    const big = dotsOn(star).big.filter((d) => d.style === "#b48ec4");
    assert.equal(big.length, 1, `${big.length} lavender marks, expected the one decagon`);
    assert.ok(big[0].r > 6, "the decagon's mark is not larger than a hexagon's");
});

test("each marked point is drawn once, not once per pair through it", () => {
    // Every pair of the k families draws the same point, so marking it where
    // it is found would stack C(k,2) translucent discs and the decagon would
    // come out nearly black. They are collected and drawn in one pass.
    const star = dotView();
    star.gamma.setSum(0, true);
    const { big } = dotsOn(star);
    const lavender = big.filter((d) => d.style === "#b48ec4").length;
    assert.equal(lavender, 1,
                 `the 5-line point was drawn ${lavender} times, not once`);
});

test("the scan runs when the dots are the only thing that wants it", () => {
    // The dots are often all that is on -- grid and nothing else, which is how
    // you look at a pentagrid -- and the scan used to bail unless the tiling,
    // the meter or the loupe asked for it.
    const h = createPentagrid({
        container: sizedHost(),
        features: { intersectionDots: true, gridLines: true },
    });
    h.gamma.setSum(0, true);
    assert.ok(dotsOn(h).big.length > 20,
              "with no meter, no loupe and no tiling, nothing was marked");
});
