// state/figurelib.ts and the registry wiring — PLAN §32, phase 2.
//
// Phase 1 settled what a figure IS. This is where one comes from: the built-ins
// that ship, and the customs in browser storage — and whether naming one in a
// dressing's dropdown actually changes what the view draws. The two claims the
// phase has to make good on are Jake's: *"the user will have the option of
// selecting it immediately through the dressing's dropdown and seeing the
// edited changes in real time"*, and §32.5's — a figure this browser does not
// have falls back to the coded one and says so.
import test from "node:test";
import assert from "node:assert/strict";
import { makeStub, inputs } from "./domstub.mjs";
import {
    listFigures, getFigure, saveFigure, deleteFigure, isBuiltIn, customFigures,
    validFigure, figureName, exportFigures, importFigures, onFiguresChanged,
    FIGURE_KEY, DRESSINGS,
} from "../dist/state/figurelib.js";
import { BUILT_IN } from "../dist/geometry/builtins.js";
import { FIELDS } from "../dist/state/inventory.js";
import { createPentagrid } from "../dist/view/pentagrid.js";

const sizedHost = (w, h) => {
    const el = makeStub();
    el.clientWidth = w;
    el.clientHeight = h;
    el.getBoundingClientRect = () =>
        ({ width: w, height: h, left: 0, top: 0, right: w, bottom: h });
    return el;
};

/** A figure made for a test: a square where the pentaplex has a pentagon. */
const square = (name, dressing = "pentaplex") => ({
    version: 1, name, dressing,
    thick: [{ kind: "ngon", at: [0.5, 0.5], r: 0.2, n: 4, angle: 0, role: "Pe1" }],
    thin: [],
});

/** Leave the library as it was found — the store is shared across this file. */
const clean = (...names) => {
    for (const n of names) for (const d of DRESSINGS) deleteFigure(d, n);
};

test("a name is short, printable, and the same in a link as in a dropdown", () => {
    for (const ok of ["penta", "Jake 2", "a.b_c-d", "x".repeat(32)]) {
        assert.equal(figureName(ok), ok, `"${ok}" should be a legal name`);
    }
    // Trimmed, not refused: a name pasted with a space around it is the name.
    assert.equal(figureName("  pad  "), "pad", "a name is not trimmed");
    assert.equal(figureName(" lead"), "lead");
    for (const bad of ["", "  ", "x".repeat(33), "-lead", "a/b", "a?b", "a#b",
                       "é", 7, null, undefined, {}]) {
        assert.equal(figureName(bad), null, `${JSON.stringify(bad)} should be refused`);
    }
});

test("a figure is validated piece by piece, and anything else is absent", () => {
    for (const f of BUILT_IN) assert.ok(validFigure(f), `${f.name} does not validate`);
    assert.ok(validFigure(square("ok")));
    const bad = [
        [{ ...square("v"), version: 2 }, "a version nobody knows"],
        [{ ...square("v"), dressing: "sprockets" }, "not a dressing"],
        [{ ...square("v"), name: "" }, "no name"],
        [{ ...square("v"), thick: [], thin: [] }, "draws nothing at all"],
        [{ ...square("v"), thick: [{ kind: "blob", role: "x" }] }, "an unknown primitive"],
        [{ ...square("v"), thick: [{ kind: "poly", role: "x", points: [[0, 0]] }] },
         "a polygon of one point"],
        [{ ...square("v"), thick: [{ kind: "poly", role: "x", points: [[0, "a"], [1, 1]] }] },
         "a point that is not numbers"],
        [{ ...square("v"), thick: [{ kind: "ngon", role: "x", at: [0, 0], r: 0 }] },
         "a radius of nothing"],
        [{ ...square("v"), thick: [{ kind: "sector", role: "x", at: [0.5, 0.5], r0: 0, r1: 1 }] },
         "a wedge somewhere other than a corner"],
        [{ ...square("v"), thick: [{ kind: "sector", role: "x", at: [0, 0], r0: 1, r1: 1 }] },
         "a band with no width"],
        [{ ...square("v"), thick: [{ kind: "poly", points: [[0, 0], [1, 1]] }] }, "no role"],
        [{ ...square("v"), thick: [{ kind: "poly", role: "x", points: [[0, 0], [1, NaN]] }] },
         "a point at NaN"],
        ["a string", "not an object"], [null, "null"], [[], "an array"],
    ];
    for (const [v, why] of bad) assert.ok(!validFigure(v), `accepted ${why}`);
});

