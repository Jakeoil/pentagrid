// defect.html: the two tiles that are supposed to generalize Penrose — PLAN
// §30.5, the research case.
//
// Jake, 2026-12-17, with a photograph of six paper tiles he had cut out:
// *"Off penrose constructs the missing tile by creating an amalgam of the tile
// and it's reflection. Here is a better solution. […] You can see that I
// realized the arrow diagrams by switching and reflecting the NW and SE
// quadrants of the tiles."*
//
// WHAT THE CONSTRUCTION IS. A rhomb's two diagonals cut it into four
// quadrants. The tile's decoration has two readings — `extAt` 0 and 2, the two
// candidate extreme corners — and off the Penrose class the (2,3,4,3) middle
// tiles have no reason to prefer either, which is why `dressingReadings`
// returns BOTH at half strength and the page draws a blur. The better tile
// takes one reading in the NW and SE quadrants and the other in NE and SW.
//
// And the two descriptions are the same thing. A rhomb is centrally
// symmetric, so reading 2's decoration is reading 0's turned through 180°:
// taking quadrant 0 from the other reading IS putting quadrant 2's content
// there, which is Jake's *switch*. His paper needed a flip because a cut-out
// has two sides; a drawing does not.
//
// AND THERE ARE FOUR TILES IN ALL, not six. Jake, 2026-12-17: *"There are
// only 4 tiles. The defect A and B are identical. just a rotation."* Right,
// and measured: swapping the other pair of quadrants gives `DDss` where the
// first gives `ssDD`, and a rhomb turned through 180° maps edge i to edge
// i+2 — the same tile, laid the other way up. The same is true of the two
// Penrose readings, which is why `extremeCorner` choosing between v0 and v2
// is a choice of PLACEMENT and not of tile. T, t, T′, t′: the paper's count.

import { rhombArrows, rhombPentagons, extremeCorner, PENTA_R } from "../geometry/decor.js";
import { P1_FILL, P1_STAR } from "../geometry/clusters.js";
import { afterimage } from "../view/afterimage.js";
import { VE_CODE, PENROSE_CODES } from "../geometry/vertexenv.js";
import { POOL } from "../view/pool.js";
import type { Rhomb, Vec2 } from "../geometry/types.js";

const PHI = (1 + Math.sqrt(5)) / 2;
/** Doubles and singles, in the colors Jake's cut-outs carry. */
const DOUBLE = "#111111";
const SINGLE = "#e0218a";
const EDGE = "#1a1a1a";
const SEAM = "#c8102e";

/**
 * One rhomb standing on its long diagonal, the way the photograph has them:
 * v0 at the bottom, v1 right, v2 top, v3 left.
 *
 * `thick` is the 72° rhomb and `thin` the 36° one. Only `vertices` and
 * `thick` are read by the two decorations — `extremeCorner` short-circuits on
 * a forced `extAt` — so nothing here has to invent dual vertices.
 */
function upright(thick: boolean): Rhomb {
    // THE ANGLE AT v0 IS THE ANGLE BETWEEN THE TWO EDGE VECTORS, and that is
    // 72° on a thick and **144°** on a thin — the obtuse one. Not a detail:
    // `extremeCorner` answers 0 or 2, so the doubles meet at v0 or v2, and
    // the document (Kleman & Pavlovitch 1986, fig. 2a) puts them at the 72°
    // corner of the thick and the 144° corner of the thin. Built with 36° at
    // v0 the thin came out arrowed at the wrong corner, which is what the
    // first draft of this page drew.
    const half = thick ? Math.PI / 5 : 2 * Math.PI / 5;   // half the angle at v0
    const dx = Math.sin(half), dy = Math.cos(half);
    const V: Vec2[] = [[0, -dy], [dx, 0], [0, dy], [-dx, 0]];
    return {
        vertices: V, kTuples: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0],
                               [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]],
        cls: thick ? 2 : 1, thick, j: 0, k: thick ? 2 : 1,
        nj: 0, nk: 0, x0: 0, y0: 0,
    };
}

/** Which quadrants take the second reading: {0,2} is NW/SE, {1,3} is NE/SW. */
type Swap = "none" | "02" | "13";

interface Cell { title: string; note: string; thick: boolean; swap: Swap }

/**
 * The arrow word each one comes out with, measured from `rhombArrows` rather
 * than asserted: a Penrose tile pairs its doubles at a CORNER, and both
 * defects put them down one SIDE — which is what §30.5 records Socolar as
 * proposing, *"the green arrows are one side of the incline and red ones on
 * the other"*, and what Jake's cut-outs show.
 */
const CELLS: Cell[] = [
    { title: "T — thick, Penrose", note: "doubles into the 72° corner",
      thick: true, swap: "none" },
    { title: "T′ — thick, defect", note: "NW+SE switched — doubles into the 108°",
      thick: true, swap: "02" },
    { title: "t — thin, Penrose", note: "doubles into the 144° corner",
      thick: false, swap: "none" },
    { title: "t′ — thin, defect", note: "NW+SE switched — doubles into the 36°",
      thick: false, swap: "13" },
];

