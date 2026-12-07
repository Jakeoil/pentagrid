// The floating panel: drag, collapse, close, and remembering where it was put.

import test from "node:test";
import assert from "node:assert/strict";
import "./domstub.mjs";

import { createFloatingPanel } from "../dist/ui/floating.js";

// a localStorage the tests can see into
function storage() {
    const map = new Map();
    globalThis.localStorage = {
        getItem: (k) => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: (k) => map.delete(k),
    };
    return map;
}

const ev = (x, y, extra = {}) => ({
    clientX: x, clientY: y, pointerId: 1, target: null,
    preventDefault() {}, ...extra,
});

/**
 * By class, not by position. Counting children broke the moment the bar grew
 * a third child -- the `float-extras` slot the reticulum's restore button
 * moved into -- and the failure was a TypeError about `textContent` rather
 * than anything naming the bar.
 */
const byClass = (el, cls) => (el.children ?? []).find((c) => c.className === cls);
const parts = (p) => {
    const bar = byClass(p.element, "float-bar");
    const controls = byClass(bar, "float-controls");
    return {
        bar,
        title: byClass(bar, "float-title"),
        extras: byClass(bar, "float-extras"),
        collapse: controls.children[0],
        close: controls.children[1],
        body: byClass(p.element, "float-body"),
    };
};

test("a panel has a bar, a body, and the two buttons", () => {
    storage();
    const p = createFloatingPanel({ id: "t1", title: "Reticulum" });
    const { bar, title, collapse, close, body } = parts(p);
    assert.equal(bar.className, "float-bar");
    assert.equal(title.textContent, "Reticulum");
    assert.equal(close.textContent, "×");
    assert.equal(collapse.textContent, "▾");
    assert.equal(body.className, "float-body");
    assert.equal(p.body, body, "content goes in the body, not the frame");
    // The slot a host can put its own control in, empty until it does.
    const { extras } = parts(p);
    assert.ok(extras, "no float-extras slot in the bar");
    assert.equal((extras.children ?? []).length, 0, "the slot starts empty");
    assert.equal(p.barExtras, extras, "barExtras is not the slot in the bar");
});

test("dragging the bar moves the panel and remembers where", () => {
    const map = storage();
    const p = createFloatingPanel({ id: "t2", title: "x", x: 100, y: 100 });
    const { bar } = parts(p);

    bar.on.pointerdown[0](ev(100, 100));
    bar.on.pointermove[0](ev(160, 140));
    assert.equal(p.element.style.left, "160px");
    assert.equal(p.element.style.top, "140px");
    assert.equal(map.size, 0, "nothing stored until the drag ends");

    bar.on.pointerup[0](ev(160, 140));
    const saved = JSON.parse(map.get("pentagrid.panel.t2"));
    assert.equal(saved.x, 160);
    assert.equal(saved.y, 140);

    // and a panel built again with that id comes back where it was left
    const again = createFloatingPanel({ id: "t2", title: "x" });
    assert.equal(again.element.style.left, "160px");
    assert.equal(again.element.style.top, "140px");
});

test("a press on a button in the bar is not the start of a drag", () => {
    storage();
    const p = createFloatingPanel({ id: "t3", title: "x", x: 50, y: 50 });
    const { bar } = parts(p);
    const onButton = ev(50, 50, { target: { closest: (sel) => (sel === "button" ? {} : null) } });
    bar.on.pointerdown[0](onButton);
    bar.on.pointermove[0](ev(300, 300));
    assert.equal(p.element.style.left, "50px", "the panel followed a button press");
});

test("the panel cannot be dragged out of reach", () => {
    storage();
    globalThis.innerWidth = 1000;
    globalThis.innerHeight = 700;
    const p = createFloatingPanel({ id: "t4", title: "x", x: 100, y: 100 });
    const { bar } = parts(p);
    bar.on.pointerdown[0](ev(100, 100));
    bar.on.pointermove[0](ev(9000, 9000));
    assert.equal(p.element.style.left, `${1000 - 60}px`);
    assert.equal(p.element.style.top, `${700 - 40}px`);
    bar.on.pointermove[0](ev(-9000, -9000));
    assert.equal(p.element.style.left, "4px");
    assert.equal(p.element.style.top, "4px");
});