test("the library is the built-ins plus what is in storage, in that order", () => {
    clean("test-sq");
    const before = listFigures("pentaplex");
    assert.ok(before.length >= 1, "nothing ships for the pentaplex");
    assert.ok(before.every((f) => isBuiltIn("pentaplex", f.name)),
              "a custom figure is lying around from another test");
    assert.deepEqual(before.map((f) => f.name), ["penta"]);
    assert.deepEqual(listFigures("curves").map((f) => f.name), ["curve"]);

    assert.deepEqual(saveFigure(square("test-sq")), { ok: true });
    const after = listFigures("pentaplex").map((f) => f.name);
    assert.deepEqual(after, ["penta", "test-sq"], "the custom is not after the built-ins");
    assert.equal(getFigure("pentaplex", "test-sq").thick.length, 1);
    assert.equal(getFigure("pentaplex", "nope"), null, "an unknown name is not null");
    assert.equal(getFigure("curves", "test-sq"), null,
                 "a figure showed up under a dressing it is not for");

    // Saving the same name again replaces it rather than doubling it.
    const two = { ...square("test-sq"), note: "second" };
    assert.deepEqual(saveFigure(two), { ok: true });
    assert.equal(listFigures("pentaplex").filter((f) => f.name === "test-sq").length, 1);
    assert.equal(getFigure("pentaplex", "test-sq").note, "second");

    // A built-in's name is refused: "penta" must mean one thing everywhere.
    const no = saveFigure(square("penta"));
    assert.equal(no.ok, false);
    assert.match(no.why, /built-in/);
    assert.equal(getFigure("pentaplex", "penta").thick.length, 2,
                 "a built-in was written over");

    assert.equal(deleteFigure("pentaplex", "test-sq"), true);
    assert.equal(deleteFigure("pentaplex", "test-sq"), false, "deleted twice");
    assert.equal(deleteFigure("pentaplex", "penta"), false, "a built-in was deleted");
    assert.deepEqual(listFigures("pentaplex").map((f) => f.name), ["penta"]);
});

test("junk in storage costs the reader nothing but the junk", async () => {
    clean("keeper");
    const { storeSet, storeDelete } = await import("../dist/state/store.js");
    storeSet(FIGURE_KEY, "{not json");
    assert.deepEqual(customFigures(), [], "unparseable storage became a figure");
    storeSet(FIGURE_KEY, JSON.stringify({ figures: "nope" }));
    assert.deepEqual(customFigures(), []);
    // One bad figure beside a good one: the good one survives.
    storeSet(FIGURE_KEY, JSON.stringify(
        { figures: [{ version: 9, name: "bad" }, square("keeper")] }));
    assert.deepEqual(customFigures().map((f) => f.name), ["keeper"],
                     "a bad entry took the good one down with it");
    storeDelete(FIGURE_KEY);
    assert.deepEqual(customFigures(), []);
});

test("export and import are the escape hatch, and they round trip", () => {
    clean("exp-a", "exp-b");
    saveFigure(square("exp-a"));
    saveFigure({ ...square("exp-b", "kites"), note: "for P2" });
    const text = exportFigures();
    assert.match(text, /"exp-a"/);
    assert.match(text, /"exp-b"/);
    // Clear the library and bring them back from the text alone.
    deleteFigure("pentaplex", "exp-a");
    deleteFigure("kites", "exp-b");
    assert.equal(getFigure("pentaplex", "exp-a"), null);
    const got = importFigures(text);
    assert.equal(got.added, 2, `imported ${got.added}`);
    assert.equal(got.skipped, 0);
    assert.ok(getFigure("pentaplex", "exp-a"), "exp-a did not come back");
    assert.equal(getFigure("kites", "exp-b").note, "for P2", "the note was lost");
    // What cannot be imported: a built-in's name, and anything that is not a
    // figure. Both are skipped, and counted, rather than failing the import.
    const mixed = importFigures(JSON.stringify(
        { figures: [square("penta"), { version: 1, name: "junk" }, square("exp-a")] }));
    assert.equal(mixed.added, 1, "a built-in name or junk was imported");
    assert.equal(mixed.skipped, 2);
    assert.deepEqual(importFigures("{not json"), { added: 0, skipped: 0 });
    clean("exp-a", "exp-b");
});

