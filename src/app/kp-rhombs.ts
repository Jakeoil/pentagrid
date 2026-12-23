// kp-rhombs.html: the two rhombs that generalize Penrose — PLAN §30.5, the
// research case.
//
// THE NAME — Jake, 2026-12-21: *"We've been calling the new rhombs defects or
// defect. It is not a good name. I'm going to call the T′ and t′ kp-rhombs or
// KP rhombs collectively after Kléman and Pavlovitch."* So they are KP rhombs
// here and everywhere after this, and "defect" survives only where it names
// the thing a 1986 paper called one.
//
// [19] Pavlovitch, A. and Kléman, M. (1987), *Generalised 2D Penrose Tilings:
// Structural Properties*, J. Phys. A 20, 687 — the catalog this page checks
// itself against. They named the generalized vertex environments too: X, Y, Z
// and ST, with T, U and V in the same catalog.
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

import { rhombArrows, rhombPentagons, arrowPentagons, rhombDeflation, rhombKitesDarts,
         PENTA_R } from "../geometry/decor.js";
import { rhombAmmann } from "../geometry/ammann.js";
import { makeDirections } from "../geometry/pentagrid.js";
import { vertexStars } from "../geometry/vertexenv.js";
import { SOLVE_R, NUDGE, SUN, RAY, vkey, symmetricFlip, siteAt, solveArrows,
         allSites, crossingOf, qphi } from "../geometry/kp.js";
import type { Opt, Solved } from "../geometry/kp.js";
import { P1_FILL, P1_STAR } from "../geometry/clusters.js";
import { afterimage } from "../view/afterimage.js";
import { VE_CODE, PENROSE_CODES } from "../geometry/vertexenv.js";
import { POOL, drawIndexMark } from "../view/pool.js";
import { drawArrow, ARROW_SHAPE } from "../view/arrows.js";
import type { Rhomb, Vec2 } from "../geometry/types.js";

const PHI = (1 + Math.sqrt(5)) / 2;
/** How much plane each catalog panel DRAWS, about its hexagon. */
const SHOW_R = 2.0;
/**
 * How far an arrow's tip stops short of the vertex, as a fraction of an edge.
 * The tiling view computes it from the vertex mark's pixel radius; here the
 * marks are a fixed size against a fixed patch, so it is a constant — big
 * enough to clear a pool ball at either end.
 */
const ARROW_MARGIN = 0.17;
/**
 * Doubles and singles, in the tiling page's own inks — §30.19. They were the
 * black and pink of Jake's cut-outs until 2026-12-22; one page, one arrow, and
 * the arrow is the one moiré draws.
 */
const DOUBLE = ARROW_SHAPE.double.color;
const SINGLE = ARROW_SHAPE.single.color;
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

/**
 * Which quadrants take the second reading: {0,2} is SE/NW, {1,3} is NE/SW.
 *
 * BOTH KP rhombs use {1,3} as of 2026-12-21, so the two are drawn the way the
 * cut-outs lie: stand the rhomb on its long diagonal and the doubles start at
 * the RIGHT corner, one to the top and one to the bottom. {0,2} is the same
 * rhomb turned — the page used to draw T′ one way up and t′ the other, which
 * made two tiles look like two constructions.
 */
type Swap = "none" | "02" | "13";

interface Cell { title: string; note: string; thick: boolean; swap: Swap }

/**
 * The arrow word each one comes out with, measured from `rhombArrows` rather
 * than asserted: a Penrose tile pairs its doubles at a CORNER, and both
 * KP rhombs put them down one SIDE — which is what §30.5 records Socolar as
 * proposing, *"the green arrows are one side of the incline and red ones on
 * the other"*, and what Jake's cut-outs show.
 */
const CELLS: Cell[] = [
    { title: "T — thick, Penrose", note: "doubles into the 72° corner",
      thick: true, swap: "none" },
    { title: "T′ — thick KP rhomb", note: "quarters turned — doubles OUT of the 108°",
      thick: true, swap: "13" },
    { title: "t — thin, Penrose", note: "doubles into the 144° corner",
      thick: false, swap: "none" },
    { title: "t′ — thin KP rhomb", note: "quarters turned — doubles OUT of the 36°",
      thick: false, swap: "13" },
];

const canvas = document.getElementById("df-view") as HTMLCanvasElement | null;
const legend = document.getElementById("df-legend");
/**
 * WHICH DECORATION the four rhombs wear — PLAN §30.14. Jake, 2026-12-21: *"Add
 * penrose decoration: curve. make where pentaplex is a dropdown with none,
 * pentaplex, curve."*
 *
 * `curve` is the matching-curve marking the tiling page draws under
 * `curves` — a dark sector at the corner the doubles meet and a blue band or
 * sector at the opposite one — and it has the same two readings the pentaplex
 * does, so the cut construction carries straight over to it.
 */
type Figure = "none" | "pentaplex" | "curve" | "nextgen" | "kites" | "ammann";
/**
 * THE FIGURES THE DROPDOWN OFFERS — PLAN §30.29. Jake, 2026-12-23: *"The four
 * figures in cp rhombs: Update with the new dressings and default (see below):
 * next-gen, kites, ammann."*
 *
 * The same five the tiling view dresses a KP rhomb with, so a reader comparing
 * this page against moiré is comparing the same figures. Every one of them is
 * placed by an extreme corner, which is the whole reason the cut applies: the
 * quarter takes its figure from its own reading.
 */
const FIGURES: readonly Figure[] = ["none", "pentaplex", "curve", "nextgen", "kites", "ammann"];