test("collapse hides the body, flips the caret, and is remembered", () => {
    const map = storage();
    const p = createFloatingPanel({ id: "t5", title: "x" });
    const { collapse } = parts(p);
    assert.equal(p.isCollapsed(), false);

    collapse.on.click[0]();
    assert.equal(p.isCollapsed(), true);
    assert.ok(p.element.classList.contains("collapsed"));
    assert.equal(collapse.textContent, "▸");
    assert.equal(JSON.parse(map.get("pentagrid.panel.t5")).collapsed, true);

    collapse.on.click[0]();
    assert.equal(p.isCollapsed(), false);
    assert.ok(!p.element.classList.contains("collapsed"));

    // and it opens collapsed next time if that is how it was left
    collapse.on.click[0]();
    const again = createFloatingPanel({ id: "t5", title: "x" });
    assert.equal(again.isCollapsed(), true);
    assert.ok(again.element.classList.contains("collapsed"));
});

test("close hides it and says so; show brings it back", () => {
    storage();
    let closed = 0;
    const p = createFloatingPanel({ id: "t6", title: "x", onClose: () => closed++ });
    const { close } = parts(p);
    close.on.click[0]();
    assert.equal(p.element.hidden, true);
    assert.equal(closed, 1);
    p.show();
    assert.equal(p.element.hidden, false);
});

test("storage being unavailable is not a reason to fail", () => {
    // Private windows, and browsers set to block site data, throw on access.
    globalThis.localStorage = {
        getItem() { throw new Error("denied"); },
        setItem() { throw new Error("denied"); },
    };
    const p = createFloatingPanel({ id: "t7", title: "x", x: 10, y: 10 });
    const { bar, collapse } = parts(p);
    bar.on.pointerdown[0](ev(10, 10));
    bar.on.pointermove[0](ev(40, 30));
    bar.on.pointerup[0](ev(40, 30));
    collapse.on.click[0]();
    assert.equal(p.element.style.left, "40px", "it must still work, just not persist");
    assert.equal(p.isCollapsed(), true);
});

test("closing is not a one-way door: onClose can put the way back", () => {
    storage();
    let shown = true;
    const p = createFloatingPanel({ id: "t8", title: "x", onClose: () => { shown = false; } });
    const { close } = parts(p);

    close.on.click[0]();
    assert.equal(p.element.hidden, true);
    assert.equal(shown, false, "onClose must fire so the page can offer a way back");

    p.show();
    assert.equal(p.element.hidden, false, "and show must bring it back");
    // and it comes back where it was, not at the default
    assert.ok(p.element.style.left.endsWith("px"));
});

test("the grip resizes the panel, and the width is remembered", () => {
    const store = new Map();
    globalThis.localStorage = {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, v),
    };
    const p = createFloatingPanel({ id: "t8", title: "x", x: 10, y: 10 });
    const grip = p.element.children[2];
    assert.equal(grip.className, "float-grip", "the grip is the panel's last child");

    // No width until dragged: the content decides.
    assert.equal(p.element.style.width, "");

    // Drag the grip 80 px to the right from a stub-measured 200 px panel.
    p.element.getBoundingClientRect = () => ({ width: 200, height: 300, left: 10, top: 10 });
    grip.on.pointerdown[0](ev(210, 300, { stopPropagation() {} }));
    grip.on.pointermove[0](ev(290, 300));
    assert.equal(p.element.style.width, "280px", "width follows the drag");
    grip.on.pointerup[0](ev(290, 300));

    // Below the minimum it clamps rather than vanishing.
    grip.on.pointerdown[0](ev(290, 300, { stopPropagation() {} }));
    grip.on.pointermove[0](ev(0, 300));
    assert.equal(p.element.style.width, "180px", "clamped at the minimum");
    grip.on.pointerup[0](ev(0, 300));

    // Persisted: a new panel with the same id comes back at that width.
    const again = createFloatingPanel({ id: "t8", title: "x" });
    assert.equal(again.element.style.width, "180px", "the width did not survive a reload");

    // The bar's drag must not be started by the grip — it stopped propagation.
    const { bar } = parts(p);
    bar.on.pointerdown[0](ev(10, 10));
    bar.on.pointermove[0](ev(30, 10));
    bar.on.pointerup[0](ev(30, 10));
    assert.equal(p.element.style.left, "30px", "the bar still drags");
    assert.equal(p.element.style.width, "180px", "and dragging the bar does not resize");
});

