// ui/designer.ts — the tile designer, PLAN §32 phase 4.
//
// The phase's own test is the agreement line: *dragging a node off the ruler
// reports the edge that stops agreeing*. Everything else here is the path a
// reader takes to get to that drag — pick a dressing, start from a base, name
// it, and have the page draw it.
import test from "node:test";
import assert from "node:assert/strict";
import "./domstub.mjs";
import { createDesigner } from "../dist/ui/designer.js";
import { getFigure, deleteFigure, listFigures } from "../dist/state/figurelib.js";
import { onRuler, PHI } from "../dist/geometry/figures.js";
import { dressInk, dressGround } from "../dist/view/dressink.js";

/** Walk a subtree for the one element a test wants to press or type into. */
const find = (el, ok) => {
    for (const c of el.children ?? []) {
        if (ok(c)) return c;
        const hit = find(c, ok);
        if (hit) return hit;
    }
    return null;
};
const button = (el, text) => find(el, (c) => c.tagName === "button" && c.textContent === text);
const press = (b) => (b.on?.click ?? []).forEach((fn) => fn());
const pickBy = (el, value) =>
    find(el, (c) => c.tagName === "select"
                    && (c.children ?? []).some((o) => o.value === value));
const choose = (sel, value) => {
    sel.value = value;
    (sel.on?.change ?? []).forEach((fn) => fn());
};

test("the designer opens on a figure that assembles, with handles to drag", () => {
    const d = createDesigner();
    // It starts on the pentaplex's own figure — something real to push around
    // rather than an empty canvas — and it comes up assembling.
    assert.equal(d.current().dressing, "pentaplex");
    assert.equal(d.current().name, "", "the base's name was inherited");
    const a = d.agreement();
    assert.equal(a.bad, 0, `the figure it opens on does not assemble: ${a.bad} bad`);
    assert.equal(a.shared, 623, `the patch has ${a.shared} shared edges`);
    assert.ok(a.edges.every((e) => e.ok));

    // Two pentagons on the thick half, each with a center and a rim handle:
    // "where it is" and "how big and which way round".
    const hs = d.handles();
    assert.deepEqual(hs.map((h) => h.what), ["center", "rim", "center", "rim"]);
    assert.deepEqual(hs[0].at.map((v) => onRuler(v)), ["1/φ²", "1/φ²"],
                     "the Pe3 is not on the ruler where §32.9 puts it");
    assert.deepEqual(hs[2].at.map((v) => onRuler(v)), ["1", "1/φ²"],
                     "the Pe1 is not on the far edge");
    d.destroy();
});

test("dragging a node off the ruler reports the edge that stops agreeing", () => {
    // PLAN §32.7, phase 4's own line. The Pe1 sits ON the far edge at 1/φ²,
    // and that fraction is what the neighbor across that edge places too —
    // move it and the far edges stop matching, which is the thing a designer
    // has to be able to see.
    const d = createDesigner();
    const i = d.handles().findIndex(
        (h) => h.what === "center" && Math.abs(h.at[0] - 1) < 1e-9);
    assert.ok(i >= 0, "no Pe1 center to drag");

    d.moveHandle(i, [1, 0.52]);
    assert.equal(d.said(), "(1, 1/2)", `the readout said "${d.said()}"`);
    const bad = d.agreement();
    assert.ok(bad.bad > 0, "moving a crossing off the ruler still assembles");
    assert.equal(bad.bad, 244, `${bad.bad} of ${bad.shared} shared edges disagree`);
    // And it is the FAR edges — the ones that pentagon crosses — not all four.
    assert.deepEqual(bad.edges.map((e) => e.ok), [true, false, false, true],
                     `the blame landed on ${bad.edges.filter((e) => !e.ok)
                         .map((e) => e.name).join(", ")}`);
    for (const e of bad.edges.filter((x) => !x.ok)) {
        assert.ok(typeof e.at === "number", `${e.name} says it disagrees but not where`);
    }

    // Back onto the mark and it assembles again — the snap is what puts it
    // there, and the readout names the mark rather than a decimal.
    d.moveHandle(i, [1, 0.39]);
    assert.equal(d.said(), "(1, 1/φ²)", `the readout said "${d.said()}"`);
    assert.equal(d.agreement().bad, 0, "back on the ruler and it still disagrees");
    d.destroy();
});

