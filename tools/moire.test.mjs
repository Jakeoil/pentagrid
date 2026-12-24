// moire.html: two independent pentagrids, the register between them, and the
// merge. PLAN §12. The link that held B at "A deflated k times" was retired
// 2026-11-15, with the step count and the n box that went with it.

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { handlers, inputs, makeStub } from "./domstub.mjs";
import { convertView } from "../dist/view/register.js";

const PHI = (1 + Math.sqrt(5)) / 2;

test("converting a view between generations keeps the same world rectangle", () => {
    // A view is in TILING units and a tiling unit is λ world units, so the two
    // sides do not share view numbers. What they must agree on is the world:
    // the rectangle on screen, and where it sits.
    const v = { scale: 60, x: 1.7, y: -0.4 };
    const W = 800, H = 600;
    // The world rectangle a canvas shows, from its own view and its own λ.
    const world = (view, lam) => ({
        xMin: (view.x - W / 2 / view.scale) * lam,
        xMax: (view.x + W / 2 / view.scale) * lam,
        yMin: (view.y - H / 2 / view.scale) * lam,
        yMax: (view.y + H / 2 / view.scale) * lam,
    });
    for (const m of [-3, -2, -1, 0, 1, 2, 3]) {
        const lamTo = PHI ** m;
        const got = convertView(v, 1, lamTo);
        const a = world(v, 1), b = world(got, lamTo);
        for (const k of ["xMin", "xMax", "yMin", "yMax"]) {
            assert.ok(Math.abs(a[k] - b[k]) < 1e-9,
                      `λ = φ^${m}: ${k} is ${b[k]}, not ${a[k]}`);
        }
    }
    // Same λ is the identity, which is what pair.ts relies on.
    assert.deepEqual(convertView(v, 2, 2), v);
    // And it round-trips.
    const there = convertView(v, 1, 1 / PHI);
    const back = convertView(there, 1 / PHI, 1);
    for (const k of ["scale", "x", "y"]) assert.ok(Math.abs(back[k] - v[k]) < 1e-12);
});

// The module builds the page on import, against the stub, and ESM caches it --
// so it is imported once here and the tests below drive what it built.
const page = await import("../dist/app/moire.js");
const doc = globalThis.document;
// The caption is a HEADER now -- text plus the buttons that act on that
// canvas -- so the words live in a span rather than on the element.
const cap = (id) => {
    const el = doc.getElementById(id);
    const text = (el.children ?? []).find((c) => String(c.className) === "cap-text");
    return (text ?? el).textContent ?? "";
};
/** A button on a canvas's header, by class. */
const headBtn = (id, cls) => (doc.getElementById(id).children ?? [])
    .find((c) => String(c.className).includes(cls));
const toggle = (id = "moire-a-caption") => headBtn(id, "head-merge");
/** The `image` menu on a header: its head button and its items by label. */
const imageMenu = (id) => {
    const menu = (doc.getElementById(id).children ?? [])
        .find((c) => String(c.className).includes("img-menu"));
    if (!menu) return null;
    const head = (menu.children ?? []).find((c) => c.textContent === "image");
    const pop = (menu.children ?? []).find((c) => String(c.className).includes("img-pop"));
    const items = {};
    for (const b of pop?.children ?? []) if (b.textContent) items[b.textContent] = b;
    return { menu, head, pop, items };
};
const control = (cls) => inputs.find((i) => i.className === cls);
const fire = (el) => (el.on?.change ?? []).forEach((fn) => fn());
const click = (el) => (el.on?.click ?? []).forEach((fn) => fn());
/** A button in the bar, by class — buttons are not `inputs`. */
const button = (cls) => (doc.getElementById("moire-bar").children ?? [])
    .find((c) => c.className === cls);
/** Set A's offsets and let the page hear about it. */
const setA = (values) => {
    page.sideA.gamma.setLocked(-1);
    page.sideA.gamma.setValues(values);
};

test("the page builds two sides, named and identical", () => {
    // Jake, 2026-11-15: "Just set the defaults on both window the current
    // standard for the left screen." So B no longer arrives pre-deflated --
    // the two sides are the same tiling until you move one.
    assert.ok(page.sideA && page.sideB, "the page built no sides");
    assert.match(cap("moire-a-caption"), /^A — class 0 · Penrose/);
    assert.match(cap("moire-b-caption"), /^B — class 0 · Penrose/);
    // Neither says anything about λ, both being at generation 0.
    assert.doesNotMatch(cap("moire-a-caption"), /λ/);
    assert.doesNotMatch(cap("moire-b-caption"), /λ/);
    assert.equal(page.sideB.gamma.getGeneration(), 0);
    assert.equal(page.sideB.gamma.getNormalization(), 0);
});

test("deflating a side moves its class by s to -2s, which is the page", () => {
    // The arithmetic the page exists for, now driven the way a reader drives
    // it: set a class on A, copy it to B, and scroll B's own inflation down.
    const deflateB = (n = 1) => {
        page.sideB.gamma.setLocked(-1);
        // From A's own generation, not from wherever B was left: the sides are
        // independent now, so a test that means "B, one deflation below A" has
        // to say so.
        page.sideB.gamma.setGeneration(page.sideA.gamma.getGeneration());
        page.sideB.gamma.setNormalization(0);
        page.sideB.gamma.setValues(page.sideA.gamma.values());
        for (let i = 0; i < n; i++) page.sideB.gamma.deflate();
    };
    // 1/2 deflates INTO Penrose in one step -- the fact the page exists for.
    setA([0.0817, 0.3391, -0.2234, 0.1109, -0.3083 + 0.5]);
    deflateB();
    assert.match(cap("moire-a-caption"), /class 1\/2/);
    assert.match(cap("moire-b-caption"), /class 0 · Penrose/);
    assert.match(cap("moire-b-caption"), /λ = φ⁻¹/, "B says how far down it is");

    // 1/4 goes to 1/2, not to 0: one deflation is not enough.
    setA([0.0817, 0.3391, -0.2234, 0.1109, -0.3083 + 0.25]);
    deflateB();
    assert.match(cap("moire-b-caption"), /class 1\/2/);
    // And three deflations from 1/8 reach Penrose: 1/8 -> 3/4 -> 1/2 -> 0.
    setA([0.0817, 0.3391, -0.2234, 0.1109, -0.3083 + 0.125]);
    deflateB(3);
    assert.match(cap("moire-b-caption"), /class 0 · Penrose/);
    assert.match(cap("moire-b-caption"), /λ = φ⁻³/);

    // 1/5 runs a four-cycle and never reaches Penrose: 1/5 -> 3/5.
    setA([0.0817, 0.3391, -0.2234, 0.1109, -0.3083 + 0.2]);
    deflateB();
    assert.match(cap("moire-b-caption"), /class 3\/5/);
});

test("the link, the step count and the n box are gone", () => {
    // Jake, 2026-11-15: "Since we have two reticulums with independent
    // inflation, presets and sizing, I don't see a use for link B and phi
    // controls. We only need the merge checkbox." They were a second set of
    // controls for state the reticula already own -- and while the link was on,
    // B's own boxes were DEAD, since anything they wrote was put straight back.
    for (const cls of ["moire-link", "moire-steps", "moire-norm"]) {
        assert.equal(control(cls), undefined, `${cls} is still in the bar`);
    }
    // And B's boxes write through: the generation and the normalization both
    // stick, which is what the link used to undo.
    page.sideB.gamma.setNormalization(2);
    assert.equal(page.sideB.gamma.getNormalization(), 2, "n was put back");
    const g = page.sideB.gamma.getGeneration();
    page.sideB.gamma.inflate();
    assert.equal(page.sideB.gamma.getGeneration(), g + 1, "the inflation was put back");
    page.sideB.gamma.setNormalization(0);
});