test("saving a figure tells whoever is watching", () => {
    clean("watch-me");
    let fired = 0;
    const off = onFiguresChanged(() => { fired++; });
    saveFigure(square("watch-me"));
    assert.equal(fired, 1, "a save told nobody");
    deleteFigure("pentaplex", "watch-me");
    assert.equal(fired, 2, "a delete told nobody");
    off();
    saveFigure(square("watch-me"));
    assert.equal(fired, 2, "unsubscribing did not");
    clean("watch-me");
});

test("the figure name is a state field, and it travels", () => {
    // It has to be a field, not a view-local setting: a link names the figure
    // (§32.5), and `data-penta-figure` is how a page says which one it wants.
    // It cannot be an enum, because the values are whatever has been designed —
    // so §32 added the `text` kind, with the name rule as its own regex.
    const text = FIELDS.filter((f) => f.kind === "text");
    assert.deepEqual(text.map((f) => f.key).sort(),
                     ["ammannFigure", "curveFigure", "kitesFigure",
                      "nextgenFigure", "pentaFigure"]);
    for (const f of text) {
        assert.equal(f.fallback, "", `${f.key} does not default to the coded figure`);
        assert.equal(f.attr, `data-${f.key.replace(/([A-Z])/g, (m) => "-" + m.toLowerCase())}`);
        assert.ok(f.text.re.test(""), "the empty name is not legal");
        assert.ok(f.text.re.test("my fig"), "a plain name is not legal");
        assert.ok(!f.text.re.test("a/b"), "a name with a slash is legal");
    }
});

test("naming a figure changes what is drawn; a missing one falls back and says so", () => {
    // The phase's own test. Three readings of one patch at the sun:
    //
    //   built-in   what the view has always drawn
    //   "penta"    the data twin of it — IDENTICAL, which is phase 1's claim
    //              arriving through the registry rather than through a unit test
    //   "test-reg" a square where the pentagon was — DIFFERENT, which is the
    //              whole point of a designer
    //   "nope"     a name this browser does not have — the built-in again, and
    //              the picker says the name is missing rather than forgetting it
    clean("test-reg");
    const panel = sizedHost(800, 300);
    const h = createPentagrid({
        container: sizedHost(600, 600), panel,
        features: { penroseTiles: true }, tileStyle: { pentaFace: true },
    });
    h.gamma.setLocked(-1);
    h.gamma.setValues([0.2, 0.2, 0.2, 0.2, 0.2]);
    const layer = h.stack.get("penrose-tiles");
    const fills = () => {
        let n = 0;
        const real = layer.ctx.fill;
        layer.ctx.fill = () => { n++; };
        h.redraw();
        layer.ctx.fill = real;
        return n;
    };
    const builtIn = fills();
    assert.ok(builtIn > 1000, `only ${builtIn} fills with the coded figure`);

    h.setTileStyle({ pentaFigure: "penta" });
    assert.equal(fills(), builtIn,
                 "the data pentaplex draws something else than the coded one");

    assert.deepEqual(saveFigure(square("test-reg")), { ok: true });
    h.setTileStyle({ pentaFigure: "test-reg" });
    const custom = fills();
    assert.notEqual(custom, builtIn, "a custom figure changed nothing on the canvas");
    assert.ok(custom > 0, "a custom figure drew nothing at all");

    h.setTileStyle({ pentaFigure: "nope" });
    assert.equal(fills(), builtIn, "a missing figure did not fall back to the coded one");

    // The notice: the picker keeps the missing name as an option of its own,
    // marked, so what the link asked for is still visible.
    const picks = [];
    (function walk(el) {
        for (const c of el.children ?? []) {
            if (c.tagName === "select"
                && (c.children ?? []).some((o) => o.value === ""
                                                  && String(o.textContent) === "built-in")) {
                picks.push(c);
            }
            walk(c);
        }
    })(panel);
    assert.equal(picks.length, 5, `${picks.length} figure pickers, not one per dressing`);
    const penta = picks.find((p) => (p.children ?? []).some((o) => o.value === "penta"));
    assert.ok(penta, "no figure picker offers the pentaplex's own figures");
    assert.equal(penta.value, "nope", "the picker forgot what was asked for");
    assert.ok((penta.children ?? []).some((o) => o.value === "nope"
                                                 && /missing/.test(String(o.textContent))),
              "the missing figure is not marked as missing");
    // And the pickers for dressings with nothing to offer stay out of the way.
    const bare = picks.filter((p) => (p.children ?? []).length < 2);
    assert.equal(bare.length, 3, `${bare.length} pickers have only the built-in`);
    for (const p of bare) assert.equal(p.hidden, true, "an empty picker is on show");

    // Selecting through the picker itself is the reader's path, and it draws.
    h.setTileStyle({ pentaFigure: "" });
    penta.value = "test-reg";
    (penta.on?.change ?? []).forEach((fn) => fn());
    assert.equal(h.getTileStyle().pentaFigure, "test-reg", "the picker wrote nothing");
    assert.equal(fills(), custom, "the picker's figure is not what gets drawn");

    clean("test-reg");
});