test("the ruler snap takes the nearest mark, and the axis exactly", () => {
    const d = createDesigner();
    const i = d.handles().findIndex((h) => h.what === "center");
    // Near a mark: taken. The Pe3 is a center, free in the interior.
    d.moveHandle(i, [0.63, 0.22]);
    assert.deepEqual(d.current().thick[0].at, [1 / PHI, 1 / (PHI * PHI * PHI)],
                     "a node near two marks did not take them");
    // Near the axis: both coordinates become one, so the piece is its own
    // mirror and is drawn once — which is §32.2's whole point.
    d.moveHandle(i, [0.5, 0.52]);
    const [a, b] = d.current().thick[0].at;
    assert.equal(a, b, "a node near the axis did not land on it");
    d.destroy();
});

test("a figure is named, saved, and selected on the page in one press", () => {
    // Jake: "After new figure is initialized with a name, the user will have
    // the option of selecting it immediately through the dressing's dropdown
    // and seeing the edited changes in real time."
    deleteFigure("pentaplex", "test-des");
    const picked = [];
    let drew = 0;
    const d = createDesigner({
        onSelect: (dressing, name) => picked.push(`${dressing}/${name}`),
        onChange: () => { drew++; },
    });
    const body = d.panel.body;
    const name = find(body, (c) => c.type === "text");
    assert.ok(name, "nowhere to type a name");

    // A name the library would refuse is refused here, and says so.
    name.value = "no/slashes";
    press(button(body, "new"));
    assert.match(d.said(), /name/, `a bad name said "${d.said()}"`);
    assert.equal(getFigure("pentaplex", "no/slashes"), null);

    // A built-in's name is refused too: "penta" means one thing everywhere.
    name.value = "penta";
    press(button(body, "new"));
    assert.match(d.said(), /built-in/, `a built-in name said "${d.said()}"`);

    name.value = "test-des";
    press(button(body, "new"));
    assert.match(d.said(), /saved/);
    assert.ok(getFigure("pentaplex", "test-des"), "the figure is not in the library");
    assert.deepEqual(picked, ["pentaplex/test-des"], "the page was not told to draw it");

    // And from here every drag is live: the view reads the library, so an edit
    // is written under the name it now has.
    const i = d.handles().findIndex((h) => h.what === "center");
    const before = drew;
    d.moveHandle(i, [0.5, 0.5]);
    assert.ok(drew > before, "a drag did not ask the page to redraw");
    assert.deepEqual(getFigure("pentaplex", "test-des").thick[0].at, [0.5, 0.5],
                     "the drag did not reach the library");

    // Delete takes it out again.
    press(button(body, "delete"));
    assert.match(d.said(), /deleted/);
    assert.equal(getFigure("pentaplex", "test-des"), null);
    d.destroy();
});

test("the base dropdown starts a copy, and never touches what it copied", () => {
    const d = createDesigner();
    const body = d.panel.body;
    const base = pickBy(body, "penta");
    assert.ok(base, "no base dropdown");
    assert.ok((base.children ?? []).some((o) => o.value === ""
                                                && o.textContent === "blank"),
              "there is no way to start from nothing");

    choose(base, "penta");
    assert.equal(d.current().name, "", "a copy kept the original's name");
    assert.equal(d.current().thick.length, 2);
    const i = d.handles().findIndex((h) => h.what === "center");
    d.moveHandle(i, [0.5, 0.5]);
    assert.deepEqual(getFigure("pentaplex", "penta").thick[0].at,
                     [1 / (PHI * PHI), 1 / (PHI * PHI)],
                     "editing a copy changed the figure it was copied from");

    choose(base, "");
    assert.equal(d.current().thick.length, 1, "blank is not one piece to push around");
    assert.equal(d.current().thick[0].kind, "poly");
    d.destroy();
});