test("merge is on each canvas's header, and split on the composite's", () => {
    // Jake, 2026-11-26: "on the split screen, each canvas has a heading...
    // Put the merge button on each. Now, when they're merged, put a header on
    // that canvas. Put a split button on that." The control sits ON the thing
    // it acts on, which is the answer that needed no layout: two goes at
    // moving a full-width line between the panels and the canvases both broke
    // the grid, which counts rows.
    const grid = doc.getElementById("moire-grid");
    assert.equal(grid.classList.contains("merged"), false, "merged before anything was clicked");
    for (const id of ["moire-a-caption", "moire-b-caption"]) {
        assert.ok(toggle(id), `no merge button on ${id}`);
        assert.equal(toggle(id).textContent, "merge");
    }

    // Either one merges, and then both read `split` -- the one you can see
    // always belongs to what is on screen, B's header being hidden by the
    // stylesheet while they are stacked.
    click(toggle("moire-b-caption"));
    assert.equal(grid.classList.contains("merged"), true, "the merge button did not stack them");
    assert.equal(toggle("moire-a-caption").textContent, "split");
    assert.equal(toggle("moire-b-caption").textContent, "split");
    // And the composite says what it is.
    assert.match(cap("moire-a-caption"), /^A × B — class/);

    click(toggle("moire-a-caption"));
    assert.equal(grid.classList.contains("merged"), false, "the canvases stayed stacked");
    assert.equal(toggle("moire-a-caption").textContent, "merge");
    assert.match(cap("moire-a-caption"), /^A — class/);
});

test("reset page puts the whole page back, both sides and the merge", () => {
    // The per-side `reset page` is in the settings row, which exposeRows trims
    // away here, so this button is the only way back. Jake: "Is there a clear
    // all button to go back to page defaults." With the link retired there is
    // one switch left in the bar, and two sides to put back.
    const reset = button("moire-reset");
    assert.ok(reset, "no reset-page button in the bar");
    const grid = doc.getElementById("moire-grid");

    // Put everything out of its default state: A off Penrose, B deflated
    // twice and scaled, the canvases stacked.
    setA([0.0817, 0.3391, -0.2234, 0.1109, -0.3083 + 0.25]);
    page.sideB.gamma.deflate();
    page.sideB.gamma.deflate();
    page.sideB.gamma.setNormalization(3);
    click(toggle());
    assert.match(cap("moire-a-caption"), /class 1\/4/);
    assert.equal(grid.classList.contains("merged"), true);

    click(reset);

    assert.equal(grid.classList.contains("merged"), false, "the canvases stayed stacked");
    assert.equal(toggle().textContent, "merge", "the button still says split");
    // Both tilings back to the page's own γ, which is Penrose, and both at
    // their own default generation -- the same one, now that B is not held
    // below A.
    assert.match(cap("moire-a-caption"), /^A — class 0 · Penrose/);
    assert.match(cap("moire-b-caption"), /^B — class 0 · Penrose/);
    assert.equal(page.sideB.gamma.getGeneration(), 0, "B did not come back up");
    assert.equal(page.sideB.gamma.getNormalization(), 0, "reset left B scaled");
});

// ── The two canvases stay on the same rectangle of the plane ──────────

const PHI_ = (1 + Math.sqrt(5)) / 2;
/** The first descendant of a host that listens for `type`. */
const listener = (hostId, type) => {
    let hit = null;
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (!hit && c.on?.[type]?.length) hit = c;
            walk(c);
        }
    };
    walk(doc.getElementById(hostId));
    return hit;
};
const fireOn = (hostId, type, ev) =>
    (listener(hostId, type).on[type] ?? []).forEach((fn) => fn(ev));
const lamOf = (h) => h.gamma.model.lambda ?? 1;
/** Center and span in WORLD units -- what the two must agree on, whatever
 *  their generations and so whatever their view numbers. */
const onScreen = (h) => {
    const v = h.getView(), L = lamOf(h);
    return [v.x * L, v.y * L, (800 / v.scale) * L];
};
const apart = () => {
    const a = onScreen(page.sideA), b = onScreen(page.sideB);
    return Math.max(...a.map((x, i) => Math.abs(x - b[i])));
};
const wheel = (hostId, dir, x = 400, y = 400) =>
    fireOn(hostId, "wheel", { preventDefault() {}, deltaY: dir * 120, offsetX: x, offsetY: y });

test("zooming OFF CENTER keeps the two on the same rectangle", () => {
    // The bug Jake hit: the view was relayed between writing x and writing y,
    // so every zoom handed the other canvas the new x and the PREVIOUS y.
    // Zooming at dead center hides it -- there the two y are equal -- which is
    // why it has to be tested off center.
    const reset = button("moire-reset");
    click(reset);
    assert.ok(apart() < 1e-9, "not in register to begin with");
    for (const [x, y] of [[300, 250], [520, 610], [120, 700]]) {
        wheel("moire-a", -1, x, y);
        assert.ok(apart() < 1e-9, `zoom at (${x}, ${y}) on A left them ${apart().toFixed(4)} apart`);
        wheel("moire-b", 1, x, y);
        assert.ok(apart() < 1e-9, `zoom at (${x}, ${y}) on B left them ${apart().toFixed(4)} apart`);
    }
    click(reset);
});

test("the double-click reset moves both, not one", () => {
    // Same shape: the scale was relayed before the center was written, and the
    // center was never relayed at all.
    const reset = button("moire-reset");
    click(reset);
    wheel("moire-a", -1, 300, 250);
    wheel("moire-a", -1, 300, 250);
    assert.ok(apart() < 1e-9);
    fireOn("moire-a", "dblclick", {});
    assert.ok(apart() < 1e-9, `after a double-click they are ${apart().toFixed(4)} apart`);
    const [x, y, span] = onScreen(page.sideA);
    assert.ok(Math.abs(x) < 1e-9 && Math.abs(y) < 1e-9, "the reset did not center A");
    click(reset);
});

test("the two share one zoom limit, so crossing between them does not jump", () => {
    // The wheel's bounds are in pixels per TILING unit, and B's tiling unit is
    // smaller, so the same numbers stop the two at different world scales.
    // Whichever canvas the pointer was over then decided where zooming ended,
    // and moving to the other jumped by phi.
    const reset = button("moire-reset");
    click(reset);
    for (let i = 0; i < 14; i++) wheel("moire-a", -1);       // A to its limit
    const atLimit = onScreen(page.sideA)[2];
    for (let i = 0; i < 3; i++) wheel("moire-b", -1);        // keep going on B
    const past = onScreen(page.sideA)[2];
    assert.ok(Math.abs(past - atLimit) < 1e-9,
              `B zoomed ${(atLimit / past).toFixed(2)}x past A's limit`);
    wheel("moire-a", -1);                                     // and back to A
    assert.ok(Math.abs(onScreen(page.sideA)[2] - past) < 1e-9,
              "the zoom jumped when the pointer crossed over");
    assert.ok(apart() < 1e-9, "and they are out of register");
    click(reset);
});

test("a fold opens on both sides at once, so the two panels stay the same shape", () => {
    // Each side carries the same folded rows. Opened independently, one panel
    // grows a line and the other does not: every row below it shifts on one
    // side only and the canvas under it drops, so the two stop corresponding.
    // Jake: "Try to keep the window containers the same height when they
    // uncollapse like in split. [...] Put them in the same relative positions."
    const foldsOf = (id) => {
        const out = new Map();
        const walk = (el, row) => {
            for (const c of el.children ?? []) {
                const n = c.dataset?.row || row;
                if (c.tagName === "details" && n && !out.has(n)) out.set(n, c);
                walk(c, n);
            }
        };
        walk(doc.getElementById(id), null);
        return out;
    };
    const A = foldsOf("moire-a-panel"), B = foldsOf("moire-b-panel");
    assert.deepEqual([...A.keys()], [...B.keys()], "the two panels carry different rows");
    for (const name of ["pentaplex", "next-rhomb", "kites", "misc", "for groups"]) {
        assert.ok(A.has(name), `no ${name} fold on A`);
    }
    // The stub does not fire `toggle` on assignment the way a browser does, so
    // the handlers are run by hand -- which is also what makes the mirroring
    // visible rather than hidden inside the DOM.
    const fire = (d) => (d.on?.toggle ?? []).forEach((f) => f());
    for (const d of [...A.values(), ...B.values()]) d.open = false;

    for (const name of ["pentaplex", "kites", "for groups"]) {
        A.get(name).open = true;
        fire(A.get(name));
        assert.equal(B.get(name).open, true, `opening ${name} on A left B shut`);
        A.get(name).open = false;
        fire(A.get(name));
        assert.equal(B.get(name).open, false, `shutting ${name} on A left B open`);
    }
    // And the other way round: B leads just as well.
    B.get("misc").open = true;
    fire(B.get("misc"));
    assert.equal(A.get("misc").open, true, "opening misc on B left A shut");

    // The echo stops rather than bouncing: running the mirror again changes
    // nothing, which is what lets a browser's after-the-fact `toggle` be safe.
    fire(A.get("misc"));
    fire(B.get("misc"));
    assert.equal(A.get("misc").open, true);
    assert.equal(B.get("misc").open, true);
});