const canvas = document.getElementById("df-view") as HTMLCanvasElement | null;
const legend = document.getElementById("df-legend");
const show = { pentagons: true, arrows: true, seam: true, labels: true };

/**
 * CLASSIC OR AFTERIMAGE — PLAN §30.6e. Jake, 2026-12-19: *"Add a control on
 * the page that will alternate classic and afterimage coloring."*
 *
 * One state for the whole page: the four-tile figure and the catalog's panels
 * are the same tiles drawn twice, and half a page in each scheme would be two
 * pictures nobody can read against each other. The formula is the view's own
 * (`view/afterimage.ts`), so the page agrees with moiré's `p1Palette`.
 */
type Palette = "classic" | "afterimage" | "none";
const palette = { which: "classic" as Palette };
const pal = (hex: string) => (palette.which === "afterimage" ? afterimage(hex) : hex);
/** Nothing painted: the pentagons are their outlines, on the plain tile. */
const bare = () => palette.which === "none";
/**
 * BLACK, in every palette — Jake, 2026-12-19: *"I want the same outlines on
 * the afterimage pentas(black)."* The first version lightened them on the
 * negative, on the theory that a dark line on a pale ground is what a negative
 * does; the lines are the drawing, though, not part of the color scheme.
 */
const innerInk = () => "rgba(0,0,0,0.5)";
/** The paper a bare tile sits on, when no palette is painting a ground. */
const PAPER = "#f4f1ea";

function bind(id: string, key: keyof typeof show) {
    const box = document.getElementById(id) as HTMLInputElement | null;
    if (!box) return;
    box.checked = show[key];
    box.addEventListener("change", () => { show[key] = box.checked; draw(); });
}

/**
 * The palette switch, in BOTH switch rows — one state, two boxes. The figure
 * at the top and the catalog at the bottom are the same tiles, and a reader
 * looking at either should not have to scroll to the other to change the
 * scheme. Each box writes the state, syncs its twin and redraws the page.
 */
const paletteBoxes: HTMLSelectElement[] = [];
function bindPalette(id: string) {
    const box = document.getElementById(id) as HTMLSelectElement | null;
    if (!box) return;
    box.value = palette.which;
    paletteBoxes.push(box);
    box.addEventListener("change", () => {
        palette.which = box.value as Palette;
        for (const b of paletteBoxes) b.value = palette.which;
        draw();
        drawCatalog();
    });
}

function draw() {
    if (!canvas) return;
    // DEVICE PIXELS THROUGHOUT, with no transform: `setTransform` is not in
    // the context surface PLAN §5.99 audits — the recorder has to implement
    // every member the source names — and a figure this simple does not need
    // to add one. Every length below is already in device pixels.
    const dpr = globalThis.devicePixelRatio || 1;
    const Wcss = canvas.clientWidth || 900;
    const W = Math.round(Wcss * dpr);
    const H = Math.round(W * 0.62);
    canvas.width = W;
    canvas.height = H;
    canvas.style.height = `${Math.round(H / dpr)}px`;
    const tc = canvas.getContext("2d");
    if (!tc) return;
    tc.clearRect(0, 0, W, H);

    const cols = 2, rows = 2;
    const cw = W / cols, ch = H / rows;
    const scale = Math.min(cw, ch) * 0.34;

    CELLS.forEach((cell, i) => {
        const cx = (i % cols) * cw + cw / 2;
        const cy = Math.floor(i / cols) * ch + ch / 2 - 6;
        drawTile(tc, cell, cx, cy, scale, dpr);
        if (show.labels) {
            tc.fillStyle = EDGE;
            tc.font = `600 ${Math.round(13 * dpr)}px system-ui, sans-serif`;
            tc.textAlign = "center";
            tc.fillText(cell.title, cx, cy + ch / 2 - 22 * dpr);
            tc.fillStyle = "#666";
            tc.font = `${Math.round(11.5 * dpr)}px system-ui, sans-serif`;
            tc.fillText(cell.note, cx, cy + ch / 2 - 7 * dpr);
        }
    });
}

/** The four quadrants, as (center, corner i, corner i+1). */
function quadrant(r: Rhomb, i: number): Vec2[] {
    const c: Vec2 = [(r.vertices[0][0] + r.vertices[2][0]) / 2,
                     (r.vertices[0][1] + r.vertices[2][1]) / 2];
    return [c, r.vertices[i], r.vertices[(i + 1) % 4]];
}