test("the dressing dropdown changes what is being designed, and for what", () => {
    const d = createDesigner();
    const body = d.panel.body;
    const dress = pickBy(body, "ammann");
    assert.ok(dress, "no dressing dropdown");
    assert.deepEqual((dress.children ?? []).map((o) => o.value),
                     ["pentaplex", "curves", "nextgen", "kites", "ammann"]);

    choose(dress, "curves");
    assert.equal(d.current().dressing, "curves");
    // The curves ship a figure, so that is what it opens on — two wedges, each
    // its own mirror, with a radius handle apiece.
    assert.deepEqual(d.current().thick.map((s) => s.kind), ["sector", "sector"]);
    assert.deepEqual(d.handles().map((h) => h.what), ["r1", "r0", "r1"],
                     "a sector's radii are not where the handles are");
    assert.equal(d.agreement().bad, 0, "the shipped curve figure does not assemble");

    // A dressing with nothing of its own opens blank, for that dressing.
    choose(dress, "ammann");
    assert.equal(d.current().dressing, "ammann");
    assert.equal(d.current().thick[0].role, "bar", "a new ammann piece is not a bar");
    d.destroy();
});

test("T′ is derived: the canvas shows the cross-cut, and says so", () => {
    // §32.4, as Jake settled it — "Yes, derived first." The four tiles are four
    // views of two half-tiles, so picking T′ draws the cross-cut and the
    // handles stay on the thick half it is made of.
    const d = createDesigner();
    const body = d.panel.body;
    const tile = pickBy(body, "T2");
    assert.ok(tile, "no tile selector");
    assert.deepEqual((tile.children ?? []).map((o) => o.textContent),
                     ["T", "t", "T′", "t′"]);

    choose(tile, "t");
    assert.deepEqual(d.handles().map((h) => h.what), ["center", "rim"],
                     "the thin half is not one pentagon");

    choose(tile, "T2");
    // Still the thick half's handles — editing T′ IS editing T.
    assert.equal(d.handles().length, 4, "T′ lost the thick half's handles");
    d.destroy();
});

test("the canvas draws in the scheme the page is in, not one of its own", () => {
    // Jake, 2026-12-23, having looked at it: *"Just remember to use the color
    // scheme that's selected in the editing."* A figure carries no colors — it
    // names a ROLE and the dressing answers — so the editor can and must show
    // what the tiling will show.
    let palette = "classic";
    const d = createDesigner({ palette: () => palette });
    const canvas = find(d.panel.body, (c) => c.tagName === "canvas");
    assert.ok(canvas, "no canvas");
    const ctx = canvas.getContext("2d");
    const fills = [];
    Object.defineProperty(ctx, "fillStyle", {
        configurable: true, set(v) { fills.push(String(v)); }, get() { return "#000"; },
    });
    canvas.getContext = () => ctx;

    for (const which of ["classic", "afterimage", "patriotic"]) {
        palette = which;
        fills.length = 0;
        d.refresh();
        const used = new Set(fills);
        // The ground the pentagons stand on, and both kinds of pentagon.
        assert.ok(used.has(dressGround("pentaplex", which)),
                  `${which}: the ground is not the dressing's`);
        for (const role of ["Pe1", "Pe3"]) {
            assert.ok(used.has(dressInk("pentaplex", role, which)),
                      `${which}: a ${role} is not painted ${dressInk("pentaplex", role, which)}`);
        }
    }
    // And the three schemes really are three: nothing is hardcoded through.
    const inks = ["classic", "afterimage", "patriotic"].map(
        (p) => dressInk("pentaplex", "Pe1", p));
    assert.equal(new Set(inks).size, 3, "two palettes came out the same");
    d.destroy();
});

