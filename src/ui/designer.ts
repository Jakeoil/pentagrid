// The tile designer — PLAN §32, phase 4.
//
// Jake, 2026-12-23: *"I want to make a tile designer. I want it to be able to
// create or alter tiles for a given dressing. […] The user will select the
// target dressing, and optionally a figure to use as a base. After new figure
// is initialized with a name, the user will have the option of selecting it
// immediately through the dressing's dropdown and seeing the edited changes in
// real time. […] The tile designer will float in a window in moire, similar in
// style to reticulum. It will have the option to edit T, t, T′, t′, either all,
// on-screen, or only T′ and t′. It will be very edge aware (or should I say
// arrow aware). common points like dressing edge crossing and fill crossings.
// The center of the tile will be more fluid, but the axial symmetry inherent in
// these tile types will be enforced."*
//
// Four things make this a small window rather than a vector editor:
//
//  1. THE FRAME DOES THE SYMMETRY. A figure is authored as a half-tile in edge
//     coordinates and the mirror is the swap (a,b) → (b,a) — §32.2 measured
//     that every figure the view draws is mirror-symmetric about the axis
//     through the extreme corner, to machine epsilon. So "enforced" is not a
//     constraint this code polices: an asymmetric figure is something the
//     format cannot express. The mirror is drawn faint, as what it is.
//  2. T′ AND t′ ARE DERIVED. Jake, 2026-12-23: *"Yes, derived first."* So the
//     four tiles are four VIEWS of two half-tiles: pick T′ and the canvas draws
//     the cross-cut — quarters from both readings — while the handles go on
//     editing the thick half it is made of.
//  3. THE RULER IS THE SNAP. The φ ladder (§32.3) is where every crossing of
//     every existing figure sits, so a node near a mark takes it and the
//     readout names what it took.
//  4. AGREEMENT IS MEASURED, not asserted. `figureAgreement` lays the figure
//     over a real patch and compares what the two tiles on each shared edge
//     drew. That is the one question a figure can fail, and it is answered on
//     every drag.
import { createFloatingPanel } from "./floating.js";
import type { FloatingPanel } from "./floating.js";
import { renderFigure, figureAgreement, crossCutHalf, hasKp, RULER, onRuler, PHI }
    from "../geometry/figures.js";
import type { Figure, Shape, Pt, RenderedShape } from "../geometry/figures.js";
import {
    DRESSINGS, listFigures, getFigure, saveFigure, deleteFigure, isBuiltIn,
    figureName, customFigures, exportFigures, importFigures, onFiguresChanged,
} from "../state/figurelib.js";
import type { Dressing } from "../state/figurelib.js";
import { makeDirections, collectRhombs } from "../geometry/pentagrid.js";
import { solvePatch, crossingOf } from "../geometry/kp.js";
import type { Rhomb, Vec2 } from "../geometry/types.js";
import { downloadText } from "../svg/download.js";
import { dressInk, dressGround, dressEdgeInk, PENTA_EDGE_W } from "../view/dressink.js";
import type { Palette } from "../view/dressink.js";

export interface DesignerOptions {
    id?: string;
    title?: string;
    x?: number | (() => number);
    y?: number | (() => number);
    /** Where the "show designer" button goes. Defaults to the body. */
    buttons?: HTMLElement;
    reopenLabel?: string;
    /** Draw this figure on the page: the dressing and the name to select. */
    onSelect?: (dressing: Dressing, name: string) => void;
    /** Called after any change that the page should redraw for. */
    onChange?: () => void;
    /**
     * Which P1 palette to draw in — Jake, 2026-12-23: *"Just remember to use
     * the color scheme that's selected in the editing."*
     *
     * Read at draw time rather than at mount, so changing the palette on the
     * page changes the canvas too. A figure carries no colors; it names a role
     * and the dressing answers (`view/dressink.ts`), which is what lets the
     * editor show what the tiling will show.
     */
    palette?: () => Palette;
    /** Whether the curves' ground is left unpainted — `tileStyle.curveClear`. */
    curveClear?: () => boolean;
    /**
     * What the PAGE is doing with this dressing, so the editor can say why an
     * edit is not visible — Jake, 2026-12-23: *"I move the points on T′ and t′
     * and I don't see the changes on the output A."*
     *
     * Three things can be true and the editor knew none of them: the figure has
     * no name yet (so nothing is written to the library and nothing can read
     * it), the page is drawing some other figure for this dressing, or there
     * are no KP rhombs on the page at all to wear a KP half. Each is a silent
     * no-op without this, and each has a one-line answer.
     *
     * - `figure` — the name the page has selected for this dressing, `""` for
     *   its built-in.
     * - `kpTiles` — whether the page currently has tiles the solver reads as
     *   KP: the switch on, off Penrose on, and the class not 0.
     */
    hostInfo?: (dressing: Dressing) => {
        figure: string; kpTiles: boolean;
        /**
         * Whether the page is drawing this dressing's FACES and its EDGES —
         * Jake, 2026-12-24: *"I would like the figure on the designer to
         * reflect the figure on the screen. Colors, but not necessary
         * transparency. faces and penta edges (unless only one is turned
         * on.)"*
         *
         * So the editor fills and outlines as the page does: both, or the one
         * that is on. With NEITHER on it draws both anyway — a blank editor is
         * no use to anybody, and a dressing being designed is usually one that
         * has not been switched on yet.
         */
        face?: boolean; edge?: boolean;
    };
}

export interface DesignerHandle {
    panel: FloatingPanel;
    /** The button that brings it back after a close. */
    reopen: HTMLElement;
    /** The working figure — the thing being edited, not what is saved. */
    current: () => Figure;
    /** Load a figure into the editor. */
    load: (fig: Figure) => void;
    /** Rebuild the lists and redraw. */
    refresh: () => void;
    /** What the agreement line is saying. */
    agreement: () => ReturnType<typeof figureAgreement>;
    /**
     * For a test, and for a keyboard that has no pointer: move one handle.
     * `xy` is where it sits on the canvas, in CSS pixels from its top left.
     */
    handles: () => { what: string; at: Pt; xy: [number, number] }[];
    moveHandle: (i: number, to: Pt) => void;
    /** What the readout last said. */
    said: () => string;
    destroy: () => void;
}

/**
 * How big the figure is drawn, in CSS pixels, and how wide the panel is to
 * hold it — §32 phase 4, resized 2026-12-23. Constants rather than the
 * element's measured width: the figure must not change size when the window
 * does.
 */