function drawTile(
    tc: CanvasRenderingContext2D, cell: Cell, cx: number, cy: number,
    scale: number, dpr: number,
) {
    const r = upright(cell.thick);
    const at = (p: Vec2): [number, number] => [cx + p[0] * scale, cy - p[1] * scale];
    const trace = (pts: readonly Vec2[]) => {
        tc.beginPath();
        pts.forEach((p, i) => {
            const [x, y] = at(p);
            if (i === 0) tc.moveTo(x, y); else tc.lineTo(x, y);
        });
        tc.closePath();
    };

    // The ground, which the pentagons sit on.
    trace(r.vertices);
    tc.fillStyle = bare() ? PAPER : pal(P1_STAR);
    tc.fill();

    // THE DECORATION, quadrant by quadrant. A quadrant takes reading 2 when
    // the cell's swap names it, and reading 0 otherwise; `none` is the
    // ordinary tile, every quadrant from one reading.
    if (show.pentagons) {
        for (let q = 0; q < 4; q++) {
            const other = cell.swap === "02" ? (q === 0 || q === 2)
                : cell.swap === "13" ? (q === 1 || q === 3) : false;
            const ext: 0 | 2 = other ? 2 : 0;
            const p = rhombPentagons(r, 1, 4, ext);
            tc.save();
            trace(quadrant(r, q));
            tc.clip();
            paintPentagons(tc, p, trace, dpr);
            tc.restore();
        }
    }

    // The seam: where the paper was cut, and the only place the figure can
    // disagree with itself.
    if (show.seam && cell.swap !== "none") {
        tc.strokeStyle = SEAM;
        tc.lineWidth = dpr;
        tc.setLineDash([3 * dpr, 3 * dpr]);
        for (const [a, b] of [[0, 2], [1, 3]] as const) {
            const p = at(r.vertices[a]), q = at(r.vertices[b]);
            tc.beginPath();
            tc.moveTo(p[0], p[1]);
            tc.lineTo(q[0], q[1]);
            tc.stroke();
        }
        tc.setLineDash([]);
    }

    trace(r.vertices);
    tc.strokeStyle = EDGE;
    tc.lineWidth = 2 * dpr;
    tc.stroke();

    // THE ARROWS. Each edge takes the reading of the quadrant it lies in —
    // edge i runs from corner i to corner i+1, which is quadrant i — so a
    // defect tile's four edges are a mix, which is the whole point of it.
    if (show.arrows) {
        for (let i = 0; i < 4; i++) {
            const other = cell.swap === "02" ? (i === 0 || i === 2)
                : cell.swap === "13" ? (i === 1 || i === 3) : false;
            const arrows = rhombArrows({} as never, r, 1, 4, other ? 2 : 0);
            const a = arrows[i];
            if (a) chevron(tc, at([a.x, a.y]), [a.dx, -a.dy], a.double, scale, dpr);
        }
    }
}

/**
 * The pentagons of one reading, filled and OUTLINED — §30.6e. Jake,
 * 2026-12-19: *"I would also prefer outlines on the inner boundaries."* The
 * fills are three flat colors and two of them meet along an edge no stroke
 * marked, so where one pentagon ended and the next began was a guess.
 *
 * Shared by the four-tile figure and the catalog's panels, which is the
 * other half of what he asked for: *"The pentaplex tile […] in the entry
 * examples does not follow the T,T′,t,t′ in your illustration."* Now there
 * is one routine, so it cannot drift again.
 */
function paintPentagons(
    tc: CanvasRenderingContext2D,
    p: { yellow: Vec2[] | null; orange: Vec2[][] },
    // Both figures have their own `trace`, in their own coordinates; all this
    // needs is something that will path a polygon.
    trace: (pts: readonly Vec2[]) => void,
    dpr: number,
) {
    tc.lineWidth = 0.9 * dpr;
    tc.strokeStyle = innerInk();
    const paint = (poly: readonly Vec2[], kind: "Pe1" | "Pe3") => {
        trace(poly);
        if (!bare()) {
            tc.fillStyle = pal(P1_FILL[kind]);
            tc.fill();
        }
        tc.stroke();
    };
    for (const o of p.orange) paint(o, "Pe1");
    if (p.yellow) paint(p.yellow, "Pe3");
}

/** One or two chevrons at an edge's midpoint, pointing along (dx, dy). */
function chevron(
    tc: CanvasRenderingContext2D, at: [number, number],
    dir: [number, number], double: boolean, scale: number, dpr: number,
) {
    const size = scale * 0.17;
    const [dx, dy] = dir;
    const nx = -dy, ny = dx;
    tc.strokeStyle = double ? DOUBLE : SINGLE;
    tc.lineWidth = 2 * dpr;
    tc.lineCap = "round";
    const marks = double ? [-0.42, 0.18] : [-0.12];
    for (const t of marks) {
        const ox = at[0] + dx * size * t, oy = at[1] + dy * size * t;
        tc.beginPath();
        tc.moveTo(ox - dx * size * 0.5 + nx * size * 0.42,
                  oy - dy * size * 0.5 + ny * size * 0.42);
        tc.lineTo(ox + dx * size * 0.5, oy + dy * size * 0.5);
        tc.lineTo(ox - dx * size * 0.5 - nx * size * 0.42,
                  oy - dy * size * 0.5 - ny * size * 0.42);
        tc.stroke();
    }
}

/**
 * THE NON-PENROSE VERTICES, down the right — Jake, 2026-12-18: *"Highlight
 * non penrose vertices with their letter and index coded stripe (Yellow, b,
 * r, p, o). On defect page right."*
 *
 * Sixteen vertex environments exist at n = 5 and a Penrose patch shows seven
 * of them; the other NINE are what a generalized tiling adds, and they are
 * the ones to look for when a hexagon flips off the class. Each is drawn as
 * its letter over a stripe in the five index colors — 1 yellow, 2 blue,
 * 3 red, 4 purple, 5 orange, `view/pool.ts`'s own — because the fifth level
 * is exactly what opens off the class and the stripe is where it shows.
 */
