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

import { rhombArrows, rhombPentagons, PENTA_R } from "../geometry/decor.js";
import { P1_FILL, P1_STAR } from "../geometry/clusters.js";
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

function bind(id: string, key: keyof typeof show) {
    const box = document.getElementById(id) as HTMLInputElement | null;
    if (!box) return;
    box.checked = show[key];
    box.addEventListener("change", () => { show[key] = box.checked; draw(); });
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
    tc.fillStyle = P1_STAR;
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
            for (const o of p.orange) { trace(o); tc.fillStyle = P1_FILL.Pe1; tc.fill(); }
            if (p.yellow) { trace(p.yellow); tc.fillStyle = P1_FILL.Pe3; tc.fill(); }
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