test("the dressing folds are actually on screen, not merely built", () => {
    // They were in the DOM and hidden: exposeRows trims the panel to a named
    // list and the folds were not on it, so the mirroring worked on rows
    // nobody could see. Jake: "I don't see the folded (collapsed?) entries
    // above the canvases."
    const shown = (id) => {
        const out = [];
        const walk = (el) => {
            for (const c of el.children ?? []) {
                if (c.dataset?.row && c.hidden !== true) out.push(c.dataset.row);
                walk(c);
            }
        };
        walk(doc.getElementById(id));
        return out;
    };
    // All seven of them, on both sides, whatever the system is: `for groups`
    // stopped conditioning itself on 2026-11-15, and `outlines` arrived the
    // same day.
    for (const id of ["moire-a-panel", "moire-b-panel"]) {
        const rows = shown(id);
        for (const name of ["pentaplex", "next-rhomb", "kites", "misc", "faces",
                            "for groups", "friends", "edges"]) {
            assert.ok(rows.includes(name), `${name} is not showing in ${id}: ${rows.join(" ")}`);
        }
    }
    for (const color of ["groups", "kowalewski", "type"]) {
        page.sideA.setTileStyle({ color });
        page.sideB.setTileStyle({ color });
        for (const id of ["moire-a-panel", "moire-b-panel"]) {
            assert.ok(shown(id).includes("for groups"),
                      `for groups hid itself in ${id} on ${color}`);
        }
    }
});

test("the patch control and the two hops are on the reticulum", () => {
    // Jake, 2026-12-19: *"I don't see patch size + freeze on the reticulum
    // bar."* And he could not: `patchOf` was written, PLAN §30.6a was written,
    // the handle end was measured -- and nobody passed `patch:` to either
    // `mountFloatingReticulum`. The control is built only when the option is
    // there, so the page shipped with no control at all and `tsc` was content:
    // an unused local is legal.
    //
    // It sits in the title bar, where it started: §30.10 moved it into the body
    // to cure a header that had grown a second row, and §30.12 put it back once
    // the row itself was the cure -- `r` is the switch now and there is no hold
    // chip beside it. Jake: *"You took me too literally about r. It was fine
    // where it was."*
    //
    // Which is the shape of the python-script miss of 2026-12-16 as well --
    // the panel grew a switch no gate read. Both ends existed; the wire did
    // not. So this asserts on the BAR, where a reader looks for it.
    //
    // Walked from `document.body`, NOT from the panel's id: the stub only
    // knows an id that was asked for, and a floating panel sets its own id
    // after `createElement` -- so `getElementById("moire-a-ret")` hands back a
    // fresh blank stub that walks to nothing and passes whatever is true.
    const found = (cls) => {
        const out = [];
        const walk = (el, d) => {
            if (d > 12) return;
            for (const c of el.children ?? []) {
                if (String(c.className ?? "").split(/\s+/).includes(cls)) out.push(c);
                walk(c, d + 1);
            }
        };
        walk(doc.body, 0);
        return out;
    };
    // One per reticulum, and this page mounts two.
    assert.equal(found("ret-patch").length, 2, "no patch control on either reticulum");
    // IN THE BAR, one item of it, beside restore and sync. The RETICULUMS'
    // bars: since PLAN §32 phase 4 the page floats a third panel, the tile
    // designer, whose bar has no business carrying a patch control — so the
    // walk is scoped by the panel's own id rather than taking every
    // `float-extras` on the page.
    const rets = found("float-panel").filter((p) => String(p.id ?? "").endsWith("-ret"));
    assert.equal(rets.length, 2, `${rets.length} reticulum panels`);
    for (const ret of rets) {
        const bars = [];
        const walk = (el, d) => {
            if (d > 6) return;
            for (const c of el.children ?? []) {
                if (String(c.className ?? "").split(/\s+/).includes("float-extras")) {
                    bars.push(c);
                }
                walk(c, d + 1);
            }
        };
        walk(ret, 0);
        assert.ok(bars.length > 0, "a reticulum panel has no title-bar extras");
        for (const bar of bars) {
            assert.ok((bar.children ?? []).some((c) =>
                String(c.className ?? "").split(/\s+/).includes("ret-patch")),
                "the patch control is not in the title bar");
        }
    }
    assert.equal(found("ret-patch-box").length, 2, "no radius box");
    assert.equal(found("ret-patch-name").length, 2, "no r");
    // And no hold chip: `r` is the switch (§30.12).
    assert.equal(found("ret-patch-lock").length, 0, "the hold chip is still there");
    assert.equal(found("ret-hop").length, 4, "both bars should carry both hops");

    // And the boxes read their own view back, which is the half that makes
    // this a control rather than an ornament. A mounts first, so A's box is
    // the first one in the document.
    const boxes = () => found("ret-patch-box");
    page.sideA.setTileStyle({ collectRadius: 8 });
    page.sideB.setTileStyle({ collectRadius: 3 });
    assert.equal(boxes()[0].value, "8", "A's radius box did not follow A");
    assert.equal(boxes()[1].value, "3", "B's radius box did not follow B");
    // And `r` is a switch: clicking it fixes the patch where it is, and lights
    // like `sync` while it holds (§30.12).
    page.sideA.setTileStyle({ collectRadius: 0 });
    const r = found("ret-patch-name")[0];
    (r.on?.click ?? []).forEach((f) => f({}));
    assert.equal(page.sideA.getTileStyle().collectFreeze, true, "clicking r did not fix it");
    assert.ok(r.classList.contains("on"), "fixed, r should light like sync");
    (r.on?.click ?? []).forEach((f) => f({}));
    assert.equal(page.sideA.getTileStyle().collectFreeze, false,
                 "clicking r again did not let go");
    page.sideA.setTileStyle({ collectFreeze: false, collectRadius: 0 });
    page.sideB.setTileStyle({ collectRadius: 0 });
});