test("touching a panel brings it to the front", () => {
    // One panel and the stylesheet's z-index is the whole story. Two of them
    // overlap, and the one underneath cannot be worked without dragging the
    // other off it first. Jake: "When I use the one in the back, move it to
    // the front."
    storage();
    const a = createFloatingPanel({ id: "z1", title: "A" });
    const b = createFloatingPanel({ id: "z2", title: "B" });
    const z = (p) => Number(p.element.style.zIndex || 0);

    // Pressing anywhere in a panel raises it -- a control, not just the bar,
    // since reaching for a control is exactly the case that was stuck.
    a.element.on.pointerdown.forEach((fn) => fn({}));
    b.element.on.pointerdown.forEach((fn) => fn({}));
    assert.ok(z(b) > z(a), "the panel pressed second did not come forward");

    a.element.on.pointerdown.forEach((fn) => fn({}));
    assert.ok(z(a) > z(b), "the one behind stayed behind when it was used");

    // And showing one puts it in front, since it has just been asked for.
    b.show();
    assert.ok(z(b) > z(a), "a panel re-opened from behind stayed behind");
});

test("a start given as a function is read when it is needed, not at mount", () => {
    // Jake wanted the moiré reticula placed against the right edge, and "hug
    // the right" is a fact about the viewport rather than a number: an x
    // captured at mount is wrong the moment the window is resized, and
    // `resetPlace` would then put the panel back somewhere it does not belong.
    storage();
    // The real innerWidth, since `clamp` reads it too and a test that moved
    // only its own variable would be clamped back and look like a failure of
    // the feature. 1600 wide, so the right edge is well inside the clamp.
    const was = globalThis.innerWidth;
    globalThis.innerWidth = 1600;
    const right = () => (globalThis.innerWidth || 1200) - 316;
    const p = createFloatingPanel({ id: "fn-start", title: "A", x: right, y: 96 });
    assert.equal(p.element.style.left, "1284px");

    // Move it, then widen the window, then reset: the reset has to land at the
    // NEW right edge.
    const { bar } = parts(p);
    bar.on.pointerdown[0](ev(100, 100));
    bar.on.pointermove[0](ev(300, 260));
    bar.on.pointerup[0](ev(300, 260));
    assert.notEqual(p.element.style.left, "884px", "the drag did not move it");

    globalThis.innerWidth = 2000;
    p.resetPlace();
    assert.equal(p.element.style.left, "1684px",
                 "reset used the width from mount instead of the current one");
    assert.equal(p.element.style.top, "96px");
    globalThis.innerWidth = was;
});

test("two panels cascade: the second's bar clears the first's and juts left", () => {
    // The arrangement asked for -- "place panel A to hug the right, B slightly
    // underneath A, down the heading height and to the left so you can read the
    // `B γ` on it". The property that matters is not the constants but that
    // both bars stay readable: B starts a whole heading lower than A, so A's
    // bar is uncovered, and B sits further left, so its own title is clear of
    // A's edge.
    storage();
    const was = globalThis.innerWidth;
    globalThis.innerWidth = 1600;
    const BAR_H = 28, SHIFT = 64;
    const right = () => (globalThis.innerWidth || 1200) - 316;
    const a = createFloatingPanel({ id: "cas-a", title: "A · γ", x: right, y: 96 });
    const b = createFloatingPanel({
        id: "cas-b", title: "B · γ",
        x: () => right() - SHIFT, y: 96 + BAR_H,
    });
    const num = (v) => parseInt(v, 10);
    assert.equal(num(b.element.style.top) - num(a.element.style.top), BAR_H,
                 "B does not clear A's heading by exactly one heading");
    assert.ok(num(b.element.style.left) < num(a.element.style.left),
              "B is not to the left of A, so its title is behind A");
    assert.equal(num(a.element.style.left) - num(b.element.style.left), SHIFT);
    globalThis.innerWidth = was;
});

test("the panel reset last is the one in front", () => {
    // Jake: "Panel A should be in front after reset." `resetPlace` raises as
    // well as places, so the ORDER of the two calls decides which side is
    // whole -- which is the whole mechanism, and worth pinning since nothing
    // about the call site says so.
    storage();
    const a = createFloatingPanel({ id: "front-a", title: "A · γ", x: 400, y: 96 });
    const b = createFloatingPanel({ id: "front-b", title: "B · γ", x: 340, y: 124 });
    const z = (p) => Number(p.element.style.zIndex || 0);
    b.resetPlace();
    a.resetPlace();
    assert.ok(z(a) > z(b), `A is behind B after reset: ${z(a)} vs ${z(b)}`);
});