function buildVertexKey() {
    const host = document.getElementById("df-vertices");
    if (!host) return;
    host.innerHTML = "";
    const rows: [string, string][] = Object.entries(VE_CODE)
        .filter(([, code]) => !PENROSE_CODES.includes(code));
    for (const [word, code] of rows) {
        const row = document.createElement("div");
        row.className = "df-ve";
        const ball = document.createElement("span");
        ball.className = "df-ball";
        ball.textContent = code;
        // The stripe: the five index colors, in order, across the ball's face.
        ball.style.background = "linear-gradient(90deg, "
            + [1, 2, 3, 4, 5].map((i) => POOL[i].body).join(", ") + ")";
        const name = document.createElement("span");
        name.className = "df-ve-word";
        name.textContent = word;
        row.append(ball, name);
        host.appendChild(row);
    }
    const note = document.createElement("div");
    note.className = "df-ve-note";
    note.textContent = `${rows.length} of the sixteen — the seven a Penrose patch `
        + "shows are not here.";
    host.appendChild(note);
    // And the stripe's own key: one swatch per index.
    const key = document.createElement("div");
    key.className = "df-ve-key";
    for (const i of [1, 2, 3, 4, 5]) {
        const sw = document.createElement("span");
        sw.className = "df-ve-swatch";
        sw.style.background = POOL[i].body;
        sw.textContent = String(i);
        key.appendChild(sw);
    }
    host.appendChild(key);
}

if (canvas) {
    buildVertexKey();
    for (const [id, key] of [["df-pentagons", "pentagons"], ["df-arrows", "arrows"],
                             ["df-seam", "seam"], ["df-labels", "labels"]] as const) {
        bind(id, key);
    }
    bindPalette("df-palette");
    if (legend) {
        legend.innerHTML = "";
        for (const [ink, text] of [[DOUBLE, "double — the two edges at the extreme corner"],
                                   [SINGLE, "single — the two at the corner opposite"],
                                   [SEAM, "the cut, on both diagonals"]] as const) {
            const row = document.createElement("span");
            row.className = "df-key";
            const sw = document.createElement("span");
            sw.className = "df-swatch";
            sw.style.background = ink;
            row.append(sw, document.createTextNode(text));
            legend.appendChild(row);
        }
    }
    // A ResizeObserver, not a window listener: the canvas is laid out by the
    // page and `pagecheck` runs this module against a DOM stub with no
    // `addEventListener` on the global — which is the whole point of that
    // check, and it caught this one.
    if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(() => draw()).observe(canvas);
    }
    document.addEventListener("pentagrid:theme", draw);
    draw();
}
void PHI;

// ── THE CATALOG ─────────────────────────────────────────────────────
//
// Penrose → general transitions, one hexagon at a time — PLAN §30.5d. Jake,
// 2026-12-18: *"Show me the hex and surrounding area. Keep the range modest.
// Show the before/singularity/and after. […] Note the class where it occurs.
// Lowest algebraic term Q(φ) if possible."*
//
// The scenario is his: start at the sun, move all five offsets together with
// Σγ floating, and land ON each singularity the symmetric ray meets — with
// the solver, since the roots are isolated and any step walks past them.
// Each entry draws one hexagon just before the flip, at it, and just after.

import { collectRhombs, makeDirections } from "../geometry/pentagrid.js";
import { nearestConcurrency, scanRegions } from "../geometry/regularity.js";
import { resolveConcurrency } from "../geometry/resolve.js";
import { vertexIndex } from "../geometry/roof.js";
import { vertexStars } from "../geometry/vertexenv.js";
import type { Pentagrid } from "../geometry/types.js";
import type { Resolution } from "../geometry/resolve.js";

const CAT_DIRS = makeDirections(true);
const RAY = [1, 1, 1, 1, 1].map((v) => v / Math.sqrt(5));
const SUN: number[] = [0.2, 0.2, 0.2, 0.2, 0.2];
/** How much plane the arrows are solved over, and how much is drawn. */
const SOLVE_R = 6, SHOW_R = 2.0, NUDGE = 2e-4;
const GRID_RECT = { xMin: -SOLVE_R, xMax: SOLVE_R, yMin: -SOLVE_R, yMax: SOLVE_R };
const vkey = (x: number, y: number) => `${x.toFixed(5)},${y.toFixed(5)}`;

interface Opt {
    kind: "Penrose" | "defect";
    arrows: ReturnType<typeof rhombArrows>;
    /**
     * Which reading each QUADRANT takes, 0 or 2 — the same four numbers the
     * arrows were built from. Carried so the panel can paint the tile's
     * pentaplex the way the four-tile figure does, quadrant by quadrant
     * (§30.6d): the decoration and the arrows are two readings of one choice,
     * and deriving it twice is how they come to disagree.
     */
    exts: (0 | 2)[];
}
interface Solved {
    rhombs: Rhomb[];
    opt: Opt[];                       // the chosen word, per tile
    level: Map<string, number>;       // the de Bruijn level at each vertex
    ambiguous: number;
    /** The index window the patch realized, which places the dressing. */
    lo: number;
    levels: number;
}