test("export and import have buttons, and they report what happened", async () => {
    // PLAN §32.5's escape hatch, with a hand on it. The library lives in
    // browser storage; a file is how it survives cleared site data, moves to
    // another browser, or reaches the repo to be promoted. In `settings`,
    // beside `copy setup` and `export svg`, which are the same kind of act.
    clean("io-test");
    const panel = sizedHost(800, 300);
    const h = createPentagrid({
        container: sizedHost(600, 600), panel, features: { penroseTiles: true },
    });
    const found = { buttons: [], said: [] };
    (function walk(el) {
        for (const c of el.children ?? []) {
            if (c.tagName === "button" && /figures/.test(String(c.textContent))) {
                found.buttons.push(c);
            }
            if (c.className === "copy-said") found.said.push(c);
            walk(c);
        }
    })(panel);
    assert.deepEqual(found.buttons.map((b) => b.textContent),
                     ["export figures", "import figures"],
                     "the figure library has no buttons in settings");
    const press = (name) => {
        const b = found.buttons.find((x) => x.textContent === name);
        (b.on?.click ?? []).forEach((fn) => fn());
    };
    const says = () => found.said.map((x) => x.textContent).filter(Boolean).join(" / ");

    // Nothing designed yet: it says so rather than handing over an empty file.
    press("export figures");
    assert.match(says(), /no figures/, `export said "${says()}"`);
    for (const x of found.said) x.textContent = "";

    const fig = { ...square("io-test", "kites"), note: "a dart of my own" };
    assert.deepEqual(saveFigure(fig), { ok: true });
    press("export figures");
    assert.match(says(), /1 figure saved/, `export said "${says()}"`);
    for (const x of found.said) x.textContent = "";

    // IMPORT: the button opens a file input; driving its change handler with a
    // file is the reader's path, short of the picker itself.
    const text = exportFigures();
    deleteFigure("kites", "io-test");
    assert.equal(getFigure("kites", "io-test"), null);
    const before = inputs.length;
    press("import figures");
    const input = inputs[inputs.length - 1];
    assert.ok(inputs.length > before && input.type === "file",
              "the import button opened no file picker");
    assert.match(String(input.accept), /json/, "the picker takes anything");
    input.files = [{ text: async () => text }];
    (input.on?.change ?? []).forEach((fn) => fn());
    await new Promise((r) => setTimeout(r, 0));
    assert.ok(getFigure("kites", "io-test"), "the figure did not come back from the file");
    assert.equal(getFigure("kites", "io-test").note, "a dart of my own");
    assert.match(says(), /1 in/, `import said "${says()}"`);
    for (const x of found.said) x.textContent = "";

    // And the picker that had nothing to offer now does: the panel is synced by
    // the import itself, so a figure arrives without a reload.
    const picks = [];
    (function walk(el) {
        for (const c of el.children ?? []) {
            if (c.tagName === "select"
                && (c.children ?? []).some((o) => o.value === ""
                                                  && String(o.textContent) === "built-in")) {
                picks.push(c);
            }
            walk(c);
        }
    })(panel);
    const kites = picks.find((p) => (p.children ?? []).some((o) => o.value === "io-test"));
    assert.ok(kites, "the kites picker did not pick up the imported figure");
    assert.equal(kites.hidden, false, "a picker with a figure in it is still hidden");

    // A file with nothing usable in it says so and changes nothing.
    press("import figures");
    const junk = inputs[inputs.length - 1];
    junk.files = [{ text: async () => "{not json" }];
    (junk.on?.change ?? []).forEach((fn) => fn());
    await new Promise((r) => setTimeout(r, 0));
    assert.match(says(), /nothing in that file/, `a junk import said "${says()}"`);
    assert.ok(getFigure("kites", "io-test"), "a junk import took the library with it");

    h.destroy?.();
    clean("io-test");
});