test("every dressing's roles have a color, and only the pentaplex has a palette", () => {
    // The table itself — one place, read by the view, the KP rhombs page and
    // the designer. It was three copies before §32 phase 4a.
    for (const [dressing, roles] of [
        ["pentaplex", ["Pe1", "Pe3", "Pe5"]], ["curves", ["dark", "blue"]],
        ["nextgen", ["thick", "thin"]], ["kites", ["kite", "dart"]],
        ["ammann", ["bar"]],
    ]) {
        for (const role of roles) {
            const ink = dressInk(dressing, role);
            assert.match(ink, /^#[0-9a-f]{6}$/i, `${dressing}/${role} is "${ink}"`);
        }
        // An unknown role still answers — a figure designed for one dressing
        // and moved to another must draw rather than throw.
        assert.match(dressInk(dressing, "nonsense"), /^#[0-9a-f]{6}$/i,
                     `${dressing} has no answer for an unknown role`);
    }
    // Only the pentaplex changes with the palette; the rest have one scheme.
    for (const d of ["curves", "nextgen", "kites", "ammann"]) {
        assert.equal(dressInk(d, "dark", "patriotic"), dressInk(d, "dark", "classic"),
                     `${d} answered the P1 palette`);
    }
    // The ammann bars lay no ground, and the curves' is optional (§30.29).
    assert.equal(dressGround("ammann"), null);
    assert.equal(dressGround("curves", "classic", true), null);
    assert.ok(dressGround("curves", "classic", false));
});

test("authoring T′ starts as the cross-cut, and the check says so", () => {
    // PLAN §32 phase 5. "Derived first" means a figure has no KP geometry until
    // somebody asks for it; asking seeds it with the cross-cut FLATTENED, which
    // draws what was being drawn and — measured — assembles, where the obvious
    // seed (the Penrose half in the KP frame) does not.
    const d = createDesigner();
    const body = d.panel.body;
    const tile = pickBy(body, "T2");

    // Before: nothing authored, so only `author` is on offer and T′ has no
    // handles — the thing to drag is the half it is derived from.
    assert.equal(button(body, "author T′").hidden, false);
    assert.equal(button(body, "derive").hidden, true);
    assert.equal(button(body, "check T′").hidden, true);
    choose(tile, "T2");
    assert.equal(d.handles().length, 4, "a derived T′ edits the thick half");
    assert.equal(d.current().thickKp, undefined);

    choose(tile, "T");
    press(button(body, "author T′"));
    assert.match(d.said(), /flattened/, `authoring said "${d.said()}"`);
    assert.ok((d.current().thickKp ?? []).length >= 2, "nothing was authored");
    assert.equal(tile.value, "T2", "the canvas did not go to the tile just made");
    // Now the buttons swap over, and the handles are the authored pieces'.
    assert.equal(button(body, "author T′").hidden, true);
    assert.equal(button(body, "derive").hidden, false);
    assert.equal(button(body, "check T′").hidden, false);
    assert.ok(d.handles().length > 10, "the flattened cross-cut has few handles");
    assert.ok(d.handles().every((h) => h.what === "point"),
              "a flattened quarter is a polygon, so every handle is a point");

    // THE CHECK: off the class, where KP rhombs exist at all. It starts
    // assembling, which is the whole reason for seeding it this way.
    press(button(body, "check T′"));
    assert.match(d.said(), /^assembles/, `the seeded figure said "${d.said()}"`);
    assert.match(d.said(), /t′ still derived/, "the half that is NOT authored went unsaid");

    // Author the other shape too and the whole patch is measured.
    choose(tile, "t");
    press(button(body, "author t′"));
    assert.ok((d.current().thinKp ?? []).length >= 2);
    press(button(body, "check T′"));
    assert.equal(d.said(), "assembles — 621 shared edges off the class",
                 `with both halves it said "${d.said()}"`);

    // And `derive` takes it back off.
    choose(tile, "T2");
    press(button(body, "derive"));
    assert.match(d.said(), /cross-cut/);
    assert.equal(d.current().thickKp, undefined, "the authored half is still there");
    assert.equal(button(body, "author T′").hidden, false);
    d.destroy();
});

test("moving an authored node off an edge breaks the off-class agreement", () => {
    // The same bargain as the Penrose halves, measured on the other patch: what
    // crosses an edge is what two tiles have to agree about, and an interior
    // node is free. Both halves of that are checked here.
    const d = createDesigner();
    const body = d.panel.body;
    const tile = pickBy(body, "T2");
    press(button(body, "author T′"));
    choose(tile, "t");
    press(button(body, "author t′"));
    choose(tile, "T2");
    press(button(body, "check T′"));
    assert.match(d.said(), /^assembles/, "the seed does not assemble");

    // An INTERIOR node moves freely: no edge crossing changes.
    const hs = d.handles();
    const inside = hs.findIndex(({ at }) =>
        at[0] > 0.1 && at[0] < 0.9 && at[1] > 0.1 && at[1] < 0.9);
    assert.ok(inside >= 0, "no interior node to move");
    d.moveHandle(inside, [0.5, 0.5]);
    press(button(body, "check T′"));
    assert.match(d.said(), /^assembles/,
                 `moving an interior node broke it: "${d.said()}"`);

    // A node ON an edge does not.
    const onEdge = d.handles().findIndex(({ at }) =>
        Math.abs(at[1]) < 1e-9 || Math.abs(at[0] - 1) < 1e-9
        || Math.abs(at[0]) < 1e-9 || Math.abs(at[1] - 1) < 1e-9);
    assert.ok(onEdge >= 0, "no node on an edge to move");
    const was = d.handles()[onEdge].at;
    d.moveHandle(onEdge, [was[0] === 1 ? 1 : was[0] + 0.07,
                          was[1] === 0 ? 0 : was[1] + 0.07]);
    press(button(body, "check T′"));
    assert.match(d.said(), /disagree off the class/,
                 `sliding a crossing along its edge said "${d.said()}"`);
    d.destroy();
});

test("the pointer itself drags a handle — on T, and on an AUTHORED T′", () => {
    // The gap this closes: every test above moved a handle through
    // `moveHandle`, which is the API and not the path a reader takes. The
    // pointer path had a bug the API could not see — it refused EVERY T′,
    // authored or not, so the handles were drawn and nothing would touch them.
    // Jake, 2026-12-23: *"I hit derive and see a bunch of red squares, but I
    // can't move them."*
    const d = createDesigner();
    const body = d.panel.body;
    const canvas = find(body, (c) => c.tagName === "canvas");
    // A real box, which the stub does not have: the mapping from a client
    // point to an edge coordinate goes through it.
    canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 320, height: 320 });
    const fire = (type, x, y) => (canvas.on?.[type] ?? []).forEach((fn) => fn({
        clientX: x, clientY: y, pointerId: 1, preventDefault() {},
    }));
    const drag = (from, dx, dy) => {
        fire("pointerdown", from[0], from[1]);
        fire("pointermove", from[0] + dx, from[1] + dy);
        fire("pointerup", 0, 0);
    };

    // ON T: grab the Pe1's center and move it. `xy` is where the handle is on
    // the canvas, which is what a pointer needs.
    const pe1 = d.handles().findIndex((h) => h.what === "center"
                                             && Math.abs(h.at[0] - 1) < 1e-9);
    const was = d.handles()[pe1];
    drag(was.xy, -30, 0);
    assert.notDeepEqual(d.handles()[pe1].at, was.at, "a pointer drag moved nothing");

    // A DERIVED T′ refuses, and says what to do instead.
    const tile = pickBy(body, "T2");
    choose(tile, "T2");
    const before = JSON.stringify(d.current());
    fire("pointerdown", 160, 160);
    assert.match(d.said(), /derived/, `a derived T′ said "${d.said()}"`);
    assert.equal(JSON.stringify(d.current()), before, "a derived T′ was edited");

    // AUTHORED, it drags like anything else.
    choose(tile, "T");
    press(button(body, "author T′"));
    const hs = d.handles();
    assert.ok(hs.length > 10 && hs.every((h) => h.what === "point"));
    const at = hs[0];
    drag(at.xy, 20, -14);
    assert.notDeepEqual(d.handles()[0].at, at.at,
                        "an authored T′ still will not take the pointer");
    d.destroy();
});