const same = (p: { double: boolean; dx: number; dy: number },
              q: { double: boolean; dx: number; dy: number }) =>
    p.double === q.double && Math.abs(p.dx - q.dx) < 1e-9 && Math.abs(p.dy - q.dy) < 1e-9;

/** The n-th singularity along the symmetric ray, and where it is in the GRID. */
function symmetricFlip(n: number) {
    let at = 0;
    let g = [...SUN];
    let where: { x: number; y: number } | null = null;
    for (let i = 0; i < n; i++) {
        const hit = nearestConcurrency({ n: 5, directions: CAT_DIRS, gamma: g } as Pentagrid,
                                       g, RAY, GRID_RECT, { lo: 1e-7, hi: 0.35 });
        if (!hit) break;
        at += hit.t;
        g = SUN.map((v, j) => v + at * RAY[j]);
        where = hit;
    }
    return { gamma: g, where };
}

/**
 * The hexagon that flip stands for.
 *
 * THE TWO PLANES: `nearestConcurrency` answers where three LINES meet, in the
 * grid; the tiles and the 2k-gon live in the DUAL, and `Resolution` carries
 * its own place there. They are eight units apart for the γ below, and
 * centering a picture on the wrong one draws ordinary tiling (PLAN §30.5b).
 */
function hexagonOf(gamma: number[], where: { x: number; y: number } | null): Resolution | null {
    if (!where) return null;
    const pg = { n: 5, directions: CAT_DIRS, gamma } as Pentagrid;
    const found = scanRegions(pg, GRID_RECT,
                              { candidate: 6, concurrentTol: 1e-7, scale: 60 });
    const here = found.concurrencies
        .find((c) => Math.hypot(c.x - where.x, c.y - where.y) < 1e-3);
    return here ? resolveConcurrency(pg, here) : null;
}

/** Arrow the patch with the four tiles, as §30.5b does. */
function solveArrows(gamma: number[], about: Vec2, drop?: (r: Rhomb) => boolean): Solved | null {
    const pg = { n: 5, directions: CAT_DIRS, gamma } as Pentagrid;
    let rhombs = collectRhombs(pg, {
        xMin: about[0] - SOLVE_R, xMax: about[0] + SOLVE_R,
        yMin: about[1] - SOLVE_R, yMax: about[1] + SOLVE_R,
    });
    if (drop) rhombs = rhombs.filter((r) => !drop(r));
    let lo = Infinity, hi = -Infinity;
    for (const r of rhombs) for (const t of r.kTuples) {
        const m = vertexIndex(t);
        if (m < lo) lo = m;
        if (m > hi) hi = m;
    }
    const levels = hi - lo + 1;
    const word = (r: Rhomb, pick: (i: number) => 0 | 2) =>
        [0, 1, 2, 3].map((i) => rhombArrows(pg, r, lo, levels, pick(i))[i]);
    const dom = rhombs.map((r) => {
        const e = extremeCorner(r, lo, levels);
        const opt = (kind: Opt["kind"], pick: (i: number) => 0 | 2): Opt =>
            ({ kind, arrows: word(r, pick), exts: [0, 1, 2, 3].map(pick) });
        const all: Opt[] = [
            opt("Penrose", () => 0),
            opt("Penrose", () => 2),
            opt("defect", (i) => (i === 0 || i === 2 ? 0 : 2)),
            opt("defect", (i) => (i === 0 || i === 2 ? 2 : 0)),
        ];
        return e === null ? all : [all[e === 0 ? 0 : 1]];
    });
    const ambiguous = dom.filter((d) => d.length > 1).length;
    // `lo` and `levels` go out with the answer: the pentaplex is placed by the
    // index window, and a panel that re-derived it would be drawing a
    // different patch's dressing.

    const owners = new Map<string, { idx: number; i: number }[]>();
    rhombs.forEach((r, idx) => {
        for (let i = 0; i < 4; i++) {
            const k = [vkey(...r.vertices[i] as [number, number]),
                       vkey(...r.vertices[(i + 1) % 4] as [number, number])].sort().join("|");
            if (!owners.has(k)) owners.set(k, []);
            owners.get(k)!.push({ idx, i });
        }
    });
    const pairs = [...owners.values()].filter((o) => o.length === 2);
    const queue = [...pairs];
    while (queue.length) {
        const [A, B] = queue.shift()!;
        for (const [X, Y] of [[A, B], [B, A]]) {
            const before = dom[X.idx].length;
            dom[X.idx] = dom[X.idx].filter((ox) =>
                dom[Y.idx].some((oy) => same(ox.arrows[X.i], oy.arrows[Y.i])));
            if (!dom[X.idx].length) return null;
            if (dom[X.idx].length < before) {
                for (const e of pairs) {
                    if (e[0].idx === X.idx || e[1].idx === X.idx) queue.push(e);
                }
            }
        }
    }
    const pick: number[] = dom.map((d) => (d.length === 1 ? 0 : -1));
    const nb: [number, number, number][][] = rhombs.map(() => []);
    for (const [A, B] of pairs) {
        nb[A.idx].push([A.i, B.idx, B.i]);
        nb[B.idx].push([B.i, A.idx, A.i]);
    }
    const fits = (i: number, c: number) => nb[i].every(([mine, other, theirs]) =>
        pick[other] < 0 || same(dom[i][c].arrows[mine], dom[other][pick[other]].arrows[theirs]));
    const open = rhombs.map((_, i) => i).filter((i) => dom[i].length > 1);
    const walk = (k: number): boolean => {
        if (k === open.length) return true;
        const i = open[k];
        for (let c = 0; c < dom[i].length; c++) {
            pick[i] = c;
            if (fits(i, c) && walk(k + 1)) return true;
        }
        pick[i] = -1;
        return false;
    };
    if (!walk(0)) return null;
    const level = new Map<string, number>();
    for (const r of rhombs) {
        for (let i = 0; i < 4; i++) {
            level.set(vkey(...r.vertices[i] as [number, number]),
                      vertexIndex(r.kTuples[i]) - lo + 1);
        }
    }
    return { rhombs, opt: dom.map((d, i) => d[pick[i]]), level, ambiguous, lo, levels };
}