test("the patch box reads out the radius the patch actually has", () => {
    // Jake, 2026-12-19: *"Since 'patch' size starts unfrozen, it should
    // display the current computed radius of the patch. […] Unfreezing it
    // should adjust patch to fit screen coordinates. It is currently stuck at
    // zero."* It read `collectRadius`, which is 0 while the patch follows the
    // view -- a setting, not a reading, and 0 is exactly the state a reader
    // most wants the number for.
    const find = (cls) => {
        const out = [];
        const walk = (el, d) => {
            if (d > 12) return;
            for (const c of el.children ?? []) {
                if (String(c.className ?? "").split(/\s+/).includes(cls)) out.push(c);
                walk(c, d + 1);
            }
        };
        walk(doc.body, 0);
        return out;
    };
    const box = () => find("ret-patch-box")[0];
    const lock = () => find("ret-patch-name")[0];      // `r` IS the switch (§30.12)
    const fire = (el, ev, arg = {}) => (el.on?.[ev] ?? []).forEach((f) => f(arg));
    const A = page.sideA;
    A.setTileStyle({ collectRadius: 0, collectFreeze: false });
    const v0 = A.getView();

    // Following the view: a number, and dimmed because it is the view's
    // answer and not the reader's.
    assert.ok(Number(box().value) > 1, `following the view the box says ${box().value}`);
    assert.ok(box().classList.contains("float"), "floating, the box should be ghosted");
    // Whole units, rounded -- Jake: "I hope the number is an integer."
    assert.equal(box().value, String(Math.round(A.getPatchRadius())),
                 `box ${box().value} vs patch ${A.getPatchRadius()}`);

    // Zooming OUT collects more plane, and the box says so. (Out, not in:
    // §30.6g put a floor under the patch, and the default view is already at
    // it -- "Always a minimum field.")
    const close = Number(box().value);
    A.setView({ ...v0, scale: v0.scale / 4 });
    const wide = Number(box().value);
    assert.ok(wide > close * 2, `zoomed out: ${close} -> ${wide}`);
    A.setView(v0);
    assert.equal(Number(box().value), close, "zooming back did not restore the patch");

    // Frozen it stops moving; thawed it fits the screen again, which is the
    // half that was stuck.
    A.setView({ ...v0, scale: v0.scale / 4 });
    fire(lock(), "click");
    assert.ok(!box().classList.contains("float"), "fixed, the box should be solid");
    A.setView(v0);
    assert.equal(Number(box().value), wide, "fixed, the patch should not move");
    fire(lock(), "click");
    assert.equal(Number(box().value), close, "floating again, it should fit the screen");

    // Typed, the number is the radius exactly -- not a rounding of it. (Above
    // the floor: §30.6e put a minimum of PATCH_MIN on the control, so 8 would
    // come back as 10. `tools/containers.test.mjs` pins the floor itself.)
    box().value = "12";
    fire(box(), "input");
    assert.equal(A.getTileStyle().collectRadius, 12);
    assert.equal(A.getTileStyle().collectFreeze, true, "a typed radius should fix the patch");
    assert.ok(!box().classList.contains("float"), "a fixed radius is not ghosted");
    // And 0 lets it float again.
    box().value = "0";
    fire(box(), "input");
    assert.equal(A.getTileStyle().collectRadius, 0);
    assert.equal(A.getTileStyle().collectFreeze, false);
    assert.ok(box().classList.contains("float"));
    assert.ok(Number(box().value) > 1, "floating went back to reading 0");
    A.setTileStyle({ collectRadius: 0, collectFreeze: false });
});

test("inflating keeps the patch on the same piece of plane", () => {
    // Jake, 2026-12-19: *"Note that the 'I λ φ' control changes the scaling
    // too."* A view unit is λ world units, so a radius of 8 is eight units of
    // a different size after an inflation -- the patch would silently cover φ
    // times the plane, and a FROZEN rect would stop being the rect that was
    // frozen, which is the one thing freezing promises.
    const A = page.sideA;
    const lam = () => A.gamma.model.lambda ?? 1;
    const world = () => A.getPatchRadius() * lam();
    const gen0 = A.gamma.getGeneration();
    try {
        A.gamma.setGeneration(0);
        A.setTileStyle({ collectFreeze: false, collectRadius: 8 });
        const was = world();
        assert.ok(Math.abs(was - 8) < 1e-9, `the radius should be world 8, not ${was}`);
        for (const g of [1, 2, 3]) {
            A.gamma.setGeneration(g);
            assert.ok(Math.abs(world() - was) < 1e-9,
                      `gen ${g}: the patch covers ${world()}, not ${was}`);
        }
        A.gamma.setGeneration(0);
        assert.ok(Math.abs(A.getTileStyle().collectRadius - 8) < 1e-9,
                  `the radius came back as ${A.getTileStyle().collectRadius}`);

        // The same for a frozen rect, which is held in view units too.
        A.setTileStyle({ collectRadius: 0 });
        A.setTileStyle({ collectFreeze: true });
        const held = world();
        for (const g of [1, 2, 0]) {
            A.gamma.setGeneration(g);
            assert.ok(Math.abs(world() - held) < 1e-9,
                      `frozen at gen ${g}: ${world()}, not ${held}`);
        }
    } finally {
        A.setTileStyle({ collectFreeze: false, collectRadius: 0 });
        A.gamma.setGeneration(gen0);
    }
});

test("the page says which build it is", () => {
    // Only roof carried a stamp; method gets its tag from the narrative step
    // bar, which this page has no reason to have. Jake: "I can't see a
    // buildid on the page."
    const stamp = doc.getElementById("moire-buildid");
    assert.ok(stamp, "no build-id element");
    assert.match(stamp.textContent ?? "", /^build id \d\d:\d\d:\d\d$/,
                 `the stamp reads ${JSON.stringify(stamp.textContent)}`);
});

test("the normalization resizes a side alone, and keeps the two in register", () => {
    // The second parameter: an extra power of φ on a side's λ, on top of its
    // inflation. It used to have a box in the bar as well; now it is the
    // reticulum's λ box and nothing else, so this drives the set the box
    // drives. Jake: "two reticulums with independent inflation, presets and
    // sizing."
    const PHI_ = (1 + Math.sqrt(5)) / 2;
    click(button("moire-reset"));
    assert.equal(page.sideB.gamma.getNormalization(), 0);

    const gammaB = () => page.sideB.gamma.values().join(",");
    const before = gammaB();
    page.sideB.gamma.deflate();                       // one generation down
    page.sideB.gamma.setNormalization(2);
    assert.equal(page.sideA.gamma.getNormalization(), 0, "it reached A as well");

    // One deflation with φ² on top puts B's λ at φ: the deflated tiling drawn
    // LARGER than its parent, which is the kind of reconciliation n exists for.
    assert.ok(Math.abs(page.sideB.gamma.model.lambda - PHI_) < 1e-9,
              `B's lambda is ${page.sideB.gamma.model.lambda}, not phi`);

    // It survives a change of generation -- λ is the two exponents added.
    page.sideB.gamma.inflate();
    page.sideB.gamma.inflate();
    page.sideB.gamma.inflate();
    assert.equal(page.sideB.gamma.getNormalization(), 2, "the inflation wiped n");
    assert.ok(Math.abs(page.sideB.gamma.model.lambda - PHI_ ** 4) < 1e-9);
    assert.notEqual(gammaB(), before, "deflating and inflating left γ alone");

    // And the two canvases are still on the same rectangle of the plane: n
    // rides on λ, which the relay already reads.
    assert.ok(apart() < 1e-9, `n left them ${apart().toFixed(4)} apart`);

    click(button("moire-reset"));
    assert.equal(page.sideB.gamma.getNormalization(), 0, "reset left B scaled");
});

test("the caption reports lambda from the generation AND the normalization", () => {
    // It used to read the generation alone, so a side scaled by n said nothing
    // about it -- and the shrink from the inflation looked like n's doing.
    // Jake: "n = phi: 0 actually shrinks them. Shouldn't it be phi^0 = 1 for
    // same size?" It is; what shrank B was its inflation, which is now its own
    // ℐ box and no longer set to −1 on arrival.
    const reset = button("moire-reset");
    const g = () => page.sideB.gamma;
    click(reset);

    // Both at zero really is the same size, and says nothing about λ.
    assert.doesNotMatch(cap("moire-b-caption"), /λ/, "an unscaled B talked about λ");
    assert.equal(g().model.lambda, page.sideA.gamma.model.lambda,
                 "the two sides do not arrive the same size");

    // n alone shows as both parts, so which one is pulling is visible.
    g().setNormalization(1);
    assert.match(cap("moire-b-caption"), /λ = φ⁰·φ¹ = φ¹/, cap("moire-b-caption"));
    g().deflate();
    assert.match(cap("moire-b-caption"), /λ = φ⁻¹·φ¹ = φ⁰/, cap("moire-b-caption"));
    g().inflate();
    g().inflate();
    g().inflate();
    g().setNormalization(-3);
    assert.match(cap("moire-b-caption"), /λ = φ²·φ⁻³ = φ⁻¹/, cap("moire-b-caption"));
    // And the generation alone reads as one power, the way A's would.
    g().setNormalization(0);
    assert.match(cap("moire-b-caption"), /λ = φ²$/, cap("moire-b-caption"));
    click(reset);
});