const show = { figure: "pentaplex" as Figure, arrows: true, seam: true, labels: true,
               dot: true };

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
/**
 * WHICH DECORATION the KP rhombs wear — PLAN §30.8. Jake, 2026-12-20: *"can
 * you make an alternative off-penrose tile for pentaplex. One that will place
 * the T′ and t′ tiles."*
 *
 * - **cut** — the construction itself, and the DEFAULT since 2026-12-21: the
 *   rhomb cut on both diagonals, each swapped quarter taken from the opposite
 *   corner and turned through 180°, pentagons broken across the seams. It is
 *   what Jake's cut-outs are, and this page's first job is to show them.
 * - **arrow** builds the figure from the tile's own arrows instead, by the rule
 *   the Penrose decoration already obeys: a Pe1 on every single edge, 1/φ² from
 *   the vertex its arrow points at, and nothing on a double. It reproduces the
 *   Penrose figure exactly and makes every shared edge agree (§30.8) — the
 *   improvement, one click away, not the thing being documented.
 */
const decor = { which: "cut" as "arrow" | "cut" };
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

type ShowFlag = "arrows" | "seam" | "labels" | "dot";
function bind(id: string, key: ShowFlag) {
    const box = document.getElementById(id) as HTMLInputElement | null;
    if (!box) return;
    box.checked = show[key];
    box.addEventListener("change", () => { show[key] = box.checked; draw(); });
}

/** The figure dropdown: any of `FIGURES` (§30.14, §30.29). */
function bindFigure(id: string, read: () => Figure, write: (f: Figure) => void,
                    after: () => void) {
    const box = document.getElementById(id) as HTMLSelectElement | null;
    if (!box) return;
    box.value = read();
    box.addEventListener("change", () => {
        const v = FIGURES.find((f) => f === box.value) ?? "pentaplex";
        write(v);
        after();
    });
}

/**
 * The palette switch, in BOTH switch rows — one state, two boxes. The figure
 * at the top and the catalog at the bottom are the same tiles, and a reader
 * looking at either should not have to scroll to the other to change the
 * scheme. Each box writes the state, syncs its twin and redraws the page.
 */
const decorBoxes: HTMLSelectElement[] = [];
function bindDecor(id: string) {
    const box = document.getElementById(id) as HTMLSelectElement | null;
    if (!box) return;
    box.value = decor.which;
    decorBoxes.push(box);
    box.addEventListener("change", () => {
        decor.which = box.value === "cut" ? "cut" : "arrow";
        for (const b of decorBoxes) b.value = decor.which;
        draw();
        drawCatalog();
    });
}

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

/**
 * THE AR DOT — PLAN §30.20. Jake, 2026-12-22: *"Penrose (T,t) has a dot on the
 * inside corner where two green (double) arrows converge (point). KP(T′ t′)
 * has a hollow dot on the inside corner where two green (double) arrows
 * diverge. At their tails."*
 *
 * One mark that names the rhomb: the doubles always share a corner, and which
 * corner they share and which way they run is the whole difference between a
 * Penrose rhomb and a KP one (§30.13). Filled where they converge, hollow
 * where they diverge, and inside the tile either way.
 *
 * Null when the two doubles do not share a corner at all — which no reading of
 * these four produces, but a word from somewhere else might.
 */
function arDot(r: Rhomb, arrows: ReturnType<typeof rhombArrows>, ballR = 0):
        { x: number; y: number; hollow: boolean } | null {
    const dbl = [0, 1, 2, 3].filter((i) => arrows[i]?.double);
    if (dbl.length !== 2) return null;
    const c = [0, 1, 2, 3].find((v) => dbl.every((i) => i === v || (i + 1) % 4 === v));
    if (c === undefined) return null;
    // Into the corner, or out of it? One arrow answers for both: the solver
    // never gives a word where the two disagree.
    const i = dbl[0];
    const A = r.vertices[i], B = r.vertices[(i + 1) % 4];
    const toB = arrows[i].dx * (B[0] - A[0]) + arrows[i].dy * (B[1] - A[1]) > 0;
    const head = toB ? (i + 1) % 4 : i;
    const C = r.vertices[c];
    // Along the corner's bisector, far enough in to clear both shafts at the
    // sharpest corner there is (36°, where the edge is 0.10 off the bisector
    // against the 0.028 the shaft takes).
    const arms = [(c + 1) % 4, (c + 3) % 4].map((k) => {
        const dx = r.vertices[k][0] - C[0], dy = r.vertices[k][1] - C[1];
        const L = Math.hypot(dx, dy) || 1;
        return [dx / L, dy / L] as Vec2;
    });
    let bx = arms[0][0] + arms[1][0], by = arms[0][1] + arms[1][1];
    const bl = Math.hypot(bx, by) || 1;
    bx /= bl; by /= bl;
    // AS CLOSE TO THE CORNER AS IT CAN GET — §30.20a. Jake, 2026-12-22: *"the
    // dot should lay as close as possible to the corner while staying within
    // the edges of it's tile. ideally it should lay almost tangent to the
    // vertix pool ball. The solid dot of t is particularly badly placed,
    // almost in the center."*
    //
    // Two bounds, and the answer is whichever is further out:
    //
    // - **the edges.** A disc of radius R on the bisector of a corner of angle
    //   θ is inside the tile when its center is R / sin(θ/2) along it. That is
    //   0.06 of an edge at the thin's 144° corner and 0.18 at a 36° one, which
    //   is why one fixed distance could not serve both: 0.3 put the thin's dot
    //   halfway to the middle of the tile.
    // - **the ball.** Where a vertex carries a mark, the dot sits just off it
    //   rather than under it: `ballR` is that mark's radius in tile units, and
    //   the two touch.
    const cosT = arms[0][0] * arms[1][0] + arms[0][1] * arms[1][1];
    const halfT = Math.acos(Math.max(-1, Math.min(1, cosT))) / 2;
    const clear = AR_DOT_R / Math.max(1e-6, Math.sin(halfT));
    const d = Math.max(clear, ballR + AR_DOT_R) + AR_DOT_GAP;
    return { x: C[0] + d * bx, y: C[1] + d * by, hollow: head !== c };
}