/** What each panel shows, which the catalog's own switches drive. */
const catShow = { penta: true, arrows: true, seam: true, rhomb: true,
                  indexes: true, ves: true };

const TILE_FILL: Record<string, string> = {
    T: "#f4f1ea", t: "#fbfaf6", "T′": "#ffe2b8", "t′": "#ffeed6",
};

/** One panel: the tiles round a hexagon, at one γ. */
function drawPanel(
    cv: HTMLCanvasElement, st: Solved | null, center: Vec2,
    hexagon: readonly Vec2[] | null,
) {
    const dpr = globalThis.devicePixelRatio || 1;
    const side = Math.round((cv.clientWidth || 300) * dpr);
    cv.width = side;
    cv.height = side;
    cv.style.height = `${Math.round(side / dpr)}px`;
    const tc = cv.getContext("2d");
    if (!tc) return;
    tc.clearRect(0, 0, side, side);
    if (!st) {
        tc.fillStyle = "#b00";
        tc.font = `${13 * dpr}px system-ui, sans-serif`;
        tc.fillText("no consistent arrowing", 10 * dpr, 20 * dpr);
        return;
    }
    const S = side / (2 * SHOW_R);
    const X = (p: readonly number[]) => (p[0] - center[0]) * S + side / 2;
    const Y = (p: readonly number[]) => side / 2 - (p[1] - center[1]) * S;
    const near = (p: readonly number[]) => Math.abs(p[0] - center[0]) < SHOW_R + 1.3
        && Math.abs(p[1] - center[1]) < SHOW_R + 1.3;
    const trace = (pts: readonly (readonly number[])[]) => {
        tc.beginPath();
        pts.forEach((p, i) => {
            if (i === 0) tc.moveTo(X(p), Y(p)); else tc.lineTo(X(p), Y(p));
        });
        tc.closePath();
    };

    const shown: { r: Rhomb; o: Opt; name: string }[] = [];
    st.rhombs.forEach((r, i) => {
        const mid = [(r.vertices[0][0] + r.vertices[2][0]) / 2,
                     (r.vertices[0][1] + r.vertices[2][1]) / 2];
        if (!near(mid)) return;
        const o = st.opt[i];
        const name = (r.thick ? "T" : "t") + (o.kind === "defect" ? "′" : "");
        shown.push({ r, o, name });
        trace(r.vertices);
        // THE GROUND IS THE DRESSING'S — Jake, 2026-12-19: *"It is missing the
        // blue areas."* Quite: the panel kept its own cream-and-amber tinting
        // under the pentagons, so the tiles did not look like the four at the
        // top of the page, where everything no pentagon covers is P1_STAR's
        // blue. With the dressing off the tint is still what tells a defect
        // from a Penrose tile at a glance.
        tc.fillStyle = catShow.penta && !bare() ? pal(P1_STAR) : TILE_FILL[name];
        tc.fill();
        // THE PENTAPLEX, PAINTED IN — PLAN §30.6d. Jake, 2026-12-19: *"Show a
        // correctly oriented pentaplex T,t and defective tile T′, t′ painted
        // in the rhombs on the two entries."* Quadrant by quadrant, from the
        // same `exts` the arrows came out of, which is exactly how the four
        // tiles at the top of this page are drawn — so a tile in a panel and
        // the same tile in the figure are one picture, and a reader can match
        // them by eye.
        if (catShow.penta) {
            for (let q = 0; q < 4; q++) {
                const p = rhombPentagons(r, st.lo, st.levels, o.exts[q]);
                tc.save();
                trace(quadrant(r, q));
                tc.clip();
                paintPentagons(tc, p, trace, dpr);
                tc.restore();
            }
        }
        // THE CUT, on a defect — Jake, 2026-12-19: *"Put the cut checkbox on
        // entry too."* Both diagonals, dashed, on the tiles that take two
        // readings: the figure's own seam, which is where the paper was cut.
        if (catShow.seam && o.kind === "defect") {
            tc.strokeStyle = SEAM;
            tc.lineWidth = dpr;
            tc.setLineDash([3 * dpr, 3 * dpr]);
            for (const [u, w] of [[0, 2], [1, 3]] as const) {
                tc.beginPath();
                tc.moveTo(X(r.vertices[u]), Y(r.vertices[u]));
                tc.lineTo(X(r.vertices[w]), Y(r.vertices[w]));
                tc.stroke();
            }
            tc.setLineDash([]);
        }
        // *"and the rhomb outline deserve a checkbox (for entry)"* — with the
        // dressing on, the tile edges are one line too many if what you are
        // reading is the pentagons.
        if (catShow.rhomb) {
            trace(r.vertices);
            tc.strokeStyle = EDGE;
            tc.lineWidth = 1.4 * dpr;
            tc.stroke();
        }
        // Over a dressing the letter needs its own ground to be read on.
        if (catShow.penta) {
            tc.beginPath();
            tc.arc(X(mid), Y(mid), 8.5 * dpr, 0, 2 * Math.PI);
            tc.fillStyle = "rgba(255,255,255,0.82)";
            tc.fill();
        }
        tc.fillStyle = o.kind === "defect" ? "#b45309" : "#8a8a8a";
        tc.font = `${12 * dpr}px ui-monospace, Menlo, monospace`;
        tc.textAlign = "center";
        tc.fillText(name, X(mid), Y(mid) + 4 * dpr);
    });

    // THE SAME ARROWS AS THE FIGURE — Jake, 2026-12-19: *"Why you changed the
    // style on the arrows between diagram and entry is beyond me."* No reason
    // at all: the panel had grown its own chevron code with its own
    // proportions, so the two halves of one page drew one object two ways.
    // `chevron` is the figure's, and now it is both.
    if (catShow.arrows) {
        for (const { o } of shown) {
            for (const a of o.arrows) {
                chevron(tc, [X([a.x, a.y]), Y([a.x, a.y])], [a.dx, -a.dy],
                        a.double, S, dpr);
            }
        }
    }

    if (catShow.indexes || catShow.ves) {
        for (const [, star] of vertexStars(st.rhombs)) {
            const at = [star.x, star.y];
            if (!near(at)) continue;
            const lvl = st.level.get(vkey(star.x, star.y));
            if (catShow.indexes && lvl !== undefined) {
                const ball = POOL[lvl] ?? POOL[0];
                tc.beginPath();
                tc.arc(X(at), Y(at), 7 * dpr, 0, 2 * Math.PI);
                tc.fillStyle = ball.body;
                tc.fill();
                tc.strokeStyle = "#333";
                tc.lineWidth = 0.8 * dpr;
                tc.stroke();
                tc.fillStyle = "#fff";
                tc.font = `${9.5 * dpr}px ui-monospace, Menlo, monospace`;
                tc.textAlign = "center";
                tc.fillText(String(lvl), X(at), Y(at) + 3.4 * dpr);
            }
            if (catShow.ves && star.code && !PENROSE_CODES.includes(star.code)) {
                tc.fillStyle = "#0a7";
                tc.font = `700 ${12 * dpr}px ui-monospace, Menlo, monospace`;
                tc.textAlign = "center";
                tc.fillText(star.code, X(at), Y(at) - 11 * dpr);
            }
        }
    }

    if (hexagon) {
        trace(hexagon);
        tc.strokeStyle = SEAM;
        tc.lineWidth = 2.4 * dpr;
        tc.setLineDash([6 * dpr, 4 * dpr]);
        tc.stroke();
        tc.setLineDash([]);
    }
}