test("the page asks for A's reticulum to be in front", () => {
    // Jake, 2026-12-14: "I put the A reticulum in front of B and run my test.
    // When I reload the b pops in front. A should be in front by default
    // anyway, especially if I don't change it."
    //
    // Measured: mounting does NOT raise, so neither panel carries a z-index
    // and DOM order decides -- B is appended second and wins. One `raise`
    // after both mounts fixes it, and `raise` rather than `resetPlace`
    // because it must not throw away a position the reader chose.
    //
    // Asserted on the SOURCE, not on the live z: the panels keep their state
    // across the tests in this file, and an earlier reset leaves A raised
    // anyway -- so a z read here passes whether the line is there or not.
    // `tools/ui.test.mjs` pins that `raise` does what it says.
    const src = readFileSync("src/app/moire.ts", "utf8");
    assert.match(src, /aRet\.panel\.raise\(\)/,
                 "moire.ts does not raise A after mounting");
    // And the panels no longer share an id with the viewport divs they sit
    // over, which is what made this hard to see: `createFloatingPanel` puts
    // its `id` on the panel element, and `moire-a` was already taken.
    assert.match(src, /id: "moire-a-ret"/);
    assert.match(src, /id: "moire-b-ret"/);
    const html = readFileSync("moire.html", "utf8");
    assert.ok(html.includes('id="moire-a"') && !html.includes('id="moire-a-ret"'),
              "the viewport should keep the plain id");
});

test("every row this page names is a row the panel builds", () => {
    // The host's list is now the ONLY thing that decides whether a row is up:
    // `rowWhen`, the second mechanism, was retired 2026-11-15 with its last
    // user when `for groups` became unconditional. Which leaves one way for
    // this list to be wrong -- naming a row that does not exist, where the
    // name silently matches nothing -- so that is what this checks.
    // Comments first: the list is annotated, and a quoted phrase inside a
    // comment is not a row name.
    const mine = readFileSync("dist/app/moire.js", "utf8")
        .split("\n").filter((l) => !l.trimStart().startsWith("//")).join("\n");
    const named = [...(mine.match(/const ROWS = \[([\s\S]*?)\n\];/)?.[1] ?? "")
        .matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    assert.ok(named.includes("faces"), "the ROWS list did not parse");

    const built = new Set();
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (typeof c.dataset?.row === "string" && c.dataset.row) built.add(c.dataset.row);
            walk(c);
        }
    };
    walk(doc.getElementById("moire-a-panel"));
    for (const r of named) {
        assert.ok(built.has(r), `ROWS names "${r}", which the panel does not build`);
    }
    // And the dressing folds are all here, which is the thing that was missed
    // the first time: they are one line each while shut.
    for (const r of ["pentaplex", "next-rhomb", "kites", "misc", "faces",
                     "for groups", "friends", "edges"]) {
        assert.ok(named.includes(r), `moire does not expose "${r}"`);
    }
});

test("each header carries an export of its own picture", () => {
    // Jake: "also, on these headers, also put and export svg button, which
    // will export it's image." A side exports that side; merged, the header
    // is the composite's and so is its file -- A's document with B's layers
    // laid into it and multiplied, which is what the screen is doing to the
    // pixels. The two canvases are the same size and in register, which is
    // the page's own invariant and what lets one frame hold both.
    // Behind the `image` menu since 2026-11-27 -- Jake: "Wherever there is an
    // export-svg, make a button/dropdown called image."
    for (const id of ["moire-a-caption", "moire-b-caption"]) {
        const m = imageMenu(id);
        assert.ok(m?.head, `no image menu on ${id}`);
        assert.ok(m.items["export svg"], `no export svg in ${id}'s menu`);
    }

    const one = page.sideA.svg();
    assert.equal(one.length, 1, "a side is one file");
    const groups = (svg) => [...svg.matchAll(/<g id="([^"]*)"/g)].map((m) => m[1]);
    assert.ok(groups(one[0].svg).length > 0, "the side's file has no layers");

    // Merged, the file is both sides in one frame.
    click(toggle());
    const both = page.sideA.svg()[0].svg + page.sideB.svg()[0].svg;
    assert.ok(both.length > one[0].svg.length, "the composite should carry both");
    click(toggle());
});

test("the composite file is one document, with B multiplied over A", () => {
    const src = readFileSync("src/app/moire.ts", "utf8");
    assert.ok(src.includes("mix-blend-mode: multiply"),
              "the composite does not multiply, which is what the screen does");
    assert.ok(src.includes("compositeSvg"), "no composite export at all");
    // One <svg>, not two concatenated: B's document is unwrapped first.
    const at = src.indexOf("const compositeSvg");
    const body = src.slice(at, src.indexOf("\n    };", at));
    assert.ok(body.includes("lastIndexOf(\"</svg>\")"),
              "B is not unwrapped before it is laid in");
});

test("merged, every item has a row and a column of its own", () => {
    // The composite came up with no header because the spanning caption was
    // given a column and no row: the grid fills three rows DOWN each column
    // (`grid-auto-flow: column`), so a full-width item with an auto row lands
    // wherever the algorithm can fit it, which was not row 2. Jake: "The
    // merged canvas should have a header with the split control and export
    // svg." Hiding B's caption shifts its column too, which is the same
    // hazard from the other end.
    //
    // So the merged state places all five surviving items explicitly, and
    // this is that rule written down -- the page's own layout counts rows,
    // and anything it leaves to auto-flow it has already got wrong twice.
    const css = readFileSync("site.css", "utf8");
    const rules = {};
    for (const m of css.matchAll(/(\.moire\.merged [^{]+)\{([^}]*)\}/g)) {
        rules[m[1].trim()] = m[2];
    }
    const want = {
        ".moire.merged .layer-panel": /grid-row: 1/,
        ".moire.merged figure:first-of-type .layer-panel": /grid-column: 1/,
        ".moire.merged figure:last-of-type .layer-panel": /grid-column: 2/,
        ".moire.merged figure:first-of-type figcaption": /grid-row: 2;\s*grid-column: 1 \/ -1/,
        ".moire.merged figure:last-of-type figcaption": /display: none/,
        ".moire.merged .viewport": /grid-row: 3;\s*grid-column: 1 \/ -1/,
    };
    for (const [sel, re] of Object.entries(want)) {
        assert.ok(sel in rules, `no merged rule for ${sel}`);
        assert.match(rules[sel], re, `${sel} is not placed`);
    }

    // And the header that survives is the one carrying `split` and the export.
    click(toggle());
    const head = doc.getElementById("moire-a-caption");
    const kids = (head.children ?? []).map((c) => String(c.className));
    assert.ok(kids.some((k) => k.includes("cap-text")), "the composite has no text");
    assert.ok(kids.some((k) => k.includes("head-merge")), "no split button on it");
    assert.ok(kids.some((k) => k.includes("img-menu")), "no image menu on it");
    assert.equal(toggle().textContent, "split");
    click(toggle());
});

// ── One URL for two canvases — PLAN §12.11 ────────────────────────────
//
// Jake, 2026-11-27: "There's ambiguity in some of the moire saves." There was.
// Every other page mounts one pentagrid, so `?gamma=...` has one meaning; here
// it reached BOTH sides, and each side's own `copy link` wrote the flat
// spelling -- so A's link arrived setting B to A's γ, and B's did the reverse.
// Two buttons, each describing half the page and lying about the other half.

/** Every `ret-bump` button inside a panel, by its label. */
const panelButtons = (id) => {
    const out = [];
    const walk = (el) => {
        for (const c of el.children ?? []) {
            if (c.tagName === "button" && c.textContent) out.push(c.textContent);
            walk(c);
        }
    };
    walk(doc.getElementById(id));
    return out;
};

/** What a click put on the clipboard. There is none in the stub, so the
 *  button falls back to the console, which is the one place a user could still
 *  get at it -- and the one place a test can. */