const CANVAS_CSS = 320;
const PANEL_CSS = 348;

/** A unit rhomb standing on its extreme corner, which is the editing frame. */
function reference(thick: boolean): Rhomb {
    const h = thick ? Math.PI / 5 : 2 * Math.PI / 5;
    const dx = Math.sin(h), dy = Math.cos(h);
    return {
        vertices: [[0, -dy], [dx, 0], [0, dy], [-dx, 0]],
        kTuples: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]],
        cls: thick ? 2 : 1, thick, j: 0, k: thick ? 2 : 1, nj: 0, nk: 0, x0: 0, y0: 0,
    } as Rhomb;
}

/**
 * The patch the agreement line measures against: the sun, radius 6.
 *
 * A fixed Penrose patch rather than the page's own, because assembling is a
 * property of the FIGURE and not of a γ — the matching rule lives on the
 * Penrose class, every tile there has an extreme corner, and 623 shared edges
 * is enough to catch a node off the ruler. Built once; the answer for one figure
 * is the answer.
 */
let patch: { rhombs: Rhomb[]; lo: number } | null = null;
function agreementPatch() {
    if (!patch) {
        const gamma = [0.2, 0.2, 0.2, 0.2, 0.2];
        const pg = { n: 5, directions: makeDirections(true), gamma };
        patch = {
            rhombs: collectRhombs(pg, { xMin: -6, xMax: 6, yMin: -6, yMax: 6 }),
            lo: Math.floor(gamma.reduce((a, b) => a + b, 0)) + 1,
        };
    }
    return patch;
}

/**
 * The OFF-CLASS patch, for checking an authored KP half — §32 phase 5.
 *
 * The Penrose patch has no KP rhombs in it, so it cannot say whether an
 * authored T′ assembles. This is class ½, where half the tiles are KP (§30.27),
 * solved once by the same CSP the KP rhombs page uses: the solve says which
 * tiles are KP and which reading each tile was given, and without the second of
 * those the five-level middle tiles have no extreme corner and would be left out
 * of the measurement altogether.
 *
 * Built on demand and kept, because a solve is not free and the answer does not
 * depend on the figure.
 */
let kpPatch: { rhombs: Rhomb[]; lo: number; levels: number;
               kp: Set<string>; ext: Map<string, 0 | 2> } | null = null;
function offClassPatch() {
    if (!kpPatch) {
        const gamma = [0.2, 0.2, 0.2, 0.2, 0.2].map((v) => v + 0.5 / 5);
        const pg = { n: 5, directions: makeDirections(true), gamma };
        const rhombs = collectRhombs(pg, { xMin: -6, xMax: 6, yMin: -6, yMax: 6 });
        const sum = gamma.reduce((a, b) => a + b, 0);
        const lo = Math.floor(sum) + 1;
        const levels = 5;
        const solved = solvePatch(pg, rhombs, undefined, { lo, levels });
        const kp = new Set<string>();
        const ext = new Map<string, 0 | 2>();
        if (solved) {
            solved.rhombs.forEach((r, i) => {
                const key = crossingOf(r);
                if (solved.opt[i].kind === "KP") kp.add(key);
                ext.set(key, solved.opt[i].exts[0]);
            });
        }
        kpPatch = { rhombs, lo, levels, kp, ext };
    }
    return kpPatch;
}

/** A deep copy, since the editor mutates and the library must not see it. */
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** An empty figure for a dressing, which is where "blank" starts. */
function blank(dressing: Dressing, name: string): Figure {
    return {
        version: 1, name, dressing,
        // One piece on each shape, so there is something to drag from the
        // first moment: the triangle a reader will push into shape.
        thick: [{ kind: "poly", role: defaultRole(dressing),
                  points: [[0, 0], [1 / PHI, 0], [0.5, 0.5]] }],
        thin: [{ kind: "poly", role: defaultRole(dressing),
                 points: [[0, 0], [1 / PHI, 0], [0.5, 0.5]] }],
    };
}

/** The role a new piece takes, which is the one its dressing fills with. */
function defaultRole(dressing: Dressing): string {
    return dressing === "pentaplex" ? "Pe1"
        : dressing === "curves" ? "dark"
        : dressing === "kites" ? "dart"
        : dressing === "ammann" ? "bar" : "thin";
}

type HandleKind = "point" | "center" | "rim" | "r0" | "r1";
interface Handle {
    shape: number;
    kind: HandleKind;
    /** Which point, for a poly or a path. */
    index: number;
    at: Pt;
}