test("a shared corner moves as one, so the cross-cut does not tear", () => {
    // The flattened cross-cut is four quarters' worth of polygons and they all
    // meet at the tile's center: a shared corner is four nodes at one place.
    // Dragging one alone opens a seam that was the whole point of the cut.
    const d = createDesigner();
    const body = d.panel.body;
    press(button(body, "author T′"));
    const hs = d.handles();
    const middle = hs.filter(({ at }) => Math.abs(at[0] - 0.5) < 1e-9
                                         && Math.abs(at[1] - 0.5) < 1e-9);
    assert.ok(middle.length >= 3,
              `${middle.length} nodes at the center; the quarters do not meet there`);
    const i = hs.findIndex(({ at }) => Math.abs(at[0] - 0.5) < 1e-9
                                       && Math.abs(at[1] - 0.5) < 1e-9);
    // Somewhere other nodes already are, since 1/φ is a ruler mark and the
    // flattened pentagons have corners on it: the count to check is the
    // INCREASE, not the total.
    const atDest = (list) => list.filter(({ at }) =>
        Math.abs(at[0] - 1 / PHI) < 1e-9 && Math.abs(at[1] - 1 / PHI) < 1e-9).length;
    const had = atDest(hs);
    d.moveHandle(i, [1 / PHI, 1 / PHI]);
    assert.equal(atDest(d.handles()) - had, middle.length,
                 `${atDest(d.handles()) - had} of ${middle.length} nodes followed the drag`);
    assert.equal(d.handles().filter(({ at }) =>
        Math.abs(at[0] - 0.5) < 1e-9 && Math.abs(at[1] - 0.5) < 1e-9).length, 0,
                 "a node was left behind at the old corner");
    d.destroy();
});