const copied = (btn) => {
    const was = console.log;
    let got = "";
    console.log = (s) => { got = String(s); };
    try { click(btn); } finally { console.log = was; }
    return got;
};

test("copy link is the page's, once, on the status line", () => {
    // Jake: "A and B settings copy-link is common and should be removed from
    // the settings and moved to a single button 'copy-link' on the status
    // line. A and B settings export-svg are redundant and are currently in
    // the current canvas headers. they can be removed."
    const onBar = (doc.getElementById("moire-bar").children ?? [])
        .filter((c) => c.tagName === "button").map((c) => c.textContent);
    // `recenter` joined on 2026-12-11 (PLAN §25): one for the PAIR, since the
    // two canvases are in register and recentring one alone is never wanted.
    // `designer` joined on 2026-12-23 — Jake: *"Move `designer` from view fold
    // to top bar."* It is the page's window, not one canvas's setting, and the
    // KP rhombs link left this bar the same day for the breadcrumbs.
    assert.deepEqual(onBar,
                     ["reset γ panels", "reset page", "copy link", "recenter", "designer"],
                     `the status line carries ${onBar.join(", ")}`);
    // AND IN THE ROW, not past the note: `.moire-note` has `margin-left: auto`,
    // so anything after it in the DOM is pushed to the far right. Jake,
    // 2026-12-23: *"I don't see the designer button next to recenter. It's
    // _way_ on the right."*
    const kids = doc.getElementById("moire-bar").children ?? [];
    const noteAt = kids.findIndex((c) => String(c.className ?? "") === "moire-note");
    const designerAt = kids.findIndex((c) => c.textContent === "designer");
    assert.ok(designerAt >= 0, "no designer button on the bar");
    assert.ok(noteAt >= 0, "no readout on the bar");
    assert.ok(designerAt < noteAt,
              "the designer button sits past the readout, which pushes it right");
    assert.equal(noteAt, kids.length - 1, "the readout is not last in the row");
    // And the link to the KP rhombs page is NOT here any more: it is in the
    // site bar with the other pages, once.
    const links = (doc.getElementById("moire-bar").children ?? [])
        .filter((c) => String(c.href ?? "").includes("kp-rhombs"));
    assert.equal(links.length, 0, "the bar still carries its own KP rhombs link");
    for (const id of ["moire-a-panel", "moire-b-panel"]) {
        const labels = panelButtons(id);
        // What a side still owns: its own setup and its own way back.
        assert.ok(labels.includes("copy setup"), `${id} lost copy setup`);
        assert.ok(labels.includes("reset page"), `${id} lost reset page`);
        // What it does not: the page's link, and an export the header has.
        assert.ok(!labels.includes("copy link"),
                  `${id} still has a copy link, which would describe half the page`);
        assert.ok(!labels.includes("export svg"),
                  `${id} still has an export svg, which its header already carries`);
    }
});

test("the link namespaces the two sides, and carries the layout", () => {
    const reset = button("moire-reset");
    click(reset);
    setA([0.21, 0.19, 0.07, 0.13, 0.4]);        // A off Penrose
    page.sideB.gamma.deflate();                 // B a generation down
    wheel("moire-a", -1, 300, 250);             // and somewhere off center
    const link = copied(button("ret-bump"));
    assert.ok(link.includes("?"), `no query in ${link}`);
    const q = new URLSearchParams(link.slice(link.indexOf("?")));

    // Every parameter belongs to one side, or is the page's own.
    for (const k of q.keys()) {
        assert.ok(k === "merge" || k.startsWith("a-") || k.startsWith("b-"),
                  `"${k}" is flat, so it would land on both sides`);
    }
    // Both sides are described, and differently -- which is the whole point.
    assert.ok(q.has("a-gamma"), "A's γ is not in the link");
    assert.ok(q.has("b-gamma"), "B's γ is not in the link");
    assert.notEqual(q.get("a-gamma-gen") ?? "0", q.get("b-gamma-gen") ?? "0",
                    "the two generations came out the same");
    assert.notEqual(q.get("a-gamma"), q.get("b-gamma"),
                    "one link, one γ, and the page is about two");
    // And the view, always -- "restore the position and zoom of the viewports
    // that were currently displayed". Written even at the baseline, because a
    // side whose query says nothing of ours falls back to the session, and a
    // link that honors one side and the recipient's last visit on the other is
    // the worst of the three answers.
    for (const who of ["a", "b"]) {
        for (const part of ["scale", "view-x", "view-y"]) {
            assert.ok(q.has(`${who}-${part}`), `the link has no ${who}-${part}`);
        }
    }
    // To six places, the same rounding `copy setup` uses: a link is for
    // reading as well as for opening, and φ⁻¹ is not a decimal.
    const six = (x) => Math.round(x * 1e6) / 1e6;
    assert.equal(Number(q.get("a-scale")), six(page.sideA.getView().scale));
    assert.equal(Number(q.get("b-scale")), six(page.sideB.getView().scale));
    assert.equal(Number(q.get("a-view-x")), six(page.sideA.getView().x));
    assert.ok(!q.has("merge"), "split, but the link says merge");

    // Merged is a layout, so it is the page's parameter and not a side's.
    click(toggle());
    const asMerged = new URLSearchParams(
        copied(button("ret-bump")).replace(/^[^?]*\?/, ""));
    assert.equal(asMerged.get("merge"), "", "merged, and the link does not say so");
    assert.equal(page.mergeFromQuery(`?${asMerged}`), true);
    click(toggle());
    click(reset);
});

test("a link splits back into two, prefixed winning over flat", () => {
    // The read half of the same rule. A flat parameter still reaches both --
    // that is how you ask for two sides dressed alike in one word -- and a
    // prefixed one wins on its own side.
    const q = "?merge&scale=60&p1-palette=patriotic&a-scale=90&b-gamma=1,2,3,4,5";
    const a = new URLSearchParams(page.sideQuery(q, "a"));
    const b = new URLSearchParams(page.sideQuery(q, "b"));
    assert.equal(a.get("scale"), "90", "A's own scale lost to the flat one");
    assert.equal(b.get("scale"), "60", "B did not take the flat scale");
    assert.equal(a.get("p1-palette"), "patriotic", "a flat parameter missed A");
    assert.equal(b.get("p1-palette"), "patriotic", "a flat parameter missed B");
    assert.equal(a.get("gamma"), null, "B's γ reached A");
    assert.equal(b.get("gamma"), "1,2,3,4,5", "B's own γ did not reach B");
    // The page's parameter is the page's: neither side is handed it.
    for (const side of [a, b]) assert.equal(side.has("merge"), false);
    // And nothing of ours in the query means nothing passed on, so a plain
    // visit keeps its session.
    assert.equal(page.sideQuery("", "a"), "");
    assert.equal(page.mergeFromQuery(""), false);
});

test("no attribute can collide with the a- and b- prefixes", async () => {
    // The prefix scheme is only safe while no real parameter begins `a-` or
    // `b-`. None of the 84 does. This is here so that adding one fails loudly
    // instead of quietly stealing a side's namespace.
    const { BY_ATTR } = await import("../dist/state/inventory.js");
    const bad = [...BY_ATTR.keys()].filter((n) => /^data-[ab]-/.test(n));
    assert.deepEqual(bad, [],
        `${bad.join(", ")} would be read as a moiré side prefix — rename it, `
        + "or change the prefixes in src/app/moire.ts");
});