/** How big the dot is, and the air it keeps, in edges. */
const AR_DOT_R = 0.055, AR_DOT_GAP = 0.012;

/** One AR dot, at a screen point. */
function paintArDot(
    tc: CanvasRenderingContext2D, at: [number, number], hollow: boolean,
    scale: number, dpr: number,
) {
    tc.beginPath();
    tc.arc(at[0], at[1], AR_DOT_R * scale, 0, 2 * Math.PI);
    if (hollow) {
        // The hollow one is a ring, and it is drawn on the tile's own ground:
        // a white middle would be a hole in whatever dressing is under it.
        tc.strokeStyle = DOUBLE;
        tc.lineWidth = Math.max(1.4 * dpr, AR_DOT_R * scale * 0.42);
        tc.stroke();
    } else {
        tc.fillStyle = DOUBLE;
        tc.fill();
    }
}

/** A cell's arrow word: each edge from the reading its own quadrant takes. */
function cellArrows(r: Rhomb, cell: Cell) {
    return [0, 1, 2, 3].map((i) => {
        const other = cell.swap === "02" ? (i === 0 || i === 2)
            : cell.swap === "13" ? (i === 1 || i === 3) : false;
        return rhombArrows({} as never, r, 1, 4, other ? 2 : 0)[i];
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
    const at = (p: readonly number[]): [number, number] =>
        [cx + p[0] * scale, cy - p[1] * scale];
    const trace = (pts: readonly (readonly number[])[]) => {
        tc.beginPath();
        pts.forEach((p, i) => {
            const [x, y] = at(p);
            if (i === 0) tc.moveTo(x, y); else tc.lineTo(x, y);
        });
        tc.closePath();
    };

    // The ground the figure sits on: the pentaplex's own blue, the curve
    // marking's near-white, or paper when nothing is painted.
    trace(r.vertices);
    tc.fillStyle = figureGround(show.figure);
    tc.fill();

    // THE DECORATION, quadrant by quadrant. A quadrant takes reading 2 when
    // the cell's swap names it, and reading 0 otherwise; `none` is the
    // ordinary tile, every quadrant from one reading.
    if (show.figure === "pentaplex" && decor.which === "arrow") {
        // ONE FIGURE, from the four arrows — and clipped to the tile, which is
        // where a figure that crosses a double edge gets cut (§30.8).
        tc.save();
        trace(r.vertices);
        tc.clip();
        paintPentagons(tc, arrowPentagons(r, cellArrows(r, cell)), trace, dpr);
        tc.restore();
    } else if (show.figure !== "none") {
        // THE CUT, quadrant by quadrant: a quadrant takes reading 2 when the
        // cell's swap names it and reading 0 otherwise, and the quarters that
        // move get there by a 180° turn, which is what the other reading is.
        // The curve marking takes the same two readings as the pentaplex, so
        // one loop draws either (§30.14).
        for (let q = 0; q < 4; q++) {
            const other = cell.swap === "02" ? (q === 0 || q === 2)
                : cell.swap === "13" ? (q === 1 || q === 3) : false;
            const ext: 0 | 2 = other ? 2 : 0;
            tc.save();
            trace(quadrant(r, q));
            tc.clip();
            paintFigure(tc, show.figure, r, ext, 1, 4, trace, at, dpr);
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
    // KP rhomb's four edges are a mix, which is the whole point of it.
    if (show.arrows) {
        // THE TILING PAGE'S OWN ARROW — PLAN §30.19. Jake, 2026-12-22: *"use
        // colored arrows […] follow the standard used in moire."* Green for a
        // double, red for a single, filled rather than stroked, and from
        // `view/arrows.ts` so the two pages cannot drift apart again.
        for (let i = 0; i < 4; i++) {
            const a = cellArrows(r, cell)[i];
            if (!a) continue;
            const half = 0.5 - ARROW_MARGIN;
            drawArrow(tc, at([a.x - a.dx * half, a.y - a.dy * half]),
                      at([a.x + a.dx * half, a.y + a.dy * half]),
                      a.double, scale);
        }
    }
    if (show.dot) {
        const d = arDot(r, cellArrows(r, cell));
        if (d) paintArDot(tc, at([d.x, d.y]), d.hollow, scale, dpr);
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

/**
 * The three dressings §30.29 added, read off the tiling page's own drawers —
 * `drawNextGenFace`, `drawKitesFace` and `drawAmmann`. Each is placed by the
 * extreme corner, so each takes a reading and the cut applies to it quarter by
 * quarter exactly as it does to the pentaplex.
 *
 * The page draws FACE AND EDGE together where the view keeps them on separate
 * switches: one tile two inches across is not a place to read a face without
 * its boundaries, and Jake asked for the inner outlines from the start.
 */
const NEXTGEN_THICK = "#f7d058", NEXTGEN_THIN = "#b6b6b6";
const KITE = "#dfe9f3", DART = "#8fa8c2";
const AMMANN_RED = "#d40000";
/**
 * A grid for `rhombAmmann` to name chord families against. The four-rhomb
 * figure's tiles are abstract — an upright rhomb at the origin, no K-tuple —
 * so there is no patch to ask; the family is not drawn on this page anyway,
 * only the chords, so any set of five directions answers it.
 */
const AMMANN_PG = { n: 5, directions: makeDirections(true), gamma: [0.2, 0.2, 0.2, 0.2, 0.2] };

/**
 * The ground a figure stands on — §30.29. Each dressing lays its own: the
 * pentaplex's P1 blue, the curves' near-white, the deflation's gold (the thick
 * halves ARE the ground, the gray thin halves are painted over it), the kites'
 * light kite, and paper for the ammann bars, which are lines over nothing.
 */
function figureGround(f: Figure): string {
    if (bare() || f === "none" || f === "ammann") return PAPER;
    return pal(f === "curve" ? CURVE_FACE
        : f === "nextgen" ? NEXTGEN_THICK
        : f === "kites" ? KITE : P1_STAR);
}

/** One reading of one figure, inside whatever path the caller has clipped. */
function paintFigure(
    tc: CanvasRenderingContext2D, f: Figure, r: Rhomb, ext: 0 | 2,
    lo: number, levels: number, trace: Trace, at: At, dpr: number,
) {
    if (f === "curve") paintCurve(tc, r, ext, trace, dpr);
    else if (f === "nextgen") paintDeflation(tc, r, ext, trace, at, dpr);
    else if (f === "kites") paintKites(tc, r, ext, trace, at, dpr);
    else if (f === "ammann") paintAmmann(tc, r, ext, trace, at, dpr);
    else paintPentagons(tc, rhombPentagons(r, lo, levels, ext), trace, dpr);
}

/** Where a point lands on a panel, in device pixels. */
type At = (p: readonly number[]) => [number, number];
/** One polygon traced into the current path. */
type Trace = (pts: readonly (readonly number[])[]) => void;

function paintDeflation(
    tc: CanvasRenderingContext2D, r: Rhomb, ext: 0 | 2, trace: Trace, at: At, dpr: number,
) {
    const { gray, edges } = rhombDeflation(r, 1, 4, ext);
    for (const poly of gray) {
        trace(poly);
        if (!bare()) {
            tc.fillStyle = pal(NEXTGEN_THIN);
            tc.fill();
        }
    }
    strokeSegments(tc, edges, at, innerInk(), 0.9 * dpr);
}

function paintKites(
    tc: CanvasRenderingContext2D, r: Rhomb, ext: 0 | 2, trace: Trace, at: At, dpr: number,
) {
    const { darts, edges } = rhombKitesDarts(r, 1, 4, ext);
    for (const poly of darts) {
        trace(poly);
        if (!bare()) {
            tc.fillStyle = pal(DART);
            tc.fill();
        }
    }
    strokeSegments(tc, edges, at, innerInk(), 0.9 * dpr);
}

function paintAmmann(
    tc: CanvasRenderingContext2D, r: Rhomb, ext: 0 | 2, _trace: Trace, at: At, dpr: number,
) {
    const bars = rhombAmmann(AMMANN_PG, r, 1, 4, ext).map((c) => [c.a, c.b] as [Vec2, Vec2]);
    strokeSegments(tc, bars, at, bare() ? innerInk() : pal(AMMANN_RED), 1.2 * dpr);
}

/** A set of segments as one stroked path. */
function strokeSegments(
    tc: CanvasRenderingContext2D, segs: readonly (readonly [Vec2, Vec2])[],
    at: At, style: string, width: number,
) {
    if (!segs.length) return;
    tc.strokeStyle = style;
    tc.lineWidth = width;
    tc.beginPath();
    for (const [a, b] of segs) {
        const p = at(a), q = at(b);
        tc.moveTo(p[0], p[1]);
        tc.lineTo(q[0], q[1]);
    }
    tc.stroke();
}

/** Curve colors, read from the tiling page's own `drawCurves`. */
const CURVE_FACE = "#f2f2f2", CURVE_DARK = "#1a203b", CURVE_BLUE = "#47589c";

/**
 * A sector of a rhomb's corner, as a polygon — the shape `drawCurves` fills.
 * `rIn` 0 is a solid wedge; otherwise it is a band between the two radii.
 */
function sectorPoly(r: Rhomb, c: number, rIn: number, rOut: number): Vec2[] {
    const V = r.vertices;
    const C = V[c], A = V[(c + 1) % 4], B = V[(c + 3) % 4];
    const a0 = Math.atan2(A[1] - C[1], A[0] - C[0]);
    const a1 = Math.atan2(B[1] - C[1], B[0] - C[0]);
    let d = a1 - a0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const N = 24;
    const out: Vec2[] = [];
    for (let i = 0; i <= N; i++) {
        const t = a0 + d * i / N;
        out.push([C[0] + rOut * Math.cos(t), C[1] + rOut * Math.sin(t)]);
    }
    if (rIn > 0) {
        for (let i = N; i >= 0; i--) {
            const t = a0 + d * i / N;
            out.push([C[0] + rIn * Math.cos(t), C[1] + rIn * Math.sin(t)]);
        }
    } else {
        out.push([C[0], C[1]]);
    }
    return out;
}

/**
 * THE CURVE MARKING of one reading — §30.14. The dark sector sits at the
 * corner the double arrows meet (the index extreme) and the blue at the
 * opposite one: a band of radii 0.75..1 on a thick, a sector of 0.25 on a
 * thin. Read off the tiling page's `drawCurves`, which read it off Wikipedia's
 * SVG and tested it on 781 shared edges.
 *
 * Only the CUT construction is given a curve — Jake: *"You only have to
 * implement 'quadrant cut'"* — so this takes a reading, the way the pentaplex
 * does, and the caller clips it to one quarter.
 */
function paintCurve(
    tc: CanvasRenderingContext2D, r: Rhomb, ext: 0 | 2,
    trace: (pts: readonly Vec2[]) => void, dpr: number,
) {
    const Y = ext === 0 ? 2 : 0;
    const parts: [Vec2[], string][] = [
        [sectorPoly(r, ext, 0, 0.25), CURVE_DARK],
        [r.thick ? sectorPoly(r, Y, 0.75, 1) : sectorPoly(r, Y, 0, 0.25), CURVE_BLUE],
    ];
    tc.lineWidth = 0.9 * dpr;
    tc.strokeStyle = innerInk();
    for (const [poly, color] of parts) {
        trace(poly);
        if (!bare()) {
            tc.fillStyle = pal(color);
            tc.fill();
        }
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
    for (const [id, key] of [["df-arrows", "arrows"], ["df-dot", "dot"],
                             ["df-seam", "seam"], ["df-labels", "labels"]] as const) {
        bind(id, key);
    }
    bindFigure("df-figure", () => show.figure, (f) => { show.figure = f; }, draw);
    bindPalette("df-palette");
    bindDecor("df-decor");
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

/** What each panel shows, which the catalog's own switches drive. */
const catShow = { figure: "pentaplex" as Figure, arrows: true, seam: true, rhomb: true,
                  indexes: true, ves: true, changed: true, dot: true };

const TILE_FILL: Record<string, string> = {
    T: "#f4f1ea", t: "#fbfaf6", "T′": "#ffe2b8", "t′": "#ffeed6",
};

/** One panel: the tiles round a hexagon, at one γ. */
function drawPanel(
    cv: HTMLCanvasElement, st: Solved | null, center: Vec2,
    hexagon: readonly Vec2[] | null,
    others: (readonly Vec2[])[] = [],
    changed: Set<string> | null = null,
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
        const name = (r.thick ? "T" : "t") + (o.kind === "KP" ? "′" : "");
        shown.push({ r, o, name });
        trace(r.vertices);
        // THE GROUND IS THE DRESSING'S — Jake, 2026-12-19: *"It is missing the
        // blue areas."* Quite: the panel kept its own cream-and-amber tinting
        // under the pentagons, so the tiles did not look like the four at the
        // top of the page, where everything no pentagon covers is P1_STAR's
        // blue. With the dressing off the tint is still what tells a KP rhomb
        // from a Penrose tile at a glance.
        // With the dressing off — or no palette painting — the panel's own
        // cream-and-amber tint is what tells a KP rhomb from a Penrose tile at
        // a glance, so that is what it falls back to.
        tc.fillStyle = catShow.figure === "none" || bare()
            ? TILE_FILL[name] : figureGround(catShow.figure);
        tc.fill();
        // THE PENTAPLEX, PAINTED IN — PLAN §30.6d. Jake, 2026-12-19: *"Show a
        // correctly oriented pentaplex T,t and defective tile T′, t′ painted
        // in the rhombs on the two entries."* Quadrant by quadrant, from the
        // same `exts` the arrows came out of, which is exactly how the four
        // tiles at the top of this page are drawn — so a tile in a panel and
        // the same tile in the figure are one picture, and a reader can match
        // them by eye.
        if (catShow.figure === "pentaplex" && decor.which === "arrow") {
            tc.save();
            trace(r.vertices);
            tc.clip();
            paintPentagons(tc, arrowPentagons(r, o.arrows), trace, dpr);
            tc.restore();
        } else if (catShow.figure !== "none") {
            for (let q = 0; q < 4; q++) {
                tc.save();
                trace(quadrant(r, q));
                tc.clip();
                paintFigure(tc, catShow.figure, r, o.exts[q], st.lo, st.levels,
                            trace, (pt) => [X(pt), Y(pt)], dpr);
                tc.restore();
            }
        }
        // THE CUT, on a KP rhomb — Jake, 2026-12-19: *"Put the cut checkbox on
        // entry too."* Both diagonals, dashed, on the tiles that take two
        // readings: the figure's own seam, which is where the paper was cut.
        if (catShow.seam && o.kind === "KP") {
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
        // A RING ON WHAT CHANGED — the third panel's own marking, so the claim
        // can be checked by eye against the dashed K-gons (§30.9).
        if (changed && changed.has(crossingOf(r))) {
            tc.beginPath();
            tc.arc(X(mid), Y(mid), 11 * dpr, 0, 2 * Math.PI);
            tc.strokeStyle = "#0a7";
            tc.lineWidth = 1.8 * dpr;
            tc.stroke();
        }
        // Over a dressing the letter needs its own ground to be read on.
        // THE LETTER ONLY WHEN NOTHING ELSE NAMES THE TILE — §30.19b and
        // §30.20a. Jake: *"You shouldn't put the T t T′ t′ labels up when a
        // decoration is shown"*, and then *"when the dot is showing, the T t
        // T′ t label doesn't have to show. It defines the tile."* Both true: a
        // dressed tile says which it is by its figure, and a dotted one says
        // it by the dot — filled or hollow, at the corner the doubles share.
        if (catShow.figure === "none" && !catShow.dot) {
            tc.fillStyle = o.kind === "KP" ? "#b45309" : "#8a8a8a";
            tc.font = `${12 * dpr}px ui-monospace, Menlo, monospace`;
            tc.textAlign = "center";
            tc.fillText(name, X(mid), Y(mid) + 4 * dpr);
        }
    });

    // THE SAME ARROWS AS THE FIGURE — Jake, 2026-12-19: *"Why you changed the
    // style on the arrows between diagram and entry is beyond me."* No reason
    // at all: the panel had grown its own chevron code with its own
    // proportions, so the two halves of one page drew one object two ways.
    // `chevron` is the figure's, and now it is both.
    if (catShow.arrows) {
        // ONCE PER EDGE — §30.19a. Every interior edge belongs to two tiles and
        // each was drawing its own copy: 212 arrows over 123 edges, 89 of them
        // stacked. The copies agree (the solver's whole job), so the picture
        // was the same picture drawn twice, with the overlap reading heavier
        // than a single arrow and the big double head heavier still.
        const done = new Set<string>();
        for (const { o } of shown) {
            for (const a of o.arrows) {
                const key = `${a.x.toFixed(5)},${a.y.toFixed(5)}`;
                if (done.has(key)) continue;
                done.add(key);
                const half = 0.5 - ARROW_MARGIN;
                const tail: [number, number] = [a.x - a.dx * half, a.y - a.dy * half];
                const tip: [number, number] = [a.x + a.dx * half, a.y + a.dy * half];
                drawArrow(tc, [X(tail), Y(tail)], [X(tip), Y(tip)], a.double, S);
            }
        }
    }

    if (catShow.dot) {
        // The marks are 9 device pixels; in tile units that is 9/S, and the
        // dot sits off the ball rather than under it (§30.20a).
        const ballR = catShow.indexes || catShow.ves ? 9 * dpr / S : 0;
        for (const { r, o } of shown) {
            const d = arDot(r, o.arrows, ballR);
            if (d) paintArDot(tc, [X([d.x, d.y]), Y([d.x, d.y])], d.hollow, S, dpr);
        }
    }

    if (catShow.indexes || catShow.ves) {
        for (const [, star] of vertexStars(st.rhombs)) {
            const at = [star.x, star.y];
            if (!near(at)) continue;
            const lvl = st.level.get(vkey(star.x, star.y));
            const kp = star.code && !PENROSE_CODES.includes(star.code) ? star.code : null;
            // THE TILING PAGE'S MARKS — §30.19: the pool ball for the index
            // and the same ball carrying the letter for a KP VE, both from
            // `view/pool.ts`, which is what moiré draws. The page used to
            // paint a flat disc and a green letter floating above the vertex.
            const R = 9 * dpr;
            tc.save();
            tc.font = `bold ${Math.round(R * 1.4)}px sans-serif`;
            tc.textAlign = "center";
            tc.textBaseline = "middle";
            tc.lineWidth = 1;
            if (catShow.ves && kp && lvl !== undefined) {
                if (kp === "*") tc.font = `bold ${Math.round(R * 2)}px sans-serif`;
                drawIndexMark(tc, X(at), Y(at), R, lvl, true, kp,
                              kp === "*" ? R * 0.42 : 0.5);
            } else if (catShow.indexes && lvl !== undefined) {
                drawIndexMark(tc, X(at), Y(at), R, lvl, true);
            }
            tc.restore();
        }
    }

    // THE OTHER K-GONS, first and fainter: they flip at the same instant, and
    // they are the answer to "why did a tile change out there" (§30.9).
    for (const poly of others) {
        trace(poly);
        tc.strokeStyle = "#9aa6b2";
        tc.lineWidth = 1.6 * dpr;
        tc.setLineDash([4 * dpr, 4 * dpr]);
        tc.stroke();
        tc.setLineDash([]);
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
    /**
     * Which K-gon of that singularity, by its distance from the origin in
     * tiling units — in the standard sector, since the other four fifths are
     * the same picture turned (§30.7). By radius rather than by rank, so
     * widening the scan cannot renumber the catalog.
     */
    at: number;
    /** `df-cat-<id>-data`, since one flip can carry several entries. */
    id: string;
    title: string;
    note: string;
    panels: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];
    state: {
        before: Solved | null; at: Solved | null; after: Solved | null;
        center: Vec2; hexagon: readonly Vec2[] | null;
        /** Every OTHER K-gon of this γ near enough to DRAW (§30.9). */
        others: (readonly Vec2[])[];
        /** And the center of every K-gon in the whole solved patch, to measure against. */
        kgons: Vec2[];
        /** The crossings whose reading differs between the first panel and the third. */
        changed: Set<string>;
    } | null;
}
const entries: Entry[] = [];

/**
 * How far the furthest CHANGED tile sits from the nearest K-gon — the number
 * Jake's question comes down to (§30.9). Measured over a radius-10 patch it is
 * 2.02 at every entry tried, where the tiles at large are a median 1.6 from one
 * and 18% of them further than 2.5.
 */
function farthest(st: NonNullable<Entry["state"]>): number {
    const after = st.after;
    if (!after || !st.changed.size) return 0;
    const kgons = st.kgons;
    let worst = 0;
    after.rhombs.forEach((r, i) => {
        void i;
        if (!st.changed.has(crossingOf(r))) return;
        const mx = (r.vertices[0][0] + r.vertices[2][0]) / 2;
        const my = (r.vertices[0][1] + r.vertices[2][1]) / 2;
        let best = Infinity;
        for (const [kx, ky] of kgons) best = Math.min(best, Math.hypot(mx - kx, my - ky));
        if (best < Infinity) worst = Math.max(worst, best);
    });
    return worst;
}

function buildEntry(e: Entry) {
    const { gamma } = symmetricFlip(e.flip);
    const site = siteAt(gamma, e.at);
    if (!site) { e.state = null; return; }
    const res = site.res;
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
    const before = solveArrows(gamma.map((v) => v - NUDGE), center);
    const after = solveArrows(gamma.map((v) => v + NUDGE), center);
    // WHAT CHANGED, by crossing — PLAN §30.9. Jake, 2026-12-20: *"I'm still
    // troubled by the fact that the third panel always shows tiles changed
    // _outside_ the singularity area."* The honest reply is to mark them, and
    // to draw the other K-gons that flipped at the same instant: measured, no
    // changed tile is further than 2.02 from one of them.
    const changed = new Set<string>();
    if (before && after) {
        const was = new Map(before.rhombs.map((r, i) => [crossingOf(r), before.opt[i].sig]));
        after.rhombs.forEach((r, i) => {
            const old = was.get(crossingOf(r));
            if (old !== undefined && old !== after.opt[i].sig) changed.add(crossingOf(r));
        });
    }
    // Two lists off one scan: the ones close enough to draw, and every one in
    // the patch the arrows were solved over, which is what the claim is about.
    //
    // A WIDE SCAN for the measurement: the patch is radius 10 about a center up
    // to fifteen units out, so the K-gons it can reach lie out past 25 — and a
    // K-gon the scan misses makes a changed tile look stranded when it is
    // sitting on one. Grid ±14 is dual ±35, which covers every entry here.
    const sites = allSites(gamma, 14);
    const others = sites
        .filter((o) => Math.hypot(o.x - center[0], o.y - center[1]) > 1e-6
                    && Math.hypot(o.x - center[0], o.y - center[1]) < SHOW_R + 2)
        .map((o) => o.outline);
    const kgons: Vec2[] = sites.map((o) => [o.x, o.y] as Vec2);
    e.state = {
        before,
        at: solveArrows(gamma, center, { drop: inside }),
        after,
        center, hexagon: res.outline, others, kgons, changed,
    };
    void vkey;
    // what the hexagon holds, before and after
    const triple = (st: Solved | null) => {
        if (!st) return "—";
        return st.rhombs.map((r, i) => ({
            name: (r.thick ? "T" : "t") + (st.opt[i].kind === "KP" ? "′" : ""),
            d: Math.hypot((r.vertices[0][0] + r.vertices[2][0]) / 2 - center[0],
                          (r.vertices[0][1] + r.vertices[2][1]) / 2 - center[1]),
        })).sort((a, b) => a.d - b.d).slice(0, 3).map((x) => x.name).join(" ");
    };
    const sum = gamma.reduce((a, b) => a + b, 0);
    const cls = sum - Math.floor(sum);
    const data = document.getElementById(`df-cat-${e.id}-data`);
    if (data) {
        const amb = (st: Solved | null) => st ? `${st.ambiguous}/${st.rhombs.length}` : "—";
        const lev = (st: Solved | null) => st ? String(st.levels) : "—";
        // THE CLASS IN Q(φ) — §30.21. Jake: *"Put class in terms of phi (not
        // sqrt 5) when possible. Use (a + bφ)/q (plus the decimal value of
        // course)."* Every class the symmetric ray lands on is in Z[φ], and
        // two integers say it where nine decimals only describe it.
        const inPhi = qphi(cls);
        data.textContent = `flip ${e.flip} · class Σγ mod 1 = `
            + (inPhi ? `${inPhi} = ` : "") + `${cls.toFixed(9)}`
            + ` · ${res.name} ${res.code}, families ${res.families.join("")}`
            + `, ${site.d.toFixed(2)} out at ${site.angle.toFixed(0)}° (sector 0)`
            + ` · it holds ${triple(e.state.before)} → ${triple(e.state.after)}`
            + ` · index levels ${lev(e.state.before)} → ${lev(e.state.after)}`
            + ` · ambiguous tiles, radius ${SOLVE_R}: ${amb(e.state.before)} before,`
            + ` ${amb(e.state.after)} after`
            + ` · free after arc consistency: ${e.state.after?.free ?? "—"}`
            + ` · ${e.state.changed.size} tiles changed reading, none further than`
            + ` ${farthest(e.state).toFixed(2)} from a K-gon`
            + ` · other K-gons drawn here: ${e.state.others.length}`;
    }
}

function drawCatalog() {
    for (const e of entries) {
        if (!e.state) continue;
        const { before, at, after, center, hexagon, others, changed } = e.state;
        drawPanel(e.panels[0], before, center, hexagon, others);
        drawPanel(e.panels[1], at, center, hexagon, others);
        drawPanel(e.panels[2], after, center, hexagon, others,
                  catShow.changed ? changed : null);
    }
}

function buildCatalog() {
    const host = document.getElementById("df-catalog");
    if (!host) return;
    /**
     * THE ENTRIES — PLAN §30.5d, §30.7. Jake, 2026-12-20: *"Make some more
     * entries that are unique. Start with penrose to general, and do some of
     * the general ones that are being used twice. Use a standard size patch
     * for all demonstrations. general to general is allowed [if] the previous
     * step was shown. remember that the patch has 5 fold symmetry, so
     * concentrate on one sector."*
     *
     * Every one is a K-gon in the SAME 72° sector, named by how far out it
     * sits, and solved over the same radius-10 patch. Entries 1 and 2 are the
     * first two, kept as the record they were asked to be.
     */
    const wanted: { flip: number; at: number; id: string;
                    title: string; note: string }[] = [
        { flip: 5, at: 14.60, id: "1",
          title: "Entry 1 — class φ⁻² = 2 − φ = 0.381966, thin hexagon 14.6 out",
          note: "The fifth singularity out of the sun, and the tidiest class of the "
              + "first eight. The hexagon holds T t t and comes back t′ T t′: two of "
              + "its three tiles are NEW. General on both sides — five index levels "
              + "before and after — which is why it is not the place to start." },
        { flip: 1, at: 15.35, id: "2",
          title: "Entry 2 — class φ⁻⁶ = 13 − 8φ = 0.055728, thick hexagon 15.3 out",
          note: "The FIRST singularity out of the sun, and the smallest departure "
              + "from Penrose along this ray. Before the flip this patch realizes only "
              + "FOUR index levels and not one tile is ambiguous — the arrow rule still "
              + "decides everything, which is what RESOLVED means. Crossing it, the "
              + "fifth level is in the patch and 432 of 727 tiles lose their extreme at "
              + "once. CAUTION: the symmetric ray flips the whole plane at once — 321 "
              + "concurrencies in a ±20 grid window at this instant, 26 of them distinct "
              + "— so what changes between these panels is not one hexagon (PLAN "
              + "§30.5e)." },
        { flip: 1, at: 5.55, id: "3",
          title: "Entry 3 — Penrose → general at the NEAREST hexagon, 5.5 out",
          note: "The same first singularity as entry 2, at the nearest K-gon of it in "
              + "this sector rather than one fifteen units out — so the patch round it "
              + "straddles the origin, where a Penrose reading is at its most forced. "
              + "Four levels and nothing ambiguous before; five levels and 468 of 745 "
              + "after. It holds t t T and comes back T t′ t′. THE PATCH SIZE IS PART "
              + "OF THE ANSWER: solved over radius 6 instead of 10, this same site has "
              + "no arrowing at all — 329 tiles, every one of them forced by a "
              + "four-level window, and two forced neighbors disagreeing at (5.46, "
              + "−0.65). A four-level window off the class is not a resolved patch, it "
              + "is a patch too small to know it is off the class." },
        { flip: 5, at: 2.12, id: "4",
          title: "Entry 4 — an OCTAGON, 2.1 out at class φ⁻²",
          note: "Not every singularity is a hexagon. Four gridlines through one point "
              + "(families 0134) make a 2k-gon with eight sides, and this one sits "
              + "almost on the origin. It holds T t T and comes back T T T — the only "
              + "entry in the catalog whose K-gon resolves into three tiles of one "
              + "kind, and no KP rhomb among them. General on both sides, and the step "
              + "that got here is entry 1's own flip." },
        { flip: 5, at: 4.55, id: "5",
          title: "Entry 5 — the THICK hexagon's pair, 4.6 out at class φ⁻²",
          note: "The same singularity as entries 1 and 4 and a third kind of site in "
              + "the same sector: a thick hexagon (families 014), holding t T T and "
              + "coming back T′ T′ t. Read against entry 1 it answers the question the "
              + "catalog was built for — a thin hexagon's two resolutions are {T,t,t} "
              + "and {T,t′,t′}, a thick one's are {T,T,t} and {T′,T′,t}, and the flip "
              + "swaps the pair. Both pairs turn up again and again along the ray, "
              + "which is what 'being used twice' means here." },
        { flip: 3, at: 14.45, id: "6",
          title: "Entry 6 — the same pair, run BACKWARD, at class 31 − 19φ = 0.257354",
          note: "31 − 19φ, which is φ⁻³ + φ⁻⁸ — the third singularity out of the sun. A thin hexagon again, "
              + "and the same two resolutions as entries 1 and 3 — but this one holds "
              + "t′ t′ T BEFORE the flip and T t t after. The KP rhombs are on the near "
              + "side and the flip undoes them, which is the measurement that stops "
              + "'Penrose → general' from being a direction: it is a pair of readings, "
              + "and which one you call the KP rhomb depends on which side of the "
              + "singularity you came from." },
        { flip: 8, at: 3.93, id: "7",
          title: "Entry 7 — a NEAR site at a large class: −9 + 6φ = 0.708204, 3.9 out",
          note: "The eighth singularity out of the sun, and its nearest K-gon in this "
              + "sector sits only 3.9 units from the origin — where the first flip's "
              + "nearest was 5.5 and the third's 13.4. Near sites are not rarer at a "
              + "large class, they are just surrounded by more that are already "
              + "general: 525 of 716 tiles are ambiguous here BEFORE the flip. A thin "
              + "hexagon, holding T t t and coming back T t′ t′ — the same pair as "
              + "entries 1, 3 and 6, four flips later and at a quarter of the "
              + "distance." },
        { flip: 7, at: 8.16, id: "8",
          title: "Entry 8 — another run BACKWARD, at class 20 − 12φ = 0.583592",
          note: "The seventh singularity, 8.2 out. It holds t′ t′ T before the flip "
              + "and T t t after, which is entry 6's direction at a different class "
              + "and a different distance — and the point of having two of them: the "
              + "direction is not a property of the ray, or of how far along it you "
              + "are. It is which of the pair the hexagon happens to be in when you "
              + "arrive. Its ambiguity goes DOWN across the flip, 566/745 to 544/744, "
              + "which the forward ones do not do." },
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
        for (const [label, title] of [["before", "γ a hair before the singularity"],
                                      ["the singularity", "three or more gridlines "
                                          + "through one point, and the K-gon they make "
                                          + "instead of tiles"],
                                      ["after", "γ a hair past it"]] as const) {
            const cell = document.createElement("figure");
            cell.className = "df-cell";
            const cv = document.createElement("canvas");
            const cap = document.createElement("figcaption");
            cap.textContent = label;
            cap.title = title;
            cell.append(cv, cap);
            row.appendChild(cell);
            panels.push(cv);
        }
        const data = document.createElement("p");
        data.className = "df-entry-data";
        data.id = `df-cat-${w.id}-data`;
        sec.append(h, note, row, data);
        host.appendChild(sec);
        const entry: Entry = { ...w, panels: panels as Entry["panels"], state: null };
        entries.push(entry);
        buildEntry(entry);
    }
    drawCatalog();
}

if (document.getElementById("df-catalog")) {
    bindFigure("df-cat-figure", () => catShow.figure, (f) => { catShow.figure = f; },
               drawCatalog);
    for (const [id, key] of [["df-cat-arrows", "arrows"], ["df-cat-dot", "dot"],
                             ["df-cat-seam", "seam"], ["df-cat-rhomb", "rhomb"],
                             ["df-cat-changed", "changed"],
                             ["df-cat-indexes", "indexes"],
                             ["df-cat-ves", "ves"]] as const) {
        const box = document.getElementById(id) as HTMLInputElement | null;
        if (!box) continue;
        box.checked = catShow[key];
        box.addEventListener("change", () => { catShow[key] = box.checked; drawCatalog(); });
    }
    bindPalette("df-cat-palette");
    bindDecor("df-cat-decor");
    buildCatalog();
    if (typeof ResizeObserver !== "undefined" && entries[0]) {
        new ResizeObserver(() => drawCatalog()).observe(entries[0].panels[0]);
    }
}