test("the editor says why an edit is not on the page", () => {
    // Jake, 2026-12-23: *"I move the points on T′ and t′ and I don't see the
    // changes on the output A."* The pipeline was sound — measured, both the
    // author press and a drag reach the canvas — and three things can make it
    // look broken, every one of them silent until now: the figure has no name,
    // so nothing is written to the library and nothing can read it; the page is
    // drawing some other figure; or the page has no KP rhombs at all to wear a
    // KP half. One line each.
    let info = { figure: "", kpTiles: false };
    const d = createDesigner({ hostInfo: () => info });
    const body = d.panel.body;
    const line = find(body, (c) => String(c.className) === "fig-host");
    assert.ok(line, "no host line");

    // Unnamed: nothing can read it.
    assert.equal(line.hidden, false);
    assert.match(line.textContent, /name it and press new/);

    // Named and drawn: quiet.
    deleteFigure("pentaplex", "host-des");
    find(body, (c) => c.type === "text").value = "host-des";
    info = { figure: "host-des", kpTiles: false };
    press(button(body, "new"));
    assert.equal(line.hidden, true, `the line says "${line.textContent}"`);

    // The page on something else.
    info = { figure: "penta", kpTiles: false };
    d.refresh();
    assert.equal(line.hidden, false);
    assert.match(line.textContent, /pick "host-des"/);

    // Authored, with no KP rhombs on the page to wear it.
    info = { figure: "host-des", kpTiles: false };
    press(button(body, "author T′"));
    assert.match(line.textContent, /no KP rhombs/,
                 `an authored half with no KP tiles said "${line.textContent}"`);

    // ...and with them, quiet again.
    info = { figure: "host-des", kpTiles: true };
    d.refresh();
    assert.equal(line.hidden, true, `the line says "${line.textContent}"`);

    deleteFigure("pentaplex", "host-des");
    d.destroy();
});

test("the figure is drawn as the page draws it: faces, edges, and the ground", () => {
    // Jake, 2026-12-24: *"I would like the figure on the designer to reflect
    // the figure on the screen. Colors, but not necessary transparency. faces
    // and penta edges (unless only one is turned on.) Nothing variable like
    // height."* So the two switches, the dressing's own edge ink and its own
    // weight — and NOT the opacity or the height ramp, which are readings of a
    // patch the bench does not have.
    let info = { figure: "x", kpTiles: false, face: true, edge: true };
    const d = createDesigner({ hostInfo: () => info });
    const canvas = find(d.panel.body, (c) => c.tagName === "canvas");
    const ctx = canvas.getContext("2d");
    canvas.getContext = () => ctx;
    const tally = () => {
        let fills = 0, strokes = 0;
        const real = { fill: ctx.fill, stroke: ctx.stroke };
        ctx.fill = () => { fills++; };
        ctx.stroke = () => { strokes++; };
        d.refresh();
        Object.assign(ctx, real);
        return { fills, strokes };
    };
    const both = tally();
    assert.ok(both.fills >= 4, `${both.fills} fills with both switches up`);

    // FACES ONLY: the same fills, fewer strokes — the pieces lose their outlines
    // and the tile, the axis and the ruler keep theirs.
    info = { ...info, edge: false };
    const faceOnly = tally();
    assert.equal(faceOnly.fills, both.fills, "turning the edges off changed the fills");
    assert.ok(faceOnly.strokes < both.strokes,
              `${faceOnly.strokes} strokes against ${both.strokes}: the outlines stayed`);

    // EDGES ONLY: no fills at all, not even the ground — which is what the page
    // does, since it lays the P1 ground only when the faces are on.
    info = { ...info, face: false, edge: true };
    const edgeOnly = tally();
    assert.equal(edgeOnly.fills, 0,
                 `${edgeOnly.fills} fills with the faces off; the page lays none`);
    assert.equal(edgeOnly.strokes, both.strokes);

    // NEITHER: the figure is drawn anyway. A blank bench is no use, and a
    // dressing being designed is usually one that is not switched on yet.
    info = { ...info, face: false, edge: false };
    const none = tally();
    assert.deepEqual(none, both, "with both switches down the bench went blank");
    d.destroy();
});