test("each header says where its canvas is looking", () => {
    // Jake: "Canvas headers should show their current position and zoom."
    const readout = (id) => (doc.getElementById(id).children ?? [])
        .find((c) => String(c.className) === "cap-view")?.textContent ?? "";
    const reset = button("moire-reset");
    click(reset);
    for (const id of ["moire-a-caption", "moire-b-caption"]) {
        assert.match(readout(id), /^[\d.]+ px\/u · \(-?\d+\.\d\d, -?\d+\.\d\d\)$/,
                     `${id} reads "${readout(id)}"`);
    }
    // It follows a gesture: the zoom is the handle's own, rounded.
    wheel("moire-a", -1, 300, 250);
    const want = Math.round(page.sideA.getView().scale * 10) / 10;
    assert.ok(readout("moire-a-caption").startsWith(`${want} px/u`),
              `A reads "${readout("moire-a-caption")}", not ${want} px/u`);
    // Both headers follow, though only one was touched -- `setView` does not
    // fire `onViewChange`, so the relayed side would never hear about it if
    // the readout were wired to the gesture rather than to the pair.
    const bWant = Math.round(page.sideB.getView().scale * 10) / 10;
    assert.ok(readout("moire-b-caption").startsWith(`${bWant} px/u`),
              `B reads "${readout("moire-b-caption")}", not ${bWant} px/u`);
    // And the two are NOT the same numbers at the same generation apart: a
    // tiling unit is λ world units. Same rectangle, different arithmetic.
    page.sideB.gamma.deflate();
    assert.notEqual(readout("moire-a-caption"), readout("moire-b-caption"),
                    "one generation apart and both headers read the same");
    click(reset);
});

test("the image menu shows this canvas, and the composite when merged", () => {
    // PLAN §5.100. Merged, the picture is two containers in one cell, so
    // showing it raises both -- and the stylesheet's merged rules still match,
    // so B stays transparent and multiplied over A at full window.
    const exitBtn = () => (doc.body.children ?? [])
        .find((c) => String(c.className).includes("show-exit"));
    const showing = () => [page.sideA.showing(), page.sideB.showing()];

    click(imageMenu("moire-a-caption").items["show"]);
    assert.deepEqual(showing(), [true, false], "split, and showing A raised B too");
    click(exitBtn());
    assert.deepEqual(showing(), [false, false]);

    click(imageMenu("moire-b-caption").items["show"]);
    assert.deepEqual(showing(), [false, true], "B's header showed the wrong canvas");
    click(exitBtn());

    click(toggle());                                  // merge
    click(imageMenu("moire-a-caption").items["show"]);
    assert.deepEqual(showing(), [true, true],
                     "the composite went full window as one canvas, not two");
    click(exitBtn());
    assert.deepEqual(showing(), [false, false], "one exit did not leave both");
    click(toggle());                                  // and back to split
});

test("a moiré image link is the whole page plus which canvas", () => {
    const reset = button("moire-reset");
    click(reset);
    setA([0.21, 0.19, 0.07, 0.13, 0.4]);        // A off Penrose
    page.sideB.gamma.deflate();                 // B a generation down
    const link = copied(imageMenu("moire-a-caption").items["image link"]);
    const q = new URLSearchParams(link.slice(link.indexOf("?")));
    // Both sides, as §12.11 requires of every link this page writes -- a
    // side's own `imageLink` would describe half the page.
    assert.ok(q.has("a-gamma") && q.has("b-gamma"), `one-sided: ${link}`);
    assert.notEqual(q.get("a-gamma"), q.get("b-gamma"));
    assert.equal(q.get("show"), "moire-a");
    assert.ok(!q.has("merge"), "split, and the link says merge");

    // Merged, the link carries the layout and still names A: the composite's
    // header is A's, and the page raises B itself once the merge is applied.
    click(toggle());
    const merged = new URLSearchParams(
        copied(imageMenu("moire-a-caption").items["image link"]).replace(/^[^?]*\?/, ""));
    assert.equal(merged.get("merge"), "");
    assert.equal(merged.get("show"), "moire-a");
    click(toggle());
    click(reset);
});

// ── sync: one γ on both sides ─────────────────────────────────────

/**
 * The sync chip in a reticulum's title bar, beside `restore`.
 *
 * On the RETICULUM, not the canvas header -- Jake, 2026-12-08: "I wanted the
 * sync button to be on the reticulum and its action to be to copy its setting
 * onto the other. (to the right of restore)". So it is found by walking the
 * floating panels rather than the captions.
 */
const syncChips = () => {
    const found = [];
    const walk = (n) => {
        if (!n || !n.children) return;
        for (const c of n.children) {
            if (String(c.className ?? "").includes("ret-sync")) found.push(c);
            walk(c);
        }
    };
    walk(doc.body);
    return found;
};
const syncBtn = (which = 0) => syncChips()[which];
const press = (el) => (el.on?.click ?? []).forEach((fn) => fn());

test("sync is on both reticula, and either one sets the state for both", () => {
    // Jake, 2026-12-08: "Add a sync button on the header which will cause both
    // reticulums to behave identically. When it's active, it will be active on
    // both."
    const chips = syncChips();
    assert.equal(chips.length, 2, `${chips.length} sync chips, not two`);
    const [a, b] = chips;
    // To the RIGHT of restore, which means after it in the same bar.
    const bar = chips[0].parent ?? null;
    void bar;
    assert.equal(a.textContent, "sync");
    assert.equal(b.textContent, "sync");
    // It keeps its word in both states, unlike merge/split, and says whether
    // it is on with a class instead.
    assert.equal(String(a.className).includes("on"), false, "sync starts on");

    press(b);                                  // pressed on B
    assert.ok(String(a.className).includes("on"), "A's copy did not light");
    assert.ok(String(b.className).includes("on"), "B's copy did not light");
    // aria-pressed is set too, but the stub's getAttribute does not record
    // arbitrary attributes, so the class is what can be asserted here.
    press(a);                                  // and off from A
    assert.equal(String(a.className).includes("on"), false);
    assert.equal(String(b.className).includes("on"), false);
});

test("while synced, a change to either side carries the whole γ state across", () => {
    const [a, b] = syncChips();
    if (String(a.className).includes("on")) press(a);
    void b;

    // Put the two sides somewhere plainly different first.
    page.sideA.gamma.setLocked(-1);
    page.sideA.gamma.setValues([0.11, 0.23, 0.31, 0.17, -0.82]);
    page.sideB.gamma.setLocked(-1);
    page.sideB.gamma.setValues([0.4, 0.4, 0.4, 0.4, 0.4]);
    page.sideB.gamma.setGeneration(-1);
    assert.notEqual(page.sideB.gamma.exact().join(","),
                    page.sideA.gamma.exact().join(","));

    press(a);                                   // sync on: A is the authority
    assert.equal(page.sideB.gamma.exact().join(","),
                 page.sideA.gamma.exact().join(","), "B did not adopt A's γ");
    assert.equal(page.sideB.gamma.getGeneration(), page.sideA.gamma.getGeneration(),
                 "the generation did not travel, so the two are a tiling and "
                 + "its deflation rather than the same tiling");

    // And it is live in both directions afterwards.
    page.sideA.gamma.setValues([0.2, 0.1, 0.3, 0.15, -0.75]);
    assert.equal(page.sideB.gamma.exact().join(","),
                 page.sideA.gamma.exact().join(","), "A → B is not live");
    page.sideB.gamma.setValues([0.05, 0.25, 0.35, 0.1, -0.75]);
    assert.equal(page.sideA.gamma.exact().join(","),
                 page.sideB.gamma.exact().join(","), "B → A is not live");

    // The snap mode travels too -- it is how a reticulum behaves, which is
    // what "behave identically" was asking for.
    page.sideA.gamma.setSnapping(true);
    page.sideA.gamma.setValues([0.21, 0.11, 0.31, 0.16, -0.79]);
    assert.equal(page.sideB.gamma.snapping(), true, "snapping did not travel");
    page.sideA.gamma.setSnapping(false);
    press(a);
});

test("unsynced, the two sides are free again", () => {
    const a = syncBtn(0);
    if (String(a.className).includes("on")) press(a);
    page.sideA.gamma.setValues([0.11, 0.23, 0.31, 0.17, -0.82]);
    page.sideB.gamma.setValues([0.4, 0.4, 0.4, 0.4, 0.4]);
    assert.notEqual(page.sideB.gamma.exact().join(","),
                    page.sideA.gamma.exact().join(","),
                    "the sides are still tied together with sync off");
});