/** One catalog entry: a flip, its three panels, and what they hold. */
interface Entry {
    flip: number;
    title: string;
    note: string;
    panels: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
    state: { before: Solved | null; at: Solved | null; after: Solved | null;
             center: Vec2; hexagon: readonly Vec2[] | null } | null;
}
const entries: Entry[] = [];

function buildEntry(e: Entry) {
    const { gamma, where } = symmetricFlip(e.flip);
    const res = hexagonOf(gamma, where);
    if (!res) { e.state = null; return; }
    const center: Vec2 = [res.x, res.y];
    // The tiles the hexagon stands for: the superposed ones, dropped so the
    // middle panel shows what a singularity IS — one region, not three tiles.
    const inside = (r: Rhomb) => {
        const c = [(r.vertices[0][0] + r.vertices[2][0]) / 2,
                   (r.vertices[0][1] + r.vertices[2][1]) / 2];
        let sign = 0;
        for (let i = 0; i < res.outline.length; i++) {
            const a = res.outline[i], b = res.outline[(i + 1) % res.outline.length];
            const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
            if (Math.abs(cr) < 1e-9) continue;
            if (!sign) sign = Math.sign(cr);
            else if (Math.sign(cr) !== sign) return false;
        }
        return true;
    };
    e.state = {
        before: solveArrows(gamma.map((v) => v - NUDGE), center),
        at: solveArrows(gamma, center, inside),
        after: solveArrows(gamma.map((v) => v + NUDGE), center),
        center, hexagon: res.outline,
    };
    // what the hexagon holds, before and after
    const triple = (st: Solved | null) => {
        if (!st) return "—";
        return st.rhombs.map((r, i) => ({
            name: (r.thick ? "T" : "t") + (st.opt[i].kind === "defect" ? "′" : ""),
            d: Math.hypot((r.vertices[0][0] + r.vertices[2][0]) / 2 - center[0],
                          (r.vertices[0][1] + r.vertices[2][1]) / 2 - center[1]),
        })).sort((a, b) => a.d - b.d).slice(0, 3).map((x) => x.name).join(" ");
    };
    const sum = gamma.reduce((a, b) => a + b, 0);
    const cls = sum - Math.floor(sum);
    const data = document.getElementById(`df-cat-${e.flip}-data`);
    if (data) {
        const amb = (st: Solved | null) => st ? `${st.ambiguous}/${st.rhombs.length}` : "—";
        data.textContent = `class Σγ mod 1 = ${cls.toFixed(9)} · ${res.name} ${res.code}`
            + ` · families ${res.families.join("")}`
            + ` · the hexagon holds ${triple(e.state.before)} → ${triple(e.state.after)}`
            + ` · ambiguous tiles, radius ${SOLVE_R}: ${amb(e.state.before)} before,`
            + ` ${amb(e.state.after)} after`;
    }
}