test("the bench pans and zooms, and a near miss does not move the view", () => {
    // Jake, 2026-12-24: *"I want panning and zooming on the figure. changing
    // window size will not change scale. Consider guarding against
    // unintentional panning when editing."*
    const d = createDesigner();
    const canvas = find(d.panel.body, (c) => c.tagName === "canvas");
    canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 320, height: 320 });
    const fire = (type, ev) => (canvas.on?.[type] ?? []).forEach((fn) => fn({
        pointerId: 1, preventDefault() {}, ...ev,
    }));
    const where = () => d.handles()[0].xy.map((v) => +v.toFixed(3));

    // ZOOM, about the pointer. The handle moves, because the figure did.
    const at0 = where();
    fire("wheel", { clientX: 160, clientY: 160, deltaY: -100 });
    assert.match(d.said(), /zoom 1\.12/, `the wheel said "${d.said()}"`);
    const inOnce = where();
    assert.notDeepEqual(inOnce, at0, "the wheel changed nothing");

    // ...and it is CLAMPED, so neither end runs away.
    for (let i = 0; i < 40; i++) fire("wheel", { clientX: 160, clientY: 160, deltaY: -100 });
    assert.match(d.said(), /zoom 8\.00/, `zoomed in to "${d.said()}"`);
    for (let i = 0; i < 60; i++) fire("wheel", { clientX: 160, clientY: 160, deltaY: 100 });
    assert.match(d.said(), /zoom 0\.40/, `zoomed out to "${d.said()}"`);

    // FIT, which a double-click is, puts both back.
    (canvas.on?.dblclick ?? []).forEach((fn) => fn({}));
    assert.equal(d.said(), "fit");
    assert.deepEqual(where(), at0, "fit did not put the figure back");

    // THE GUARD: a press that lands near nothing arms a pan, and a pointer that
    // travels a pixel or two — aiming at a handle and missing — moves nothing.
    fire("pointerdown", { clientX: 20, clientY: 300 });
    fire("pointermove", { clientX: 22, clientY: 301 });
    assert.deepEqual(where(), at0, "a two-pixel miss panned the view");
    // Past the slop it pans, by exactly what the pointer did.
    fire("pointermove", { clientX: 60, clientY: 280 });
    fire("pointerup", {});
    assert.deepEqual(where(), [at0[0] + 40, at0[1] - 20],
                     `the pan moved to ${where().join(",")}`);
    assert.match(d.said(), /pan 40, -20/);

    // AND A PRESS ON A HANDLE EDITS, it does not pan: the figure moves, the
    // view does not.
    (canvas.on?.dblclick ?? []).forEach((fn) => fn({}));
    const h = d.handles()[0];
    fire("pointerdown", { clientX: h.xy[0], clientY: h.xy[1] });
    fire("pointermove", { clientX: h.xy[0] + 30, clientY: h.xy[1] });
    fire("pointerup", {});
    assert.notDeepEqual(d.handles()[0].at, h.at, "the handle did not move");
    // And the view stayed put: the readout names a coordinate, not a pan.
    assert.match(d.said(), /^\(/, `a drag on a handle said "${d.said()}"`);
    d.destroy();
});