test("the mirror does not loop: one change is one copy", () => {
    // restoreGamma fires the far side's listeners and one of them points back
    // this way. Without the guard the two hand γ to each other forever.
    const a = syncBtn(0);
    if (!String(a.className).includes("on")) press(a);
    let runs = 0;
    page.sideB.gamma.onChange(() => { runs++; });
    page.sideA.gamma.setValues([0.12, 0.24, 0.32, 0.18, -0.86]);
    assert.ok(runs > 0, "B never heard about A's change");
    assert.ok(runs < 40, `B's listeners ran ${runs} times for one change`);
    press(a);
});

test("the side you press is the side whose settings travel", () => {
    // Jake, 2026-12-08: "its action to be to copy its setting onto the other."
    // A control that sits on one reticulum has only one sensible reading --
    // there is no standing authority, and pressing B's takes B's γ to A.
    const [a, b] = syncChips();
    if (String(a.className).includes("on")) press(a);

    const A_SET = [0.11, 0.23, 0.31, 0.17, -0.82];
    const B_SET = [0.05, 0.25, 0.35, 0.1, -0.75];
    const put = () => {
        page.sideA.gamma.setLocked(-1);
        page.sideA.gamma.setValues(A_SET);
        page.sideB.gamma.setLocked(-1);
        page.sideB.gamma.setValues(B_SET);
    };

    // From A: A wins.
    put();
    const wantA = page.sideA.gamma.exact().join(",");
    press(a);
    assert.equal(page.sideB.gamma.exact().join(","), wantA,
                 "pressing A's sync did not take A's γ to B");
    press(a);

    // From B: B wins. Same two settings, the other button.
    put();
    const wantB = page.sideB.gamma.exact().join(",");
    assert.notEqual(wantB, wantA, "the two test settings are not distinguishable");
    press(b);
    assert.equal(page.sideA.gamma.exact().join(","), wantB,
                 "pressing B's sync did not take B's γ to A");
    press(b);
});

test("the sync chip sits after restore in the same bar", () => {
    // "(to the right of restore)". Both are chips in the panel's barExtras and
    // the order in the DOM is the order on screen.
    const bars = [];
    const walk = (n) => {
        if (!n || !n.children) return;
        for (const c of n.children) {
            if (String(c.className ?? "").includes("float-extras")) bars.push(c);
            walk(c);
        }
    };
    walk(doc.body);
    assert.ok(bars.length >= 2, `${bars.length} title-bar slots found`);
    for (const bar of bars.slice(0, 2)) {
        const classes = (bar.children ?? []).map((c) => String(c.className ?? ""));
        const r = classes.findIndex((c) => c.includes("ret-restore"));
        const s = classes.findIndex((c) => c.includes("ret-sync"));
        assert.ok(s >= 0, `no sync chip in a title bar: ${classes.join(" | ")}`);
        if (r >= 0) assert.ok(s > r, `sync is to the LEFT of restore: ${classes.join(" | ")}`);
    }
});

test("recenter on the bar moves BOTH canvases and keeps them in register", () => {
    // Jake, 2026-12-11: "Move the recenter button to the top bar next to the
    // copy-link button." One button for the pair -- the two are in register
    // and that is the page's whole invariant, so recentring one side alone is
    // never what is wanted. `handle.recenter()` notifies, which is what makes
    // B follow through `convertView`.
    const home = (doc.getElementById("moire-bar").children ?? [])
        .find((c) => c.tagName === "button" && c.textContent === "recenter");
    assert.ok(home, "no recenter on the bar");

    page.sideA.setView({ scale: 80, x: 3.5, y: -2.25 });
    page.sideB.setView({ scale: 80, x: 1.5, y: 4.0 });
    (home.on?.click ?? []).forEach((fn) => fn());

    const A = page.sideA.getView(), B = page.sideB.getView();
    assert.ok(Math.abs(A.x) < 1e-9 && Math.abs(A.y) < 1e-9,
              `A is at ${A.x},${A.y}, not the origin`);
    assert.ok(Math.abs(B.x) < 1e-9 && Math.abs(B.y) < 1e-9,
              `B is at ${B.x},${B.y} -- the relay did not carry it home`);
    // The PAN only: each side keeps the scale it had.
    assert.equal(A.scale, 80, "A's scale moved");
});

test("moiré's panels do not carry their own recenter", () => {
    // `recenterButton: false` on both sides: a second, narrower answer to the
    // same question is worse than none. Other pages keep theirs in the View
    // row, which is why the flag defaults to true.
    for (const id of ["moire-a-panel", "moire-b-panel"]) {
        assert.ok(!panelButtons(id).includes("recenter"),
                  `${id} still has its own recenter`);
    }
    const src = readFileSync("src/view/pentagrid.ts", "utf8");
    assert.match(src, /config\.recenterButton !== false/,
                 "the View row no longer honours the flag");
});

test("the designer follows A's color scheme the moment the fold changes it", () => {
    // Jake, 2026-12-23: *"If color in pentaplex fold changes from classic to
    // afterimage, change should be immediate in editor."* It was not: the
    // palette dropdown called `draw` and not `syncPanel`, so `onStyleChange`
    // never ran and the editor kept the old scheme until something else moved.
    //
    // Walked from `document.body`, not by id: a floating panel sets its own id
    // after `createElement`, so the stub's `getElementById` hands back a fresh
    // blank stub that walks to nothing and passes whatever is true.
    const findIn = (el, ok, depth = 0) => {
        if (depth > 14) return null;
        for (const c of el.children ?? []) {
            if (ok(c)) return c;
            const hit = findIn(c, ok, depth + 1);
            if (hit) return hit;
        }
        return null;
    };
    const panel = findIn(doc.body, (c) => c.id === "moire-designer");
    assert.ok(panel, "no designer panel on the page");
    const canvas = findIn(panel, (c) => c.tagName === "canvas");
    assert.ok(canvas, "the designer has no canvas");

    // Record what it fills with, through the context it actually draws on.
    const ctx = canvas.getContext("2d");
    const fills = [];
    Object.defineProperty(ctx, "fillStyle", {
        configurable: true, set(v) { fills.push(String(v)); }, get() { return "#000"; },
    });
    canvas.getContext = () => ctx;

    // A's own P1 palette dropdown — in the `pentaplex` row, the one offering
    // the three schemes. (The group figure has one too, further down.)
    const pRow = findIn(doc.getElementById("moire-a-panel"),
                        (c) => c.dataset?.row === "pentaplex");
    assert.ok(pRow, "no pentaplex row on A");
    const pick = findIn(pRow, (c) => c.tagName === "select"
        && (c.children ?? []).some((o) => o.value === "afterimage"));
    assert.ok(pick, "no palette dropdown in A's pentaplex fold");

    for (const [scheme, ink] of [["afterimage", "#b6e6ff"], ["classic", "#e46c0a"]]) {
        fills.length = 0;
        pick.value = scheme;
        (pick.on?.change ?? []).forEach((fn) => fn());
        assert.equal(page.sideA.getTileStyle().p1Palette, scheme);
        assert.ok(fills.includes(ink),
                  `${scheme}: the editor drew ${[...new Set(fills)].join(" ")} `
                  + `and not the Pe1's ${ink}`);
    }
});

test("the designer knows what A is doing with the figure it is editing", () => {
    // The wiring behind §32's last nit: the editor can only say why a drag is
    // invisible if the page tells it what it is drawing. Read at rest, with
    // nothing named, which is the state a reader opens it in — and the state
    // Jake was in when the drags did nothing visible.
    const findIn = (el, ok, depth = 0) => {
        if (depth > 14) return null;
        for (const c of el.children ?? []) {
            if (ok(c)) return c;
            const hit = findIn(c, ok, depth + 1);
            if (hit) return hit;
        }
        return null;
    };
    const panel = findIn(doc.body, (c) => c.id === "moire-designer");
    assert.ok(panel, "no designer panel");
    const line = findIn(panel, (c) => String(c.className) === "fig-host");
    assert.ok(line, "the designer has no host line");
    assert.equal(line.hidden, false, "a nameless figure is reported as fine");
    assert.match(String(line.textContent), /name it and press new/,
                 `the host line says "${line.textContent}"`);
});