export function createDesigner(opts: DesignerOptions = {}): DesignerHandle {
    const reopen = document.createElement("button");
    reopen.type = "button";
    reopen.className = "ret-bump";
    reopen.textContent = opts.reopenLabel ?? "tile designer";
    reopen.title = "Design a figure for a dressing: edit the half-tile, snap to the "
        + "φ ruler, and watch whether it still assembles.";

    const panel = createFloatingPanel({
        id: opts.id ?? "tile-designer",
        title: opts.title ?? "Tile designer",
        x: opts.x, y: opts.y,
        onClose: () => { reopen.hidden = false; },
    });
    document.body.appendChild(panel.element);
    // Wider than a reticulum, which is what `.float-panel` sizes for: this one
    // holds a 320px figure and four rows of controls. Inline, so the grip can
    // still override it.
    panel.element.style.width = `${PANEL_CSS}px`;
    reopen.hidden = false;
    reopen.addEventListener("click", () => {
        panel.show();
        panel.raise();
        reopen.hidden = true;
    });
    (opts.buttons ?? document.body).appendChild(reopen);

    // ── the working state ────────────────────────────────────────────
    let dressing: Dressing = "pentaplex";
    let work: Figure = clone(getFigure("pentaplex", "penta") ?? blank("pentaplex", "new"));
    work.name = "";                       // named on create, not inherited
    /** Which of the four tiles is on the canvas. T′ and t′ are derived views. */
    let tile: "T" | "t" | "T2" | "t2" = "T";
    const thickNow = () => tile === "T" || tile === "T2";
    const crosscut = () => tile === "T2" || tile === "t2";
    /** Does this figure AUTHOR what a KP rhomb of the shape on screen wears? */
    const authored = () => hasKp(work, thickNow());
    /**
     * Which half the handles are editing — §32 phase 5.
     *
     * T and t edit the Penrose halves. T′ and t′ edit the AUTHORED half when
     * there is one, and otherwise edit nothing: the cross-cut is derived from
     * the Penrose half and the way to change it is to change that.
     */
    const half = () => (crosscut() && authored()
        ? (thickNow() ? "thickKp" : "thinKp")
        : (thickNow() ? "thick" : "thin")) as "thick" | "thin" | "thickKp" | "thinKp";
    /** Whether the frame is the KP one — the mirror about the other diagonal. */
    const kpFrame = () => half() === "thickKp" || half() === "thinKp";
    let snap = true;
    let said = "";

    // ── the controls ─────────────────────────────────────────────────
    const line = (): HTMLElement => {
        const el = document.createElement("div");
        el.className = "dress-line";
        el.style.display = "flex";
        el.style.flexWrap = "wrap";
        el.style.gap = "4px";
        el.style.alignItems = "center";
        el.style.margin = "3px 0";
        panel.body.appendChild(el);
        return el;
    };
    const button = (into: HTMLElement, text: string, title: string, fn: () => void) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ret-bump";
        b.textContent = text;
        b.title = title;
        b.addEventListener("click", fn);
        into.appendChild(b);
        return b;
    };
    const select = (into: HTMLElement, title: string, width: string) => {
        const s = document.createElement("select");
        s.className = "line-pick";
        s.style.width = width;
        s.title = title;
        into.appendChild(s);
        return s;
    };
    const fill = (s: HTMLSelectElement, items: [string, string][], value: string) => {
        const was = Array.from(s.children) as HTMLOptionElement[];
        const same = was.length === items.length
            && items.every(([v, t], i) => was[i].value === v && was[i].textContent === t);
        if (!same) {
            for (const o of was) s.removeChild(o);
            for (const [v, t] of items) {
                const o = document.createElement("option");
                o.value = v;
                o.textContent = t;
                s.appendChild(o);
            }
        }
        s.value = value;
    };

    const row1 = line();
    const dressPick = select(row1, "Which dressing this figure is for. A figure is "
        + "geometry; the colors are the dressing's own.", "88px");
    const basePick = select(row1, "What to start from: a figure that already exists, "
        + "or blank. Loading a base does not touch it — the editor works on a copy, "
        + "and `new` saves it under the name beside this.", "96px");
    const nameBox = document.createElement("input");
    nameBox.type = "text";
    nameBox.className = "fig-name";
    nameBox.placeholder = "name";
    nameBox.style.width = "84px";
    nameBox.title = "What to call it. Letters, digits, spaces, dot, dash, underscore, "
        + "up to 32 — it travels in a link and in a data- attribute.";
    row1.appendChild(nameBox);
    button(row1, "new", "Save the edited figure under that name and select it on the "
        + "page, so the next drag is visible in the tiling.", () => create());

    const row2 = line();
    const tilePick = select(row2, "Which tile the canvas shows. T and t are the two "
        + "halves a figure HAS — the handles edit those. T′ and t′ are derived: the "
        + "cross-cut of the same half-tile, quarters taken from both readings, which "
        + "is what a KP rhomb wears. Dragging while T′ is shown edits the thick half "
        + "and the cross-cut follows.", "56px");
    fill(tilePick, [["T", "T"], ["t", "t"], ["T2", "T′"], ["t2", "t′"]], "T");
    const snapBox = document.createElement("label");
    snapBox.className = "ret-check";
    const snapIn = document.createElement("input");
    snapIn.type = "checkbox";
    snapIn.checked = true;
    snapBox.appendChild(snapIn);
    snapBox.appendChild(document.createTextNode("ruler"));
    snapBox.title = "Snap a dragged node to the φ ladder — 0, 1/(4φ), 1/φ³, 1/φ², 1/2, "
        + "1/φ, φ/2, 1−1/(4φ), 1 — and to the tile's axis. Every crossing every "
        + "existing figure makes with an edge is on that ladder, which is why they "
        + "assemble. Off, a node goes where it is put.";
    row2.appendChild(snapBox);
    const authorBtn = button(row2, "author T′",
        "Give the KP rhombs geometry of their own instead of the cross-cut — PLAN "
        + "§32 phase 5. It starts AS the cross-cut, flattened: what a clip leaves is a "
        + "polygon, so each quarter's pieces come across cut to their quarter, drawing "
        + "exactly what was drawn before and editable where the clip was not. Measured: "
        + "it starts at 0 of 621 shared edges disagreeing. The mirror here is the other "
        + "diagonal, through the corner where the doubles meet. `derive` puts it back.",
        () => authorKp());
    const deriveBtn = button(row2, "derive",
        "Throw away the authored KP geometry and go back to the cross-cut of the "
        + "Penrose half — which is what every figure wears until somebody says "
        + "otherwise.", () => deriveKp());
    button(row2, "save", "Write it to the library under its own name, replacing what "
        + "was there.", () => save());
    button(row2, "delete", "Remove this figure from the library. The figures that ship "
        + "cannot be deleted.", () => remove());

    const row3 = line();
    button(row3, "copy JSON", "The figure as text, for the clipboard — paste it into "
        + "figures/<name>.json to have it ship with the page.", () => copyJson());
    const checkBtn = button(row3, "check T′",
        "Does the authored KP geometry assemble? The agreement line above runs on a "
        + "PENROSE patch, which has no KP rhombs in it, so this runs the same "
        + "measurement off the class — at Σγ = ½, where half the tiles are KP — with "
        + "the arrow solver saying which tiles those are. One solve, then it is quick.",
        () => checkKp());
    button(row3, "export", "Save every designed figure as a file.", () => {
        const n = customFigures().length;
        if (!n) { say("nothing to export"); return; }
        const how = downloadText("pentagrid-figures.json", exportFigures(),
                                 "application/json");
        say(how === "unavailable" ? "download refused"
            : `${n} figure${n === 1 ? "" : "s"} saved`);
    });
    button(row3, "import", "Read figures from a file.", () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "application/json,.json";
        input.addEventListener("change", () => {
            const file = (input as HTMLInputElement).files?.[0];
            if (!file || typeof file.text !== "function") { say("no file"); return; }
            file.text().then((text: string) => {
                const got = importFigures(text);
                say(got.added ? `${got.added} in` : "nothing in that file");
                refresh();
            }, () => say("could not read it"));
        });
        input.click();
    });

    /**
     * THE FIGURE IS A FIXED SIZE — Jake, 2026-12-23: *"the window can be a
     * little larger. figure can be bigger. figure should not stretch when
     * window size changes."*
     *
     * It was `width: 100%`, re-measured on every draw, so dragging the panel's
     * grip rescaled the tile under the pointer — and a figure that changes size
     * while being edited is a figure you cannot judge. 320 CSS pixels, the
     * panel widened to hold it, and the layout computed from the constant
     * rather than from `clientWidth`.
     */
    const canvas = document.createElement("canvas");
    canvas.style.width = `${CANVAS_CSS}px`;
    canvas.style.height = `${CANVAS_CSS}px`;
    canvas.style.display = "block";
    canvas.style.margin = "2px auto";
    canvas.style.cursor = "crosshair";
    canvas.style.touchAction = "none";
    panel.body.appendChild(canvas);

    const readout = document.createElement("div");
    readout.className = "copy-said";
    readout.style.minHeight = "1.2em";
    panel.body.appendChild(readout);

    const agreeLine = document.createElement("div");
    agreeLine.className = "fig-agree";
    agreeLine.style.fontSize = "11px";
    agreeLine.style.lineHeight = "1.5";
    panel.body.appendChild(agreeLine);

    /** Why an edit is not on the page, when it is not — see `hostInfo`. */
    const hostLine = document.createElement("div");
    hostLine.className = "fig-host";
    hostLine.style.fontSize = "11px";
    hostLine.style.lineHeight = "1.5";
    panel.body.appendChild(hostLine);

    const say = (what: string) => {
        said = what;
        readout.textContent = what;
    };
    /** What the readout last said. On the handle, for a test and for a host. */
    const lastSaid = () => said;

    // ── the handles ──────────────────────────────────────────────────
    //
    // A poly or a path is its points. An n-gon is its center and a rim handle
    // at corner 0, which carries both the radius and the angle — one grab for
    // "how big and which way round", which is how the figure is actually
    // thought about. A sector's corner is fixed (a wedge belongs to a corner),
    // so what moves is its two radii, shown as handles out along the axis.
    function handlesOf(): Handle[] {
        const out: Handle[] = [];
        const shapes = work[half()] ?? [];
        shapes.forEach((shape, i) => {
            if (shape.kind === "poly" || shape.kind === "path") {
                shape.points.forEach((p, k) => out.push(
                    { shape: i, kind: "point", index: k, at: p }));
            } else if (shape.kind === "ngon") {
                out.push({ shape: i, kind: "center", index: 0, at: shape.at });
                out.push({ shape: i, kind: "rim", index: 0, at: rimOf(shape) });
            } else {
                for (const which of ["r0", "r1"] as const) {
                    const r = shape[which];
                    if (which === "r0" && r <= 0) continue;
                    out.push({ shape: i, kind: which, index: 0, at: radiusAt(shape, r) });
                }
            }
        });
        return out;
    }

    /** Where an n-gon's corner 0 lands, in edge coordinates. */
    function rimOf(shape: Extract<Shape, { kind: "ngon" }>): Pt {
        const r = reference(thickNow());
        const solo = { ...work, [half()]: [shape] } as Figure;
        const placed = renderFigure(solo, r, 1, 4, 0, kpFrame());
        const p = placed?.[0]?.points?.[0];
        return p ? toEdge(p, r) : shape.at;
    }

    /** A point `d` out along the axis from a sector's corner. */
    function radiusAt(shape: Extract<Shape, { kind: "sector" }>, d: number): Pt {
        const [a, b] = shape.at;
        // The axis from that corner runs toward the opposite one, so the two
        // coordinates move together, each by d/|e1+e2| of the way across.
        const r = reference(thickNow());
        const V = r.vertices;
        const diag = Math.hypot(V[2][0] - V[0][0], V[2][1] - V[0][1]);
        const f = d / diag;
        return [a + (a === 0 ? f : -f), b + (b === 0 ? f : -f)];
    }

    /** Edge coordinates from a point in the reference tile's plane. */
    function toEdge(p: Vec2, r: Rhomb): Pt {
        const V = r.vertices;
        const e1 = [V[1][0] - V[0][0], V[1][1] - V[0][1]];
        const e2 = [V[3][0] - V[0][0], V[3][1] - V[0][1]];
        const px = p[0] - V[0][0], py = p[1] - V[0][1];
        const det = e1[0] * e2[1] - e1[1] * e2[0];
        return [(px * e2[1] - py * e2[0]) / det, (e1[0] * py - e1[1] * px) / det];
    }

    /** Move one handle, which is the only way the figure changes. */
    function moveHandle(i: number, to: Pt) {
        const hs = handlesOf();
        const h = hs[i];
        if (!h) return;
        const shapes = work[half()] as Shape[];
        if (!shapes) return;
        const shape = shapes[h.shape];
        const at = snap ? snapped(to) : [to[0], to[1]] as Pt;
        if (shape.kind === "poly" || shape.kind === "path") {
            // EVERY NODE AT THAT POINT, not just the one grabbed.
            //
            // The flattened cross-cut is four quarters' worth of polygons and
            // they all meet at the tile's center, so a shared corner is four
            // nodes at one place: dragging one alone tears the figure open
            // along a seam that was the whole point of the cut. Two pieces that
            // meet, meet — which is what a reader means by dragging a corner.
            const was = h.at;
            for (const other of shapes) {
                if (other.kind !== "poly" && other.kind !== "path") continue;
                (other.points as Pt[]).forEach((p, k) => {
                    if (Math.abs(p[0] - was[0]) < 1e-9 && Math.abs(p[1] - was[1]) < 1e-9) {
                        (other.points as Pt[])[k] = at;
                    }
                });
            }
        } else if (shape.kind === "ngon") {
            if (h.kind === "center") {
                shape.at = at;
            } else {
                // The rim: the distance and direction from the center, in the
                // plane, become the radius and the angle off the axis.
                const r = reference(thickNow());
                const c = fromEdge(shape.at, r), p = fromEdge(at, r);
                const dx = p[0] - c[0], dy = p[1] - c[1];
                const d = Math.hypot(dx, dy);
                if (d > 1e-4) {
                    shape.r = d;
                    const V = r.vertices;
                    const ax = (V[1][0] + V[3][0]) / 2 - V[0][0];
                    const ay = (V[1][1] + V[3][1]) / 2 - V[0][1];
                    const al = Math.hypot(ax, ay) || 1;
                    const ux = ax / al, uy = ay / al;
                    // Positive toward e2, which is how the format reads an
                    // angle — and the sign of the cross product says which
                    // side of the axis the rim handle is on.
                    const cos = (dx * ux + dy * uy) / d;
                    const sin = (dx * -uy + dy * ux) / d;
                    const e2x = V[3][0] - V[0][0], e2y = V[3][1] - V[0][1];
                    const toward = Math.sign(e2x * -uy + e2y * ux) || 1;
                    shape.angle = Math.atan2(sin * toward, cos) * 180 / Math.PI;
                }
            }
        } else {
            const r = reference(thickNow());
            const c = fromEdge(shape.at, r), p = fromEdge(at, r);
            const d = Math.min(1.2, Math.max(0, Math.hypot(p[0] - c[0], p[1] - c[1])));
            if (h.kind === "r0") shape.r0 = Math.min(d, shape.r1 - 1e-3);
            else shape.r1 = Math.max(d, shape.r0 + 1e-3);
        }
        changed();
    }

    /** The plane point an edge coordinate names. */
    function fromEdge(p: Pt, r: Rhomb): Vec2 {
        const V = r.vertices;
        return [V[0][0] + p[0] * (V[1][0] - V[0][0]) + p[1] * (V[3][0] - V[0][0]),
                V[0][1] + p[0] * (V[1][1] - V[0][1]) + p[1] * (V[3][1] - V[0][1])];
    }

    /**
     * The ruler, and the axis.
     *
     * Each coordinate takes the nearest mark within a twentieth of an edge, and
     * a point close to the axis takes the axis exactly — those being the two
     * things §32.2 and §32.3 say a figure is made of. The readout names what was
     * taken, so a reader can see the ladder rather than learn it.
     */
    function snapped(p: Pt): Pt {
        const NEAR = 0.05;
        const pull = (v: number) => {
            let best = v, d = NEAR;
            for (const mark of RULER) {
                const gap = Math.abs(mark.at - v);
                if (gap < d) { d = gap; best = mark.at; }
            }
            return best;
        };
        let [a, b] = [pull(p[0]), pull(p[1])];
        if (Math.abs(p[0] - p[1]) < NEAR / 2) {
            const m = (a + b) / 2;
            a = m; b = m;                    // on the axis, where a = b
        }
        const names = [onRuler(a), onRuler(b)];
        say(names[0] || names[1]
            ? `(${names[0] ?? a.toFixed(3)}, ${names[1] ?? b.toFixed(3)})`
            : `(${a.toFixed(3)}, ${b.toFixed(3)})`);
        return [a, b];
    }

    // ── drawing ──────────────────────────────────────────────────────
    const INK = { tile: "#888", axis: "#bbb", tick: "#999", handle: "#c8102e",
                  seam: "#c8102e" };
    /** The dressing's own color for a role, in the palette the page is in. */
    const inkOf = (role: string) => dressInk(dressing, role, opts.palette?.() ?? "classic");
    let dpr = 1, side = 240, cx = 0, cy = 0, scale = 1;
    /**
     * THE BENCH'S OWN VIEW — §32.20. Jake, 2026-12-24: *"I want panning and
     * zooming on the figure. changing window size will not change scale."*
     *
     * A zoom factor and a pan in CSS pixels, applied on top of the layout that
     * fits the tile. The window's size is not in it — the canvas is a constant
     * 320 (§32.16) — so a resize moves nothing, and the zoom is the reader's
     * alone. `fit` is both of them back where they started.
     */
    let zoom = 1, panX = 0, panY = 0;
    const ZOOM_MIN = 0.4, ZOOM_MAX = 8;
    const fit = () => { zoom = 1; panX = 0; panY = 0; };

    function layout() {
        dpr = globalThis.devicePixelRatio || 1;
        side = Math.round(CANVAS_CSS * dpr);
        canvas.width = side;
        canvas.height = side;
        // The tile, with room for the handles at the corners.
        const r = reference(thickNow());
        const xs = r.vertices.map((v) => v[0]), ys = r.vertices.map((v) => v[1]);
        const w2 = Math.max(...xs) - Math.min(...xs), h2 = Math.max(...ys) - Math.min(...ys);
        scale = (side * 0.82) / Math.max(w2, h2) * zoom;
        cx = side / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * scale + panX * dpr;
        cy = side / 2 + ((Math.max(...ys) + Math.min(...ys)) / 2) * scale + panY * dpr;
    }
    const at = (p: Vec2): [number, number] => [cx + p[0] * scale, cy - p[1] * scale];
    const atEdge = (p: Pt): [number, number] => at(fromEdge(p, reference(thickNow())));

    function trace(tc: CanvasRenderingContext2D, pts: readonly Vec2[], close: boolean) {
        tc.beginPath();
        pts.forEach((p, i) => {
            const [x, y] = at(p);
            if (i === 0) tc.moveTo(x, y); else tc.lineTo(x, y);
        });
        if (close) tc.closePath();
    }

    /**
     * The pieces, in the dressing's own colors — by ROLE, which is all a figure
     * carries. `alpha` is what makes a mirrored piece faint: the same color at
     * a third strength says "this half is the other half", where a second color
     * would have said "this is a different thing".
     */
    function paintShapes(
        tc: CanvasRenderingContext2D, shapes: RenderedShape[], alpha = 1,
    ) {
        // AS THE PAGE DRAWS IT — §32.20. The two switches, the dressing's own
        // edge ink and its own line weight. Not the opacity and not the height
        // ramp: those are a reading of the PATCH, and a figure on a bench has
        // no patch to be read against.
        const info = opts.hostInfo?.(dressing);
        const face = info?.face ?? true, edge = info?.edge ?? true;
        const both = !face && !edge;        // neither on: draw the figure anyway
        for (const s of shapes) {
            tc.globalAlpha = alpha;
            trace(tc, s.points, s.closed);
            if (s.closed) {
                if (face || both) {
                    tc.fillStyle = inkOf(s.role);
                    tc.fill();
                }
                if (edge || both || !face) {
                    tc.strokeStyle = dressEdgeInk(dressing);
                    tc.lineWidth = (dressing === "pentaplex" ? PENTA_EDGE_W : 1) * dpr;
                    tc.stroke();
                }
            } else {
                tc.strokeStyle = inkOf(s.role);
                tc.lineWidth = 1.4 * dpr;
                tc.stroke();
            }
            tc.globalAlpha = 1;
        }
    }

    /** One quarter of the reference tile, for the cross-cut's clip. */
    function quadrant(tc: CanvasRenderingContext2D, q: number, fn: () => void) {
        const r = reference(thickNow());
        const V = r.vertices;
        const mid: Vec2 = [(V[0][0] + V[2][0]) / 2, (V[0][1] + V[2][1]) / 2];
        tc.save();
        trace(tc, [mid, V[q], V[(q + 1) % 4]], true);
        tc.clip();
        fn();
        tc.restore();
    }

    function draw() {
        const tc = canvas.getContext("2d");
        if (!tc) return;
        layout();
        tc.clearRect(0, 0, side, side);
        const r = reference(thickNow());

        // The GROUND first — the dressing's own, so the figure is read against
        // what it will actually sit on: the pentaplex's P1 blue, the curves'
        // near-white unless the page has it clear, the deflation's gold, the
        // light kite, and nothing at all under the ammann bars.
        // ...and only when the page is drawing FACES, which is when the page
        // lays it: with the edges alone the pieces are outlines on the bare
        // tile, and the editor should say so (§32.20).
        const lit = opts.hostInfo?.(dressing);
        const grounded = (lit?.face ?? true) || !(lit?.edge ?? true);
        const ground = grounded
            ? dressGround(dressing, opts.palette?.() ?? "classic",
                          opts.curveClear?.() ?? true)
            : null;
        if (ground) {
            trace(tc, r.vertices, true);
            tc.fillStyle = ground;
            tc.fill();
        }

        // The tile, its axis, and the ruler on all four edges.
        trace(tc, r.vertices, true);
        tc.strokeStyle = INK.tile;
        tc.lineWidth = 1.4 * dpr;
        tc.stroke();
        tc.save();
        tc.setLineDash([3 * dpr, 3 * dpr]);
        tc.strokeStyle = INK.axis;
        tc.beginPath();
        tc.moveTo(...at(r.vertices[0]));
        tc.lineTo(...at(r.vertices[2]));
        tc.stroke();
        tc.restore();
        tc.strokeStyle = INK.tick;
        tc.lineWidth = dpr;
        for (let k = 0; k < 4; k++) {
            const p = r.vertices[k], q = r.vertices[(k + 1) % 4];
            const nx = -(q[1] - p[1]), ny = q[0] - p[0];
            const nl = Math.hypot(nx, ny) || 1;
            for (const mark of RULER) {
                if (mark.at === 0 || mark.at === 1) continue;
                const mx = p[0] + (q[0] - p[0]) * mark.at;
                const my = p[1] + (q[1] - p[1]) * mark.at;
                const [sx, sy] = at([mx, my]);
                const d = 3.5 * dpr;
                tc.beginPath();
                tc.moveTo(sx - (nx / nl) * d, sy + (ny / nl) * d);
                tc.lineTo(sx + (nx / nl) * d, sy - (ny / nl) * d);
                tc.stroke();
            }
        }

        // The figure. On T and t: the authored half solid and its mirror faint,
        // which is the symmetry shown rather than described. On T′ and t′: the
        // cross-cut, each quarter from its own reading, with the seam drawn.
        const one = (extAt: 0 | 2) => renderFigure(work, r, 1, 4, extAt) ?? [];
        if (crosscut() && authored()) {
            // AUTHORED — the KP half in its own frame, with its own mirror
            // (§32 phase 5): one piece set, no quarters, nothing derived.
            (work[half()] ?? []).forEach((shape) => {
                const solo = { ...work, thickKp: [], thinKp: [], [half()]: [shape] } as Figure;
                const placed = renderFigure(solo, r, 1, 4, 0, true) ?? [];
                placed.forEach((sh, i) => paintShapes(tc, [sh], i === 0 ? 1 : 0.32));
            });
            // The mirror here is the OTHER diagonal, so that is the one drawn.
            tc.save();
            tc.setLineDash([3 * dpr, 3 * dpr]);
            tc.strokeStyle = INK.axis;
            tc.beginPath();
            tc.moveTo(...at(r.vertices[1]));
            tc.lineTo(...at(r.vertices[3]));
            tc.stroke();
            tc.restore();
        } else if (!crosscut()) {
            // A piece at a time, so the AUTHORED one can be told from its
            // mirror: `renderFigure` of a one-piece figure gives the piece and
            // then its twin, if it has one. The twin is drawn faint, which is
            // the symmetry shown rather than described — and a piece that is
            // its own mirror simply arrives alone and is solid.
            (work[half()] ?? []).forEach((shape) => {
                const solo = { ...work, thick: [], thin: [], [half()]: [shape] } as Figure;
                const placed = renderFigure(solo, r, 1, 4, 0) ?? [];
                placed.forEach((sh, i) => paintShapes(tc, [sh], i === 0 ? 1 : 0.32));
            });
        } else {
            const exts: (0 | 2)[] = [0, 2, 0, 2];
            for (let q = 0; q < 4; q++) {
                quadrant(tc, q, () => paintShapes(tc, one(exts[q])));
            }
            tc.save();
            tc.setLineDash([3 * dpr, 3 * dpr]);
            tc.strokeStyle = INK.seam;
            tc.lineWidth = dpr;
            for (const [a, b] of [[0, 2], [1, 3]] as const) {
                tc.beginPath();
                tc.moveTo(...at(r.vertices[a]));
                tc.lineTo(...at(r.vertices[b]));
                tc.stroke();
            }
            tc.restore();
        }

        // The handles, last, so nothing is drawn over them. On a derived T′
        // there are none: the thing to drag is the half it is derived from.
        if (!crosscut() || authored()) {
            tc.fillStyle = INK.handle;
            for (const h of handlesOf()) {
                const [x, y] = atEdge(h.at);
                const d = 3.2 * dpr;
                tc.fillRect(x - d, y - d, 2 * d, 2 * d);
            }
        }
    }

    /**
     * THE PAGE'S SIDE OF IT.
     *
     * An edit reaches the tiling through the LIBRARY — the view reads figures
     * from it by name — so a figure with no name is a figure nothing can read,
     * however much it is dragged. Said here rather than left to be discovered.
     */
    function showHost() {
        const info = opts.hostInfo?.(dressing);
        const bits: string[] = [];
        if (!work.name) {
            bits.push("not on the page yet — name it and press new");
        } else if (info && info.figure !== work.name) {
            bits.push(`the page is drawing ${info.figure || "its built-in"} — `
                      + `pick "${work.name}" in the ${dressing} fold`);
        }
        // And the KP halves need KP rhombs to wear them, which a Penrose patch
        // has none of.
        if (authored() && info && !info.kpTiles) {
            bits.push("no KP rhombs on the page: turn on `off Penrose` and `KP`, "
                      + "off the Penrose class");
        }
        hostLine.textContent = bits.join(" · ");
        hostLine.style.color = "#b26a00";
        hostLine.hidden = bits.length === 0;
    }

    // ── the agreement line ───────────────────────────────────────────
    function showAgreement() {
        const { rhombs, lo } = agreementPatch();
        const a = figureAgreement(work, rhombs, lo, 4);
        const bits = a.edges.map((e) => (e.ok
            ? `${e.name} ✓`
            : `${e.name} ✗${e.at === null ? "" : ` at ${onRuler(e.at) ?? e.at.toFixed(3)}`}`));
        // Said plainly: this patch is Penrose, so an authored KP half is not in
        // it. `check T′` is the off-class measurement (§32 phase 5).
        const note = authored() ? " · T′ authored, press check T′" : "";
        agreeLine.textContent = a.bad === 0
            ? `assembles — ${a.shared} shared edges, all agreeing${note}`
            : `${a.bad} of ${a.shared} shared edges disagree · ${bits.join(" · ")}`;
        agreeLine.style.color = a.bad === 0 ? "#1b7f3b" : "#b00";
        return a;
    }

    // ── wiring ───────────────────────────────────────────────────────
    function changed() {
        draw();
        showAgreement();
        showHost();
        // Live, if the page is already drawing this figure: the library is
        // where the view reads from, so an edit is only visible once it is
        // written. Saved under its own name while it HAS one.
        if (work.name && !isBuiltIn(dressing, work.name)) {
            saveFigure(clone(work));
        }
        opts.onChange?.();
    }

    function refresh() {
        fill(dressPick, DRESSINGS.map((d) => [d, d] as [string, string]), dressing);
        const bases: [string, string][] = [
            ["", "blank"],
            ...listFigures(dressing).map((f) => [f.name, f.name] as [string, string]),
        ];
        fill(basePick, bases, work.name && bases.some(([v]) => v === work.name)
            ? work.name : "");
        nameBox.value = work.name;
        snapIn.checked = snap;
        tilePick.value = tile;
        // `author` where there is nothing authored yet, `derive` where there
        // is: the two are one state, so only one of them is ever a choice.
        authorBtn.hidden = authored();
        deriveBtn.hidden = !authored();
        checkBtn.hidden = !authored();
        authorBtn.textContent = thickNow() ? "author T′" : "author t′";
        draw();
        showAgreement();
        showHost();
    }

    function create() {
        const name = figureName(nameBox.value);
        if (!name) { say("that name will not do"); return; }
        if (isBuiltIn(dressing, name)) { say(`"${name}" is a built-in`); return; }
        work.name = name;
        work.dressing = dressing;
        const got = saveFigure(clone(work));
        if (!got.ok) { say(got.why); return; }
        say(`"${name}" saved`);
        opts.onSelect?.(dressing, name);
        refresh();
    }
    function save() {
        if (!work.name) { say("name it first"); return; }
        const got = saveFigure(clone(work));
        say(got.ok ? "saved" : got.why);
        refresh();
    }
    function remove() {
        if (!work.name) { say("nothing to delete"); return; }
        if (isBuiltIn(dressing, work.name)) { say("that one ships"); return; }
        say(deleteFigure(dressing, work.name) ? "deleted" : "it was not in the library");
        work.name = "";
        refresh();
    }
    function copyJson() {
        const text = JSON.stringify(clone(work), null, 2);
        const clip = (globalThis.navigator as Navigator | undefined)?.clipboard;
        if (clip?.writeText) clip.writeText(text).then(() => say("copied"), () => say("blocked"));
        else { console.log(text); say("in the console"); }
    }

    /**
     * AUTHOR THE KP HALF — §32 phase 5.
     *
     * It starts as the CROSS-CUT, flattened. The obvious seed — the Penrose
     * half placed in the KP frame — does not assemble: measured, 334 of 621
     * shared edges off the class, which is a trap and not a starting point. The
     * cross-cut does assemble, and though it is a clip rather than a figure,
     * what a clip leaves is a polygon: `crossCutHalf` cuts each quarter's
     * pieces to their quarter and hands back ordinary pieces, which draw what
     * was being drawn and can be dragged, which the clip could not.
     *
     * Measured: 0 of 621 the moment it is authored, on both shipped figures.
     * The canvas switches to T′ so the next drag is the thing just made.
     */
    function authorKp() {
        const key = thickNow() ? "thickKp" : "thinKp";
        if (work[key]?.length) { say("already authored"); return; }
        work[key] = crossCutHalf(work, thickNow());
        tile = thickNow() ? "T2" : "t2";
        say(`authored — ${work[key]?.length ?? 0} pieces, the cross-cut flattened`);
        changed();
        refresh();
    }
    function deriveKp() {
        const key = thickNow() ? "thickKp" : "thinKp";
        if (!work[key]?.length) { say("already derived"); return; }
        delete work[key];
        say("back to the cross-cut");
        changed();
        refresh();
    }

    /**
     * The same measurement, off the class — §32 phase 5.
     *
     * The agreement line runs on Penrose, where an authored KP half is never
     * worn and so never checked. This lays the figure over a solved class-½
     * patch, where the solver says which tiles are KP and what reading each was
     * given, and reports the same way.
     */
    function checkKp() {
        if (!authored()) { say("nothing authored to check"); return; }
        const { rhombs, lo, levels, kp, ext } = offClassPatch();
        if (!kp.size) { say("the patch would not solve"); return; }
        const a = figureAgreement(work, rhombs, lo, levels, {
            kpOf: (r) => kp.has(crossingOf(r)),
            readingOf: (r) => ext.get(crossingOf(r)),
        });
        // A tile whose shape is not authored renders nothing for a KP request
        // and drops out of the count, so say which halves were in it: "0 bad"
        // over half the tiles is not the same claim as over all of them.
        const both = hasKp(work, true) && hasKp(work, false);
        const only = both ? "" : hasKp(work, true) ? " (t′ still derived)" : " (T′ still derived)";
        say(a.bad === 0
            ? `assembles — ${a.shared} shared edges off the class${only}`
            : `${a.bad} of ${a.shared} disagree off the class · `
              + a.edges.filter((e) => !e.ok).map((e) => e.name).join(", "));
    }

    function load(fig: Figure) {
        work = clone(fig);
        dressing = fig.dressing;
        refresh();
    }

    dressPick.addEventListener("change", () => {
        dressing = (DRESSINGS.find((d) => d === dressPick.value) ?? "pentaplex") as Dressing;
        const first = listFigures(dressing)[0];
        work = clone(first ?? blank(dressing, ""));
        work.name = "";
        work.dressing = dressing;
        refresh();
    });
    basePick.addEventListener("change", () => {
        const base = basePick.value ? getFigure(dressing, basePick.value) : null;
        work = clone(base ?? blank(dressing, ""));
        work.name = "";
        work.dressing = dressing;
        say(base ? `from "${base.name}"` : "blank");
        refresh();
    });
    tilePick.addEventListener("change", () => {
        tile = (["T", "t", "T2", "t2"].find((t) => t === tilePick.value) ?? "T") as typeof tile;
        // `refresh`, not just `draw`: which half is live decides whether
        // `author` or `derive` is the button on offer and which shape it names.
        refresh();
    });
    snapIn.addEventListener("change", () => { snap = snapIn.checked; });
    nameBox.addEventListener("input", () => { /* read on create/save */ });

    // ── the drag ─────────────────────────────────────────────────────
    let dragging = -1;
    /** A pan in progress: where it started, and whether it has begun to move. */
    let panFrom: { x: number; y: number; px: number; py: number; live: boolean } | null = null;
    /** How far a pointer must travel before a miss becomes a pan, in CSS px. */
    const PAN_SLOP = 4;
    const pointAt = (ev: PointerEvent): Pt => {
        const box = canvas.getBoundingClientRect?.() ?? { left: 0, top: 0, width: 1, height: 1 };
        const px = ((ev.clientX ?? 0) - box.left) * (side / (box.width || 1));
        const py = ((ev.clientY ?? 0) - box.top) * (side / (box.height || 1));
        return toEdge([(px - cx) / scale, (cy - py) / scale], reference(thickNow()));
    };
    canvas.addEventListener("pointerdown", (ev) => {
        // A DERIVED T′ has nothing to grab — the thing to drag is the half it
        // is derived from. An AUTHORED one has its own handles, and refusing
        // those was a bug: the squares were drawn and the pointer would not
        // touch them. Jake, 2026-12-23: *"I hit derive and see a bunch of red
        // squares, but I can't move them."*
        if (crosscut() && !authored()) {
            say(`${thickNow() ? "T′" : "t′"} is derived — edit `
                + `${thickNow() ? "T" : "t"}, or press author`);
            return;
        }
        const p = pointAt(ev as PointerEvent);
        const hs = handlesOf();
        let best = -1, bestD = Infinity;
        hs.forEach((h, i) => {
            const d = Math.hypot(h.at[0] - p[0], h.at[1] - p[1]);
            if (d < bestD) { bestD = d; best = i; }
        });
        // Within a tenth of an edge of a handle, which is about ten pixels at
        // the size this canvas draws — and the tenth is in EDGE units, so it
        // tightens as the figure is zoomed in, which is what a closer look is
        // for.
        if (best >= 0 && bestD < 0.1 / Math.max(1, zoom)) {
            dragging = best;
            canvas.setPointerCapture?.((ev as PointerEvent).pointerId);
            (ev as PointerEvent).preventDefault?.();
            return;
        }
        // A MISS IS A PAN, but not yet — Jake: *"Consider guarding against
        // unintentional panning when editing."* A press that lands near
        // nothing arms a pan and nothing moves until the pointer has traveled
        // PAN_SLOP, so aiming at a handle and missing it by a pixel costs the
        // view nothing.
        const e = ev as PointerEvent;
        panFrom = { x: e.clientX ?? 0, y: e.clientY ?? 0, px: panX, py: panY, live: false };
        canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener("pointermove", (ev) => {
        const e = ev as PointerEvent;
        if (dragging >= 0) {
            moveHandle(dragging, pointAt(e));
            e.preventDefault?.();
            return;
        }
        if (!panFrom) return;
        const dx = (e.clientX ?? 0) - panFrom.x, dy = (e.clientY ?? 0) - panFrom.y;
        if (!panFrom.live && Math.hypot(dx, dy) < PAN_SLOP) return;
        panFrom.live = true;
        panX = panFrom.px + dx;
        panY = panFrom.py + dy;
        say(`pan ${Math.round(panX)}, ${Math.round(panY)}`);
        draw();
        e.preventDefault?.();
    });
    const release = () => { dragging = -1; panFrom = null; };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);

    /**
     * The wheel zooms about the pointer, so what is under it stays there.
     *
     * Not passive: the panel scrolls inside the page, and a zoom that also
     * scrolled the page away would be unusable. Clamped, and a double-click is
     * the way back to the whole tile.
     */
    canvas.addEventListener("wheel", (ev) => {
        const e = ev as WheelEvent;
        e.preventDefault?.();
        const box = canvas.getBoundingClientRect?.()
            ?? { left: 0, top: 0, width: CANVAS_CSS, height: CANVAS_CSS };
        const px = (e.clientX ?? 0) - box.left, py = (e.clientY ?? 0) - box.top;
        const was = zoom;
        const step = (e.deltaY ?? 0) < 0 ? 1.12 : 1 / 1.12;
        zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom * step));
        if (zoom === was) return;
        // Hold the point under the pointer: the layout scales about the canvas
        // center, so the pan has to take up the difference.
        const mid = CANVAS_CSS / 2;
        const k = zoom / was;
        panX = px - mid - (px - mid - panX) * k;
        panY = py - mid - (py - mid - panY) * k;
        say(`zoom ${zoom.toFixed(2)}×`);
        draw();
    }, { passive: false });
    canvas.addEventListener("dblclick", () => {
        fit();
        say("fit");
        draw();
    });

    const off = onFiguresChanged(() => { /* the lists, on the next refresh */ });
    refresh();

    return {
        panel, reopen,
        current: () => work,
        load, refresh,
        agreement: () => figureAgreement(work, agreementPatch().rhombs,
                                         agreementPatch().lo, 4),
        handles: () => {
            layout();
            return handlesOf().map((h) => {
                const [x, y] = atEdge(h.at);
                return { what: h.kind, at: h.at, xy: [x / dpr, y / dpr] as [number, number] };
            });
        },
        moveHandle,
        said: lastSaid,
        destroy: () => {
            off();
            panel.hide();
            reopen.remove?.();
        },
    };
}