function drawCatalog() {
    for (const e of entries) {
        if (!e.state) continue;
        const { before, at, after, center, hexagon } = e.state;
        drawPanel(e.panels[0], before, center, hexagon);
        drawPanel(e.panels[1], at, center, hexagon);
        drawPanel(e.panels[2], after, center, hexagon);
    }
}

function buildCatalog() {
    const host = document.getElementById("df-catalog");
    if (!host) return;
    const wanted: { flip: number; title: string; note: string }[] = [
        { flip: 5, title: "Entry 1 — class φ⁻² = (3 − √5)/2 = 0.381966",
          note: "The fifth singularity out of the sun, and the tidiest class of the "
              + "first eight. Two of the hexagon's three tiles come back NEW." },
        { flip: 1, title: "Entry 2 — class φ⁻⁶ = 9 − 4√5 = 0.055728",
          note: "The FIRST singularity out of the sun, and the smallest departure "
              + "from Penrose along this ray. Before the flip this patch shows only "
              + "FOUR index levels and not one tile is ambiguous — the arrow rule "
              + "still decides everything. Crossing it, the fifth level is in the "
              + "patch and 179 tiles lose their extreme at once: the window is the "
              + "whole patch's, so one vertex arriving at a new level changes what "
              + "every middle tile is allowed to be. CAUTION: the symmetric ray "
              + "flips the whole plane at once — 66 concurrencies in a ±6 window "
              + "at this instant — so what changes between these panels is not "
              + "one hexagon (PLAN §30.5e)." },
    ];
    for (const w of wanted) {
        const sec = document.createElement("section");
        sec.className = "df-entry";
        const h = document.createElement("h4");
        h.textContent = w.title;
        const note = document.createElement("p");
        note.className = "df-entry-note";
        note.textContent = w.note;
        const row = document.createElement("div");
        row.className = "df-row";
        const panels: HTMLCanvasElement[] = [];
        for (const label of ["before", "the singularity", "after"]) {
            const cell = document.createElement("figure");
            cell.className = "df-cell";
            const cv = document.createElement("canvas");
            const cap = document.createElement("figcaption");
            cap.textContent = label;
            cell.append(cv, cap);
            row.appendChild(cell);
            panels.push(cv);
        }
        const data = document.createElement("p");
        data.className = "df-entry-data";
        data.id = `df-cat-${w.flip}-data`;
        sec.append(h, note, row, data);
        host.appendChild(sec);
        const entry: Entry = { ...w, panels: panels as Entry["panels"], state: null };
        entries.push(entry);
        buildEntry(entry);
    }
    drawCatalog();
}

if (document.getElementById("df-catalog")) {
    for (const [id, key] of [["df-cat-penta", "penta"], ["df-cat-arrows", "arrows"],
                             ["df-cat-seam", "seam"], ["df-cat-rhomb", "rhomb"],
                             ["df-cat-indexes", "indexes"],
                             ["df-cat-ves", "ves"]] as const) {
        const box = document.getElementById(id) as HTMLInputElement | null;
        if (!box) continue;
        box.checked = catShow[key];
        box.addEventListener("change", () => { catShow[key] = box.checked; drawCatalog(); });
    }
    bindPalette("df-cat-palette");
    buildCatalog();
    if (typeof ResizeObserver !== "undefined" && entries[0]) {
        new ResizeObserver(() => drawCatalog()).observe(entries[0].panels[0]);
    }
}
