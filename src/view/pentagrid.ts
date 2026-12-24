import type {
    Concurrency, Pentagrid, Rhomb, SmallRegion, Vec2, ViewRect,
} from "../geometry/types.js";
import {
    NUM_GRIDS, K_EPS, collectRhombs as geoCollectRhombs, computeKTuple as geoComputeKTuple,
    solveIntersection as geoSolveIntersection, segmentAt, nearestLine, dualVertex,
} from "../geometry/pentagrid.js";
import type { GridSegment } from "../geometry/pentagrid.js";
import { nearestConcurrency, scanRegions } from "../geometry/regularity.js";
import { resolveConcurrency, describeResolution } from "../geometry/resolve.js";
import { findClusters, CLUSTER_FILL, p1Pentagons as geoP1, P1_FILL, P1_STAR, P1_PATRIOTIC } from "../geometry/clusters.js";
import { afterimage } from "./afterimage.js";
import { ink, isDark } from "./theme.js";
import type { ClusterKind, P1Pentagon } from "../geometry/clusters.js";
import { vertexIndex } from "../geometry/roof.js";
import type { Resolution } from "../geometry/resolve.js";
import { regionPoly as geoRegionPoly, clipToConvex } from "../geometry/region.js";
import { createGammaSet, penroseCondition, describeSum } from "../geometry/gamma.js";
import type { GammaSet } from "../geometry/gamma.js";
import { captureGamma, restoreGamma } from "../state/baseline.js";
import { readAttributes, watchAttributes } from "../state/attributes.js";
import { readSlices, writeSlices, embedString } from "../state/embed.js";
import { sessionKey, saveSession, loadSession, debounce, SAVE_AFTER_MS }
    from "../state/session.js";
import { pageQuery, hasQuerySetup, readQuery, queryFor } from "../state/query.js";
import { exportSvg } from "../svg/export.js";
import { renderFigure, hasKp } from "../geometry/figures.js";
import type { Figure, RenderedShape } from "../geometry/figures.js";
import { getFigure, listFigures, onFiguresChanged, customFigures, exportFigures,
         importFigures } from "../state/figurelib.js";
import { downloadText } from "../svg/download.js";
// The dressings' palettes, by the ROLE a piece plays — one table, read here,
// by the KP rhombs page and by the designer (PLAN §32 phase 4a).
import { dressInk, CURVE_FACE, CURVE_DARK, CURVE_BLUE, NEXTGEN_THICK,
         NEXTGEN_THIN, KITE, DART, AMMANN_RED } from "./dressink.js";
import type { Dressing } from "../state/figurelib.js";
import type { SvgExportOptions, SvgFile } from "../svg/export.js";
import { addSetupButtons } from "./controls.js";
import type { SetupButton } from "./controls.js";
import { createStage, wantsShow, SHOW_PARAM } from "./present.js";
import { buildCuts, bandSlice, outlineChords,
         CUT_WIDTH_MIN, CUT_WIDTH_MAX, CUT_WIDTH_LENS } from "../geometry/cuts.js";
import type { CutArc, CutBand, CutPoint, CutSlice } from "../geometry/cuts.js";
import type { Stage } from "./present.js";
import { FIELDS, format } from "../state/inventory.js";
import { NO_FEATURES, TILE_DEFAULTS, GRID_DEFAULTS, PATCH_MIN } from "../state/defaults.js";
// Re-exported where they have always been imported from.
export { NO_FEATURES, TILE_DEFAULTS, GRID_DEFAULTS } from "../state/defaults.js";
import type { GammaSnapshot } from "../state/baseline.js";
import { extremeCorner, rhombArcs, rhombArrows, rhombPentagons, arrowPentagons, rhombDeflation, rhombKitesDarts, dressingReadings, PHI, PENTA_R } from "../geometry/decor.js";
import { solvePatch, crossingOf } from "../geometry/kp.js";
import type { Solved, Opt } from "../geometry/kp.js";
import { drawIndexMark, POOL } from "./pool.js";
import { drawArrow } from "./arrows.js";
// The 2k-gon inks live in a module of their own, shared with the roof —
// PLAN §20.16. They were three literals here and growth.ts had its own
// coarser split, so the two pages disagreed about the two hexagons.
import { singularInk, SINGULAR_OTHER } from "./singular.js";
// The two ends of a flip, and where a 2k-gon's corner mask 0 sits —
// PLAN §30.6. The same module the roof reads; one derivation.
import { zonohedronOf, zonogonAnchor, popcount } from "../geometry/zonohedron.js";
import { vertexStars, PENROSE_CODES } from "../geometry/vertexenv.js";
import { rhombAmmann, ammannBars } from "../geometry/ammann.js";
import { lighten } from "../ui/reticulum.js";
import { LayerStack } from "./layers.js";
import { mountGammaControls } from "./controls.js";
import { createLoupe } from "../ui/loupe.js";
import type { LoupeTarget } from "../ui/loupe.js";


// Grid line colors
// Five for the pentagrid, then two more so a heptagrid has one per family. The
// first five are unchanged, so every existing page keeps its exact palette.
const COLORS = ["#e63946", "#457b9d", "#2a9d8f", "#d4a017", "#9b5de5",
                "#e07a5f", "#3d5a80", "#8ac926", "#ff6b35", "#6a4c93",
                "#118ab2", "#b5838d", "#2b9348", "#c9184a", "#f4a261",
                "#7209b7", "#588157"];   // seventeen: twelve, and five more for Jake's 17

// Rhomb fill colors
const THICK_FILL = "#e8c170";
const THIN_FILL = "#7eb8da";
/**
 * Off the pentagrid a grid of order n makes floor(n/2) rhomb shapes, class 1
 * the fattest. The odd classes wear warm shades and the even ones cool, so
 * neighboring classes contrast the way thick and thin do — class 1 IS the
 * thick gold and class 2 the thin blue, so five is untouched — and each class
 * within a parity darkens as it narrows. Jake: "different and contrasting
 * (odd vs even) colors".
 */
const WARM_FILLS = [THICK_FILL, "#d98e5a", "#bd6a48", "#9e4f3c", "#7a3a30"];
const COOL_FILLS = [THIN_FILL, "#6d9fc6", "#5a86ad", "#476d93", "#355577"];
function classFill(cls: number): string {
    const i = Math.floor((cls - 1) / 2);
    const pal = cls % 2 === 1 ? WARM_FILLS : COOL_FILLS;
    return pal[Math.min(i, pal.length - 1)];
}
/**
 * The five Kowalewski colors, and they are arbitrary.
 *
 * Deliberately NOT the family palette. A Kowalewski color classifies a rhomb by
 * its own axis, while the family colors belong to the ribbons — and `bands`
 * already uses those, giving the ten composites of the parallel pairs. Painting
 * a rhomb in family c's color for being symmetric about family c would read as
 * "this rhomb is family c", which it is not: c is the one family it does not
 * touch. So: five colors, at the lightness of the other fills, meaning nothing
 * but "these five classes".
 */
/**
 * The pentagons' outline, dark enough to read over gold, gray or blue, and
 * heavy enough to hold its own over a dressing: these lines are the figure when
 * penta-edge is the only thing on, not a hairline round a fill. Jake wanted
 * them thicker. `bold edges` takes them up again.
 */
/** The pentaplex / P1 edge. A near-black with a trace of brown — §19.3's
 *  measurement puts it at contrast 16.0 on light and 1.1 on dark, so it is an
 *  ink and reflects. `ink()` keeps the tint. */
const PENTA_EDGE_INK = "rgba(38, 28, 18, 0.85)";
const PENTA_EDGE = () => ink(PENTA_EDGE_INK);
// The group P1's own outline, a scale up from penta's and darker toward its
// blue, so the two can be read at once without being mistaken for each other.
const P1_EDGE = "rgba(18, 22, 52, 0.85)";
// Ammann's own red, the one the literature and penrose-mosaic both use. The one
// decoration whose color is named rather than derived.

/**
 * WHICH FIGURE A DRESSING WEARS — PLAN §32 phase 2.
 *
 * `tileStyle.<dressing>Figure` holds a NAME; the library turns it into a
 * figure. The lookup reads storage and parses JSON, and a drawer asks per tile
 * per reading, so it is memoized — and the memo is keyed by an epoch the
 * library bumps whenever it changes, so saving a figure in the designer shows
 * up on the next draw with nothing to invalidate by hand.
 *
 * Module scope, not per view: one watcher serves every canvas on the page, and
 * two canvases looking at the same figure look it up once.
 */
let figureEpoch = 0;
onFiguresChanged(() => { figureEpoch++; figureMemo.clear(); });
const figureMemo = new Map<string, Figure | null>();
function figureByName(dressing: Dressing, name: string): Figure | null {
    if (!name) return null;
    const key = `${figureEpoch}|${dressing}|${name}`;
    let hit = figureMemo.get(key);
    if (hit === undefined) {
        hit = getFigure(dressing, name);
        figureMemo.set(key, hit);
    }
    return hit;
}
const PENTA_EDGE_W = 2.2;
const PENTA_EDGE_BOLD = 3.6;

const KOWALEWSKI_FILLS = ["#e4a05c", "#7fbf9b", "#8e9bd4", "#d98ba8", "#b5b35c"];

/**
 * Pixels of air between an arrow's point and the mark at the vertex, and the
 * same at its tail. Was 3 — the 6 px inset this drawing had always used, read
 * as a 3 px dot plus 3 of air — and Jake wanted the tips closer to the circled
 * index: 1.5. One number, so it stays easy to turn.
 */
const ARROW_GAP = 1.5;

/**
 * The four outline pairs' inks — PLAN §22. Jake: *"You can borrow the pool
 * ball colors for this purpose."*
 *
 * An edge joins consecutive indexes, so there are four pairs — 12, 23, 34, 45
 * — and each takes the solid of its LOWER index's ball: 12 yellow, 23 blue,
 * 34 red, 45 purple.
 *
 * It was `POOL`, nine balls deep, and the other five were for the non-Penrose
 * vertex environments — which is the table that caused the bug Jake found on
 * 2026-12-12: two palettes named POOL, one keyed by INDEX (`view/pool.ts`, the
 * balls the marks draw) and one keyed by BALL NUMBER, and a letter → ball
 * table joining them. See `drawVeBalls`. Named for its one job now, so the
 * ambiguity cannot come back.
 */
const PAIR_INK = [
    "#f0c419",   // 1 yellow — the 12 pair
    "#1049a0",   // 2 blue   — 23
    "#cc2229",   // 3 red    — 34
    "#5c2d8e",   // 4 purple — 45
] as const;

/** One per Wieringa level. Penrose uses four; the index is taken modulo. */
/**
 * The height ramp's strength: wieringa-roof's `shadeColor` moves a color by
 * amount * |t| * 0.55 towards white above the middle and black below it.
 */
const RAMP = 0.55;

/**
 * Perceived lightness of a hex color, 0 to 1 — the Rec. 601 luma.
 *
 * Not a colorimetric luminance: this is the weighting the eye-sorting in
 * `friendSwing` wants, and it is the one the measurements in §17.13 and
 * §17.15 were taken with.
 */
function luminance(hex: string): number {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return 0.5;
    const v = parseInt(m[1], 16);
    return (0.299 * ((v >> 16) & 255) + 0.587 * ((v >> 8) & 255)
            + 0.114 * (v & 255)) / 255;
}

/** Mix a color towards white (t > 0) or black (t < 0). */
function shade(hex: string, t: number): string {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return hex;
    const v = parseInt(m[1], 16);
    const to = t >= 0 ? 255 : 0;
    const a = Math.abs(t);
    const mix = (c: number) => Math.round(c + (to - c) * a);
    const r = mix((v >> 16) & 255), g = mix((v >> 8) & 255), b = mix(v & 255);
    return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/**
 * How the tiles are dressed. Not feature flags: `color` is a choice of three and
 * `opacity` is a number, and neither is the sort of thing a step turns on.
 */
export interface TileStyle {
    /**
     * The color SYSTEMS: what a bare tile is painted by, each its own face.
     *
     * Classifications, not palettes: what is being distinguished is the point,
     * and every palette is assignable.
     *
     * - **`type`** — 2 types, thick and thin, which are shapes rather than
     *   colors and Penrose-agnostic: off n = 5 they are the shape classes, as
     *   many as there are.
     * - **`groups`** — 3, Pe5/Pe3/Pe1, each rhomb taking the color of the
     *   group it belongs to, bare where it belongs to none.
     * - **`kowalewski`** — 5, by the rhomb's own axis, each color on one thin
     *   orientation and the thick one opposite it (see `kowalewski`).
     * - **`pair`** — the two ribbons it belongs to, blended, so at full
     *   coverage the tiling wears all n family colors at once. The n ≠ 5
     *   alternative to `groups` and `kowalewski`, neither of which means
     *   anything off the pentagrid.
     *
     * **They STACK.** Jake, 2026-11-21: *"make dropdown system/kowalewski a
     * fold. give it a face checkmark, and a separate opacity box, 0 to 100...
     * Do similar with rhomb groups... That leaves thin and thick. do the same
     * with that."* So each has a face switch and an opacity of its own, and
     * they are painted in the order above, each over the last — rather than
     * being alternatives in a dropdown, which is what they were until now.
     * Three of them at a third each is a question the dropdown could not ask:
     * which classifications agree where.
     *
     * All four off is a bare tile, and the dressings go straight onto the
     * page. `type` is the one that starts on, which is what the dropdown's
     * default `type` used to mean.
     *
     * (The dropdown had a fifth value, `bands`. Nothing had read it since the
     * bands became the band bar's own business, so it went with the dropdown.)
     */
    typeFace: boolean;
    typeOpacity: number;
    groupsFace: boolean;
    groupsOpacity: number;
    kowalewskiFace: boolean;
    kowalewskiOpacity: number;
    /**
     * The bands' own opacity, over whatever face is under them.
     *
     * `band` says how much of the tile they cover and this how much of it
     * shows through — two questions the one number could not ask apart. Jake,
     * 2026-11-21: *"we don't really need families, just an opacity box for
     * bands."* Which is right: a band at 100% width IS the families coloring,
     * the composite square being `pairColors` with its alpha swapped to 1, so
     * the face system went and the box arrived.
     */
    bandOpacity: number;
    /**
     * The index-placed dressings, each over whatever system is chosen.
     *
     * `curves` the matching curves as filled regions (Wikipedia's
     * rhombus-with-arcs) · `penta` the P1 pentagons at the scale where every
     * thick rhomb holds one whole, the big rhombs · `nextgen` the deflation,
     * thick gold and thin gray at 1/φ, which with the edges off IS the next
     * generation · `kites` P2 on the rhombs, a dart in every thick. The
     * last two, like `penta`, come in a face half and an edge half.
     */
    curves: boolean;
    /**
     * The P1 pentagons at the big-rhomb scale, in two halves.
     *
     * `pentaFace` fills them — the blue ground with the orange Pe1 and the
     * yellow Pe3 on it, which is what `penta` was. `pentaEdge` draws their
     * OUTLINES and nothing else, so the pentagons can be laid over `nextgen`
     * and the deflation still seen through them. Both on gives filled
     * pentagons with their outlines drawn.
     */
    pentaFace: boolean;
    pentaEdge: boolean;
    /**
     * Which of the three penta colorings is drawn. All three place the same
     * pentagons; what differs is the BOUNDARY between the colors.
     *
     * `penta` is the straight-edged tiling. `innie` and `outie` replace every
     * edge with a 72° arc of the pentagon's own radius — the circumscribed
     * circle, cut at the two corners — bulging one way or the other. Which way
     * is one cyclic rule, Jake's: **yellow is convex to blue, blue is convex to
     * orange, orange is convex to yellow**, each pushing into the next and
     * nothing left over. `outie` runs the cycle backwards.
     *
     * The two arcs through one edge have the same radius and the same 72°, and
     * differ only in their center: the pentagon's own, or its mirror across
     * that edge — which is exactly where the neighboring P1 pentagon sits, so
     * "centered on the yellow pentagon" and "centered on the blue pentagon"
     * name the two directions of one construction.
     */
    pentaShape: "penta" | "innie" | "outie";
    /**
     * What an innie/outie boundary IS: three readings of one edge, with the
     * cycle still deciding which side it leans to.
     *
     * `circle` — the pentagon's own circumscribed arc, 72° of radius PENTA_R,
     * about its own center (bulging out) or about the mirror of that center
     * across the edge, which is the neighbor's center (bulging in). The
     * default. Jake: "I still love the circles very much."
     *
     * `bisector` — a conic through the two corners, tangent at each end to the
     * bisector of the blue wedge the edge bounds. The curves then continue
     * THROUGH a corner instead of meeting it: neighbors arriving at a vertex
     * leave along the same line. Weight 1, the parabola, a single
     * quadraticCurveTo. Measured over a patch the bisectors want 18° at an
     * edge bounding a 36° star spike and 54° at one bounding a 108° blue
     * corner, and the two ends of an edge disagree about half the time — which
     * is why a circle cannot do it, and why this exists.
     *
     * `bend36`, `bend18` — no curve at all: the edge breaks at its middle into
     * two straight legs, that many degrees off the chord, in or out as the
     * cycle says. 36° is not a third idea. A 72° chord meets its own circle at
     * 36° — the tangent-chord angle is half the arc — so those legs lie along
     * the arc's tangents and their crossing IS the arc's control point:
     * `bend36` is `circle`'s control polygon, the same rational quadratic at
     * infinite weight where `circle` is cos 36° and `bisector` is 1. 18° is
     * then the same reading of HALF the arc, and the shallow one.
     */
    pentaBoundary: "circle" | "bisector" | "bend18" | "bend36";
    /**
     * Whether the pentaplex is laid OVER the patch or set INTO each tile.
     *
     * PLAN §5.6-a's axis A. `overlay` — the default, and what the decoration
     * has always been — draws each pentagon once over the whole patch,
     * unclipped, deduplicated by its center: measured, a thick tile emits one
     * yellow and two orange and a thin two orange, and 463 of the 533 oranges
     * in a patch are proposed by two tiles at once, agreeing to 4e-15. Only
     * the yellows lie inside the tile that drew them; 61.7% of the pentagon
     * area does.
     *
     * `inlay` draws the same pentagons tile by tile with the TILE as a clip,
     * so nothing crosses an edge and each rhomb carries a self-contained
     * figure. The clip is the canvas's, not a polygon intersection, so the
     * innie/outie curves and the bends come through it unchanged and no line
     * is drawn along the cut — a stroke inside a clip is trimmed, never added
     * to. Both halves of a shared pentagon are still drawn, each clipped to its
     * own tile; what changes is that neither reaches past it.
     *
     * Jake, 2026-10-23: *"Implement inlay logic for pentaplex... just forge
     * ahead with deficiencies in the inlay, we'll deal with them later."*
     *
     * THREE VALUES SINCE 2026-12-24 — PLAN §32.19, where the boolean was:
     *
     * - **overlay** — the above, and the default.
     * - **overlap** — overlay, with every OVERLAP of two pieces painted in the
     *   ground color after the faces and before the outlines, so both outlines
     *   survive and the shared area reads as neither pentagon. Jake, having
     *   looked at the KP tiles: *"the purple pentagon overlap shows sometimes
     *   as one pentagon having priority (one outline covered) and another
     *   showing both outlines. What I'd most like to see in overlay mode is
     *   both outlines, but the overlapping area painted in background color."*
     *   It also undoes the double-painting that made an overlap darker than
     *   either piece when the figure's opacity is below 100.
     * - **inlay** — the clip described above.
     *
     * `overlap` is a treatment OF overlay, not an alternative to it: nothing is
     * deduplicated differently and no geometry changes. Two tiles' copies of
     * one pentagon are still one pentagon — identical is not overlapping.
     */
    pentaPlacement: "overlay" | "overlap" | "inlay";
    /**
     * The deflation — thick gold and thin gray at 1/φ — in two halves, the
     * same split `penta` has.
     *
     * `nextgenFace` fills the two next-generation prototiles; `nextgenEdge`
     * draws the generation's edge set and nothing else, so it can be laid over
     * a face coloring and read through it. With the edges layer off and both
     * of these on, the tile IS the next generation.
     */
    nextgenFace: boolean;
    nextgenEdge: boolean;
    /** P2 on the rhombs, a dart in every thick, split the same way. */
    kitesFace: boolean;
    kitesEdge: boolean;
    /**
     * Ammann bars: five families of lines parallel to the gridlines, spaced in
     * Conway's musical sequence — the Fibonacci word, with gaps √5/2 and φ√5/2.
     *
     * Lines only, so there is no face half. Geometry and the four measurements
     * behind it in `geometry/ammann.ts`; the short of it is that each tile
     * carries five chords, one per family, oriented by the index extreme
     * corner, and that they assemble into straight bars on every LI class.
     */
    ammann: boolean;
    /**
     * `penta` one generation down: the P1 pentagons of the DEFLATED tiling,
     * which is `penta` at 1/φ and a third scale of the same decoration. The
     * next generation's rhomb edges are not drawn with it.
     */
    nextPenta: boolean;
    /**
     * The rhomb-group P1: a pentagon on every rhomb group, blue between — the
     * small rhombs. Placed by the GROUPS rather than by a single tile's index,
     * which is why it sits where it does in the panel.
     *
     * `p1Shape` is the same innie/outie question `pentaShape` asks, one scale
     * up. `pentaplex` leaves the pentagons straight; `in18` and `out18` break
     * every boundary at its middle into two legs 18° off the chord, in or out
     * as the cycle says — yellow into blue, blue into orange, orange into
     * yellow, and backwards for out. 18° because that is the angle whose legs
     * come out as rhomb edges: here they are 1/φ exactly, the generation above
     * this one, where on the big rhombs they are 1/φ³.
     *
     * The blue a pentagon pushes into is both the star/boat/diamond gap and
     * the Pe5 pentagons, which are painted that same blue — unlike the
     * big-rhomb P1, where no pentagon is blue.
     *
     * `p1Face` fills them, `p1Grid` outlines them; the two are independent the
     * way penta's halves are.
     */
    /**
     * The GROUP pentaplex: the inlay of the generation above, in register —
     * PLAN §11.17. Replaced the group P1 on 2026-11-30, which was the same
     * figure two inflations up and wanted three color schemes spanning whole
     * rhomb groups where this wants two, thick and thin.
     */
    groupPentaFace: boolean;
    groupPentaEdge: boolean;
    /**
     * One pentaplex figure per rhomb group, clipped to the group — §11.18.
     *
     * The three kinds carry three figures. Lives under the `rhomb groups`
     * system because it is that system read as shapes rather than as a fill,
     * and it is silent wherever the groups are undefined.
     */
    groupInlayFace: boolean;
    groupInlayEdge: boolean;
    /**
     * STARS: every St* of the P1 tiling completed to five points — PLAN §21.
     *
     * Jake, 2026-12-08: *"The st* has 1, 3 or 5 points, just complete the
     * stars symmetric to the labeled centers."*
     *
     * P1's star, boat and diamond are **St5, St3 and St1** — one figure with
     * five points, three, and one, each symmetric about a center of its own.
     * This draws all of them as the five-pointed star they are part of, and
     * no pentagons. The centers are the two MIDDLE index levels, where the
     * pentagons take the two extremes; see `drawGroupStars`.
     *
     * Class 0 only, and overlapping by nature — a completed point reaches
     * into whatever is next door. Jake: *"It will be multiplex."*
     */
    starsFace: boolean;
    starsEdge: boolean;
    /**
     * The five friend tilings, one switch each — Reitebuch's Figure 9.
     *
     * The friends are γ + k/5 in every component (PLAN §17.1), so one phase
     * vector gives all five; `friend0` is the tiling on screen and the rest
     * are its friends in order. Each is reduced by the same index switches
     * this fold carries, and each drawn in its own color. §17.7.
     *
     * Five switches rather than one, Jake 2026-11-30: *"make the 5 friends
     * into 5 off on buttons with their name."* Which is what Figure 8 wants
     * too — its ten pictures are the ten pairs, and a pair is two of these on.
     */
    friend0: boolean;
    friend1: boolean;
    friend2: boolean;
    friend3: boolean;
    friend4: boolean;
    /**
     * Fill the friends' bands and resolve their crossings by height — §17.7.
     *
     * Off, the friends are outlines only, which is Figure 9: nothing can hide
     * anything so nothing has to be decided. On, each band is painted in its
     * friend's color and every crossing is settled by the paper's own rule —
     * linear interpolation of vertex heights along the edges — which is what
     * makes Figure 8's pairs read as links rather than as superpositions, and
     * all five as Figure 10.
     */
    friendWeave: boolean;
    /**
     * Which five inks the friends wear — PLAN §17.15.
     *
     * `reitebuch` is the paper's own, and the default. Jake, 2026-12-04:
     * *"I want to add two new color schemes in addition to rietebach's,
     * christmas and patriotic."*
     */
    friendPalette: "reitebuch" | "christmas" | "patriotic";
    /**
     * Which of the deca's ten resolutions to draw — PLAN §17.7.
     *
     * Two turns, the way pieces have always been oriented in penrose-mosaic:
     * `decaDown` is the half-turn, `decaFifth` the fifth of a turn,
     * **counterclockwise**. Up and 0 is the preset's own vector unturned; up
     * and 2 is the one that matches Reitebuch's Figure 7.
     */
    decaDown: boolean;
    /** Fifths of a turn counterclockwise, 0…4 — see `decaDown`. */
    decaFifth: number;
    /**
     * The generation ABOVE this one — the inflation, γ′ⱼ = γⱼ₋₁ + γⱼ₊₁ at λ·φ
     * — laid over the patch, which is next-gen read the other way. Placed by
     * the groups as well, and split into a face and a grid like the rest:
     * `bigRhombsFace` is the thick/thin wash and `bigRhombsGrid` the outlines.
     */
    bigRhombsFace: boolean;
    bigRhombsGrid: boolean;
    /**
     * Which P1 palette the pentagons are painted in.
     *
     * - **classic** — penrose-mosaic's own: blue Pe5 and ground, orange Pe1,
     *   yellow Pe3.
     * - **afterimage** — the complement, pale, the way the colors look when
     *   you have stared at the pentagons and the faces go off. COMPUTED rather
     *   than listed, see `view/afterimage.ts`, so it follows the palette if
     *   the palette ever moves. Jake's idea, and his three readings are what
     *   checked the formula.
     * - **patriotic** — the flag. Jake, 2026-11-19: *"stars, boats, diamond
     *   white, pe1 is blue, pe3 is red, pe5 is white. U.S flag colors."* A
     *   table in `geometry/clusters.ts`, keyed by the classic color, since the
     *   Pe5 and the ground are the same blue and both go white.
     *
     * It was `afterimage: boolean` until the third arrived — the same move
     * `coloredArrows` made when the edge style became a dropdown, and for the
     * same reason: a two-way switch that grows a third way is an enum.
     */
    p1Palette: "classic" | "afterimage" | "patriotic";
    /**
     * The GROUP pentaplex's palette, apart from the tile figure's — PLAN
     * §31.23. Jake, 2026-12-17: *"give group pentaplex it's own pallet."*
     * Same three inks; the point is that the two figures, one inflation
     * apart, can be told from each other by color instead of by alpha.
     */
    groupPalette: "classic" | "afterimage" | "patriotic";
    /**
     * How strongly the tile's own pentaplex figure is painted, 0 to 1 — Jake,
     * 2026-12-17: *"add an opacity control on each."* Over the top of
     * `opacity`, like every other dressing's, so the figure can be laid in
     * faintly over a patch that is itself solid.
     */
    pentaOpacity: number;
    /** The same for the GROUP pentaplex, which is its own figure (§31.23). */
    groupPentaOpacity: number;
    /**
     * Outline each face from the tile layer, so the edges can be seen with the
     * `edges` feature off. The edge layer carries the arrows, the arcs and the
     * pseudo edges with it; this is the outline alone, which is what examining
     * penta or kites wants.
     */
    faceEdges: boolean;
    /** Band width for `bands`, 0..1 of the edge. */
    band: number;
    /** Contour lines across each tile. */
    isogloss: boolean;
    /**
     * How the AR-pattern's edge markings are drawn, once the `arrows` feature
     * has turned the layer on.
     *
     * `plain` — Penrose's chevrons at the edge midpoints, one for a single and
     * two for a double.
     *
     * `colored` — de Bruijn's way: a solid arrow along each edge from just
     * short of one vertex to just short of the other, shaft and filled head as
     * in jake/arrow.svg, one head each — green for the doubles and red for the
     * singles, the color being the whole distinction.
     *
     * `dots` — his figure 3, "AR-pattern with dots indicating the vertices
     * towards which the green arrows point": no arrows at all, just a dot on
     * each double edge beside the vertex it points into. A rhomb's two doubles
     * both point into its extreme corner, so the dots come in pairs bracketing
     * it, and an ambiguous tile gets both pairs at half strength — which is
     * Jake's reading of the ambiguity, two dots rather than a choice.
     */
    arrowStyle: "plain" | "colored" | "dots";
    /**
     * De Bruijn's dots, on their own switch — PLAN §17.16.
     *
     * They are one of `arrowStyle`'s three renderings too, but that is a
     * choice of ONE, and the dots answer a different question from the
     * arrows: a dot per reading, so one dot is a true AR tile and two is an
     * ambiguous one. Off the Penrose class that is most of the patch —
     * measured, 190 of 243 tiles at Σγ = ½ carry two.
     *
     * Jake, 2026-12-06: *"Just make it so I can turn on the dots
     * independently of the arrows… The dot's, together with the arrows, will
     * tell me everything I need to know."* Which is the whole feature: the
     * arrows say what a tile reads, the dots say whether it had a choice.
     */
    arrowDots: boolean;
    /**
     * What marks a Penrose vertex, once per vertex: `none`, nothing at all —
     * the layer may still be on for the hover, which wants the pick list and
     * not a mark; `dot`, a small ball in the index's own color; `numbers`,
     * the de Bruijn index in a
     * white disc; or
     * `pool`, the same number on a ball whose COLOR is that index — 1 yellow,
     * 2 blue, 3 red, 4 purple, with the cue ball and the orange showing up
     * only off Penrose where the index takes a fifth value. The first three
     * are roof and grow's, drawn by the same function, so the mark means one
     * thing across the site.
     *
     * `ve` keeps the ball and its index color and puts the VERTEX
     * ENVIRONMENT's letter in the middle instead of the number — the sixteen
     * of figure 5a, with `ST` written `*`. A ball with no letter is a star
     * that runs off the edge of the patch; a `?` is a complete star the
     * figure does not list, which happens only off Penrose.
     *
     * The index on the tile face (the `vertexIndex` feature) is the other way
     * to see it, four times per vertex.
     */
    vertexMark: "none" | "dot" | "numbers" | "pool" | "ve";
    /**
     * Decorate off a Penrose patch too. The index-placed dressings — arrows,
     * curves, pentagons, next-gen, kites — need a corner at the patch's extreme
     * level; on Penrose every tile has one. Off it the index spans five
     * levels: the tiles touching the top or bottom still get their decoration
     * and the middle ones stay bare, and the matching across edges no longer
     * holds everywhere — which is the picture. Off by default. Jake's idea.
     */
    offPenrose: boolean;
    /**
     * RESOLVE THE PATCH WITH THE KP RHOMBS — PLAN §30.24. Jake, 2026-12-22:
     * *"Off penrose. Put a switch in next to it for KP."*
     *
     * `offPenrose` draws the AMALGAM: a tile with no extreme corner gets both
     * readings at half strength, which is honest and is a blur. This runs the
     * arrow CSP over the patch instead — the same solver the KP rhombs page
     * uses — and gives every tile it can decide a definite reading. The KP
     * variants of the FACE dressings follow later; what this switch settles
     * today is the arrows, and the amalgam stays under the tiles the solver
     * reads as KP.
     */
    kp: boolean;
    /**
     * WHICH KP FIGURE a resolved KP rhomb wears, one answer per dressing —
     * PLAN §30.29. Jake, 2026-12-23: *"Add dropdown in pentaplex: kp:
     * crosscut(default), amalgam, arrow-build. Add dropdown in next-gen: kp:
     * crosscut(default), amalgam. Add same to kites. Add same to curve."*
     *
     * - **crosscut** — the rhomb cut on both diagonals, each swapped quarter
     *   from the other reading. The construction itself (§30.13).
     * - **amalgam** — both readings at half strength, which is what the page
     *   drew before there was a decision to draw, kept as the candidate it is.
     *   (§30.28 called this `prototype`.)
     * - **arrow-build** — the pentaplex only: the figure built from the ARROW
     *   WORD rather than from a reading (§30.8), which is the one construction
     *   that needs no reading at all — a union on t′, a sliver on T′.
     *
     * Per dressing rather than one switch over all of them, because the
     * candidates are a research question and the way to answer it is to put
     * two of them side by side. Only KP-read tiles are affected: a tile the
     * solver reads as Penrose has one reading and wears it whatever these say.
     * `ammann` has no picker and draws the crosscut.
     */
    pentaKp: "crosscut" | "amalgam" | "arrowbuild";
    nextgenKp: "crosscut" | "amalgam";
    kitesKp: "crosscut" | "amalgam";
    curveKp: "crosscut" | "amalgam";
    /**
     * THE CURVES' GROUND, TRANSPARENT — PLAN §30.29. Jake, 2026-12-23: *"add
     * option to curve (make it a fold) to make the white transparent, and make
     * it a default."*
     *
     * The matching curves are two filled sectors on a near-white ground, and
     * the ground is the half of the figure that hides everything under it —
     * the height ramp, the face colors, the group inks, another dressing. On
     * by default: the curves are the sectors, and the white was only ever the
     * paper they were printed on.
     */
    curveClear: boolean;
    /**
     * WHICH FIGURE a dressing wears, by name — PLAN §32 phase 2. Jake,
     * 2026-12-23: *"The user will select the target dressing, and optionally a
     * figure to use as a base. […] the user will have the option of selecting
     * it immediately through the dressing's dropdown and seeing the edited
     * changes in real time."*
     *
     * The empty string is the dressing's own CODED figure — `rhombPentagons`
     * and the rest — which is the default and is what was there before a figure
     * could be named at all. Any other value is looked up in the figure library
     * (`state/figurelib.ts`): the built-ins that ship, then whatever the reader
     * has designed into this browser's storage. A name the library does not
     * know is still legal — it travels in a link and the figure may be about to
     * be imported — and the dressing falls back to its coded figure and says
     * which name it could not find (§32.5).
     */
    pentaFigure: string;
    curveFigure: string;
    nextgenFigure: string;
    kitesFigure: string;
    ammannFigure: string;
    /**
     * THE OUTLINES: one switch per de Bruijn index, and an edge is drawn only
     * when BOTH its endpoints are switched on.
     *
     * Jake, 2026-11-15: *"add new fold: outlines. This is independent of other
     * edge states. Motivation is to eliminate lines to extreme indexes and
     * show rhomb groups with special heavy outline. Generalization is to
     * eliminate lines to any index and research LI's other than zero. That
     * means one checkbox for each index. All off."*
     *
     * Why both ends rather than either: an edge runs between two levels, and
     * what the motivating case wants is the edges that stay AWAY from the
     * extremes. Switch 2 and 3 on, leave 1 and 4 off, and every edge touching
     * a top or bottom vertex vanishes — and the rhomb-group centers are
     * exactly those extremes (the `vertex style` note says so), so what is
     * left is the groups, outlined. "Either end" would have left every edge
     * that merely starts in the middle and kept the spokes.
     *
     * Its own layer, above the ordinary edges: *"independent of other edge
     * states"*, so `edge style`, the arrows and the pseudo edges are not
     * consulted and this does not consult them. All off is the default and
     * draws nothing, which is also the layer's visibility test.
     *
     * **THE INDEX IS THE ONE THE MARKS SHOW**, which is `vertexIndex` shifted
     * so the patch's lowest level reads 1 — `indexRange()`'s `lo`. The first
     * draft used the RAW `vertexIndex` and so was off by that shift wherever
     * `lo` was not 1, which is most patches: Jake, 2026-11-15, *"On penrose
     * 3,4 should outline rhomb groups. 4,5 does instead, but looking at
     * indexes it's connecting 3 and 4."* Exactly the shift. A switch now means
     * the number you can read on the vertex.
     *
     * So the switches are **1 to 5** and there is no 0: normalized, the lowest
     * level is 1 by construction. 1..4 is a Penrose patch and 5 appears only
     * off the class — which is the second half of the motivation, since those
     * are the levels a Penrose patch does not have. Jake: *"only index 1-4
     * with penrose. 5 necessary for LI. 0 not needed."*
     */
    outline1: boolean;
    outline2: boolean;
    outline3: boolean;
    outline4: boolean;
    outline5: boolean;
    /**
     * Draw those edges as circular cut lines rather than heavy lines — §11.16.
     *
     * Every selected edge is a unit chord of two decagon circles, one each
     * side, and the shape between them is the edge. Figure 6 of the starfish /
     * ivy-leaf / hexagon paper, fourth panel.
     */
    /**
     * Color each outline by the INDEX PAIR its edge joins — PLAN §22.
     *
     * Jake, 2026-12-09: *"We have settings to look at outline 12, 23, 34, and
     * 45. Add a mode to assign 5 colors to those outlines. You can borrow the
     * pool ball colors for this purpose."* And: *"I'm particularly interested
     * in 23 and 34 outlines for obvious reasons"* — §17.17's two terrace
     * families, 2–3 and 3–4, which are the same object at class c and −c.
     *
     * A rhomb edge always joins CONSECUTIVE indexes, so there are four pairs
     * and not five — 12, 23, 34, 45, no 01 and no same-index edge. Light all
     * five switches with this on and the four come out in four colors at
     * once, which the single dark stroke could not show.
     *
     * Off, the outlines are the one heavy near-black they always were.
     */
    outlinePairs: boolean;
    /**
     * A pool ball on every NON-PENROSE vertex environment — PLAN §22.
     *
     * Jake, 2026-12-09: *"I also want a setting to put any non-penrose VE pool
     * ball on the non-penrose vertices."*
     *
     * `vertexenv.ts` classifies every whole vertex star as one of sixteen
     * letters and names seven of them Penrose — D, Q, K, J, S, T, V. The other
     * nine are what only a generalized tiling shows: **L M R U W X Y Z \***.
     * Each gets a ball lettered with its own code, so a glance at a patch is
     * its non-Penrose census. The ball's COLOR is the vertex's index, the
     * same as the `ve` vertex mark — 2026-12-12, see `drawVeBalls`.
     *
     * The letters were chosen for this: *"`ST` is written `*`: it is the only
     * two-character code in the set, and a pool ball has room for one glyph."*
     *
     * Rim and superposed stars get nothing — a vertex missing arms is not
     * evidence of a rare environment, it is evidence of the patch edge.
     */
    veBalls: boolean;
    /**
     * How strongly the 2k-gon's own background is painted, 0 to 1 — PLAN
     * §31.3. Jake, 2026-12-15: *"bg-tint in singularites is one scrollable
     * text box, defaulted to off (0) meaning no tint to max (100%). It only
     * affects the background (which is the color of the background) in the
     * K-gon."*
     *
     * The wash is the shape's own ink — O₆ pink, A₆ green, the big ones
     * lavender (§20.16a) — and it used to be painted at full strength with
     * no way to turn it down. **Default 0**, so a 2k-gon shows its outline
     * and whatever is inside it rather than a colored patch, and the ink is
     * there when it is wanted.
     */
    /**
     * What thick and thin are painted — PLAN §31.4. Jake, 2026-12-15:
     * *"Thick and thin, [vanilla, monochrome, thin tint]."*
     *
     * - `vanilla` — the pair this has always had, warm thick and cool thin.
     * - `monochrome` — white thicks, gray thins. The shapes alone.
     * - `thin tint` — white thicks, the thins keeping their tint, so the
     *   thin rhombs are the only thing carrying color.
     *
     * All three go through `ink`, so each follows light and dark: white on
     * a light ground becomes near-black on a dark one, with the tint kept.
     */
    /**
     * The 2k-gon takes the DRESSING's ground — PLAN §31.14, §31.17.
     *
     * Jake, 2026-12-16: *"maybe the dressing could claim it's own
     * base/background for the kgon to use"*, and *"checkbox: claim ground."*
     *
     * A 2k-gon is the one empty place in the picture: its superposed rhombs
     * are filtered out of the tile pass, so it is an outline over the page's
     * own ground unless `bgTint` paints it. With this on it is painted the
     * P1 blue instead — the same `p1Ground` the pentagons stand on
     * everywhere else — so a pentagon crossing the gap travels over the
     * ground it lives on rather than over a hole. `bgTint` still lies on top
     * of it, being a tint.
     */
    claimGround: boolean;
    typeMode: "vanilla" | "monochrome" | "thin tint";
    /**
     * Thick and thin outline themselves — PLAN §31.4, Jake's *"own edges"*.
     *
     * The face carries its own edge, in a darkened shade of its own fill,
     * rather than relying on the edge layer. Distinct from `misc`'s `face
     * edges`, which outlines in the one ink whatever the face is doing.
     */
    typeEdges: boolean;
    bgTint: number;
    /**
     * How much plane to build tiles on, in tiling units, or **0 to follow the
     * view** — PLAN §30.6a. A radius about the view's center, so 6 means the
     * patch a research measurement calls radius 6, whatever the zoom is.
     */
    collectRadius: number;
    /**
     * Hold the patch still — PLAN §30.6a. The rect at the moment this went on
     * is kept through any zoom or pan, so a close-up looks at the same tiles
     * the wide view was looking at.
     */
    collectFreeze: boolean;
    /**
     * The animation's kill switch — PLAN §31.19. Jake, 2026-12-17: *"In
     * singularity show an animation fold with a checkmark(on/off kill switch
     * default off)."*
     *
     * **Off by default.** A γ move with this off lands where it lands and
     * draws once, which is what every page did before §30.15 and what a
     * reader who has not asked to watch the transition should get. Switching
     * it off while a walk is in flight DROPS that walk — it is the cancel,
     * and the one that cannot be missed.
     */
    flipOn: boolean;
    /**
     * Milliseconds for one phase-flip transition — PLAN §30.3, §30.17.
     *
     * Jake: *"The only control on the GENERAL singularites for is their
     * animation speed."* So this is the whole of it. **0 is instantaneous**,
     * which is what a duration of nothing should mean — it was briefly the
     * still frame instead, and Jake: *"The default of zero is non-sensical.
     * It should mean instantanouse."* Default **300**, one of the seven
     * steps §31.19 put on the box — 10, 30, 100, 300 ms, 1, 3, 10 s.
     *
     * A scrollable box, not a slider — Jake, 2026-12-14 — like the system
     * opacities beside it.
     */
    flipMs: number;
    outlineCut: boolean;
    /**
     * The cut band's width at its middle, SIGNED, in tiling units.
     *
     * Negative is the concave band (the circles disjoint), 0 the pinch where
     * they are tangent at the inscribed circle, positive the convex lens. The
     * radius is derived: R = apothem + width/2. The width is the control
     * because the radius is not one — its whole positive range is the top 4.8%
     * of its travel.
     */
    cutWidth: number;
    /**
     * Which of Figure 7's five friend colors the band is painted.
     *
     * Reitebuch draws his five linked tilings in these, one per friend, and
     * they are sampled from that figure rather than guessed. PLAN §17 is where
     * the five come from; until a page draws all five at once this is a
     * palette, and the names are the colors' own.
     */
    cutColor: "green" | "indigo" | "blue" | "mint" | "yellow";
    /** Paint the band. Off leaves the two arcs alone, which is the skeleton. */
    cutFill: boolean;
    /** Stroke the two arcs. Off with the fill on is Figure 7's flat look. */
    cutOutline: boolean;
    /** Strength of the ramp, 0..1. wieringa-roof's `shade` slider. */
    ramp: number;
    /** Tile edges as real lines rather than a hairline, as grow.html's setting. */
    boldEdges: boolean;
    /** Fill alpha. Edges and decoration stay solid. */
    opacity: number;
}

// Unicode subscripts for K labels
const SUBSCRIPTS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉', '₁₀', '₁₁', '₁₂', '₁₃', '₁₄', '₁₅', '₁₆'];


export interface Features {
    /** The pentagrid itself. Separate from a family being enabled, which also
     *  removes the rhombs that family generates. */
    gridLines: boolean;
    axes: boolean;
    kRegions: boolean;
    kLabels: boolean;
    /**
     * The Ammann quasilattice, drawn ON the grid: the bars as full lines, in
     * the family colors, so the two spacings can be read against each other.
     *
     * A gridline family is evenly spaced; its bar family is not — two gaps in
     * the ratio φ, in the Fibonacci word, φ bars to a gridline. Seeing that is
     * the whole point of drawing it here rather than as a tile decoration,
     * which the `ammann` switch under penrose face already does in red.
     */
    ammannGrid: boolean;
    intersectionDots: boolean;
    penroseTiles: boolean;
    penroseEdges: boolean;
    penroseVertices: boolean;
    penroseDecor: boolean;
    /**
     * Penrose's arrows on the edges — single and double, the matching rule as
     * he first marked it — read off the vertex indices as de Bruijn does. Drawn
     * only on a Penrose patch, where the index has the four values the rule
     * needs.
     */
    arrows: boolean;
    /**
     * The edges inside a 2k-gon, dotted.
     *
     * They are the edges of the C(k,2) rhombs the coincident crossings produce.
     * An ordinary edge is dual to a gridline SEGMENT, the piece of line j between
     * two consecutive crossings; at a concurrency those crossings coincide and the
     * segment has zero length, so the edge exists on the Penrose side with no
     * counterpart on the grid. Likewise the vertices inside: each is f(K) for a
     * region squeezed to a point. Dotted, because they are real edges of tiles
     * that are only superposed, not laid out — and they line up, per family, into
     * a strip of parallel rhombs across the 2k-gon, which is the grid line's path
     * through it.
     */
    pseudoEdges: boolean;
    /**
     * De Bruijn's index of every tile corner, written on the tile face just
     * inside that corner. Every dual vertex has one — it is f(K) for a K-tuple,
     * and ΣK is the height the roof lifts it to. Shown normalized, ΣK − min + 1,
     * so a Penrose patch reads 1..4 whatever the total (the raw sum is 2..5 on
     * the sun, whose origin is K = (1,1,1,1,1)); the rhomb groups, the arrows,
     * the curves, the P1 pentagons and the deflation are all placed by it. Off
     * Penrose it runs 1..5.
     */
    /** A small circle on the origin, as sunstar draws it — the point γ is about. */
    center: boolean;
    /*
     * The hovers. SIX, not three, and each one runs ONE WAY.
     *
     * A hover takes an element on one side, finds its counterpart on the other,
     * and highlights it there. That is a direction, not a relation, so the grid
     * side and the Penrose side are separate switches and do not synchronize:
     * one screen is the input and the other the output. They were three
     * two-way switches until Jake set it straight.
     *
     * Two consequences, both deliberate. A hover only detects what is actually
     * DRAWN — no regions on screen, no region to point at, and the switch does
     * nothing — so each is gated on its own object's layer. And an element
     * lives on its own canvas: with `containerP` the grid hovers answer only on
     * the grid canvas and the Penrose hovers only on the Penrose one. Sharing a
     * canvas, both answer on it.
     */
    /** Grid in, Penrose out: the region under the pointer, to its dual vertex. */
    hoverRegion: boolean;
    /** Grid in: a gridline segment, to the Penrose edge it becomes. */
    hoverSegment: boolean;
    /** Grid in: an intersection, to the tile it becomes. */
    hoverCrossing: boolean;
    /** Penrose in, grid out: a dual vertex, to the region that made it. */
    hoverVertex: boolean;
    /** Penrose in: a tile edge, to the gridline segment it came from. */
    hoverEdge: boolean;
    /** Penrose in: a face, to the crossing that made it. */
    hoverFace: boolean;
}

export interface ViewState {
    scale: number;
    viewX: number; viewY: number;
    w: number; h: number;
    margin: number;
    /** True while the view is in GRID units, i.e. inside withView(gridView()). */
    gridUnits?: boolean;
}

export interface PentagridConfig {
    /** Where the canvases go. Also the source of implicit sizing. */
    container: HTMLElement;
    /**
     * A second container for the Penrose group, so one model draws its grid in
     * `container` and its dual here — split.html. One view, one gamma, one
     * rhomb cache; the axes are drawn in both; hover crosses over because it is
     * the same handler. The two must be the same size: the stack has one view.
     */
    containerP?: HTMLElement;
    controls?: HTMLElement;
    panel?: HTMLElement;
    /**
     * Whether the View row carries its own `recenter` button. Default true.
     *
     * A page with TWO canvases in register wants one button for the pair, not
     * one each — moiré puts it on the bar and calls `handle.recenter()`, and
     * turns this off so the panels do not offer a second, narrower answer to
     * the same question. PLAN §25.
     */
    recenterButton?: boolean;
    /** With `containerP`: the Penrose rows of the panel go here instead. */
    panelP?: HTMLElement;
    /** Registered before the first draw, so an exploration gets its own layers
     *  without this file knowing anything about them. */
    layers?: (ctx: PentagridParts) => void;
    /** Starting feature set. Useful for a page with no steps to impose one. */
    /**
     * Remember this page's state across visits — PLAN §9.4, Jake's want #4.
     *
     * Opt-in, because not every page wants it: the narrative pages impose a
     * feature set per step, and a session restoring the features from three
     * steps ago would fight the step you are on. `true` uses a key made from
     * the path and the container's id; a string is a key of your own.
     */
    session?: boolean | string;
    /**
     * A query string to read a setup from, instead of the page's own.
     *
     * Defaults to `location.search`. Given explicitly so a test, or a page
     * mounting two canvases from one URL, can say which.
     */
    query?: string;
    /**
     * Which of the `settings` fold's four buttons to build.
     *
     * All four, by default. A page that mounts TWO canvases has to think about
     * this: `copy setup` and `reset page` act on one canvas and belong to it,
     * but `copy link` is the whole page's — two of them would each write a URL
     * describing half the page — and `export svg` can sit on the canvas's own
     * header instead. Moiré passes `["setup", "reset"]` and owns the other two.
     * Jake, 2026-11-27: *"copy-link is common and should be removed from the
     * settings and moved to a single button."*
     */
    setupButtons?: readonly SetupButton[];
    /**
     * A slice of state the view does not own, to go in the same session record.
     *
     * The growth view's `GrowthState` lives in its own closure, so the
     * pentagrid cannot see it — and two records for one page would be two
     * things to keep in step. This is how the outer view contributes its share
     * instead: one record per page, as §9.3's page scope says.
     */
    sessionSlice?: {
        read: () => Record<string, unknown>;
        write: (v: Record<string, unknown>) => void;
    };
    features?: Partial<Features>;
    /** How the tiles are dressed. See TileStyle. */
    tileStyle?: Partial<TileStyle>;
    /** Starting offsets. Omitted means all zero, which the guard then moves off. */
    gamma?: readonly number[];
    /**
     * How many line families. Five is the pentagrid, and everything the method
     * page shows is written for it; seven gives Lutfalla's heptagrid.
     */
    n?: number;
    /**
     * Directions of your own instead of the evenly spread ones — the
     * discrete-directions experiment. Length sets n. Off the even spread the
     * gain is a matrix rather than n/2, so registration is approximate; the
     * view scales by the frame's mean and says so on the page rather than
     * pretending otherwise.
     */
    directions?: readonly Vec2[];
    /**
     * What the dual builds tile edges from, if not the directions. De Bruijn
     * uses one array for both; separating them is the discrete experiment's
     * second switch — the grid's spacing and the tiling's edge lengths are not
     * the same choice once the directions are unequal.
     */
    edges?: readonly Vec2[];
    /** Fired whenever the user pans or zooms this instance. Not fired by
     *  setView, so linking two instances does not loop. */
    onViewChange?: (v: View) => void;
    /** The magnifier that opens on tiny regions. Off unless asked for: it is a
     *  tool for inspecting near-singular configurations, and it gets in the way
     *  of simply looking at the picture. */
    loupe?: boolean;
    /**
     * Right-button drag, in pixels since the last move. A view with a camera uses
     * it to orbit; the pentagrid itself has no camera and does not interpret it.
     * Supplying this also suppresses the context menu over the canvas.
     */
    onOrbit?: (dx: number, dy: number) => void;
    /**
     * Widen the region tiles are collected from. The pentagrid works out what is
     * visible for a flat, straight-down view; a host with a camera sees a
     * different region and says so here. Returning the rect unchanged is the
     * default.
     */
    collectRect?: (base: ViewRect) => ViewRect;
    /**
     * Run the concurrency scan even when none of THIS view's layers read it.
     *
     * The scan is the expensive call in the file, so it short-circuits when
     * nothing would read the result — no loupe, no meter, no tiles, no
     * intersection dots. On a page that draws its own tiles from
     * `currentRhombs()` that test is wrong from outside: the pentagrid's own
     * `penrose-tiles` layer is off, so the scan was skipped, so
     * `reportConcurrencies` reported ZERO, so the reticulum's sum readout
     * never went red — PLAN §20.16b. Jake, 2026-12-12: *"It looks like it's
     * seeking, but I don't see the red text indicator."*
     *
     * The count is for whoever asks, and the page is an asker the view cannot
     * see. So the page says so.
     */
    needsScan?: boolean;
    /**
     * How far beyond the canvas edge to COMPUTE, in tiling units. Default 1.
     *
     * A dual vertex on screen has its source region within a bounded wobble of
     * it — about a rhomb edge — so a region can lie partly or wholly outside the
     * canvas while its vertex is well inside. Computing over a wider rect than
     * is shown is what keeps every source present; the canvas clips the rest.
     * The wobble is bounded by about one rhomb edge, and measured over a 12x12
     * window half a unit already recovered every lost source; 1 is that with
     * room, at 1.36x the scan area.
     */
    computePad?: number;
    /** Where the hover readout sits. Default "corner": off the pointer. */
    hoverBox?: "corner" | "pointer";
}

/** What a registered layer callback is handed. */
export interface PentagridParts {
    stack: LayerStack;
    model: Pentagrid;
    currentRhombs: () => Rhomb[];
    /** The current pan and zoom. A layer drawing in world coordinates needs it,
     *  and cannot get it from the handle — layers draw before createPentagrid
     *  has returned one. */
    getView: () => View;
    withView: (v: ViewState, fn: () => void) => void;
    gridView: () => ViewState;
    redraw: () => void;
    /**
     * The singularities in view, each with the rhombs piled on it — PLAN
     * §20.16c.
     *
     * For a host that draws its own tiles. Everything a 2k-gon needs is
     * already worked out here and nowhere else can get it right:
     *
     * - the crossings are the SCAN's, clustered at the coincidence tolerance
     *   and taken as cluster means. A snapped γ leaves a crossing's rhombs up
     *   to 1.7e-5 apart, so any key-by-value scheme splits them (§20.6).
     * - the resolution carries the probe that clears the residual — 100×
     *   the snap tolerance, where the default 1e-4 is 29° of angular error
     *   against a 5e-5 residual (§20.13).
     * - `key` is canonical: every member of one pile answers to the same
     *   string, which is what a caller keying maps by crossing needs and
     *   what it cannot build from a rhomb's own coordinates.
     *
     * `view/growth.ts` had its own derivation of all three and got all three
     * wrong, which is §20.12's lesson a second time: derive it once, where
     * the tolerance lives.
     */
    stackSites: () => StackSite[];
}

/** One singularity, with what is piled on it — see `PentagridParts`. */
export interface StackSite {
    /** The crossing, as the scan reports it: a cluster mean in grid space. */
    c: Concurrency;
    /** Its 2k-gon, resolved with the probe this γ needs. Null if unresolvable. */
    res: Resolution | null;
    /** One string for the whole pile, so every member agrees. */
    key: string;
    /** The rhombs superposed there. */
    members: Rhomb[];
}

export interface View { scale: number; x: number; y: number; }

/**
 * The grid's own look — PLAN §10.4.
 *
 * Two knobs that belonged to nothing. `gridAlpha` had a setter, a getter and a
 * place in the baseline but was in no defaults literal, so it was not a field:
 * no attribute, no query parameter, and `setGridAlpha(0.15)` embedded as
 * `<div id="stage"></div>`. `gridLineWidth` was worse — a panel slider wrote a
 * closure variable that nothing captured, so `reset page` did not put it back.
 *
 * They are neither features (which say what exists) nor tile style (which is
 * the Penrose dressing), so a third owner is the honest place for them rather
 * than a corner of one of those. Found by Jake asking where a page's defaults
 * live, which is the kind of question that finds this kind of gap.
 */
export interface GridStyle {
    /** How strongly the grid draws. Pages fade it as the tiling takes over. */
    gridAlpha: number;
    /** The gridlines' width in pixels. */
    gridLineWidth: number;
}

export interface PentagridHandle {
    redraw: () => void;

    /**
     * Impose a feature set. This is how a narrative page configures the view —
     * the view no longer knows what a page is, so it cannot configure itself.
     *
     * By default it REPLACES: every feature not named goes off, which is what a
     * page wants when you arrive at it. Pass `{ merge: true }` to change a few
     * and leave the rest alone.
     */
    setFeatures: (features: Partial<Features>, opts?: { merge?: boolean }) => void;
    /** How strongly the grid shows. Pages fade it as the tiling takes over. */
    setGridAlpha: (alpha: number) => void;
    /**
     * Put the origin back in the middle — the PAN only, at whatever scale you
     * are at. Unlike `setView` this NOTIFIES, so a linked canvas follows;
     * that is the whole reason it is a method rather than the caller doing
     * `setView({ ...getView(), x: 0, y: 0 })`. PLAN §25.
     */
    recenter: () => void;
    /** Change how the tiles are dressed. Merges; omitted fields stay. */
    setTileStyle: (style: Partial<TileStyle>) => void;
    /**
     * The read side (PLAN §9.1). Every setter above had no getter, so the
     * panel's own state was unreadable from outside: `tileStyle.pentaFace = v`
     * on a closure object nothing else could see. Nothing in §9 — a saved
     * setup, an attribute writer, a reset, an SVG exporter deciding which
     * layers are on — can be built without these.
     *
     * Each returns a COPY. The objects inside are mutated in place by the
     * panel, so handing out the live one would give a caller a reference that
     * changes underneath it and a way to change the view without a redraw,
     * which is the very class of bug §9 exists to remove.
     */
    getTileStyle: () => TileStyle;
    getFeatures: () => Features;
    /** The grid's own alpha, which had a setter and no getter like the rest. */
    getGridAlpha: () => number;
    /**
     * The radius of the patch being collected, in tiling units — whatever is
     * deciding it: the view, a forced `collectRadius`, or a frozen rect
     * (§30.6a).
     */
    getPatchRadius: () => number;
    /**
     * Declare the current state to be this page's home — PLAN §9.6.
     *
     * A page calls it once its own setup is done, which is NOT the end of
     * construction: pages keep configuring afterwards, and `roof.ts` fires
     * every control's `apply()` to push the markup's initial values in. One is
     * taken at the end of construction anyway, so a page that never calls this
     * still resets somewhere sensible.
     */
    markBaseline: () => void;
    /**
     * This setup as a line of markup, for pasting into a page — §9.8.
     * Carries only what differs from the baseline.
     */
    embed: (opts?: { tag?: string; id?: string }) => string;
    /** This setup as a URL, settings as query parameters — §9.4, want #2. */
    link: () => string;
    /**
     * The picture, filling the window — §5.100. `show(false)` comes back.
     *
     * Not the Fullscreen API: that needs a user gesture, so a LINK could never
     * reproduce it and the two routes would mean different things.
     */
    show: (on?: boolean) => void;
    /** Whether it is showing now. */
    showing: () => boolean;
    /** A URL that opens this setup straight into `show`. */
    imageLink: () => string;
    /**
     * The same setup as the raw attribute map, before it is spelled as markup
     * or as a query.
     *
     * For a page that owns more than one canvas and has to write ONE link for
     * all of them: it prefixes each map with the canvas's name and joins them,
     * which neither `embed` nor `link` can do from the outside. Moiré's
     * `?a-gamma=…&b-gamma=…` is the only caller. Carries only what differs
     * from the baseline, like the other two.
     */
    attrs: () => Record<string, string>;
    /**
     * This view as SVG — §5.99. One `SvgFile` per container, so method gives
     * one and split two. Vector, every layer a group, and the raster embedded
     * from the live canvas.
     */
    svg: (opts?: SvgExportOptions) => SvgFile[];
    /**
     * Back to the baseline: the tile style, the features, the grid alpha, the
     * view, the layer visibility and γ. Jake's fifth want.
     *
     * Note what it is NOT: the view's own `NO_FEATURES` and `TILE_DEFAULTS`.
     * No page runs on those — each layers its own config over them — so
     * resetting there would land every page somewhere it has never been.
     */
    reset: () => void;
    /**
     * Which panel rows to show, by their label, or null for all of them. A page
     * decides what is worth exposing on it.
     */
    exposeRows: (labels: readonly string[] | null) => void;
    /** A panel row by its label, for a page that wants to add a control to it. */
    panelRow: (label: string) => HTMLElement | undefined;
    /**
     * Fires when a panel switch turns a feature on. A narrative can use it to go
     * to the page where that feature is the subject, instead of leaving the
     * switch on with nothing to see.
     */
    onFeatureOn: (cb: (key: keyof Features) => void) => void;
    /**
     * Call `cb` whenever the style is written — for a control the HOST owns
     * and the panel does not, so that it reads the state back the way a panel
     * control does (§30.6a).
     */
    onStyleChange: (cb: () => void) => void;
    /** Read the current pan and zoom. */
    getView: () => View;
    /**
     * How far the wheel zooms, in pixels per tiling unit — default 10 to 400.
     *
     * A page pairing two canvases at different λ has to put them in
     * correspondence, or the limit falls at a different world zoom on each
     * and crossing between them jumps. `src/view/register.ts` has the factor.
     */
    setScaleRange: (min: number, max: number) => void;
    /** Drive the pan and zoom from outside. Does NOT fire onViewChange, so two
     *  linked instances cannot bounce updates off each other forever. */
    setView: (v: View) => void;
    setGamma: (g: readonly number[]) => void;
    /** The γ cluster: offsets, the sum, the guard, and which lines are in play. */
    gamma: GammaSet;
    stack: LayerStack;
}

/**
 * Which feature flag actually decides a layer's visibility.
 *
 * These layers are `visible: () => features.X`, so a panel switch that writes
 * only `userVisible` is a switch that lies: the box reads checked while the
 * feature is off, and clicking it does nothing. Binding the switch to the
 * feature is the fix, and it is the same two-homes-for-one-fact mistake the
 * duplicate regularity checkbox was.
 *
 * Exported so tools/layerchart.mjs can say which switch drives which layer.
 */
export const LAYER_FEATURE: Record<string, keyof Features> = {
    background: "kRegions",
    axes: "axes",
    dots: "intersectionDots",
    klabels: "kLabels",
    "ammann-grid": "ammannGrid",
    "penrose-tiles": "penroseTiles",
    "penrose-edges": "penroseEdges",
    "penrose-decor": "penroseDecor",
    "penrose-pseudo": "pseudoEdges",
    "penrose-vertices": "penroseVertices",
};


export function createPentagrid(config: PentagridConfig): PentagridHandle {
    // The γ cluster owns the directions, the offsets, the sum constraint and the
    // regularity guard. See geometry/gamma.ts — this file is a view over it.
    // Singular configurations are allowed, detected and shown — not silently
    // corrected. Moving someone's offsets to keep a theorem tidy hides exactly
    // the cases worth looking at. The guard has no switch on the page; a host
    // that wants it calls gamma.setGuard(true).
    const gammaSet = createGammaSet({
        n: config.n ?? NUM_GRIDS, guard: false,
        directions: config.directions, edges: config.edges,
    });
    const directions = gammaSet.model.directions;
    const gamma = gammaSet.model.gamma;
    // "Sometimes you just have to see them."


    // ── Canvas size ───────────────────────────────────────────────────
    //
    // The one place the page's canvas is decided. Everything downstream reads it
    // through the view, so a second view (the loupe already is one) or a page that
    // wants a different size costs nothing. PLAN.md, step 1 of parameterizing.
    //
    // Explicit wins: data-width / data-height / data-margin on #canvas-container.
    // Implicit otherwise: the container's own laid-out size, then 800 as a floor.

    interface CanvasSpec {
    w: number; h: number; margin: number;
    /** The page named a size, so it is pinned and must not reflow. */
    explicit: boolean;
    /** A named margin overrides the proportional one on resize. */
    fixedMargin: number | null;
}

    function intAttr(el: Element, name: string): number | null {
        const raw = parseInt(String(el.getAttribute(name) ?? ""), 10);
        return Number.isFinite(raw) && raw > 0 ? raw : null;
    }

    function readCanvasSpec(): CanvasSpec {
        const el = config.container;
        const rect = el.getBoundingClientRect();
        const dw = intAttr(el, "data-width");
        const dh = intAttr(el, "data-height");
        const w = dw ?? (Math.round(rect.width) || 800);
        const h = dh ?? (Math.round(rect.height) || 800);
        // 40 on an 800 canvas: keep the proportion rather than the number, so the
        // K-labels still have a gutter to live in at any size.
        const fixedMargin = intAttr(el, "data-margin");
        const margin = fixedMargin ?? Math.round(Math.min(w, h) * 0.05);
        return { w, h, margin, explicit: dw !== null || dh !== null, fixedMargin };
    }

    const canvas = readCanvasSpec();

    // ── Geometry adapters ─────────────────────────────────────────────
    //
    // The geometry layer takes the pentagrid explicitly, which is what makes it
    // testable; the page keeps it in module state. `model` is built once and stays
    // current because directions and gamma are const arrays mutated in place.

    /**
     * The grid the drawing reads. Normally the γ set's own.
     *
     * A `let` so `withGamma` can swap it for a frame — PLAN §30.15. The
     * alternative was writing into `model.gamma`, which the type forbids on
     * purpose: the set owns those numbers. Swapping the binding leaves them
     * alone and is the same shape `withView` already uses for the viewport.
     *
     * One consequence worth knowing: `config.layers` is handed `model` once,
     * at build time, so a host's own layers keep the set's model and do not
     * follow a replay. Nothing wants that today — the replay is the flat
     * page's — and it would be a bug the day something does.
     */
    let model: Pentagrid = gammaSet.model;

    function solveIntersection(j: number, k: number, nj: number, nk: number): Vec2 | null {
        return geoSolveIntersection(model, j, k, nj, nk);
    }

    function computeKTuple(x: number, y: number): number[] {
        return geoComputeKTuple(model, x, y);
    }

    /**
     * The ribbons row, taken literally: does family j exist, and does it draw
     * line n?
     *
     * It used to filter the dualization only — the grid drew every family
     * regardless, and the dots said so in a comment. Jake: "filter the grid
     * too. Show the truth." A control addressed in gridlines should remove
     * gridlines, or it is lying about what it does.
     */
    const familyShown = (j: number) => gammaSet.enabledFlags()[j] !== false;
    const lineShown = (j: number, line: number) => {
        if (!familyShown(j)) return false;
        const only = gammaSet.familyLine(j);
        return only === null || only === line;
    };

    function collectRhombs(vis: ViewRect): Rhomb[] {
        return geoCollectRhombs(model, vis, {
            gain: gridGain(),
            // The gridline-tiles filter: per family, all of its lines, one of
            // them, or none. A tile is kept when either of its lines is selected.
            ribbons: gammaSet.enabledFlags().map((on, j) =>
                !on ? null : (gammaSet.lineFlags()[j] ?? "all")),
        });
    }

    /** Clips to whatever view is active, which is how the loupe reuses it. */
    function regionPoly(K: readonly number[]): Vec2[] {
        return geoRegionPoly(model, K, computeRect());
    }

    const singularTriples = () => gammaSet.singular();

    /**
     * The rect the concurrency questions are asked over, in GRID coordinates.
     *
     * THE PATCH BOUNDS IT — PLAN §30.6c. Jake, 2026-12-19: *"Oddly,
     * singularities are being displayed outside the patch area. Oddly because
     * the whole point was to ignore singularities outside the radius."* Quite
     * so: the scan was reading the window and the tiles were reading the
     * patch, so a bounded patch reported — and drew, and snapped to, and
     * stepped to — concurrencies on plane it was not building.
     *
     * Grid coordinates are dual coordinates over `gridGain`, which is the
     * conversion `gridView` applies to the pan; the rect gets it directly.
     */
    function gridVisibleRect(): ViewRect {
        const g = gridGain();
        if (trimRadius() !== null) {
            const r = collectRect();
            return {
                xMin: r.xMin / g, xMax: r.xMax / g,
                yMin: r.yMin / g, yMax: r.yMax / g,
            };
        }
        let r!: ViewRect;
        withView(gridView(), () => { r = computeRect(); });
        return r;
    }

    /** The patch's decagon in GRID coordinates, for trimming what the scan found. */
    function gridTrim(): { r: number; cx: number; cy: number } | null {
        const r = trimRadius();
        if (r === null) return null;
        const g = gridGain();
        const cx = frozenRect ? (frozenRect.xMin + frozenRect.xMax) / 2 : viewX;
        const cy = frozenRect ? (frozenRect.yMin + frozenRect.yMax) / 2 : viewY;
        return { r: r / g, cx: cx / g, cy: cy / g };
    }

    // The meter is the scan's other consumer, and it only exists if the page
    // gave us somewhere to put it.
    const showsMeter = !!config.controls;

    // The scan depends on γ, the frame, the rect and the scale — never on which
    // switch was flipped — so it is keyed like the rhomb cache. It was rerun on
    // every draw, and every panel checkbox is a draw. PLAN.md open item 1.
    let scanKey = "";
    function scanSmallRegions() {
        // The tiling reads it too: the 2k-gons ARE the concurrencies, and which
        // rhombs are stacked is decided from the same scan. Without this the
        // resolutions were drawn only on pages that happened to want the meter —
        // everywhere else a singularity silently fell back to superposed rhombs.
        // `necker` too — it draws the 2k-gons the scan finds, and it is
        // the ONLY thing on when you are looking at a singularity with
        // faces and edges off. Jake, 2026-12-14: "with edges and faces
        // disable […] nothing special (new)." That is §20.16b's gate
        // catching a new reader, the same way it caught the roof.
        // A DRESSING NEEDS IT TOO — PLAN §31.19. The tiles layer raises itself
        // for a dressing, and `necker` now does as well, so with faces and
        // edges off and the pentaplex on there is a picture that depends on
        // this scan. Without the third term the scan was skipped, every
        // resolution came back empty, and the flip animated nothing at all —
        // which is what Jake saw: *"Animation not occuring when faces
        // checkmark is off."* The third occurrence of §20.16b's gate.
        const tilingNeedsIt = features.penroseTiles || features.penroseEdges
            || dressed();
        // The dots read it too — a dot at a concurrency is drawn as one
        // (PLAN §20.15) — and they are often the ONLY thing on, with the
        // tiling off and no meter, which is exactly how you look at a grid.
        const dotsNeedIt = features.intersectionDots;
        // And the PAGE may read it with none of this view's layers on — the
        // reticulum's singular readout does, off `reportConcurrencies`. A view
        // cannot see that, so the page declares it.
        if (!loupeEnabled && !showsMeter && !tilingNeedsIt && !dotsNeedIt
            && !config.needsScan) {
            // Nothing would read the result, and this is the expensive call in
            // the file — it was running twice per frame on the paired views.
            smallRegions = [];
            concurrencies = [];
            resolutionCache = null;
            stackedCache = null;
            stackSiteCache = null;
            scanKey = "";
            return;
        }
        // The scan is grid-space, so it gets the grid rect. It had been handed the
        // tiling rect, which since registration became permanent meant scanning 6.25x
        // the area and counting regions that are not on screen toward the meter.
        const rect = gridVisibleRect();
        const snap = gammaSet.snapping();
        const key = [
            gammaSet.exact().join(",") + replayTag,
            String(gammaSet.getSymmetry()), scale.toFixed(6),
            rect.xMin.toFixed(4), rect.xMax.toFixed(4), rect.yMin.toFixed(4), rect.yMax.toFixed(4),
            // In the key because it changes the verdict, not just the picture:
            // the same γ reports concurrencies under snap and none without.
            String(snap),
        ].join("|");
        if (key === scanKey) return;
        const found = scanRegions(model, rect, {
            candidate: CANDIDATE_PX,
            concurrentTol: snap ? SNAP_TOL : CONCURRENT_TOL,
            ...(snap ? { cluster: SNAP_CLUSTER } : {}),
            scale,
        });
        // The decagon again: the scan takes a rect, so the corners of the
        // square it was given are still in the answer (§30.6c).
        const trim = gridTrim();
        smallRegions = trim === null ? found.small
            : found.small.filter((sr) => inPatch(sr.x, sr.y, trim.r, trim.cx, trim.cy));
        concurrencies = trim === null ? found.concurrencies
            : found.concurrencies.filter((c) => inPatch(c.x, c.y, trim.r, trim.cx, trim.cy));
        resolutionCache = null;
        stackedCache = null;
        stackSiteCache = null;
        scanKey = key;
    }

    /**
     * Snap to singularity: the set asks, and this answers — PLAN §20.
     *
     * The solve lives in `geometry/regularity.ts` and the mode lives on the γ
     * set; what only the view has is the visible rect, which is the bound that
     * makes the question answerable at all. So the provider is installed from
     * here, closing over the rect, and `geometry/gamma.ts` stays DOM-free.
     *
     * The GRID rect, like the scan: the concurrencies are crossings of
     * gridlines, and a target outside the window would snap γ to a singularity
     * with nothing on screen to show for it.
     */
    gammaSet.setSnapProvider((g, dir, window) => {
        const hit = nearestConcurrency(model, g, dir, gridVisibleRect(), window);
        return hit ? hit.t : null;
    });

    // Narration and its presets are the page's, not this file's.

    // View state. These are the "current view" the drawing functions read
    // implicitly. The loupe is a second view, so it swaps them via withView()
    // rather than threading a parameter through every draw function.
    let scale = 60;

    /** Tell the page the user moved. Never called by setView, so two linked
     *  instances cannot bounce updates back and forth. */
    function notifyView() {
        config.onViewChange?.({ scale, x: viewX, y: viewY });
        syncHosts();
    }

    /**
     * The origin back in the middle — the PAN only, at whatever scale you are
     * at. That is what separates it from double-clicking the canvas, and it
     * is the useful half: having zoomed in and wandered, you want to come
     * home without losing the magnification.
     *
     * It NOTIFIES, which is why a linked canvas follows and why the handle
     * carries it rather than leaving the caller to `setView`. `notifyView`
     * after both numbers, so a relayed canvas is told the whole move at once
     * rather than one coordinate and then the other.
     */
    function recenterView() {
        viewX = 0;
        viewY = 0;
        notifyView();
        draw();
    }

    let viewX = 0;
    let viewY = 0;
    let viewW = canvas.w;
    let viewH = canvas.h;
    let viewMargin = canvas.margin;
    let viewGridUnits = false;
    let computePad = config.computePad ?? 1;

    // The dual map has gain n/2: f(x) = (n/2)x + const + bounded wobble, because
    // Sum_j v_j v_j^T = (n/2)I for n unit vectors equally spaced. At n = 5 that is
    // 5/2. So the tiling is drawn 2.5x the pentagrid that makes
    // it, and the two do not register. Displaying the grid under x -> (5/2)x puts
    // every rhomb back on the crossing that generated it. It is not a fudge: the
    // projection R^n -> E_par sends each basis vector to length sqrt(2/n), and with
    // that normalization the gain is exactly 1 — the n/2 is the price of unit
    // rhombs. See PLAN.md item 3.
    // Permanent, not a toggle. The grid and the tiling share one coordinate system;
    // showing or hiding the tiling is what the Penrose layers are for.
    //
    // Off the even spread there is no single gain: Σ v vᵀ is not (n/2)·I, so the
    // dual map is a linear map with a gain per axis. The view registers by the
    // MEAN of the two — tr/2n · n = tr/2 — which is exactly n/2 when the frame
    // is tight and an honest compromise when it is not. `frameGains` reports
    // both so a page can say how far from a similarity it is.
    const REGISTER_GAIN = (() => {
        let xx = 0, yy = 0;
        for (const [x, y] of model.directions) { xx += x * x; yy += y * y; }
        return (xx + yy) / 2;                           // tr/2; n/2 when tight
    })();

    function gridGain(): number {
        return REGISTER_GAIN;
    }

    /** The view that grid-space objects (lines, K-regions, K-labels) draw under. */
    function gridView(): ViewState {
        const g = gridGain();
        return {
            scale: scale * g, viewX: viewX / g, viewY: viewY / g,
            w: viewW, h: viewH, margin: viewMargin, gridUnits: true,
        };
    }

    /**
     * How many index levels the patch spans, for the index-placed dressings —
     * 4 on Penrose. Null when there is nothing to place by: five levels with
     * the off-Penrose switch off, or fewer than four (a patch too small to
     * show its extremes).
     */
    function dressingLevels(): number | null {
        const { lo, hi } = indexRange();
        const levels = hi - lo + 1;
        if (levels === 4) return 4;
        if (levels === 5 && tileStyle.offPenrose) return 5;
        return null;
    }

    /** The style key that holds each dressing's chosen figure — §32 phase 2. */
    const FIGURE_KEYS = {
        pentaplex: "pentaFigure", curves: "curveFigure", nextgen: "nextgenFigure",
        kites: "kitesFigure", ammann: "ammannFigure",
    } as const satisfies Record<Dressing, keyof TileStyle>;

    /** The figure this dressing is set to, or null for its coded one. */
    function figureFor(dressing: Dressing): Figure | null {
        return figureByName(dressing, String(tileStyle[FIGURE_KEYS[dressing]] ?? ""));
    }

    /**
     * The name a dressing is asking for and the library does not have.
     *
     * A link can name a figure this browser has never seen (§32.5), so the
     * dressing draws its coded figure and the panel says which name went
     * missing — in the picker itself, and in the fold's summary when it is shut.
     */
    function missingFigure(dressing: Dressing): string | null {
        const name = String(tileStyle[FIGURE_KEYS[dressing]] ?? "");
        return name && !figureByName(dressing, name) ? name : null;
    }

    /**
     * Paint a data figure's pieces — PLAN §32 phase 2.
     *
     * Closed pieces are FILLED and open ones are STROKED, which is the whole
     * rule: a dressing's faces are polygons and its edge sets are chains, and
     * every one of the five is one or the other. The color comes from the
     * dressing's own palette by the piece's role, so a figure never carries a
     * color and a new figure never means a new one.
     */
    function paintFigure(
        tc: CanvasRenderingContext2D, shapes: RenderedShape[], rhomb: Rhomb,
        sv: [number, number][], cx: number, cy: number,
        inkOf: (role: string) => string, width = 1,
    ) {
        for (const shape of shapes) {
            tc.beginPath();
            shape.points.forEach(([x, y], i) => {
                const [px, py] = mathToScreen(x, y, cx, cy);
                if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
            });
            if (shape.closed) {
                tc.closePath();
                tc.fillStyle = ramped(tc, rhomb, sv, inkOf(shape.role));
                tc.fill();
            } else {
                tc.strokeStyle = ink(inkOf(shape.role));
                tc.lineWidth = tileStyle.boldEdges ? width * 2 : width;
                tc.stroke();
            }
        }
    }

    /**
     * Draw this dressing's chosen figure on one tile, or answer false and let
     * the coded one draw.
     *
     * The one seam between the data figures and the five hand-written
     * dressings, and it is deliberately one line inside each of them: with no
     * figure named, nothing about what the view draws changes at all.
     */
    function drawFigureFor(
        dressing: Dressing, tc: CanvasRenderingContext2D, rhomb: Rhomb,
        sv: [number, number][], cx: number, cy: number, lo: number, levels: number,
        extAt: 0 | 2, inkOf: (role: string) => string, width = 1, kp = false,
    ): boolean {
        const fig = figureFor(dressing);
        if (!fig) return false;
        const shapes = renderFigure(fig, rhomb, lo, levels, extAt, kp);
        if (shapes) paintFigure(tc, shapes, rhomb, sv, cx, cy, inkOf, width);
        return true;
    }

    /**
     * How to dress one tile: which corner is its extreme, and at what opacity.
     * One reading at full strength on a tile that has an extreme; on an
     * ambiguous tile — the (2,3,4,3) middle off Penrose, with the switch on —
     * BOTH readings at half strength, one over the other, so what is drawn is
     * the union of the two alternatives and the overlap reads as the blend.
     * Jake: "in those spots draw both".
     */
    /**
     * Which reading (or readings) a tile's dressings are drawn from.
     *
     * `dressingReadings` is the amalgam: one reading at full strength where
     * the arrow rule decides, both at half where it does not. With `kp` on
     * the solver has decided, so a tile it read as PENROSE gets that one
     * reading solid — half the blur goes at a stroke. A tile it read as KP
     * gets whichever figure this dressing's own picker names (§30.29): the
     * CROSS-CUT, four quarters each from its own reading; the AMALGAM, kept as
     * a candidate; or, for the pentaplex, the figure built from the ARROW WORD.
     * The KP rhombs are a work in progress and the pickers are per dressing so
     * two candidates can be put side by side.
     */
    type KpSub = TileStyle["pentaKp"];
    const dressings = (
        r: Rhomb, lo: number, levels: number, sub: KpSub, authoredKp = false,
    ): { extAt: 0 | 2; alpha: number; quad?: number; kp?: true }[] => {
        const chosen = kpOpt(r);
        if (!chosen) return dressingReadings(r, lo, levels);
        if (chosen.kind === "Penrose") return [{ extAt: chosen.exts[0], alpha: 1 }];
        // AUTHORED — PLAN §32 phase 5. The figure says outright what a KP
        // rhomb of this shape wears, so there is nothing to derive and nothing
        // to cut: one piece set, solid, in its own half-tile frame. It answers
        // the question the subtype picker was asking, so it outranks it.
        if (authoredKp) return [{ extAt: chosen.exts[0], alpha: 1, kp: true }];
        // A KP rhomb, in whichever figure this dressing's picker asks for
        // (§30.29).
        if (sub === "crosscut") {
            return [0, 1, 2, 3].map((q) => ({ extAt: chosen.exts[q], alpha: 1, quad: q }));
        }
        // ARROW-BUILD: the figure comes off the arrow word, which is one word
        // whichever reading you name it from, so there is one of it at full
        // strength. The caller builds from `kpArrows`; `extAt` is along for
        // the ride and the pentaplex is the only dressing that offers this.
        if (sub === "arrowbuild") return [{ extAt: chosen.exts[0], alpha: 1 }];
        return dressingReadings(r, lo, levels);          // the amalgam
    };

    /**
     * One dressing over one tile, for every reading it wears — §30.28.
     *
     * The five index-placed figures all had the same loop in them, and the
     * crosscut adds a clip to it: a quarter's figure belongs to its quarter.
     * One helper, so a sixth dressing gets the subtype for free.
     */
    function eachReading(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, sv: [number, number][],
        lo: number, levels: number, sub: KpSub,
        fn: (extAt: 0 | 2, kp: boolean) => void, dressing?: Dressing,
    ) {
        // Whether this dressing's figure AUTHORS what a KP rhomb wears
        // (§32 phase 5). Only a data figure can; without one there is nothing
        // to author with, and the cross-cut stands.
        const fig = dressing ? figureFor(dressing) : null;
        const authored = !!fig && hasKp(fig, rhomb.thick);
        for (const { extAt, alpha, quad, kp } of
             dressings(rhomb, lo, levels, sub, authored)) {
            tc.globalAlpha = tileStyle.opacity * alpha;
            if (quad === undefined) fn(extAt, !!kp);
            else inQuadrant(tc, sv, quad, () => fn(extAt, !!kp));
        }
        tc.globalAlpha = tileStyle.opacity;
    }

    /**
     * The P1 palette, or its afterimage.
     *
     * One switch over every dressing that uses these colors — penta, next-penta
     * and P1 itself — since they are one palette and swapping half of it would
     * be two tilings in two schemes. See view/afterimage.ts for the formula.
     */
    const p1Color = (hex: string) => {
        if (tileStyle.p1Palette === "afterimage") return afterimage(hex);
        // The flag is a lookup rather than a transform, and anything not in it
        // — a color some later dressing invents — is left alone rather than
        // guessed at.
        if (tileStyle.p1Palette === "patriotic") return P1_PATRIOTIC[hex] ?? hex;
        return hex;
    };
    const p1Fill = (kind: keyof typeof P1_FILL) => p1Color(P1_FILL[kind]);
    const p1Ground = () => p1Color(P1_STAR);
    /**
     * The GROUP pentaplex's own palette — PLAN §31.23. Jake, 2026-12-17:
     * *"penrose pentaplex: pallet classic, give group pentaplex it's own
     * pallet."*
     *
     * The two figures are one inflation apart and are read against each
     * other, which is the whole reason for drawing both; sharing one palette
     * made that comparison a matter of alpha. So the group asks
     * `groupPalette` and the tile's own figure asks `p1Palette`, and either
     * can be the odd one out.
     */
    const groupColor = (hex: string) => {
        if (tileStyle.groupPalette === "afterimage") return afterimage(hex);
        if (tileStyle.groupPalette === "patriotic") return P1_PATRIOTIC[hex] ?? hex;
        return hex;
    };
    const groupFill = (kind: keyof typeof P1_FILL) => groupColor(P1_FILL[kind]);
    const groupGround = () => groupColor(P1_STAR);

    /** Whether any face dressing is on, and so wants the tiles layer drawn. */
    const dressed = () => tileStyle.pentaFace || tileStyle.pentaEdge
        || tileStyle.nextgenFace || tileStyle.nextgenEdge
        || tileStyle.kitesFace || tileStyle.kitesEdge || tileStyle.ammann
        || tileStyle.curves || tileStyle.groupPentaFace || tileStyle.groupPentaEdge
        || tileStyle.groupInlayFace || tileStyle.groupInlayEdge
        || tileStyle.starsFace || tileStyle.starsEdge
        || tileStyle.nextPenta;

    /** A signed integer as a superscript, for λ = φᵐ. */
    function superscript(m: number): string {
        const digits = "⁰¹²³⁴⁵⁶⁷⁸⁹";
        return (m < 0 ? "⁻" : "") + String(Math.abs(m)).split("").map((d) => digits[+d]).join("");
    }

    /** Cursor position in grid coordinates, undoing the registration gain. */
    function screenToGrid(sx: number, sy: number, cx: number, cy: number): [number, number] {
        const g = gridGain();
        const [mx, my] = screenToMath(sx, sy, cx, cy);
        return [mx / g, my / g];
    }

    /** Place a grid-space point on screen, applying the registration gain. */
    function gridToScreen(gx: number, gy: number, cx: number, cy: number): [number, number] {
        const g = gridGain();
        return mathToScreen(gx * g, gy * g, cx, cy);
    }

    // A setting rather than a feature, so a step preset cannot switch it back on.
    let loupeEnabled = config.loupe ?? false;

    // ── DOM elements ──────────────────────────────────────────────────

    const controlsDiv = config.controls ?? document.createElement("div");
    const layerPanelDiv = config.panel ?? document.createElement("div");
    const container = config.container;
    // Only pin the box when the page asked for a size. Writing px here for an
    // implicitly sized container overrides its own CSS — which is exactly what
    // kept the viewports from ever reflowing.
    if (canvas.explicit) {
        for (const c of [container, config.containerP]) {
            if (!c) continue;
            c.style.width = `${canvas.w}px`;
            c.style.height = `${canvas.h}px`;
        }
        // The panel is a set of wrapping rows; let them wrap at the canvas edge
        // rather than run out past it.
        layerPanelDiv.style.maxWidth = `${canvas.w}px`;
        if (config.panelP) config.panelP.style.maxWidth = `${canvas.w}px`;
    }

    // ── The readout ───────────────────────────────────────────────────
    //
    // Two boxes, not one. A hover detects something on one screen and shows
    // what it dualizes to on the other, so each half of the readout belongs
    // with the thing it describes: the detection on the screen it came from,
    // the dualization on the screen that draws it. Sharing one canvas, the two
    // halves go in one box.
    //
    // Translucent, and light with dark text. Jake: the data must not have a
    // practically opaque background — it sits over the busiest part of the
    // picture and the picture has to show through — but the old translucent
    // BLACK was unreadable, and so were numbers still styled for it.
    const TIP_CSS = "position:fixed;padding:7px 11px;"
        + "background:rgba(252,252,254,0.72);color:#111;"
        + "font:600 13.5px/1.45 ui-monospace,Menlo,Consolas,monospace;"
        + "border:1.5px solid rgba(85,85,85,0.85);border-radius:4px;"
        + "box-shadow:0 2px 8px rgba(0,0,0,0.18);backdrop-filter:blur(2px);"
        + "pointer-events:none;display:none;z-index:10;";
    const tooltip = document.createElement("div");
    tooltip.style.cssText = TIP_CSS;
    /** The second box, for the Penrose screen. Unused when there is only one. */
    const tooltipP = document.createElement("div");
    tooltipP.style.cssText = TIP_CSS;
    /** Readout accents: an enabled family's number, a disabled one's, a name. */
    const TIP_ON = "#111", TIP_OFF = "#9a9aa2", TIP_NAME = "#b3550f";

    /**
     * Where a readout goes: pinned in its canvas's corner, or riding the
     * pointer. Pinned by default — Jake: the statistics were landing on the
     * very thing being hovered. Upper right: the bottom-left gutter was out of
     * view. With two canvases it is always pinned, one box to each, since two
     * boxes riding one pointer would sit on top of each other.
     */
    let hoverBox: "corner" | "pointer" = config.hoverBox ?? "corner";
    function placeTip(
        el: HTMLElement, anchor: HTMLElement, e: { clientX: number; clientY: number },
        lift: number, ride: boolean,
    ) {
        el.style.display = "block";
        if (ride && hoverBox === "pointer") {
            el.style.bottom = "auto";
            el.style.right = "auto";
            el.style.left = (e.clientX + 12) + "px";
            el.style.top = (e.clientY - lift) + "px";
            return;
        }
        const r = anchor.getBoundingClientRect();
        el.style.bottom = "auto";
        el.style.top = (r.top + 8) + "px";
        // Anchor by the right edge so a wider readout grows leftward, on-canvas.
        el.style.left = "auto";
        el.style.right = (window.innerWidth - r.right + 8) + "px";
    }
    function placeTooltip(e: { clientX: number; clientY: number }, lift = 28) {
        placeTip(tooltip, config.container, e, lift, true);
    }
    /**
     * Show the two halves of a hover: what was detected on the grid side, and
     * what it is on the Penrose side. Either may be empty.
     */
    function showReadout(
        gridHtml: string, penHtml: string,
        e: { clientX: number; clientY: number }, lift = 28,
    ) {
        if (config.containerP) {
            if (gridHtml) {
                tooltip.innerHTML = gridHtml;
                placeTip(tooltip, config.container, e, lift, false);
            } else tooltip.style.display = "none";
            if (penHtml) {
                tooltipP.innerHTML = penHtml;
                placeTip(tooltipP, config.containerP, e, lift, false);
            } else tooltipP.style.display = "none";
            return;
        }
        const both = [gridHtml, penHtml].filter(Boolean).join("<br>");
        if (!both) { hideReadout(); return; }
        tooltip.innerHTML = both;
        placeTooltip(e, lift);
    }
    function hideReadout() {
        tooltip.style.display = "none";
        tooltipP.style.display = "none";
    }

    document.body.appendChild(tooltip);
    document.body.appendChild(tooltipP);

    // ── Layers ────────────────────────────────────────────────────────

    // Split: the Penrose group in its own container, the axes in both.
    const stack = new LayerStack(config.containerP
        ? { container, groups: { Penrose: config.containerP }, mirrored: ["Axes"] }
        : container, canvas.w, canvas.h);

    // ── Features ──────────────────────────────────────────────────────
    //
    // Capabilities used to be welded to the step that introduced them — eight
    // switches on a step index, so intersection dots existed only at step 2 and
    // filled tiles only at step 6. They are flags now.
    //
    // And the view no longer knows what a page IS. A narrative imposes a feature
    // set through `setFeatures`, which is the whole of what a preset table used to
    // do from in here, with the page rather than the view deciding.

    /**
     * The container's own attributes, over the page's config — PLAN §9.8.
     *
     * Order: the view's defaults, then what the page asked for in code, then
     * what the markup says. The markup wins because a host author writing
     * `data-color="bands"` on the div means it, and because that is how a saved
     * setup is applied. And it is read BEFORE the baseline is taken, so the
     * attributes are part of this page's home and `reset()` returns to them —
     * for a widget the markup IS the page's setup.
     */
    const attrs = readAttributes(config.container);

    let features: Features = {
        ...NO_FEATURES, ...config.features, ...attrs.features,
    };

    /** How strongly the grid draws. A page fades it as the tiling takes over. */


    const tileStyle: TileStyle = {
        ...TILE_DEFAULTS, ...config.tileStyle, ...attrs.tileStyle,
    };
    /**
     * The grid's own look — PLAN §10.4.
     *
     * One object rather than two loose `let`s, so there is a single thing for
     * the baseline to copy and the inventory to describe. That is the whole of
     * the fix: `gridLineWidth` was a closure variable a slider wrote and
     * nothing captured, so `reset page` left it where the slider had put it.
     */
    const grid: GridStyle = { ...GRID_DEFAULTS, ...attrs.grid } as GridStyle;

    /** Panel rows by label, so a page can choose which are worth exposing. */
    const panelRows = new Map<string, HTMLElement>();
    /** Where each row was first appended, so sectioning can lift it out again. */
    const rowParent = new Map<string, HTMLElement>();
    const featureOnListeners: ((key: keyof Features) => void)[] = [];
    /**
     * Read-backs OUTSIDE the panel — PLAN §30.6a. A host that puts a control
     * of its own on some other furniture (the reticulum's bar carries the
     * patch) needs the same courtesy `panelSyncs` gives the panel: when a
     * style is written from anywhere, the control that reads it moves too.
     * Without this the patch box was right only while it was the thing doing
     * the writing, and a reset left it reading the old radius.
     */
    const styleWatchers: (() => void)[] = [];

    // ── The rhomb cache ───────────────────────────────────────────────
    //
    // Four layers now want the same rhombs, and collectRhombs is the expensive call
    // in the file. It depends on γ, the view and the active families — never on which
    // layer is asking. PLAN.md item 5.

    let rhombCache: Rhomb[] | null = null;
    let rhombCacheKey = "";

    /**
     * The patch's index range — DERIVED from Σγ, not measured — PLAN §24.
     *
     * Absolute across the patch rather than normalized per tile, which is
     * wieringa-roof's rule and for the same reason: otherwise a rhomb rising
     * 1→3 draws identically to one rising 2→4, and the shading says only
     * which way a face tilts, never how high it sits.
     *
     * **It used to be measured off the visible rhombs, and that was a bug.**
     * Jake, 2026-12-11: *"While moving and zooming in a non-penrose screen,
     * the indexes jump and the height shading changes."* The fifth level
     * never disappears off the class — its density decays continuously to
     * zero as Σγ approaches an integer:
     *
     *     Σγ 0.500   3–4%        Σγ 0.855   0.174%   ← Jake's 171×5
     *     Σγ 0.800   0.52%       Σγ 0.950   0.023%
     *
     * At 0.174% that is one vertex in 574, so at his γ a window of half-width
     * 12 contained none and one of 18 contained some. A single rare vertex
     * entering view dropped `lo` from 2 to 1 — relabeling every vertex,
     * flipping `levels` 4→5 and so the dressing policy, and changing the ramp
     * denominator 3→4. Measuring a tail is a sampling question, not a
     * property of the tiling.
     *
     * Derived instead, from §23's window. ΣK ∈ [Σγ, Σγ + 5), and
     *
     *     lo = ⌊Σγ⌋ + 1           both on the class and off it
     *     hi = lo + 3 on Penrose, lo + 4 otherwise
     *
     * `Math.round` rather than `Math.floor` when the class test passes, so a
     * Σγ that is 1 − 1e-12 is not read as 0.
     *
     * No reduction is needed for Σγ > 5: `lo` tracks the actual offsets, and
     * everything downstream normalizes by it, so Σγ = 6 and Σγ = 1 produce
     * the same labels (§23.2).
     *
     * Off the pentagrid there is no such theory, so n ≠ 5 still measures.
     */
    let indexRangeCache: { lo: number; hi: number } | null = null;
    function indexRange(): { lo: number; hi: number } {
        if (indexRangeCache) return indexRangeCache;
        // `replaySum` while the animation is drawing a γ the model has left
        // — PLAN §30.15. Overridden rather than derived from `model.gamma`,
        // because §24 made this read the SET's exact sum on purpose and a
        // float sum is not the same question.
        const sum = replaySum ?? gammaSet.getSum();
        const penrose = penroseCondition(sum, model.n);
        if (penrose !== null) {
            const m = penrose ? Math.round(sum) : Math.floor(sum);
            const lo = m + 1;
            indexRangeCache = { lo, hi: lo + (penrose ? 3 : 4) };
            return indexRangeCache;
        }
        // n ≠ 5: measure, as this always did. Over the tiling proper — the
        // rhombs not stacked in a 2k-gon, since a stack's fan can carry a
        // GHOST vertex, a tuple of a region with no area.
        let lo = Infinity, hi = -Infinity;
        const all = currentRhombs();
        const laid = all.filter((r) => !isStacked(r));
        for (const r of laid.length ? laid : all) {
            for (const K of r.kTuples) {
                const m = vertexIndex(K);
                if (m < lo) lo = m;
                if (m > hi) hi = m;
            }
        }
        if (!(lo < hi)) { lo = 0; hi = 1; }
        indexRangeCache = { lo, hi };
        return indexRangeCache;
    }

    /**
     * Which rhomb group each tile belongs to, by position in currentRhombs().
     * From findClusters, so it is exactly sun-star's reading; null for a tile in
     * no complete group, and for every tile when groups are undefined.
     */
    let groupCache: Map<Rhomb, ClusterKind> | null = null;
    function groupOf(rhomb: Rhomb): ClusterKind | null {
        if (!groupCache) {
            const rhombs = currentRhombs();
            const out = new Map<Rhomb, ClusterKind>();
            const res = findClusters(rhombs);
            if (res.defined) {
                for (const c of res.clusters) {
                    if (!c.kind) continue;
                    for (const k of c.rhombs) out.set(rhombs[k], c.kind);
                }
            }
            groupCache = out;
        }
        return groupCache.get(rhomb) ?? null;
    }

    /** The P1 pentagons on the current rhombs — see geometry/clusters.ts. */
    let p1Cache: P1Pentagon[] | null = null;
    function p1Pentagons(): P1Pentagon[] {
        if (!p1Cache) p1Cache = geoP1(currentRhombs(), directions);
        return p1Cache;
    }

    /**
     * The NEXT generation's pentagons: `penta` applied to the deflated rhombs.
     *
     * The deflation is a grid in its own right — γ″ⱼ = −(γⱼ₊₂ + γⱼ₊₃), the
     * tiling at 1/φ — so rather than cut the pentagons out of this tile's own
     * halves, which arrive as triangles with no orientation of their own, the
     * deflated grid is collected and `rhombPentagons` run on it unchanged. That
     * gets every sub-rhomb's extreme corner from the thing that defines it
     * instead of from a rule guessed per tile. Measured: every vertex of this
     * tiling is a vertex of that one, 289 of 289 well inside a sun patch.
     *
     * The result is scaled by 1/φ into this tiling's units and cached with the
     * rhombs. No edges are drawn: Jake asked for the pentagons alone.
     */
    interface NextPenta { x: number; y: number; pts: Vec2[]; style: string; alpha: number }
    /**
     * Bucketed by a 1.5-unit cell, because a tile only has to ask about the
     * pentagons near it. Scanning the whole list per tile is what drawP1 does
     * and gets away with — there are few P1 pentagons — but this generation has
     * φ² times as many rhombs and three pentagons each, so zoomed out it was
     * tiles × pentagons and the page stopped.
     */
    const NEXT_CELL = 1.5;
    interface NextPentaSet { list: NextPenta[]; cells: Map<string, NextPenta[]> }
    let nextPentaCache: NextPentaSet | null = null;
    // Cleared with the rhombs, like the rest — but it also depends on SWITCHES,
    // and setTileStyle clears nothing, so they are in the key. Both of them:
    // the pentagons carry their own color, so the afterimage belongs here too,
    // which a handler clearing the cache by hand would get right only when the
    // handler is what changed it.
    let nextPentaKey = "";
    function nextPentas(): NextPentaSet {
        const cacheKey = `${tileStyle.offPenrose}|${tileStyle.p1Palette}`;
        if (nextPentaCache && cacheKey === nextPentaKey) return nextPentaCache;
        nextPentaKey = cacheKey;
        const n = model.n;
        const gd = model.gamma.map((_, j) => -(model.gamma[(j + 2) % n] + model.gamma[(j + 3) % n]));
        const base = computeRect();
        const sub = geoCollectRhombs(
            { n, directions: model.directions, gamma: gd, edges: model.edges },
            { xMin: base.xMin * PHI, xMax: base.xMax * PHI,
              yMin: base.yMin * PHI, yMax: base.yMax * PHI },
            { gain: gridGain() },
        );
        // The range is read off the LAID tiles only. A deflated singularity
        // stacks rhombs on one crossing and their corners carry the 2k-gon's
        // ghost levels, which would widen the range past four and silence the
        // whole decoration — the same trap indexRange() avoids here.
        const crowd = new Map<string, number>();
        for (const r of sub) {
            const k = `${r.x0.toFixed(6)},${r.y0.toFixed(6)}`;
            crowd.set(k, (crowd.get(k) ?? 0) + 1);
        }
        const stacked = (r: Rhomb) => (crowd.get(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`) ?? 0) > 1;
        let lo = Infinity, hi = -Infinity;
        for (const r of sub) {
            if (stacked(r)) continue;
            for (const K of r.kTuples) {
                const m = vertexIndex(K);
                if (m < lo) lo = m;
                if (m > hi) hi = m;
            }
        }
        const levels = hi - lo + 1;
        const out: NextPenta[] = [];
        // The same rule the other dressings follow: four levels places it
        // outright, five only with off Penrose, and then both readings at half.
        const placeable = levels === 4 || (levels === 5 && tileStyle.offPenrose);
        if (placeable) {
            for (const r of sub) {
                if (stacked(r)) continue;            // a superposition dresses nothing
                // The AMALGAM on a KP rhomb, whatever the pentaplex's own
                // picker says: these pieces go into a scene as geometry, with
                // no clip to carry, so a cross-cut quarter has nowhere to be
                // cut (§30.29). The deflation is the one figure without a KP
                // variant for that reason.
                for (const { extAt, alpha } of dressings(r, lo, levels, "amalgam")) {
                    const parts = rhombPentagons(r, lo, levels, extAt);
                    const add2 = (pts: Vec2[], style: string) => {
                        let cx2 = 0, cy2 = 0;
                        for (const [x, y] of pts) { cx2 += x; cy2 += y; }
                        out.push({
                            x: cx2 / pts.length / PHI, y: cy2 / pts.length / PHI,
                            pts: pts.map(([x, y]) => [x / PHI, y / PHI] as Vec2),
                            style, alpha,
                        });
                    };
                    for (const o of parts.orange) add2(o, p1Fill("Pe1"));
                    if (parts.yellow) add2(parts.yellow, p1Fill("Pe3"));
                }
            }
        }
        const cells = new Map<string, NextPenta[]>();
        for (const p of out) {
            const k = `${Math.floor(p.x / NEXT_CELL)},${Math.floor(p.y / NEXT_CELL)}`;
            const at = cells.get(k);
            if (at) at.push(p); else cells.set(k, [p]);
        }
        nextPentaCache = { list: out, cells };
        return nextPentaCache;
    }

    /**
     * The GROUP pentaplex: `penta` applied to the generation ABOVE — PLAN §11.17.
     *
     * The mirror of `nextPentas`, one generation the other way. That one takes
     * the deflation γ″ⱼ = −(γⱼ₊₂ + γⱼ₊₃) at 1/φ; this takes the inflation
     * γ′ⱼ = γⱼ₋₁ + γⱼ₊₁ at φ, which is the same grid `big-rhombs` draws. The
     * inflation is RAW — no preimage shift and no `reduce()`, which is what
     * `GammaSet.inflate` would add — because reducing a phase by a whole turn
     * translates the tiling and the two generations stop registering. §11.17
     * has that trap written down; it cost three tries.
     *
     * **Why this figure and not the P1 one it replaces.** Jake, 2026-11-30:
     * *"Every rhomb group has a matching pentaplex st* in its center."*
     * Measured: a rhomb group's center IS a vertex of the generation above —
     * 43 of 43, 41 of 41, 40 of 40 across three γ — and the inlay puts its star
     * gaps at that tiling's vertices, so a star lands in the middle of every
     * group by construction. And it costs two shapes, thick and thin, where the
     * group P1 wanted three schemes spanning whole groups.
     */
    const GROUP_CELL = NEXT_CELL * PHI;
    /**
     * The tiles come back with the pentagons because the BLUE is the ground.
     *
     * `rhombPentagons` gives the yellow Pe3 and the orange Pe1 and nothing
     * else: everything a pentagon does not cover — the Pe5 and the whole star
     * family — is blue, and blue is painted as the tile underneath rather than
     * as a shape. Without the tiles there is no ground, and the star gaps come
     * out unpainted. Jake, 2026-11-30: *"a problem with for-groups. The st* are
     * not assigned colors."*
     */
    interface GroupPentaSet extends NextPentaSet { tiles: Vec2[][] }
    let groupPentaCache: GroupPentaSet | null = null;
    let groupPentaKey = "";
    function groupPentas(): GroupPentaSet {
        const cacheKey = `${tileStyle.offPenrose}|${tileStyle.p1Palette}`;
        if (groupPentaCache && cacheKey === groupPentaKey) return groupPentaCache;
        groupPentaKey = cacheKey;
        const n = model.n;
        const gu = model.gamma.map((_, j) =>
            model.gamma[(j - 1 + n) % n] + model.gamma[(j + 1) % n]);
        const base = computeRect();
        const up = geoCollectRhombs(
            { n, directions: model.directions, gamma: gu, edges: model.edges },
            { xMin: base.xMin / PHI, xMax: base.xMax / PHI,
              yMin: base.yMin / PHI, yMax: base.yMax / PHI },
            { gain: gridGain() },
        );
        // Its own index range, read off the laid tiles — the inflation is a
        // grid in its own right and its levels need not be this one's. Measured:
        // a Penrose patch and its inflation share 1..4, but the sun's 2..5 goes
        // to 3..6, and class 1/2's five levels become four, because 1/2 inflates
        // INTO Penrose. Taking this tiling's range would be wrong on all three.
        const crowd = new Map<string, number>();
        for (const r of up) {
            const k = `${r.x0.toFixed(6)},${r.y0.toFixed(6)}`;
            crowd.set(k, (crowd.get(k) ?? 0) + 1);
        }
        const stacked = (r: Rhomb) => (crowd.get(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`) ?? 0) > 1;
        let lo = Infinity, hi = -Infinity;
        for (const r of up) {
            if (stacked(r)) continue;
            for (const K of r.kTuples) {
                const m = vertexIndex(K);
                if (m < lo) lo = m;
                if (m > hi) hi = m;
            }
        }
        const levels = hi - lo + 1;
        const out: NextPenta[] = [];
        const tiles: Vec2[][] = [];
        const placeable = levels === 4 || (levels === 5 && tileStyle.offPenrose);
        if (placeable) {
            for (const r of up) {
                if (stacked(r)) continue;
                tiles.push(r.vertices.map(([x, y]) => [x * PHI, y * PHI] as Vec2));
                for (const { extAt, alpha } of dressings(r, lo, levels, "amalgam")) {
                    const parts = rhombPentagons(r, lo, levels, extAt);
                    const add = (pts: Vec2[], style: string) => {
                        let mx = 0, my = 0;
                        for (const [x, y] of pts) { mx += x; my += y; }
                        out.push({
                            x: mx / pts.length * PHI, y: my / pts.length * PHI,
                            pts: pts.map(([x, y]) => [x * PHI, y * PHI] as Vec2),
                            style, alpha,
                        });
                    };
                    for (const o of parts.orange) add(o, p1Fill("Pe1"));
                    if (parts.yellow) add(parts.yellow, p1Fill("Pe3"));
                }
            }
        }
        const cells = new Map<string, NextPenta[]>();
        for (const q of out) {
            const k = `${Math.floor(q.x / GROUP_CELL)},${Math.floor(q.y / GROUP_CELL)}`;
            const at = cells.get(k);
            if (at) at.push(q); else cells.set(k, [q]);
        }
        groupPentaCache = { list: out, cells, tiles };
        return groupPentaCache;
    }

    /**
     * wieringa-roof's `t`, on ONE absolute scale — PLAN §24.
     *
     * −1 at `lo` and +1 at `lo + 4`: the five-level window, whether or not
     * the patch uses all of it. Jake, 2026-12-11: *"Should there be a single
     * height ramp brightnesswise? 1 to 5"* — yes, and it was not. Dividing by
     * `hi − lo` gave 2/3 of the range per level on a Penrose patch and 2/4
     * off it, so the same index was a different gray depending on the class,
     * and on whether that one rare vertex happened to be on screen.
     *
     * A Penrose patch runs `lo … lo+3` and so reaches only +½: it genuinely
     * lacks the top band, and now looks like it. The gain is that a gray
     * means one height everywhere — across classes, across moiré's two
     * canvases under `sync`, and in agreement with `vertexHeight`, which is
     * `RISE · vertexIndex` and has always been absolute.
     */
    function rampT(index: number): number {
        const { lo } = indexRange();
        const t = (index - lo - 2) / 2;
        // Hills for dales — §17.9. The shading inverts with the convention;
        // the isoglosses do not move, being contours of the same function.
        return gammaSet.getHeightFlip() ? -t : t;
    }

    /** A color at height t: towards white above the middle, black below. */
    function rampColor(base: string, t: number): string {
        return shade(base, Math.sign(t) * Math.abs(t) * RAMP * tileStyle.ramp);
    }

    /**
     * The patch, held still — PLAN §30.6a. Jake, 2026-12-18: *"when I'm on
     * moire, I'm using a patch that varies when I size. A floating patch size
     * setting on the reticulum that I can freeze so I can do close-ups
     * without the patch moving."*
     *
     * Normally the collected patch follows the view: zoom in and fewer tiles
     * are built, which is right for looking around and wrong for looking
     * CLOSELY at one place — the tiling under the lens keeps being rebuilt
     * from a different window, so a solved or counted patch is not the same
     * patch a moment later. Frozen, the rect is whatever it was at the
     * moment of freezing and stays there through any zoom or pan.
     */
    let frozenRect: ViewRect | null = null;
    /** The trim in force while frozen, if the frozen patch had one. */
    let frozenRadius: number | null = null;
    /**
     * The radius the patch is TRIMMED to, or null for "whatever the view
     * shows" — PLAN §30.6c. Jake, 2026-12-19: *"I was hoping that you used a
     * roughly dodeconal area rather than the screen rectangle as a
     * boundary."*
     *
     * A radius the reader set is a statement about the plane, and a patch of
     * plane has no reason to be the shape of a window. Following the view it
     * stays rectangular — there the point IS the window, and a disc would
     * leave the corners of the canvas empty.
     */
    function trimRadius(): number | null {
        if (frozenRect) return frozenRadius;
        // ONLY A RADIUS THE READER HELD. The floor below is a bigger WINDOW,
        // not a decagon — Jake, 2026-12-19: *"Behavior while not held should
        // be almost the same as before ('the old way')"*, and the old way is
        // a rectangle. The decagon is what a radius means, and the floor is
        // not a radius anybody asked for.
        return tileStyle.collectRadius > 0 ? tileStyle.collectRadius : null;
    }
    /**
     * Inside the patch's DECAGON: the regular 10-gon of inradius r about the
     * view's center, which is the decagon inscribed in the square of
     * half-width r — so trimming never asks for plane the rect did not
     * collect. Five normals do ten sides, by |·|.
     */
    function inPatch(x: number, y: number, r: number, cx: number, cy: number): boolean {
        const dx = x - cx, dy = y - cy;
        for (let k = 0; k < 5; k++) {
            const t = k * Math.PI / 5;
            if (Math.abs(dx * Math.cos(t) + dy * Math.sin(t)) > r) return false;
        }
        return true;
    }
    /** The rect the patch would be collected over right now. */
    function collectRect(): ViewRect {
        if (frozenRect) return frozenRect;
        const base = computeRect();
        const asked = config.collectRect ? config.collectRect(base) : base;
        // A radius in TILING units about the view's center, not a multiple of
        // the window: the point of setting it is to say how much plane there
        // is, in the plane's own units. Held, or — zoomed in past the floor —
        // the floor itself, which is the rest of "the old way, modified".
        if (tileStyle.collectRadius > 0) {
            const r = tileStyle.collectRadius;
            return { xMin: viewX - r, xMax: viewX + r, yMin: viewY - r, yMax: viewY + r };
        }
        // ALWAYS A MINIMUM FIELD — Jake, 2026-12-19. Zoomed in, the view asks
        // for less plane than is worth building, and then the patch under the
        // lens is smaller than the thing being studied: pan a little and the
        // tiling is rebuilt from a different window. Below the floor the patch
        // is the floor — the same rectangle the old way gives, grown to it.
        //
        // NOT OVER A HOST'S OWN RECT, though: `config.collectRect` is a page
        // saying what it wants collected, and the roof says `patchRadius: 1`
        // and means it. A default is not an instruction; this floor lifts the
        // default only.
        if (config.collectRect) return asked;
        const have = Math.max((asked.xMax - asked.xMin) / 2,
                              (asked.yMax - asked.yMin) / 2);
        if (have < PATCH_MIN) {
            return { xMin: viewX - PATCH_MIN, xMax: viewX + PATCH_MIN,
                     yMin: viewY - PATCH_MIN, yMax: viewY + PATCH_MIN };
        }
        return asked;
    }

    /**
     * The radius the patch IS, in tiling units — PLAN §30.6a. Jake,
     * 2026-12-19: *"Since 'patch' size starts unfrozen, it should display the
     * current computed radius of the patch."*
     *
     * Half the LONGER span, so that typing back the number a reader is shown
     * covers at least what they were already looking at: the window is wider
     * than it is tall, and the forced form is a square.
     */
    function patchRadius(): number {
        const r = collectRect();
        return Math.max((r.xMax - r.xMin) / 2, (r.yMax - r.yMin) / 2);
    }

    /**
     * Cut the collected square down to the patch's decagon (§30.6c). By the
     * tile's CENTER, so a tile is in or out whole — a clipped rhomb is not a
     * rhomb, and every count downstream is a count of tiles.
     */
    function trimPatch(rhombs: Rhomb[]): Rhomb[] {
        const r = trimRadius();
        if (r === null) return rhombs;
        // Frozen, the decagon is where it was frozen, not where the view has
        // since gone.
        const cx = frozenRect ? (frozenRect.xMin + frozenRect.xMax) / 2 : viewX;
        const cy = frozenRect ? (frozenRect.yMin + frozenRect.yMax) / 2 : viewY;
        return rhombs.filter((rh) => {
            let x = 0, y = 0;
            for (const v of rh.vertices) { x += v[0]; y += v[1]; }
            return inPatch(x / 4, y / 4, r, cx, cy);
        });
    }

    /**
     * THE PATCH, ARROWED — PLAN §30.24. One solve per γ and patch, cached the
     * way the rhombs are: it is 32 ms over 740 tiles, which is nothing once a
     * frame and far too much every frame.
     *
     * Null when the switch is off, when the window is four levels (there is
     * nothing to decide — every tile is forced, §30.22a) or when the four
     * tiles cannot arrow the patch at all, which is the four-level trap and
     * the one case where the amalgam is the honest picture.
     */
    let kpCache: Solved | null = null;
    let kpKey = "";
    function kpSolved(): Solved | null {
        if (!tileStyle.kp) return null;
        const rhombs = currentRhombs();
        const key = `${rhombCacheKey}|${gammaSet.exact().join(",")}`;
        if (key === kpKey) return kpCache;
        kpKey = key;
        // THE WINDOW IS THE CLASS'S, NOT THE PATCH'S — PLAN §30.26. The view
        // has always taken it from the class for n = 5: off the class the
        // index takes five values somewhere, whether or not this patch is big
        // enough to show the fifth. The solver used to measure instead, and a
        // patch that measured four forced every tile as though the class were
        // 0 and then contradicted itself — which is why the amalgam survived
        // between classes 0.08 and 0.18, where the fifth level is 17.9 out
        // and the patch reaches 15.
        const { lo, hi } = indexRange();
        kpCache = solvePatch(model, rhombs, undefined, { lo, levels: hi - lo + 1 });
        return kpCache;
    }
    /** What the solve chose for one tile, by its crossing. */
    function kpOpt(r: Rhomb): Opt | null {
        const st = kpSolved();
        if (!st) return null;
        if (!kpByCrossing || kpByCrossingFor !== st) {
            kpByCrossing = new Map();
            st.rhombs.forEach((q, i) => kpByCrossing!.set(crossingOf(q), st.opt[i]));
            kpByCrossingFor = st;
        }
        return kpByCrossing.get(crossingOf(r)) ?? null;
    }
    let kpByCrossing: Map<string, Opt> | null = null;
    let kpByCrossingFor: Solved | null = null;

    function currentRhombs(): Rhomb[] {
        const vis = collectRect();
        // The rect is part of the key: a host that widens it for a camera must
        // recollect when the camera moves, and nothing else here would notice.
        const key = [
            // The view only matters while the patch follows it. Frozen, the
            // same rect must not be recollected on every zoom step.
            frozenRect ? "frozen" : `${scale}|${viewX}|${viewY}`,
            gammaSet.exact().join(",") + replayTag,
            gammaSet.enabledFlags().map((b) => (b ? 1 : 0)).join(""),
            gammaSet.lineFlags().map((n) => (n === null ? "*" : n)).join(","),
            String(gammaSet.isolated()),
            vis.xMin.toFixed(3), vis.xMax.toFixed(3),
            vis.yMin.toFixed(3), vis.yMax.toFixed(3),
            // The trim is not implied by the rect: the decagon is cut out of
            // the same square the rect describes.
            String(trimRadius()),
        ].join("|");
        if (rhombCache && key === rhombCacheKey) return rhombCache;
        rhombCache = trimPatch(collectRhombs(vis));
        stackedCache = null;
        stackSiteCache = null;
        indexRangeCache = null;
        groupCache = null;
        p1Cache = null;
        p1KindCache = null;
        nextPentaCache = null;
        groupPentaCache = null;
        friendCache = null;
        pentaKindCache = null;
        rhombCacheKey = key;
        return rhombCache;
    }

    // ── Register the layers ───────────────────────────────────────────
    //
    // Layers declare when they want to be drawn rather than being switched on by
    // draw(). A step preset changes what the predicates read, and the right things
    // appear — nothing has to remember to update a flag. Anything with a `group`
    // gets a panel toggle for free, which is what makes registering one from an
    // exploration page worth doing.


    stack.add({
        // No `group`: its switch is in the K-regions cluster, not on the
        // Pentagrid row. One fact, one switch.
        id: "background", label: "K-regions", z: 5, group: "Pentagrid",
        visible: () => features.kRegions,
        draw: (c) => withView(gridView(), () => drawKRegions(c.ctx, c.cx, c.cy)),
    });

    // ONE canvas for all n families, not one each.
    //
    // A canvas per family bought nothing measurable: `drawAll` redraws every
    // visible layer anyway, so there was no selective redraw to gain; all n shared
    // the same opacity expression; and they sat at contiguous z with nothing
    // interleaved. What they cost was real — a full-size canvas each, five of
    // thirteen at n = 5 and seven of fifteen at n = 7. Skipping a disabled family
    // is an `if` in the loop, which is all the separate canvases were doing.
    stack.add({
        id: "grid", label: "Grid", z: 10, group: "Pentagrid",
        visible: () => features.gridLines,
        opacity: () => grid.gridAlpha,
        draw: (c) => withView(gridView(), () => {
            for (let j = 0; j < model.n; j++) {
                if (!familyShown(j)) continue;       // the ribbons row, honored
                drawGridFamily(c.ctx, j, c.w, c.h, c.cx, c.cy);
            }
        }),
    });

    stack.add({
        // In FRONT of the grid and the tiling: an axis behind the thing it
        // measures is decoration, not a reference.
        id: "axes", label: "Axes", z: 70, group: "Axes",
        visible: () => features.axes || features.center,
        draw: (c) => {
            if (features.axes) drawAxes(c.ctx, c.w, c.h, c.cx, c.cy);
            if (features.center) drawCenter(c.ctx, c.cx, c.cy);
        },
    });

    stack.add({
        // Immediately under the tiling: a crossing is the tile's source, and
        // the dot should show through where the tile is transparent, not sit on top.
        id: "dots", label: "Dots", z: 29, group: "Pentagrid",
        visible: () => features.intersectionDots,
        draw: (c) => withView(gridView(), () =>
            drawIntersectionDots(c.ctx, c.cx, c.cy, computeRect())),
    });

    stack.add({
        /**
         * The Ammann quasilattice. Jake: draw it in normal colors so the
         * spacing shows, and on the grid.
         *
         * So: z 11, immediately over the gridlines, in the same family colors,
         * and in the TILING frame rather than the grid's — which is where the
         * bars are measured and where the registration puts the two together.
         * Under the tiles, like the grid itself, because it is a grid object.
         */
        id: "ammann-grid", label: "Ammann", z: 11, group: "Pentagrid",
        visible: () => features.ammannGrid && model.n === 5,
        draw: (c) => drawAmmannGrid(c.ctx, c.w, c.h, c.cx, c.cy),
    });

    stack.add({
        // Switched from the K-regions cluster, like the regions themselves.
        id: "klabels", label: "K-labels", z: 28, group: "Pentagrid",
        visible: () => features.kLabels,
        draw: (c) => withView(gridView(), () => drawKEdgeLabels(c.ctx, c.cx, c.cy)),
    });

    // The tiling. Its own group so the whole thing can move in front of the
    // pentagrid or behind it in one call.
    const PENROSE_Z_BACK = 6;    // above the K-regions, below the grid
    const PENROSE_Z_FRONT = 30;  // above the grid, below the overlays and axes
    let penroseInFront = true;

    stack.add({
        id: "penrose-tiles", label: "Tiles", z: PENROSE_Z_FRONT, group: "Penrose",
        // A dressing lives in this layer, so it has to be able to raise it: with
        // `faces` off and penta on, the old answer was to draw nothing at all.
        // What `faces` then decides is only whether the SYSTEM fill goes down
        // underneath — which is how the pentagons can be had without a
        // thick/thin ground behind them.
        visible: () => features.penroseTiles || dressed(),
        draw: (c) => {
            drawRhombs(c.ctx, currentRhombs().filter((r) => !isStacked(r)), c.cx, c.cy, true);
            drawResolutions(c.ctx, c.cx, c.cy, true);
        },
    });
    stack.add({
        /**
         * The singularity as its own transition, stopped halfway — §30.6.
         *
         * ITS OWN LAYER, and that is the fix rather than a tidy-up: it was
         * drawn inside `penrose-tiles`, whose `visible` asks for faces or a
         * dressing, so switching faces off switched the figure off with them.
         * Jake was looking at exactly that — "with edges and faces disable" —
         * and the one thing he wanted to see was the one thing that could not
         * draw. A figure with its own switch needs its own layer.
         */
        id: "necker", label: "Necker", z: PENROSE_Z_FRONT + 2, group: "Penrose",
        // No switch of its own. Where the grid is halted on a singularity
        // there is a figure to draw and it draws it; everywhere else
        // `currentResolutions()` is empty and it draws nothing. That is
        // Jake's rule — the half necker is what a halted γ LOOKS like, not a
        // mode you turn on.
        // AND THE DRESSINGS — PLAN §31.19. Jake, 2026-12-17: *"Animation not
        // occuring when faces checkmark is off. There are still faces
        // technically. And edges count."* Right twice over: the tiles layer
        // raises itself for a dressing — `visible` there is `penroseTiles ||
        // dressed()` — so with faces and edges off and the pentaplex on there
        // IS a picture, and the one thing that could not draw was the figure
        // the flip is about. The same mistake §20.16b caught, one gate along.
        visible: () => features.penroseTiles || features.penroseEdges || dressed(),
        draw: (c) => drawNecker(c.ctx, c.cx, c.cy),
    });
    stack.add({
        /**
         * The generation ABOVE this one, outlined over the patch.
         *
         * next-gen reads downward — the deflation, γ″ⱼ = −(γⱼ₊₂+γⱼ₊₃) at λ/φ,
         * drawn inside each tile. This reads upward: the INFLATION, which is
         * the Penrose-preserving pre-image γ′ⱼ = γⱼ₋₁ + γⱼ₊₁ at λ·φ. It is a
         * grid in its own right, so it is collected as one and its coordinates
         * multiplied by φ to land in this tiling's units. Measured: every
         * inflated vertex well inside the patch is a vertex of the patch —
         * 209 of 209 at the sun — which is what makes it the generation above
         * rather than a figure laid on top.
         *
         * Placed by the groups, not by one tile's index, which is why it sits
         * with P1 in the panel rather than with the per-tile dressings.
         */
        id: "big-rhombs", label: "Big rhombs", z: PENROSE_Z_FRONT + 4, group: "Penrose",
        visible: () => (tileStyle.bigRhombsFace || tileStyle.bigRhombsGrid)
            && model.n === 5,
        draw: (c) => {
            const n = model.n;
            const gp = model.gamma.map((_, j) =>
                model.gamma[(j - 1 + n) % n] + model.gamma[(j + 1) % n]);
            const base = computeRect();
            const up: Pentagrid = {
                n, directions: model.directions, gamma: gp, edges: model.edges,
            };
            const rhombs = geoCollectRhombs(up, {
                xMin: base.xMin / PHI, xMax: base.xMax / PHI,
                yMin: base.yMin / PHI, yMax: base.yMax / PHI,
            }, { gain: gridGain() });
            for (const r of rhombs) {
                c.ctx.beginPath();
                r.vertices.forEach(([vx, vy], i) => {
                    const [sx, sy] = mathToScreen(vx * PHI, vy * PHI, c.cx, c.cy);
                    if (i === 0) c.ctx.moveTo(sx, sy); else c.ctx.lineTo(sx, sy);
                });
                c.ctx.closePath();
                if (tileStyle.bigRhombsFace) {
                    c.ctx.save();
                    c.ctx.globalAlpha = 0.16;
                    c.ctx.fillStyle = r.thick ? THICK_FILL : THIN_FILL;
                    c.ctx.fill();
                    c.ctx.restore();
                }
                if (tileStyle.bigRhombsGrid) {
                    c.ctx.strokeStyle = "#8c2d4a";
                    c.ctx.lineWidth = 2.2;
                    c.ctx.stroke();
                }
            }
        },
    });
    stack.add({
        id: "penrose-edges", label: "Edges", z: PENROSE_Z_FRONT + 1, group: "Penrose",
        visible: () => features.penroseEdges,
        draw: (c) => {
            // The laid-out tiles, solid. The superposed ones at a concurrency
            // have their edges too — they are the superposition itself — but as
            // pseudo edges, dotted, on the switch beside this one.
            drawRhombs(c.ctx, currentRhombs().filter((r) => !isStacked(r)), c.cx, c.cy, false);
            drawResolutions(c.ctx, c.cx, c.cy, false);
        },
    });
    stack.add({
        // The outlines, on their own switch and above the ordinary edges: Jake
        // asked for them "independent of other edge states", so nothing here
        // consults `penroseEdges`, `boldEdges` or the arrows, and they do not
        // consult this. All six switches off draws nothing, which is also why
        // that is the visibility test rather than a feature flag of its own.
        id: "penrose-outlines", label: "Outlines", z: PENROSE_Z_FRONT + 1, group: "Penrose",
        visible: () => anyOutline(),
        draw: (c) => {
            const laid = currentRhombs().filter((r) => !isStacked(r));
            if (tileStyle.outlineCut) drawCuts(c.ctx, laid, c.cx, c.cy);
            else drawOutlines(c.ctx, laid, c.cx, c.cy);
        },
    });
    stack.add({
        /**
         * All five friends' outlines — Reitebuch's Figure 9, PLAN §17.7.
         *
         * Above the outlines layer because it includes that tiling's own, in
         * its own color: with this on, the black outlines underneath are the
         * same curves and can be left off.
         */
        id: "penrose-friends", label: "Friends", z: PENROSE_Z_FRONT + 2, group: "Penrose",
        visible: () => anyFriend() && anyOutline() && model.n === 5,
        draw: (c) => drawFriends(c.ctx, c.cx, c.cy),
    });
    stack.add({
        // The superposed tiles' edges, dotted, on their own switch. See Features.
        id: "penrose-pseudo", label: "Pseudo edges", z: PENROSE_Z_FRONT + 1, group: "Penrose",
        visible: () => features.pseudoEdges,
        draw: (c) => drawRhombs(
            c.ctx, currentRhombs().filter((r) => isStacked(r)), c.cx, c.cy, false, true),
    });
    stack.add({
        id: "penrose-decor", label: "Arcs", z: PENROSE_Z_FRONT + 2, group: "Penrose",
        visible: () => features.penroseDecor || features.arrows
            || tileStyle.arrowDots,
        draw: (c) => {
            const laid = currentRhombs().filter((r) => !isStacked(r));
            if (features.penroseDecor) drawPenroseDecor(c.ctx, laid, c.cx, c.cy);
            if (features.arrows) drawArrows(c.ctx, laid, c.cx, c.cy);
            // Independently of the arrows, and of whether they are drawn at
            // all — `arrowStyle: "dots"` already draws them, so that case is
            // left to it rather than drawn twice.
            if (tileStyle.arrowDots
                && !(features.arrows && tileStyle.arrowStyle === "dots")) {
                drawDotsPass(c.ctx, laid, c.cx, c.cy);
            }
        },
    });
    stack.add({
        id: "penrose-vertices", label: "Vertices", z: PENROSE_Z_FRONT + 3, group: "Penrose",
        // Also runs when only the hover wants vertices, because it populates the
        // pick list; `show` decides whether anything is actually painted.
        visible: () => features.penroseVertices || features.hoverVertex
            || tileStyle.veBalls,
        draw: (c) => {
            drawDualVertices(c.ctx, currentRhombs(), c.cx, c.cy, features.penroseVertices);
            // Over the marks, since a ball replaces what the mark would say.
            if (tileStyle.veBalls) drawVeBalls(c.ctx, currentRhombs(), c.cx, c.cy);
        },
    });

    function restackPenrose() {
        stack.setGroupZ("Penrose", penroseInFront ? PENROSE_Z_FRONT : PENROSE_Z_BACK);
    }

    // Overlays the stack sizes but does not draw, and the input surface — one
    // set per container. A hover draws its grid half on hlG and its Penrose
    // half on hlP; with one container those are the same canvas.
    const highlights = stack.containers.map((c) => stack.addRaw(55, "none", c));
    const hlG = highlights[0].ctx;
    const hlP = (config.containerP ? highlights[stack.containers.indexOf(config.containerP)] : highlights[0]).ctx;
    const hlSame = hlG === hlP;
    const footprint = stack.addRaw(60);
    const footprintCtx = footprint.ctx;

    const eventCanvases = stack.containers.map((c) => stack.addRaw(100, "auto", c).canvas);
    /**
     * Bind an input handler on every container's input surface. The surface it
     * fired on comes as the second argument — not e.currentTarget, which a
     * synthetic event from the tests does not carry.
     */
    function onEvent<K extends keyof HTMLElementEventMap>(
        type: K, handler: (e: HTMLElementEventMap[K], surface: HTMLCanvasElement) => void,
        opts?: AddEventListenerOptions,
    ) {
        for (const c of eventCanvases) c.addEventListener(type, (e) => handler(e, c), opts);
    }
    /**
     * Which surface is the grid's and which the Penrose group's.
     *
     * An element lives on its own canvas: a region is on the grid and a face is
     * on the tiling, so a hover answers only where its target is drawn. With
     * one container they are the same surface and both sides answer on it.
     */
    const gridSurface = eventCanvases[Math.max(0, stack.containers.indexOf(config.container))];
    const penSurface = config.containerP
        ? eventCanvases[stack.containers.indexOf(config.containerP)]
        : gridSurface;

    function setCursor(cursor: string) {
        for (const c of eventCanvases) c.style.cursor = cursor;
    }
    setCursor("grab");

    // ── The γ bank ────────────────────────────────────────────────────
    //
    // A view over the values, nothing more: it reports which slider moved and
    // which label was clicked, and renders what it is told. The constraint —
    // that one index is computed from the others so Σγ = 0 — is ours, not its.

    mountGammaControls(gammaSet, controlsDiv, { colors: COLORS });

    // ── Regularity meter ──────────────────────────────────────────────
    //
    // Regularity says no three grid lines are concurrent, so every region has
    // positive area. It does NOT bound that area below: as the line indices range
    // over Z the near-concurrency defects equidistribute, so for every gamma the
    // infimum of region size over the plane is zero. Enforcing a minimum is
    // therefore impossible, and undesirable besides — a region collapsing through
    // zero is the phason flip, which is the thing worth looking at. So we measure
    // rather than enforce, in pixels, over the visible window. See PLAN.md item 1.


    // A point where three or more lines actually meet. This is not a small region —
    // it has no interior at all — and no magnification will ever open it up. It is
    // where de Bruijn's construction is genuinely undefined, so it is reported
    // separately and far more loudly. The default γ = 0 puts one at the origin with
    // all five lines through it.

    // ── Regularity, decided exactly ───────────────────────────────────
    //
    // Three lines (j,n): x·v_j = n - γ_j =: c_j are concurrent iff
    //
    //     c_a·sin(θ_c-θ_b) + c_b·sin(θ_a-θ_c) + c_c·sin(θ_b-θ_a) = 0
    //
    // (the 3x3 determinant expanded along its last column). For the pentagrid the θ
    // are multiples of 72°, so dividing through by sin 144° leaves every coefficient
    // in {±1, ±φ} — and for all ten triples the split has the same shape: one c_j
    // alone on one side, the other two on the other. So each condition reads
    //
    //     u + φ·v = 0,   u and v rational
    //
    // and since φ is irrational, BOTH must vanish. The lone term gives c_L = 0, i.e.
    // γ_L ∈ Z; the pair gives c_P + c_Q = 0, i.e. γ_P + γ_Q ∈ Z. Hence
    //
    //     triple is singular  <=>  γ_L ∈ Z  AND  γ_P + γ_Q ∈ Z
    //
    // and therefore: if no γ_j is an integer, the pentagrid is regular EVERYWHERE.
    // No tolerance and no window — this decides regularity, it does not test it.
    //
    // It also explains why the old 5e-9 nudge failed. Magnitude was never the issue:
    // it left γ₀, γ₂, γ₃ at exactly 0, and being symmetric it kept γ₁ + γ₄ = 0, so
    // triples 014 and 023 stayed singular no matter how small the step.

    // [key, lone family, the other two] for each triple, read off the coefficients.

    /** Exactly which triples are singular. Empty means provably regular. */

    // Only triples at least this close to concurrent are worth measuring exactly.
    const CANDIDATE_PX = 24;
    // Below this a region is too small to aim at, and the loupe takes over.
    const HOVERABLE_PX = 5;
    // Below this an inradius is not a small triangle, it is a concurrency. In math
    // units, not pixels: no zoom level makes a degenerate region hoverable.
    const CONCURRENT_TOL = 1e-9;
    /**
     * The same question, asked of a SNAPPED γ — PLAN §20.
     *
     * Snapping solves for the concurrency exactly and then cannot store the
     * answer: the root lies in Q(φ), and γ is carried as rationals over 30000
     * on purpose, because that is what lets `singularTriples` decide regularity
     * rather than test it. Rounding to the nearest representable offset leaves
     * the three lines up to 1/(2·30000) ≈ 1.7e-5 apart, which 1e-9 reads as a
     * tiny triangle and not a crossing — so the pink hexagon never appeared.
     *
     * While snapping is on the tolerance is loosened to cover that residual.
     * Measured, not guessed: over 300 random snaps every one is reported at
     * 1e-4, and the price is that about 3% of UNSNAPPED positions also report
     * one — which is honest, since those regions really are under 1e-4, and is
     * only ever paid while you have asked to be shown near-concurrencies.
     *
     * The family census needs its own, looser figure. `cluster` decides which
     * families pass through a reported point, and on a sliver the perpendicular
     * miss runs a small multiple of the inradius, so at 1e-4 some points come
     * back naming two families — which `resolveConcurrency` would build a rhomb
     * from instead of a 2k-gon.
     *
     * 5x, and the number only became stable once `scanRegions` started taking
     * the cluster MEAN as its representative instead of the first point found:
     * before that the census was measured from an arbitrary corner of the
     * residual triangle, 3x looked clean on a small sample and was not, and 2x
     * was somehow worse than 1x. With the mean it is monotonic, which is what a
     * tolerance should be — over 1200 snaps and 15598 reported points:
     *
     *     1x   35 under-counted      3x    6
     *     2x   16                    4x    5
     *                                5x    0      6x  0
     *
     * So 5x is not on a cliff edge, and every point resolved at every factor.
     */
    const SNAP_TOL = 1e-4;
    const SNAP_CLUSTER = 5 * SNAP_TOL;

    let smallRegions: SmallRegion[] = [];
    let concurrencies: Concurrency[] = [];
    let resolutionCache: Resolution[] | null = null;
    let stackedCache: Set<string> | null = null;

    /**
     * How near two crossings must be to count as the same point.
     *
     * Not a free parameter: it has to be the figure that decides what a
     * concurrency IS, and under snap that is `SNAP_TOL`. The default 1e-6 is
     * the precision the quantized key used to assume — three crossings of an
     * exact concurrency are solved from three different family pairs, so they
     * agree to the last few bits and not bit-for-bit, which is why there has
     * to be a tolerance here at all.
     */
    const coincidenceTol = () => (gammaSet.snapping() ? SNAP_TOL : 1e-6);

    /**
     * Rhombs that are superposed on a concurrency, by their own crossing.
     *
     * A tile fill and an arc both assert something a superposition does not have.
     * The fill asserts a layout — which of the many rhombic tilings of the 2k-gon
     * is the real one — and the construction picks none. The arc asserts a shared
     * edge to join across, and inside a stack there is no shared edge. Vertices
     * and edges are different: they give the thing structure, so they stay.
     *
     * CLUSTERED, not quantized — PLAN §20.6. This counted rhombs sharing a
     * `toFixed(6)` key, which is a grid and not a neighborhood: two crossings
     * can be a thousandth of the cell apart and still fall either side of a
     * boundary. It held up only because an exact concurrency agrees to six
     * decimals however the rounding goes. A snapped γ leaves the three up to
     * 1.7e-5 apart, every one in its own cell, so nothing was stacked and the
     * tiling drew three overlapping rhombs where the hexagon belonged — Jake:
     * *"when I reach a singularity in the thousandths mode, I don't see the
     * spokes displayed."*
     *
     * So the cells are now buckets of the tolerance and each point is compared
     * against the nine around it, which no pair within the tolerance can
     * escape. The keys put IN the set are still each rhomb's own, so callers
     * look up exactly as before.
     */
    function stackedCrossings(): Set<string> {
        if (stackedCache) return stackedCache;
        const tol = coincidenceTol();
        // FROM THE REPORTED CONCURRENCIES, not from re-clustering the rhombs
        // — PLAN §20.12.
        //
        // A rhomb is suppressed so that a 2k-gon can be drawn in its place, so
        // the only honest test is whether there IS one: a rhomb is stacked iff
        // its crossing is a concurrency the scan reported. Deriving it twice,
        // once here by distance and once there by inradius, let the two
        // disagree, and both ways of disagreeing are visible.
        //
        // Removing more than the 2k-gons cover leaves a HOLE — tiles gone and
        // nothing drawn over them, so the ground shows through the tiling.
        // Jake, 2026-12-07: *"There's a bug where the K-gons are not
        // completely filled or drawn. black diagonals in some settings."*
        // Measured at one snapped γ: ten hexagons, accounting for thirty
        // rhombs, and fifty-two removed. The extra twenty-two were piles out
        // in `collectRhombs`' padding — it works from the rect plus five lines
        // each way so edge tiles come out whole — which the scan, working from
        // the grid rect, never looked at.
        //
        // Removing fewer leaves the rhombs under the 2k-gon, which paints over
        // them but does not take their edges or arcs with it. Clipping the
        // clustering to the scanned rect produced exactly that at the rect's
        // edge, where a concurrency is inside it and one of its three crossings
        // is a hair outside.
        //
        // Reading the concurrencies closes both: every removal has a 2k-gon by
        // construction, and a 2k-gon's own crossings are within ~5e-5 of it,
        // far inside `tol`, so none is missed.
        const out = new Set<string>();
        if (concurrencies.length === 0) { stackedCache = out; return out; }
        const cell = (v: number) => Math.round(v / tol);
        const index = new Map<string, Concurrency[]>();
        for (const c of concurrencies) {
            const k = `${cell(c.x)},${cell(c.y)}`;
            const at = index.get(k);
            if (at) at.push(c); else index.set(k, [c]);
        }
        for (const r of currentRhombs()) {
            const cx = cell(r.x0), cy = cell(r.y0);
            let on = false;
            for (let dx = -1; dx <= 1 && !on; dx++) {
                for (let dy = -1; dy <= 1 && !on; dy++) {
                    for (const c of index.get(`${cx + dx},${cy + dy}`) ?? []) {
                        if (Math.hypot(c.x - r.x0, c.y - r.y0) <= tol) { on = true; break; }
                    }
                }
            }
            if (on) out.add(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`);
        }
        stackedCache = out;
        return stackedCache;
    }

    const isStacked = (r: Rhomb) =>
        stackedCrossings().has(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`);

    /**
     * The singularities in view with their piles — PLAN §20.16c.
     *
     * The same bucket walk `stackedCrossings` does, keeping WHICH concurrency
     * each rhomb landed on rather than a yes/no. A host drawing its own tiles
     * needs that: it has to say which pile a rhomb is in, and a rhomb's own
     * coordinates cannot tell it — that is the whole of the bug this fixes.
     *
     * The key is the first member's own `toFixed(6)` string, so the format is
     * the one growth's maps already use and only the AGREEMENT changes. Cached
     * with the resolutions, which clear whenever the scan reruns.
     */
    let stackSiteCache: StackSite[] | null = null;
    function stackSites(): StackSite[] {
        if (stackSiteCache) return stackSiteCache;
        const tol = coincidenceTol();
        currentResolutions();                      // also fills `resolutionAt`
        const out: StackSite[] = [];
        if (concurrencies.length === 0) { stackSiteCache = out; return out; }
        const cell = (v: number) => Math.round(v / tol);
        const index = new Map<string, number[]>();
        concurrencies.forEach((c, i) => {
            const k = `${cell(c.x)},${cell(c.y)}`;
            const at = index.get(k);
            if (at) at.push(i); else index.set(k, [i]);
        });
        const members: Rhomb[][] = concurrencies.map(() => []);
        for (const r of currentRhombs()) {
            const cx = cell(r.x0), cy = cell(r.y0);
            let best = -1, bestD = Infinity;
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    for (const i of index.get(`${cx + dx},${cy + dy}`) ?? []) {
                        const d = Math.hypot(concurrencies[i].x - r.x0,
                                             concurrencies[i].y - r.y0);
                        // NEAREST, not first: two concurrencies can be within
                        // a tolerance of each other near the rect's edge, and
                        // a rhomb belongs to one pile.
                        if (d <= tol && d < bestD) { best = i; bestD = d; }
                    }
                }
            }
            if (best >= 0) members[best].push(r);
        }
        concurrencies.forEach((c, i) => {
            const mine = members[i];
            if (!mine.length) return;
            out.push({
                c,
                res: resolutionAt?.get(concKey(c.x, c.y)) ?? null,
                key: `${mine[0].x0.toFixed(6)},${mine[0].y0.toFixed(6)}`,
                members: mine,
            });
        });
        stackSiteCache = out;
        return out;
    }

    /**
     * The 2k-gons for the concurrencies in view.
     *
     * Derived, not stored: the scan finds the points, and this says what each one
     * stands for. Cleared whenever the scan reruns.
     */
    /**
     * The 2k-gon at a concurrency, by that concurrency's GRID position.
     *
     * `Resolution.x,y` is in tiling coordinates, so it cannot be looked up
     * from the grid side — and the grid side is where the dots are. Built
     * alongside `currentResolutions` rather than by resolving twice.
     */
    let resolutionAt: Map<string, Resolution> | null = null;
    const concKey = (x: number, y: number) => `${x.toFixed(4)},${y.toFixed(4)}`;

    function currentResolutions(): Resolution[] {
        if (resolutionCache) return resolutionCache;
        const out: Resolution[] = [];
        resolutionAt = new Map();
        for (const c of concurrencies) {
            // The probe has to clear the residual, and under snap there is
            // one: a hundred times the tolerance is 0.3° of angular error
            // where 1e-4 was 29°, and still a hundredth of the line spacing.
            const r = resolveConcurrency(model, c,
                gammaSet.snapping() ? 100 * SNAP_TOL : undefined);
            if (r) { out.push(r); resolutionAt.set(concKey(c.x, c.y), r); }
        }
        resolutionCache = out;
        return out;
    }

    /**
     * How a crossing should be drawn: as a plain pair, or as a concurrency.
     *
     * The COLOR is the 2k-gon's own, so a dot on the grid says which figure
     * the tiling has there — green for A₆, pink for O₆, lavender for the
     * octagon and the decagon. That is the pentagrid and its dual agreeing
     * about the same point, which is worth more than a generic warning mark,
     * and it is what the moiré page's `sync` was asked for: grid on one side,
     * tiling on the other, reading the same thing.
     */
    function concurrencyDot(px: number, py: number): { fill: string; k: number } | null {
        if (concurrencies.length === 0) return null;
        const tol = coincidenceTol();
        for (const c of concurrencies) {
            if (c.lines < 3) continue;
            if (Math.abs(c.x - px) > tol || Math.abs(c.y - py) > tol) continue;
            if (Math.hypot(c.x - px, c.y - py) > tol) continue;
            const r = (currentResolutions(), resolutionAt?.get(concKey(c.x, c.y)));
            // The shape's own ink. A crossing with no resolution found has
            // no shape to name, so it takes the lavender the unnamed ones
            // wear — rather than guessing a hexagon from the line count,
            // which is the guess telling the two hexagons apart was meant to
            // stop making.
            const fill = r ? singularInk(r.code) : SINGULAR_OTHER;
            return { fill, k: c.lines };
        }
        return null;
    }


    const meterDiv = document.createElement("div");
    meterDiv.className = "regularity-control";

    const meterSpan = document.createElement("div");
    meterSpan.className = "regularity-meter";
    meterDiv.appendChild(meterSpan);

    // Conservative by design: it says the OFFSETS meet de Bruijn's condition, not
    // that the tiling is any particular representative of it.
    const penroseSpan = document.createElement("span");
    penroseSpan.className = "penrose-flag";
    meterDiv.appendChild(penroseSpan);
    controlsDiv.appendChild(meterDiv);

    function refreshPenroseFlag() {
        const ok = penroseCondition(gammaSet.getSum(), gammaSet.n);
        if (ok === null) {
            penroseSpan.textContent = `· Penrose condition n/a (n = ${gammaSet.n})`;
            penroseSpan.style.color = "#aaa";
            penroseSpan.title = "Σγ ≡ 0 (mod 1) is de Bruijn's condition for n = 5.";
            return;
        }
        penroseSpan.textContent = ok ? "· Penrose condition ✓" : "· Penrose condition ✗";
        penroseSpan.style.color = ok ? "#2a9d8f" : "#aaa";
        penroseSpan.title = "Σγ ≡ 0 (mod 1). Says the offsets satisfy the condition, "
            + "not which representative — Σγ = 0 and Σγ = 2 both pass.";
    }

    /** Range of line indices of family j that cross the visible rect. */

    /**
     * Find every region small enough to be hard to hit, over the visible window.
     *
     * A small region means three lines close to concurrent. For each triple of
     * families a < b < c we take the intersection P of (a,na) and (b,nb) and ask how
     * far P is from the nearest line of family c. Because the direction vectors are
     * unit vectors, that distance is exactly |d - round(d)| for d = P.v_c + gamma_c
     * — no square roots, and it is an exact perpendicular distance, not an estimate.
     * Only the candidates that survive that filter get an exact triangle measured.
     *
     * Caveat: a fourth line can cut the triangle, in which case the true region is
     * smaller than what is reported here. It is rare at the sizes that matter — the
     * lines are one unit apart and these triangles are tiny — but the meter is
     * optimistic, not conservative, when it happens.
     */

    function updateMeter() {
        // The minimum alone is a poor readout: by equidistribution a generic window
        // already contains regions of ~0.04 px, so a bare minimum reads red always
        // and says nothing. The count of unhittable regions is the number that
        // actually responds — zoom in and it falls, because fewer triples are in
        // view and each renders larger.
        let min = Infinity;
        let under = 0;
        for (const r of smallRegions) {
            if (r.size < min) min = r.size;
            if (r.size < HOVERABLE_PX) under++;
        }
        const tail = under === 0
            ? `all regions ≥ ${HOVERABLE_PX} px`
            : `${under} region${under === 1 ? "" : "s"} under ${HOVERABLE_PX} px` +
              ` · smallest ${min < 0.01 ? min.toExponential(1) : min.toFixed(2)} px`;

        // The verdict is exact and global, so it leads. The float scan below only
        // says how big things are and where they are, never whether they are legal.
        refreshPenroseFlag();
        const sing = singularTriples();
        if (sing.length > 0) {
            // Which families actually meet — what you need in order to do
            // something about it. The shape says how many lines without counting.
            const who = new Set<number>();
            for (const c of concurrencies) for (const j of c.families) who.add(j);
            // Name what each one resolves into rather than how many lines met.
            const tally = new Map<string, number>();
            for (const r of currentResolutions()) {
                const d = describeResolution(r);
                tally.set(d, (tally.get(d) ?? 0) + 1);
            }
            const shapes = [...tally.entries()]
                .map(([d, count]) => (count > 1 ? `${count}× ${d}` : d))
                .join(", ");
            const where = concurrencies.length > 0
                ? ` — ${shapes} (γ ${[...who].sort((a, b) => a - b).join(",")})`
                : "";
            meterSpan.textContent = `SINGULAR: triples ${sing.join(" ")}${where} · ${tail}`;
            meterSpan.style.color = "#e63946";
            return;
        }
        const nudged = gammaSet.nudged()
            ? ` · γ nudged ${(1 / gammaSet.denominator).toExponential(0)}` : "";
        // An empty triple list is a proof only where the criterion is exact. Off
        // the pentagrid it means "found nothing", and Lutfalla's Theorem 2 is
        // the only thing that can promise anything — when its hypothesis fails
        // the honest report is that neither verdict is established.
        if (!gammaSet.provenRegular()) {
            meterSpan.textContent = `regularity unproved (n = ${gammaSet.n}) · ${tail}`;
            meterSpan.style.color = "#d4a017";
            return;
        }
        meterSpan.textContent = `regular, proved${nudged} · ${tail}`;
        meterSpan.style.color = under === 0 ? "#5a8f5a" : "#c07d00";
    }

    // ── Narrative hooks ───────────────────────────────────────────────
    //
    // The view used to own Prev/Next, the step indicator and the explanation, and
    // took the pages as config. It owns none of that now: a narrative drives it
    // through these, which is why `steps` and `presets` are gone.

    function setFeatures(next: Partial<Features>, opts?: { merge?: boolean }) {
        const wasOn = features.penroseTiles;
        features = opts?.merge
            ? { ...features, ...next }
            : { ...NO_FEATURES, ...next };
        if (!wasOn && features.penroseTiles) tilesOn?.();
        syncPanel();
        draw();
    }

    /**
     * The host's list, or null for "all of them" — and now the only thing that
     * decides whether a row is up.
     *
     * There used to be a second mechanism beside it, `rowWhen`: rows that
     * decided for themselves whether they applied, the VE census when the VE
     * mark was up and `for groups` when the system was rhomb groups. Both are
     * gone — the census retired, and `for groups` made unconditional — so the
     * mechanism went with its last user. It was never free: a row the host had
     * excluded could put itself back the next time its own condition came
     * true, which is the clash moiré was hitting, and two answers to one
     * question is what this panel has been spending the week removing.
     */
    let exposedRows: readonly string[] | null = null;

    function applyRowVisibility() {
        for (const [label, el] of panelRows) {
            el.hidden = !(exposedRows === null || exposedRows.includes(label));
        }
        // A section with nothing LEFT in it would be a heading over a gap.
        // One that never had rows is the other thing: a heading that IS the
        // content — `general` carrying the class display while PLAN §27.4
        // fills it — so `every` over an empty list must not hide it.
        for (const sec of sectionEls) {
            sec.el.hidden = sec.rows.length > 0 && sec.rows.every((r) => r.hidden);
        }
    }

    function exposeRows(labels: readonly string[] | null) {
        exposedRows = labels;
        applyRowVisibility();
    }

    // ── View transforms ───────────────────────────────────────────────

    function mathToScreen(mx: number, my: number, cx: number, cy: number): [number, number] {
        return [cx + (mx - viewX) * scale, cy - (my - viewY) * scale];
    }

    function screenToMath(sx: number, sy: number, cx: number, cy: number): [number, number] {
        return [viewX + (sx - cx) / scale, viewY - (sy - cy) / scale];
    }


    function getVisibleRect(): ViewRect {
        const cx = viewW / 2;
        const cy = viewH / 2;
        return {
            xMin: viewX - (cx - viewMargin) / scale,
            xMax: viewX + (viewW - cx - viewMargin) / scale,
            yMin: viewY - (cy - viewMargin) / scale,
            yMax: viewY + (viewH - cy - viewMargin) / scale,
        };
    }

    /**
     * Where things are COMPUTED, as opposed to where they are shown.
     *
     * The visible rect is inset by the gutter and stops at the canvas, and every
     * computation used it — so nothing existed within 40 px of the edge, and a
     * source region just past that was clipped to nothing while its dual vertex
     * sat in plain view. This undoes the inset and adds `computePad` tiling units
     * beyond the canvas. The pad is in the rect's own units: under gridView the
     * same distance is a gain smaller in grid units, which is what registration
     * means. The canvas clips the drawing, so the extra costs nothing to look at.
     */
    function computeRect(): ViewRect {
        const v = getVisibleRect();
        const p = viewMargin / scale + computePad / (viewGridUnits ? gridGain() : 1);
        return { xMin: v.xMin - p, xMax: v.xMax + p, yMin: v.yMin - p, yMax: v.yMax + p };
    }

    /** Run fn with the view globals temporarily swapped, then restore them. */
    /**
     * Draw as of a γ the model has already left — PLAN §30.15.
     *
     * The animation replays the states a γ move passed through, so for a
     * frame or two the picture is not the picture of the current γ. Jake's
     * rule for the cost of that: *"The reticulum could be locked out until
     * animation catches up."*
     *
     * `model.gamma` IS `gammaSet.model.gamma`, so swapping its contents is
     * enough to make the geometry compute a different tiling. What is NOT
     * enough is leaving it there: **three caches hash `gammaSet.exact()`** —
     * the rhomb cache, the scan key and the K-region bitmap — and none of
     * them would notice, so each would hand back the current γ's answer for
     * a γ that is not current. They take `replayTag` as well now. The index
     * window is a fourth reader and takes `replaySum`.
     *
     * Restores everything it touched, including the index cache, because the
     * caller's own draw follows immediately after.
     */
    let replayTag = "";
    let replaySum: number | null = null;
    function withGamma(g: readonly number[], fn: () => void) {
        const save = model;
        const tag0 = replayTag, sum0 = replaySum, idx0 = indexRangeCache;
        model = { ...gammaSet.model, gamma: [...g] };
        replayTag = `@${g.map((v) => v.toFixed(9)).join(",")}`;
        replaySum = g.reduce((t, v) => t + v, 0);
        indexRangeCache = null;
        try {
            fn();
        } finally {
            model = save;
            replayTag = tag0;
            replaySum = sum0;
            indexRangeCache = idx0;
        }
    }

    function withView(v: ViewState, fn: () => void) {
        const s0 = scale, x0 = viewX, y0 = viewY;
        const w0 = viewW, h0 = viewH, m0 = viewMargin, g0 = viewGridUnits;
        scale = v.scale; viewX = v.viewX; viewY = v.viewY;
        viewW = v.w; viewH = v.h; viewMargin = v.margin;
        viewGridUnits = v.gridUnits ?? false;
        try {
            fn();
        } finally {
            scale = s0; viewX = x0; viewY = y0;
            viewW = w0; viewH = h0; viewMargin = m0; viewGridUnits = g0;
        }
    }

    // ── Pan & zoom ────────────────────────────────────────────────────

    let isPanning = false;
    let panLastX = 0;
    let panLastY = 0;
    let lastPinchDist = 0;

    /**
     * How far in and out the wheel will go, in pixels per tiling unit.
     *
     * A pair of canvases showing the same world at different λ do NOT have
     * the same range: a deflated tiling needs φ times the scale to show the
     * same region. With both clamped at 10 and 400 the limit landed at a
     * different world zoom on each side, and `setView` does not clamp — so
     * whichever canvas the pointer was over decided where the zoom stopped,
     * and moving to the other one jumped. Jake, on moiré merged: "zooming in
     * and out, the screens are not synchronized. slightly off. by jumps."
     */
    let scaleMin = 10;
    let scaleMax = 400;

    function zoomAtScreen(sx: number, sy: number, factor: number) {
        const cx = canvas.w / 2;
        const cy = canvas.h / 2;
        const [mx, my] = screenToMath(sx, sy, cx, cy);
        scale = Math.max(scaleMin, Math.min(scaleMax, scale * factor));
        viewX = mx - (sx - cx) / scale;
        viewY = my + (sy - cy) / scale;
        // AFTER both, not between them. It used to sit on the line above, so
        // every zoom handed a relayed canvas the new x and the PREVIOUS y —
        // which on a page with two of them drifted vertically a step at a
        // time. Jake, on moiré merged: "zooming in and out, the screens are
        // not synchronized. slightly off. by jumps."
        notifyView();
        draw();
    }

    // Mouse
    onEvent("wheel", (e) => {
        e.preventDefault();
        const factor = Math.pow(2, -e.deltaY / 300);
        zoomAtScreen(e.offsetX, e.offsetY, factor);
    }, { passive: false });

    // Right-drag orbits, left-drag pans, and they use the same gesture so the
    // camera is handled where the picture is rather than off in a slider.
    let isOrbiting = false;
    let orbitLastX = 0;
    let orbitLastY = 0;

    onEvent("mousedown", (e) => {
        if (e.button === 0) {
            isPanning = true;
            panLastX = e.offsetX;
            panLastY = e.offsetY;
            setCursor("grabbing");
        } else if (e.button === 2 && config.onOrbit) {
            isOrbiting = true;
            orbitLastX = e.offsetX;
            orbitLastY = e.offsetY;
            setCursor("move");
            e.preventDefault();
        }
    });

    if (config.onOrbit) {
        onEvent("contextmenu", (e) => e.preventDefault());
        onEvent("mousemove", (e) => {
            if (!isOrbiting) return;
            config.onOrbit!(e.offsetX - orbitLastX, e.offsetY - orbitLastY);
            orbitLastX = e.offsetX;
            orbitLastY = e.offsetY;
        });
        const stopOrbit = () => {
            if (!isOrbiting) return;
            isOrbiting = false;
            setCursor("grab");
        };
        onEvent("mouseup", stopOrbit);
        onEvent("mouseleave", stopOrbit);
    }

    onEvent("mousemove", (e) => {
        if (!isPanning) return;
        viewX -= (e.offsetX - panLastX) / scale;
        viewY += (e.offsetY - panLastY) / scale;
        notifyView();
        panLastX = e.offsetX;
        panLastY = e.offsetY;
        draw();
    });

    onEvent("mouseup", endPan);
    onEvent("mouseleave", endPan);

    function endPan() {
        if (isPanning) {
            isPanning = false;
            setCursor("grab");
        }
    }

    // Double-click to reset view
    onEvent("dblclick", () => {
        scale = 60;
        viewX = 0;
        viewY = 0;
        // After all three. It used to fire between the scale and the center,
        // so a relayed canvas was handed the new scale with the OLD center
        // and never told about the move — leaving the pair out of register
        // until something else nudged it.
        notifyView();
        draw();
    });

    // Touch
    function touchDist(a: Touch, b: Touch): number {
        const dx = b.clientX - a.clientX;
        const dy = b.clientY - a.clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }

    onEvent("touchstart", (e) => {
        e.preventDefault();
        if (e.touches.length === 1) {
            isPanning = true;
            panLastX = e.touches[0].clientX;
            panLastY = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
            isPanning = false;
            lastPinchDist = touchDist(e.touches[0], e.touches[1]);
        }
    }, { passive: false });

    onEvent("touchmove", (e, surface) => {
        e.preventDefault();
        if (e.touches.length === 1 && isPanning) {
            const dx = e.touches[0].clientX - panLastX;
            const dy = e.touches[0].clientY - panLastY;
            viewX -= dx / scale;
            viewY += dy / scale;
            notifyView();
            panLastX = e.touches[0].clientX;
            panLastY = e.touches[0].clientY;
            draw();
        } else if (e.touches.length === 2) {
            const dist = touchDist(e.touches[0], e.touches[1]);
            if (lastPinchDist > 0) {
                const rect = surface.getBoundingClientRect();
                const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
                const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
                zoomAtScreen(midX, midY, dist / lastPinchDist);
            }
            lastPinchDist = dist;
        }
    }, { passive: false });

    onEvent("touchend", (e) => {
        if (e.touches.length === 0) {
            isPanning = false;
            lastPinchDist = 0;
        } else if (e.touches.length === 1) {
            isPanning = true;
            panLastX = e.touches[0].clientX;
            panLastY = e.touches[0].clientY;
            lastPinchDist = 0;
        }
    });

    // ── Math utilities ────────────────────────────────────────────────





    // ── Drawing ───────────────────────────────────────────────────────

    /** The circled index's radius: big enough to read, never bigger than a tile corner. */
    const markRadius = () => Math.max(6, Math.min(9, scale * 0.12));

    /**
     * Are the bands on? The WIDTH says so — Jake, 2026-10-30: "take bands out
     * of system. simply have a labeled band bar and percent in on its own
     * where it was." A zero-wide band is no band, so the slider is the switch
     * and the system dropdown is left to say what a bare tile is.
     *
     * One rule at every n. Leaving `bands` in the heptagrid's dropdown would
     * have been worse than taking it out: with the width defaulting to 0,
     * choosing it drew nothing at all. The `bands` value survives in the
     * `color` enum for a setup saved before this, where it now means only
     * "not one of the others".
     */
    const bandsOn = () => tileStyle.band > 0;

    /** A unit vector, or (0,0) if there is none. */
    const unit = (x: number, y: number): [number, number] => {
        const n = Math.hypot(x, y);
        return n ? [x / n, y / n] : [0, 0];
    };

    /**
     * The origin, ringed: sunstar's mark, since that is the point γ is about.
     * Sized to sit just outside the circled index, when the vertex mark is one,
     * so the two read as one badge rather than a ring cutting a digit.
     */
    function drawCenter(tc: CanvasRenderingContext2D, cx: number, cy: number) {
        const [ox, oy] = mathToScreen(0, 0, cx, cy);
        const inner = tileStyle.vertexMark === "dot"
            || tileStyle.vertexMark === "none" ? 3 : markRadius();
        tc.beginPath();
        tc.arc(ox, oy, inner + 3.5, 0, 2 * Math.PI);
        tc.lineWidth = 2;
        tc.strokeStyle = ink("#111");
        tc.stroke();
    }

    function drawAxes(tc: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number) {
        tc.save();

        const vis = getVisibleRect();
        const nxMin = Math.ceil(vis.xMin);
        const nxMax = Math.floor(vis.xMax);
        const nyMin = Math.ceil(vis.yMin);
        const nyMax = Math.floor(vis.yMax);

        tc.strokeStyle = ink("#999");
        tc.fillStyle = ink("#666");
        tc.lineWidth = 1;
        tc.font = "11px monospace";
        const tickLen = 5;

        // X axis ticks along bottom edge
        tc.textAlign = "center";
        tc.textBaseline = "top";
        const bottomY = h - canvas.margin + 10;
        for (let n = nxMin; n <= nxMax; n++) {
            const [sx] = mathToScreen(n, 0, cx, cy);
            if (sx < canvas.margin || sx > w - canvas.margin) continue;
            tc.beginPath();
            tc.moveTo(sx, h - canvas.margin);
            tc.lineTo(sx, h - canvas.margin + tickLen);
            tc.stroke();
            tc.fillText(`${n}`, sx, bottomY);
        }
        tc.textAlign = "right";
        tc.fillText("x", w - canvas.margin + 20, bottomY);

        // Y axis ticks along left edge
        tc.textAlign = "right";
        tc.textBaseline = "middle";
        for (let n = nyMin; n <= nyMax; n++) {
            const [, sy] = mathToScreen(0, n, cx, cy);
            if (sy < canvas.margin || sy > h - canvas.margin) continue;
            tc.beginPath();
            tc.moveTo(canvas.margin - tickLen, sy);
            tc.lineTo(canvas.margin, sy);
            tc.stroke();
            tc.fillText(`${n}`, canvas.margin - tickLen - 2, sy);
        }
        tc.textBaseline = "bottom";
        tc.textAlign = "center";
        tc.fillText("y", canvas.margin - tickLen - 2, canvas.margin - 8);

        // Axis lines at x=0 and y=0
        tc.strokeStyle = ink("#bbb");
        tc.lineWidth = 0.5;

        const [zeroX] = mathToScreen(0, 0, cx, cy);
        const [, zeroY] = mathToScreen(0, 0, cx, cy);

        if (zeroY > canvas.margin && zeroY < h - canvas.margin) {
            tc.beginPath();
            tc.moveTo(canvas.margin, zeroY);
            tc.lineTo(w - canvas.margin, zeroY);
            tc.stroke();
        }
        if (zeroX > canvas.margin && zeroX < w - canvas.margin) {
            tc.beginPath();
            tc.moveTo(zeroX, canvas.margin);
            tc.lineTo(zeroX, h - canvas.margin);
            tc.stroke();
        }

        tc.restore();
    }

    function drawGridFamily(
        tc: CanvasRenderingContext2D,
        j: number,
        w: number, h: number,
        cx: number, cy: number,
    ) {
        const [vx, vy] = directions[j];
        const px = -vy;
        const py = vx;
        const extent = Math.sqrt(w * w + h * h) / 2;
        const vis = computeRect();

        const corners = [
            [vis.xMin, vis.yMin], [vis.xMax, vis.yMin],
            [vis.xMin, vis.yMax], [vis.xMax, vis.yMax],
        ];
        let minDot = Infinity, maxDot = -Infinity;
        for (const [x, y] of corners) {
            const d = vx * x + vy * y;
            if (d < minDot) minDot = d;
            if (d > maxDot) maxDot = d;
        }
        // A family restricted to one line draws only that line. Its dual is that
        // line's ribbon — though the tiling still carries whatever the other
        // families make among themselves, which the restriction does not touch.
        const only = gammaSet.familyLine(j);
        const nLo = only !== null ? only : Math.floor(minDot + gamma[j]) - 1;
        const nHi = only !== null ? only : Math.ceil(maxDot + gamma[j]) + 1;

        tc.strokeStyle = COLORS[j];
        tc.lineWidth = grid.gridLineWidth;

        for (let n = nLo; n <= nHi; n++) {
            const c = n - gamma[j];
            const viewDot = vx * viewX + vy * viewY;
            const d = c - viewDot;
            const [ox, oy] = mathToScreen(viewX + d * vx, viewY + d * vy, cx, cy);

            const x1 = ox + px * extent;
            const y1 = oy - py * extent;
            const x2 = ox - px * extent;
            const y2 = oy + py * extent;

            tc.beginPath();
            tc.moveTo(x1, y1);
            tc.lineTo(x2, y2);
            tc.stroke();
        }
    }

    // Precompute blended colors for the 10 intersection pair types
    function hexToRgb(hex: string): [number, number, number] {
        const n = parseInt(hex.slice(1), 16);
        return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
    }

    const pairColors: Map<string, string> = new Map();
    for (let j = 0; j < model.n; j++) {
        for (let k = j + 1; k < model.n; k++) {
            const [r1, g1, b1] = hexToRgb(COLORS[j]);
            const [r2, g2, b2] = hexToRgb(COLORS[k]);
            const r = Math.round((r1 + r2) / 2);
            const g = Math.round((g1 + g2) / 2);
            const b = Math.round((b1 + b2) / 2);
            pairColors.set(`${j},${k}`, `rgba(${r},${g},${b},0.55)`);
        }
    }

    function drawIntersectionDots(tc: CanvasRenderingContext2D, cx: number, cy: number, vis: ViewRect) {
        const maxCoord = Math.max(
            Math.abs(vis.xMin), Math.abs(vis.xMax),
            Math.abs(vis.yMin), Math.abs(vis.yMax),
        );
        const maxN = Math.min(Math.ceil(maxCoord) + 3, 50);
        const singles = new Map<string,
            { sx: number; sy: number; fill: string; k: number }>();

        // A crossing is two lines, so it shows when both of them do.
        for (let j = 0; j < model.n; j++) {
            if (!familyShown(j)) continue;
            for (let k = j + 1; k < model.n; k++) {
                if (!familyShown(k)) continue;
                tc.fillStyle = pairColors.get(`${j},${k}`)!;
                for (let nj = -maxN; nj <= maxN; nj++) {
                    if (!lineShown(j, nj)) continue;
                    for (let nk = -maxN; nk <= maxN; nk++) {
                        if (!lineShown(k, nk)) continue;
                        const pt = solveIntersection(j, k, nj, nk);
                        if (!pt) continue;
                        const [px, py] = pt;
                        if (px < vis.xMin || px > vis.xMax ||
                            py < vis.yMin || py > vis.yMax) continue;
                        const [sx, sy] = mathToScreen(px, py, cx, cy);
                        // A crossing where a third line also passes is not a
                        // crossing of this pair, it is a singularity — Jake,
                        // 2026-12-08: *"Grid intersection dots are all one
                        // color. Highlight them when the intersection dots
                        // are a singularity 3 or more."* Collected rather
                        // than drawn here: every pair through the point draws
                        // it, so drawing it big three times would stack three
                        // translucent discs and read as a darker dot than any
                        // other. One pass, one disc.
                        const sing = concurrencyDot(px, py);
                        if (sing) {
                            singles.set(`${sx.toFixed(2)},${sy.toFixed(2)}`,
                                        { sx, sy, ...sing });
                            continue;
                        }
                        tc.beginPath();
                        tc.arc(sx, sy, 3, 0, 2 * Math.PI);
                        tc.fill();
                    }
                }
            }
        }

        // The singularities last, over the ordinary dots, each one once.
        // Bigger, opaque, and ringed: the ring is what makes it read as a
        // marked point rather than a dot that happens to be another color,
        // and it carries on the dark ground as well as the light one.
        for (const d of singles.values()) {
            tc.beginPath();
            tc.arc(d.sx, d.sy, d.k > 3 ? 6.5 : 5.5, 0, 2 * Math.PI);
            tc.fillStyle = ink(d.fill);
            tc.fill();
            tc.lineWidth = 1.2;
            tc.strokeStyle = ink("#333");
            tc.stroke();
        }
    }

    /** Stored dual vertices for hover hit-testing on step 4 */
    interface DualVertex {
        sx: number; sy: number; // screen coords
        mx: number; my: number; // math coords (dual space)
        K: number[];            // K-tuple that produced this vertex
    }
    let dualVertices: DualVertex[] = [];

    /**
     * Draw the dual vertices f(x) = Σ Kⱼ(x)·vⱼ for each rhomb corner.
     * Deduplicates by rounding to avoid plotting the same vertex twice.
     *
     * @param tc - Target canvas rendering context
     * @param rhombs - Rhombs whose corners supply the dual vertices
     * @param cx - Screen x of the canvas center
     * @param cy - Screen y of the canvas center
     */
    function drawDualVertices(
        tc: CanvasRenderingContext2D, rhombs: Rhomb[], cx: number, cy: number, show: boolean,
    ) {
        const seen = new Set<string>();
        dualVertices = [];
        const mark = tileStyle.vertexMark;
        // `none` still walks the corners: `dualVertices` is the hover's pick
        // list and the hover is a separate switch, so the list has to exist
        // even when nothing is painted. Only the painting is skipped.
        const paint = show && mark !== "none";
        const { lo } = indexRange();
        const R = markRadius();
        // The environment needs the whole star, so it is a pass over the patch
        // before the pass over the corners — and only when it is being asked for.
        const stars = mark === "ve" && paint ? vertexStars(rhombs) : null;
        if (mark !== "dot") {
            tc.font = `bold ${Math.round(R * 1.4)}px sans-serif`;
            tc.textAlign = "center";
            tc.textBaseline = "middle";
            tc.lineWidth = 1;
        }
        for (const rhomb of rhombs) {
            for (let vi = 0; vi < rhomb.vertices.length; vi++) {
                const [vx, vy] = rhomb.vertices[vi];
                // 1e4 is also what `vertexStars` keys by, which is what lets
                // the environment found there be looked up here.
                const key = `${Math.round(vx * 1e4)},${Math.round(vy * 1e4)}`;
                if (seen.has(key)) continue;
                seen.add(key);
                const [sx, sy] = mathToScreen(vx, vy, cx, cy);
                dualVertices.push({ sx, sy, mx: vx, my: vy, K: rhomb.kTuples[vi] });
                if (!paint) continue;
                if (mark === "dot") {
                    // THE DOT IS THE INDEX'S OWN COLOR — PLAN §30.15. Jake,
                    // 2026-12-21: *"Change what dot does, set dot to the
                    // poolball color (based on index of course) instead of
                    // just the red dot."* One red on every vertex said nothing
                    // the vertex did not already say by being there; the ball
                    // colors say which level it stands on, so `dot` is now
                    // `pool ball` with the ball too small to letter.
                    const d = vertexIndex(rhomb.kTuples[vi]) - lo + 1;
                    const hue = POOL[d] ?? POOL[0];
                    tc.fillStyle = hue.body;
                    tc.beginPath();
                    tc.arc(sx, sy, 3, 0, 2 * Math.PI);
                    tc.fill();
                    // A rim, because index 1's yellow is invisible on paper
                    // without one.
                    tc.save();
                    tc.strokeStyle = hue.rim;
                    tc.lineWidth = 0.8;
                    tc.stroke();
                    tc.restore();
                    continue;
                }
                // The index once, on the vertex, in place of the dot —
                // shared with roof and grow so the two pages cannot drift.
                const m = vertexIndex(rhomb.kTuples[vi]) - lo + 1;
                if (!stars) {
                    drawIndexMark(tc, sx, sy, R, m, mark === "pool");
                    continue;
                }
                // The ball keeps the index's color; what rides it is the
                // environment. Three things it can be, and they are not the
                // same silence: a letter for a whole star, `+` for a singular
                // vertex where several readings are superposed and the answer
                // is a SET rather than one of them, and nothing at all for the
                // rim, where the star runs off the patch and there is no
                // answer to give.
                const star = stars.get(key);
                const code = star?.kind === "whole" ? (star.code ?? "?")
                           : star?.kind === "superposed" ? "+"
                           : "";
                tc.save();
                // `*` sits high in a text font, so it is dropped and enlarged
                // to read as the centered glyph the other fifteen are.
                if (code === "*") tc.font = `bold ${Math.round(R * 2)}px sans-serif`;
                drawIndexMark(tc, sx, sy, R, m, true, code,
                              code === "*" ? R * 0.42 : 0.5);
                tc.restore();
            }
        }
    }

    // ── The arc decoration ────────────────────────────────────────────
    //
    // The classic marking whose curves close into loops across the tiling. Each edge
    // of every rhomb is +v_j from one of its endpoints, and that orientation is
    // global, so putting the crossing point at the same fraction ARC_T along every
    // edge makes the curves join across every shared edge automatically — no
    // matching rules to enforce, they come out of the construction.
    //
    // A rhomb f, f+v_j, f+v_j+v_k, f+v_k then carries exactly two arcs: one centered
    // at f of radius ARC_T (both its edges leave f in a + direction), and one at the
    // opposite corner of radius 1-ARC_T. The two radii sum to 1, which is what makes
    // them meet. 1/φ² and 1/φ are the golden choice.
    const ARC_COLORS = ["#c1440e", "#1b6ca8"];

    /** One arc in math coordinates, taking the short way round. */
    function arcBetween(
        tc: CanvasRenderingContext2D, mx: number, my: number, r: number,
        a1: number, a2: number, cx: number, cy: number,
    ) {
        const [sx, sy] = mathToScreen(mx, my, cx, cy);
        // Screen y is flipped, so a math angle θ is screen angle −θ.
        const s1 = -a1;
        let d = -a2 - s1;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        tc.beginPath();
        tc.arc(sx, sy, r * scale, s1, s1 + d, d < 0);
        tc.stroke();
    }

    function drawPenroseDecor(
        tc: CanvasRenderingContext2D, rhombs: Rhomb[], cx: number, cy: number,
    ) {
        tc.lineWidth = 1.6;
        tc.lineCap = "round";
        for (const r of rhombs) {
            for (const arc of rhombArcs(model, r)) {
                tc.strokeStyle = ARC_COLORS[arc.family];
                arcBetween(tc, arc.x, arc.y, arc.r, arc.a1, arc.a2, cx, cy);
            }
        }
    }

    /**
     * The arrows, as chevrons on the edge: one for a single, two for a double.
     * Only on a Penrose patch — with five index levels the rule has no meaning
     * and nothing is drawn, the same silence as the rhomb groups.
     */
    /** The dots alone, with the index range they are placed by. */
    function drawDotsPass(
        tc: CanvasRenderingContext2D, rhombs: Rhomb[], cx: number, cy: number,
    ) {
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels === null) return;
        drawArrowDots(tc, rhombs, cx, cy, lo, levels);
    }

    function drawArrows(
        tc: CanvasRenderingContext2D, rhombs: Rhomb[], cx: number, cy: number,
    ) {
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels === null) return;
        if (tileStyle.arrowStyle === "colored") { drawColoredArrows(tc, rhombs, cx, cy, lo, levels); return; }
        if (tileStyle.arrowStyle === "dots") { drawArrowDots(tc, rhombs, cx, cy, lo, levels); return; }
        const L = 0.11;          // chevron arm, tiling units
        const GAP = 0.09;        // between the two of a double
        tc.strokeStyle = ink("#222");
        tc.lineWidth = 1.4;
        tc.lineCap = "round";
        tc.lineJoin = "round";
        for (const r of rhombs) {
            for (const { extAt, alpha } of arrowPasses(r, lo, levels)) {
            tc.globalAlpha = alpha;
            for (const a of kpArrows(r, lo, levels, extAt)) {
                const nx = -a.dy, ny = a.dx;
                const chevron = (ox: number, oy: number) => {
                    // tip at (ox,oy), arms trailing back at 45 degrees
                    const tip = mathToScreen(ox, oy, cx, cy);
                    const l = mathToScreen(ox - a.dx * L + nx * L, oy - a.dy * L + ny * L, cx, cy);
                    const rr = mathToScreen(ox - a.dx * L - nx * L, oy - a.dy * L - ny * L, cx, cy);
                    tc.beginPath();
                    tc.moveTo(l[0], l[1]);
                    tc.lineTo(tip[0], tip[1]);
                    tc.lineTo(rr[0], rr[1]);
                    tc.stroke();
                };
                if (a.double) {
                    chevron(a.x + a.dx * GAP / 2, a.y + a.dy * GAP / 2);
                    chevron(a.x - a.dx * GAP / 2, a.y - a.dy * GAP / 2);
                } else {
                    chevron(a.x + a.dx * L / 2, a.y + a.dy * L / 2);
                }
            }
            }
        }
        tc.globalAlpha = 1;
    }

    /**
     * De Bruijn's figure 3: "AR-pattern with dots indicating the vertices
     * towards which the green arrows point".
     *
     * The dot is a FACE mark, not an edge one, and there is exactly one per
     * tile. Measured off the figure itself — 46 dots in 46 faces, one each,
     * 18 thin and 28 thick (28/18 = 1.56, φ) — and in every case the dot sits
     * at the corner where the tile's two green arrows meet, which is the
     * extreme corner `extremeCorner` already finds: the 72° corner of a thick
     * rhomb and the 144° corner of a thin one, both of them v0 or v2, since
     * those are the two corners the index runs between.
     *
     * Where in the corner: at a constant PERPENDICULAR distance from both
     * edges, measured at 0.10 to 0.12 of an edge on both tile types, which
     * puts it on the bisector at `INSET / sin(half the corner angle)` — 0.18
     * of an edge into a thick rhomb's sharp corner and 0.11 into a thin
     * rhomb's blunt one. A constant distance ALONG the bisector would not do:
     * it would crowd the 72° corner's edges while leaving the 144° one adrift.
     *
     * An ambiguous tile — the (2,3,4,3) middle off a Penrose patch — arrives
     * here twice, once per candidate extreme, at half alpha, so it is dotted
     * at both ends of its short diagonal. Jake: the non-ARs "could essentially
     * have two dots to indicate the ambiguity".
     */
    function drawArrowDots(
        tc: CanvasRenderingContext2D, rhombs: Rhomb[], cx: number, cy: number, lo: number, levels: number,
    ) {
        const INSET = 0.11;      // from each edge at the corner, in edge units
        const rad = Math.max(1.6, Math.min(3.2, scale * 0.045));
        tc.fillStyle = ink("#222");
        for (const rh of rhombs) {
            // THE KP VARIANT — §30.25, and it is §30.20's own rule: the two
            // doubles always share a corner, and a KP rhomb's point OUT of it
            // where a Penrose rhomb's point in. Filled where they converge,
            // HOLLOW where they diverge.
            const chosen = kpOpt(rh);
            if (chosen && chosen.kind === "KP") {
                const dbl = [0, 1, 2, 3].filter((i) => chosen.arrows[i]?.double);
                const share = [0, 1, 2, 3].find((v) =>
                    dbl.every((i) => i === v || (i + 1) % 4 === v));
                if (share === undefined) continue;
                const c = rh.vertices[share];
                const p = rh.vertices[(share + 1) % 4], q = rh.vertices[(share + 3) % 4];
                const u = unit(p[0] - c[0], p[1] - c[1]);
                const v = unit(q[0] - c[0], q[1] - c[1]);
                const b = unit(u[0] + v[0], u[1] + v[1]);
                const sinHalf = Math.abs(u[0] * b[1] - u[1] * b[0]);
                if (sinHalf < 1e-6) continue;
                const d = INSET / sinHalf;
                const [sx, sy] = mathToScreen(c[0] + b[0] * d, c[1] + b[1] * d, cx, cy);
                tc.beginPath();
                tc.arc(sx, sy, rad, 0, 2 * Math.PI);
                tc.strokeStyle = ink("#222");
                tc.lineWidth = Math.max(1, rad * 0.5);
                tc.stroke();
                continue;
            }
            // A KP rhomb went out above, so what is left is a tile the solver
            // read as Penrose (one reading) or never decided (both at half):
            // the same answer whatever subtype is named.
            for (const { extAt, alpha } of dressings(rh, lo, levels, "amalgam")) {
                const E = extremeCorner(rh, lo, levels, extAt);
                if (E === null) continue;
                const c = rh.vertices[E];
                const p = rh.vertices[(E + 1) % 4], q = rh.vertices[(E + 3) % 4];
                const u = unit(p[0] - c[0], p[1] - c[1]);
                const v = unit(q[0] - c[0], q[1] - c[1]);
                const b = unit(u[0] + v[0], u[1] + v[1]);
                // sin of the half-angle is |u x b|, so this is the point whose
                // perpendicular distance to BOTH edges is INSET.
                const sinHalf = Math.abs(u[0] * b[1] - u[1] * b[0]);
                if (sinHalf < 1e-6) continue;
                const d = INSET / sinHalf;
                tc.globalAlpha = alpha;
                const [sx, sy] = mathToScreen(c[0] + b[0] * d, c[1] + b[1] * d, cx, cy);
                tc.beginPath();
                tc.arc(sx, sy, rad, 0, 2 * Math.PI);
                tc.fill();
            }
        }
        tc.globalAlpha = 1;
    }

    /**
     * The arrows as de Bruijn draws them, in the shape of jake/arrow.svg: a
     * rounded shaft with a solid triangular head, the head a sixth of the
     * length and about a third as wide as long, the shaft a thirtieth. It runs
     * from just short of one vertex to just short of the other — clear of the
     * vertex marks — so the arrows at a vertex do not pile onto one. One head
     * each, always: "double" and "single" are the names of de Bruijn's two
     * markings, not a count of heads, so a second head would say it twice.
     * Jake: "No doubles!" and later "the arrows are unidirectional". A shared
     * edge is drawn once per tile, identically, since the rule agrees across
     * it. The shape came off the bench in ui-test/arrows.html.
     */
    /**
     * A tile's arrows: the SOLVER's word when it has one, the reading's own
     * otherwise — §30.24. A KP rhomb's word mixes two readings edge by edge
     * and cannot be asked for as a single `extAt`, so this is the only way
     * its arrows can be drawn at all.
     */
    function kpArrows(r: Rhomb, lo: number, levels: number, extAt: 0 | 2) {
        const chosen = kpOpt(r);
        if (chosen) return chosen.arrows;
        return rhombArrows(model, r, lo, levels, extAt);
    }

    /** One quarter of a tile, in screen coordinates: its center and two corners. */
    function quadrantPath(sv: [number, number][], q: number): [number, number][] {
        return [[(sv[0][0] + sv[2][0]) / 2, (sv[0][1] + sv[2][1]) / 2],
                sv[q], sv[(q + 1) % 4]];
    }

    /** Run `fn` clipped to that quarter. */
    function inQuadrant(
        tc: CanvasRenderingContext2D, sv: [number, number][], q: number, fn: () => void,
    ) {
        tc.save();
        const path = quadrantPath(sv, q);
        tc.beginPath();
        path.forEach(([x, y], i) => (i === 0 ? tc.moveTo(x, y) : tc.lineTo(x, y)));
        tc.closePath();
        tc.clip();
        fn();
        tc.restore();
    }

    /**
     * The readings an ARROW pass should make over one tile — §30.24.
     *
     * A solved tile has ONE word, whichever kind it is, so it is drawn once
     * at full strength. Without the solver it is the amalgam's list, and the
     * doubled half-strength arrows are the point of that picture. (The FACE
     * dressings keep the amalgam for a KP tile either way: its figure takes
     * two readings quadrant by quadrant, which is still to come.)
     */
    function arrowPasses(r: Rhomb, lo: number, levels: number) {
        const chosen = kpOpt(r);
        if (chosen) return [{ extAt: chosen.exts[0], alpha: 1 }];
        return dressingReadings(r, lo, levels);
    }

    function drawColoredArrows(
        tc: CanvasRenderingContext2D, rhombs: Rhomb[], cx: number, cy: number, lo: number, levels: number,
    ) {
        // The shape and the drawing are `view/arrows.ts` now (§30.19), so the
        // KP page draws the same arrow rather than its own chevron.
        // The margin is NOT a fraction: it has to clear the mark at the vertex,
        // and a mark is a fixed number of pixels however far the view is zoomed.
        // So: the mark's radius plus ARROW_GAP pixels of air, which is the one
        // number to turn when the tips want to sit closer or further off.
        const inner = tileStyle.vertexMark === "dot"
            || tileStyle.vertexMark === "none" ? 3 : markRadius();
        const margin = (inner + ARROW_GAP) / scale;
        if (1 - 2 * margin <= 0.2) return;
        for (const r of rhombs) {
            for (const { extAt, alpha } of arrowPasses(r, lo, levels)) {
            tc.globalAlpha = alpha;
            for (const a of kpArrows(r, lo, levels, extAt)) {
                // Tail and tip in tiling units; the rest is `drawArrow`'s, in
                // screen units — the map is a similarity, so a length scales
                // by `scale` and the round cap stays a circle.
                const half = 0.5 - margin;
                const tail = mathToScreen(a.x - a.dx * half, a.y - a.dy * half, cx, cy);
                const tip = mathToScreen(a.x + a.dx * half, a.y + a.dy * half, cx, cy);
                drawArrow(tc, tail, tip, a.double, scale);
            }
            }
        }
        tc.globalAlpha = 1;
    }

    /**
     * Contour lines across a rhomb, perpendicular to its long diagonal.
     *
     * The same idea as penrose-mosaic's `drawIsogloss`: evenly spaced along the
     * v0→v2 axis, a touch heavier on a thick tile so the two read with the same
     * weight despite the thin one's tighter spacing.
     */
    function drawIsogloss(tc: CanvasRenderingContext2D, sv: [number, number][], thick: boolean) {
        const LINES = 7;
        tc.save();
        tc.beginPath();
        tc.moveTo(sv[0][0], sv[0][1]);
        for (let i = 1; i < 4; i++) tc.lineTo(sv[i][0], sv[i][1]);
        tc.closePath();
        tc.clip();
        // step along v0 -> v2, drawing the chord parallel to v1 -> v3
        const ax = sv[2][0] - sv[0][0], ay = sv[2][1] - sv[0][1];
        const bx = sv[3][0] - sv[1][0], by = sv[3][1] - sv[1][1];
        tc.strokeStyle = ink("rgba(60,60,60,0.45)");
        tc.lineWidth = thick ? 1.1 : 0.8;
        for (let i = 1; i < LINES; i++) {
            const t = i / LINES;
            const px = sv[0][0] + ax * t, py = sv[0][1] + ay * t;
            tc.beginPath();
            tc.moveTo(px - bx / 2, py - by / 2);
            tc.lineTo(px + bx / 2, py + by / 2);
            tc.stroke();
        }
        tc.restore();
    }

    /**
     * How a 2k-gon is filled, following whatever the tiles are doing.
     *
     *   thick/thin  a color of its own — it is neither, it is a stack of both
     *   families    the combination of the gridlines that meet there
     *   shading     the height ramp over any of those, flat at its mean height
     */
    function resolutionFill(r: Resolution): string | null {
        const base = resolutionBase(r);
        if (base === null || tileStyle.ramp <= 0) return base;
        // The ramp, flat at its mean height: its corners span more than one
        // diagonal, and a stack has no one surface to shade.
        let sum = 0;
        for (const K of r.outlineK) sum += vertexIndex(K);
        return rampColor(base, rampT(sum / r.outlineK.length));
    }
    function resolutionBase(r: Resolution): string | null {
        if (faceOn("groups")) return NO_GROUP;              // a stack is in no group
        // A dressing is placed by the index and a stack has no one index, so a
        // 2k-gon takes the bare face under whichever dressing is on.
        if (tileStyle.curves) return CURVE_FACE;
        if (tileStyle.pentaFace || tileStyle.pentaEdge
            || tileStyle.nextgenFace || tileStyle.nextgenEdge
            || tileStyle.kitesFace || tileStyle.kitesEdge
            || tileStyle.groupPentaFace || tileStyle.groupPentaEdge
            || tileStyle.nextPenta) {
            return NO_GROUP;
        }
        // The angle code names the shape, so it is what the color follows —
        // not the family count, which only says it is a hexagon.
        return singularInk(r.code);
    }

    /**
     * A concurrency drawn as what it is: a P-region.
     *
     * Not a layer of its own and not a warning. Where k lines meet, the tiling has
     * a hexagon, an octagon or a decagon there instead of rhombs — so the tile
     * layer fills it and the edge layer outlines it, exactly as they do any other
     * region. Its corners are already dual vertices, so the vertex layer has them
     * without being told.
     */
    /**
     * The two ends of a 2k-gon's flip — PLAN §30.6.
     *
     * Crossing a singularity is the lines separating the OTHER way, so the two
     * dissections are the readings a nudge and its negation produce. Not a
     * choice and not a cascade: the grid picks both ends, which is why none of
     * the roof's reading apparatus is needed here (§30.7).
     *
     * Cached per family-set — there are at most C(5,3)+C(5,4)+C(5,5) = 16 of
     * them at n = 5, and every repeat of a shape shares one answer.
     */
    const endsCache = new Map<string, {
        z: ReturnType<typeof zonohedronOf>;
        a: readonly number[];
        b: readonly number[];
    } | null>();
    function flipEnds(families: readonly number[]) {
        const key = families.join(",");
        const hit = endsCache.get(key);
        if (hit !== undefined) return hit;
        const z = zonohedronOf(directions, families);
        let out = null;
        for (let r = 0; r < z.readings.length && !out; r++) {
            const d = z.nudgeOf(r);
            if (!d) continue;
            const other = z.readingOf(d.map((x) => -x));
            if (other !== null && other !== r) {
                out = { z, a: z.readings[r], b: z.readings[other] };
            }
        }
        endsCache.set(key, out);
        return out;
    }

    /**
     * A singularity as its own transition, stopped at the midpoint — §30.6.
     *
     * Every tile of the 2k-gon slides from one dissection to the other; this
     * draws them all halfway. Measured facts it relies on, both pinned in
     * `tools/zono3.test.mjs`: every face moves, and the move is a pure
     * translation, so the halfway point is the mean of the two placements.
     *
     * Transparent, because they overlap — at the midpoint of a hexagon the
     * three cover half their hexagon and double-cover the rest — and that
     * overlap is the picture rather than an artifact. Shaded by MID-HEIGHT:
     * a face's index is `anchor.index + popcount(mask)`, so halfway it is the
     * mean of the two, and the ramp the page already uses reads it.
     */
    /**
     * Where in its transition the figure is, 0 to 1 — PLAN §30.17.
     *
     * **A half.** A singularity IS the γ at which both dissections are
     * equally true, so the figure a halted grid shows is the transition
     * stopped at its midpoint, and there is nothing to choose. It was
     * briefly a cycling clock, which was an animation of the wrong thing:
     * Jake, *"The half neckers should only appear when snap halts the gamma
     * delta"*, and the motion belongs to a γ MOVE, not to standing still.
     *
     * `flipAt` stays a function because the γ-driven animation (§30.15) will
     * drive it; today it is the constant the geometry says it is.
     */
    let flipPhase = 0.5;
    const flipAt = (): number => flipPhase;

    /**
     * The P1 pentagons crossing a phase flip — PLAN §31.15, §31.16.
     *
     * Jake, 2026-12-16: *"I think I'm opting for the non-rotation transform.
     * up pentagon to down pentagon with an outer decagram shape (20 sides) of
     * their composite in the middle or a decagram(10 sides) mid point. Never
     * and intersecting double edge."*
     *
     * A change of REGISTER from everything else in the figure: the sliding
     * TILES are drawn by the tile pipeline shard by shard (§31.12), but the
     * dressing's pentagons are drawn here, as objects, once, unclipped — which
     * is what `pentaOverlay` means and why this belongs outside the shard
     * loop. A pentagon reaches past its tile, and a shard clip would cut it.
     *
     * **The ends are the canvas, by construction.** `pentaPieces` is asked for
     * the pentagons of the two SEATINGS — every face at its leaving placement
     * with its leaving K-tuples, and again at its arriving ones — so the
     * figure at u = 0 and u = 1 is the same call the tile pass makes, not an
     * imitation of it.
     *
     * **The morph.** Measured in §31.14: a pentagon steps 1/φ and turns
     * exactly 36°, at constant size. So the pair is traced as ONE 20-gon — ten
     * tips at the ten corner directions, the leaving five at radius A and the
     * arriving five at B, with ten valleys at cos36°/cos18° between them. At
     * u = 0, (A, B) = (R, R cos 36°) IS the leaving pentagon: the retracted
     * tips and the valleys all land on its edges. At u = 1 it is the arriving
     * one. Between, `morphStar` picks the midpoint — the composite star or
     * the decagon — and nothing ever crosses itself, because the vertex
     * angles only increase.
     *
     * A pentagon with no partner — the leaving side is often the ambiguous
     * reading and carries more of them (§31.14) — fades rather than morphing.
     */
    function drawPentaMorph(
        tc: CanvasRenderingContext2D, from: Rhomb[], to: Rhomb[],
        u: number, cx: number, cy: number,
    ) {
        if (!tileStyle.pentaFace && !tileStyle.pentaEdge) return;
        const A = [...pentaPieces(from, cx, cy).values()];
        const B = [...pentaPieces(to, cx, cy).values()];
        if (A.length === 0 && B.length === 0) return;

        const mid = (pts: readonly Vec2[]): Vec2 => {
            let x = 0, y = 0;
            for (const [px, py] of pts) { x += px; y += py; }
            return [x / pts.length, y / pts.length];
        };
        const span = (pts: readonly Vec2[], c: Vec2) => {
            let t = 0;
            for (const [px, py] of pts) t += Math.hypot(px - c[0], py - c[1]);
            return t / pts.length;
        };

        // Pair by KIND and nearest center. The step is 1/φ of a tiling unit
        // and the pentagons are a whole unit apart, so nearest is unambiguous.
        const taken = new Set<number>();
        const pairs: { f?: Piece; t?: Piece }[] = [];
        for (const f of A) {
            const c = mid(f.pts);
            let best = -1, near = Infinity;
            B.forEach((t, idx) => {
                if (taken.has(idx) || t.kind !== f.kind) return;
                const d = Math.hypot(...mid(t.pts).map((v, k) => v - c[k]) as [number, number]);
                if (d < near) { near = d; best = idx; }
            });
            if (best >= 0) { taken.add(best); pairs.push({ f, t: B[best] }); }
            else pairs.push({ f });
        }
        B.forEach((t, idx) => { if (!taken.has(idx)) pairs.push({ t }); });

        const COS36 = Math.cos(Math.PI / 5), COS18 = Math.cos(Math.PI / 10);
        tc.save();
        tc.lineJoin = "round";
        for (const { f, t } of pairs) {
            // The one that has no partner is not morphing anywhere: it fades.
            const alpha = f && t ? f.alpha + u * (t.alpha - f.alpha)
                : f ? f.alpha * (1 - u) : t!.alpha * u;
            if (alpha <= 0.001) continue;
            const kind = (u < 0.5 ? f ?? t : t ?? f)!.kind;
            const host = (u < 0.5 ? f ?? t : t ?? f)!;
            let pts: Vec2[];
            // A pentagon that TURNS is the one this is for. Some of a 2k-gon's
            // pentagons survive the flip unturned — the same phase either side,
            // at most translated — and handing those to the 20-gon makes a
            // six-pointed artifact out of a shape that was never going to
            // change. Measured: 18 of 66 at the first frame, each one a pair
            // whose two phases agreed. They interpolate corner to corner
            // instead, which is exactly the pentagon at both ends.
            const fifth = 2 * Math.PI / 5;
            const phaseOf = (q: readonly Vec2[], c: Vec2) => {
                const a = Math.atan2(q[0][1] - c[1], q[0][0] - c[0]);
                return ((a % fifth) + fifth) % fifth;
            };
            const byAngle = (q: readonly Vec2[], c: Vec2) => [...q].sort((x, y) =>
                Math.atan2(x[1] - c[1], x[0] - c[0]) - Math.atan2(y[1] - c[1], y[0] - c[0]));
            let turning = false;
            if (f && t) {
                const dp = Math.abs(phaseOf(t.pts, mid(t.pts)) - phaseOf(f.pts, mid(f.pts)));
                turning = Math.min(dp, fifth - dp) > 0.1;        // 36° is 0.628
            }
            if (f && t && !turning) {
                const cf = mid(f.pts), ct = mid(t.pts);
                const qf = byAngle(f.pts, cf), qt = byAngle(t.pts, ct);
                pts = qf.map((q, k) => [q[0] + u * (qt[k][0] - q[0]),
                                        q[1] + u * (qt[k][1] - q[1])] as Vec2);
            } else if (f && t) {
                const cf = mid(f.pts), ct = mid(t.pts);
                const c: Vec2 = [cf[0] + u * (ct[0] - cf[0]), cf[1] + u * (ct[1] - cf[1])];
                const R = (span(f.pts, cf) + span(t.pts, ct)) / 2;
                const apo = R * COS36, val = R * COS36 / COS18;
                // THE MIDPOINT IS THE DECAGON — PLAN §31.22. Jake,
                // 2026-12-17: *"Don't need morph. I've decided on the 18
                // degree curve decagon because it matchs already used shape
                // 18 degree innie and outie."* So the tips pull all the way
                // in to the apothem, where they lie flush with the decagon's
                // edges, and the knob that used to choose this is gone.
                const m = apo;
                // Piecewise in u with the knot at the midpoint, so both halves
                // are one speed and the midpoint is exactly `m`.
                const reach = (a: number, b: number) => (u < 0.5
                    ? a + (m - a) * (2 * u) : m + (b - m) * (2 * u - 1));
                const rA = reach(R, apo), rB = reach(apo, R);
                const tips = [
                    ...f.pts.map((q) => ({ a: Math.atan2(q[1] - cf[1], q[0] - cf[0]), r: rA })),
                    ...t.pts.map((q) => ({ a: Math.atan2(q[1] - ct[1], q[0] - ct[0]), r: rB })),
                ].sort((x, y) => x.a - y.a);
                pts = [];
                for (let k = 0; k < tips.length; k++) {
                    const next = tips[(k + 1) % tips.length];
                    pts.push([c[0] + tips[k].r * Math.cos(tips[k].a),
                              c[1] + tips[k].r * Math.sin(tips[k].a)]);
                    // The valley between this tip and the next, at the angle
                    // halfway round — plus π where the list wraps.
                    const half = next.a < tips[k].a
                        ? (tips[k].a + next.a) / 2 + Math.PI : (tips[k].a + next.a) / 2;
                    pts.push([c[0] + val * Math.cos(half), c[1] + val * Math.sin(half)]);
                }
            } else {
                pts = (f ?? t)!.pts.map((q) => [q[0], q[1]] as Vec2);
            }
            tc.globalAlpha = tileStyle.opacity * tileStyle.pentaOpacity * alpha;
            /**
             * THE 18° CURVE — PLAN §31.22. Jake's decided midpoint shape, and
             * it is the one already on the page: `bend18` is half of the 72°
             * arc's tangent angle, the shallow bend innie and outie are drawn
             * with, so the figure a flip passes through is made of the same
             * stroke as the figure it passes between.
             *
             * Tapered by |2u − 1|, which is zero at both ENDS: a flip has to
             * leave and land on the canvas exactly (§31.13), and the canvas's
             * pentagons are straight unless `pentaShape` says otherwise.
             * Innie bows it inward, everything else outward.
             */
            const bend = (Math.PI / 10) * (1 - Math.abs(2 * u - 1));
            const sp = pts.map((q) => mathToScreen(q[0], q[1], cx, cy));
            // THE BEND IS THE DECAGON'S, not the 20-gon's. Its edge runs
            // VALLEY TO VALLEY with a tip sitting on it, so the apex of an
            // 18° bend is the tip itself, pushed off the chord by tan 18° of
            // the half chord — bending all twenty segments instead would make
            // a twenty-petal figure out of a ten-sided one.
            if (bend > 1e-6 && f && t) {
                let gx = 0, gy = 0;
                for (const [px, py] of sp) { gx += px; gy += py; }
                gx /= sp.length; gy /= sp.length;
                const sign = tileStyle.pentaShape === "innie" ? -1 : 1;
                for (let k = 0; k < sp.length; k += 2) {       // the tips
                    const a = sp[(k - 1 + sp.length) % sp.length];
                    const b = sp[(k + 1) % sp.length];
                    const ex = b[0] - a[0], ey = b[1] - a[1];
                    const len = Math.hypot(ex, ey) || 1;
                    let nx = -ey / len, ny = ex / len;
                    // Away from the figure's own center, like every other bend.
                    if (nx * (sp[k][0] - gx) + ny * (sp[k][1] - gy) < 0) { nx = -nx; ny = -ny; }
                    const h = (len / 2) * Math.tan(bend) * sign;
                    sp[k] = [sp[k][0] + nx * h, sp[k][1] + ny * h];
                }
            }
            tc.beginPath();
            sp.forEach(([x, y], k) => { if (k === 0) tc.moveTo(x, y); else tc.lineTo(x, y); });
            tc.closePath();
            if (tileStyle.pentaFace) {
                tc.fillStyle = ramped(tc, host.rhomb, host.sv, p1Fill(kind));
                tc.fill();
            }
            if (tileStyle.pentaEdge) {
                tc.strokeStyle = PENTA_EDGE();
                tc.lineWidth = tileStyle.boldEdges ? PENTA_EDGE_BOLD : PENTA_EDGE_W;
                tc.stroke();
            }
        }
        tc.restore();
    }

    function drawNecker(tc: CanvasRenderingContext2D, cx: number, cy: number) {
        for (const r of currentResolutions()) {
            const ends = flipEnds(r.families);
            if (!ends) continue;
            const { z } = ends;
            let { a, b } = ends;
            let u = flipAt();
            // WHICH WAY IT SLIDES — PLAN §31.8. Jake, 2026-12-15: *"one of the
            // animations is correct and the other runs the wrong way. It just
            // runs the same one again."*
            //
            // `flipEnds` is cached per FAMILY SET, so its `a` and `b` are
            // canonical and know nothing about the move. Which end the figure
            // starts at is a property of the TRAVEL: the reading at γ just
            // before the crossing is `readingOf(-dir)` and the one just after
            // is `readingOf(+dir)`, both restricted to the families that meet.
            // Reverse the move and the two swap, which is the whole of the
            // fix — and at an octagon it also picks the pair the move actually
            // passes between, rather than the canonical pair, which need not
            // be the same two.
            if (flipDir) {
                const e = z.fams.map((f) => flipDir![f]);
                const before = z.readingOf(e.map((v) => -v));
                const after = z.readingOf(e);
                if (before !== null && after !== null && before !== after) {
                    a = z.readings[before];
                    b = z.readings[after];
                } else {
                    // This 2k-gon is not on the move's path — it was standing
                    // here before and it is standing here after, so it holds
                    // at the midpoint instead of sliding with the others.
                    u = 0.5;
                }
            }
            const anchor = zonogonAnchor(z, r.outline, r.outlineK, directions);
            const off = (mask: number): [number, number] => {
                let x = anchor.origin[0], y = anchor.origin[1];
                for (let l = 0; l < z.k; l++) {
                    if (!(mask >> l & 1)) continue;
                    x += directions[z.fams[l]][0];
                    y += directions[z.fams[l]][1];
                }
                return [x, y];
            };
            tc.save();
            /**
             * One triangle of one sliding rhomb — PLAN §31.10.
             *
             * Jake, 2026-12-15: *"The occlusions on the for 'golden rhombs'
             * are not working correctly. splitting each rhomb into four right
             * triangles (diagonally). Draw the triangles from back to front.
             * (I know they're not golden rhombs, but they have depth)"*
             *
             * Painter's order by WHOLE RHOMB cannot be right: a rhomb is a
             * tilted parallelogram in the lift, so one end of it is nearer
             * than the other and two overlapping rhombs interleave — each
             * covers part of the other. Cut on both diagonals and the four
             * pieces sort independently, which is as near as a painter gets
             * to a depth buffer.
             */
            interface Shard {
                tri: [number, number][];
                depth: number;
                rhomb: Rhomb;
            }
            const shards: Shard[] = [];
            /** The faces at their two placements, for the P1 morph (§31.16). */
            const leaving: Rhomb[] = [], arriving: Rhomb[] = [];
            // A vertex's height is the popcount of its mask, so a face's four
            // corners stand at +0, +1, +2, +1 above its base and the center
            // at +1 — a flat parallelogram, tilted along its long diagonal.
            const RISE = [0, 1, 2, 1];
            const flip = gammaSet.getHeightFlip() ? -1 : 1;
            /**
             * A corner's whole K-tuple, from the base corner's — §31.12.
             *
             * One generator in the mask is one step in that family, which is
             * the de Bruijn correspondence itself. So a sliding face can be
             * handed to the tile pipeline as a REAL rhomb, dual vertices and
             * all, rather than a quad with a color on it.
             */
            const kOf = (mask: number): number[] => {
                const K = [...anchor.K];
                for (let l = 0; l < z.k; l++) if (mask >> l & 1) K[z.fams[l]]++;
                return K;
            };
            for (let p = 0; p < z.pairs.length; p++) {
                const [i, j] = z.pairs[p];
                const pa = off(a[p]), pb = off(b[p]);
                const mid: [number, number] = [pa[0] + u * (pb[0] - pa[0]),
                                               pa[1] + u * (pb[1] - pa[1])];
                const vi = directions[z.fams[i]], vj = directions[z.fams[j]];
                const sep = Math.abs(z.fams[i] - z.fams[j]);
                const cls = Math.min(sep, model.n - sep);
                const level = anchor.index
                    + popcount(a[p]) + u * (popcount(b[p]) - popcount(a[p]));
                const corners = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(
                    ([a2, b2]) => [mid[0] + a2 * vi[0] + b2 * vj[0],
                                   mid[1] + a2 * vi[1] + b2 * vj[1]] as [number, number]);
                const quad = corners.map(([x, y]) =>
                    mathToScreen(x, y, cx, cy)) as [number, number][];
                const center = mathToScreen((corners[0][0] + corners[2][0]) / 2,
                                            (corners[0][1] + corners[2][1]) / 2, cx, cy);
                /**
                 * THE SLIDING TILE IS A TILE — Jake, 2026-12-15: *"use the
                 * rhomb result after inlay application to the thin and thick
                 * rhombs […] In other words, depend on the final canvas
                 * output."*
                 *
                 * So it is not painted here at all. It is built as a proper
                 * `Rhomb` — dual vertices and all — and handed to
                 * `drawRhombs`, the same pass every other tile goes through:
                 * the active systems, own edges, the pentaplex inlay, kites,
                 * next-gen, curves, the bands, ammann and the outlines.
                 *
                 * AND IT TURNS OVER ON THE WAY — PLAN §31.13. Jake: *"Oh no.
                 * The tile doesn't just translate, it should also flip on the
                 * axis perpendicular to the direction!"* He is right, and the
                 * thing that flips is the IDENTITY. The quad cannot tell: a
                 * parallelogram is centrally symmetric, which is why the
                 * measurement in `tools/zono3.test.mjs` reads the move as a
                 * pure translation and can say nothing about orientation. The
                 * K-tuples can. Across the crossing every corner takes one
                 * step in the third family, which moves the tile's levels
                 * from (1,2,3,2) to (2,3,4,3) — a DIFFERENT dressing, and off
                 * the class the ambiguous one, which draws both readings.
                 * Measured before the fix: at the end of the slide a tile
                 * drew SEVEN inlay pentagons where the settled canvas draws
                 * three.
                 *
                 * So the tile carries the seat it is LEAVING while it is on
                 * that side of the midpoint, and the seat it is ARRIVING at
                 * once past it. The midpoint IS the singularity (§30.6) —
                 * the one place where the two readings are equally true — so
                 * it is the only honest instant for the turn, and the tile
                 * stays opaque through it, which a cross-fade could not do.
                 */
                const seat = (mask: number, at: readonly number[] = mid): Rhomb => {
                    const kTuples = [kOf(mask), kOf(mask | 1 << i),
                                     kOf(mask | 1 << i | 1 << j), kOf(mask | 1 << j)];
                    const quad = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(
                        ([a2, b2]) => [at[0] + a2 * vi[0] + b2 * vj[0],
                                       at[1] + a2 * vi[1] + b2 * vj[1]] as [number, number]);
                    return {
                        vertices: quad, kTuples, cls, thick: cls % 2 === 1,
                        j: z.fams[i], k: z.fams[j],
                        nj: kTuples[0][z.fams[i]], nk: kTuples[0][z.fams[j]],
                        // Its provenance is the concurrency it is sliding
                        // across. `pentaPieces` keys on this plus j and k, so
                        // the faces of one 2k-gon stay distinguishable while
                        // sharing a point.
                        x0: r.x, y0: r.y,
                    };
                };
                // `a` is the from side and `b` the to side since §31.8, so
                // the turn follows the direction of travel without being told.
                const rhomb = seat(u < 0.5 ? a[p] : b[p]);
                // And the two SEATINGS, at their own placements, for the
                // dressing's own pass to morph between (§31.16).
                leaving.push(seat(a[p], pa));
                arriving.push(seat(b[p], pb));
                for (let c = 0; c < 4; c++) {
                    const d = (c + 1) % 4;
                    shards.push({
                        tri: [center, quad[c], quad[d]],
                        // The mean of the three corners' heights, center
                        // included — which puts the two shards at the low end
                        // of a rhomb behind the two at the high end.
                        depth: flip * (level + (1 + RISE[c] + RISE[d]) / 3),
                        rhomb,
                    });
                }
            }
            // BACK TO FRONT. The height is the lift and the view is from
            // above, so the low end of a rhomb is the far end — and
            // `heightFlip` turns the whole convention over, which is why the
            // sign is taken from it rather than from the index.
            shards.sort((m, q) => m.depth - q.depth);
            // THE DRESSING'S PENTAGONS ARE NOT THE TILE'S, here — §31.16. In
            // the patch they are drawn per tile and deduplicated by center;
            // across a flip they are objects that morph, drawn once and
            // unclipped by `drawPentaMorph` below. Both would be two pictures
            // of the same pentagons, one of them cut by the shard clips, so
            // the tile pass is asked to leave them alone for the duration.
            const pFace = tileStyle.pentaFace, pEdge = tileStyle.pentaEdge;
            const morphing = pFace || pEdge;
            if (morphing) { tileStyle.pentaFace = false; tileStyle.pentaEdge = false; }
            try {
            for (const sh of shards) {
                tc.save();
                tc.beginPath();
                // Grown half a pixel about its centroid: two shards of one
                // rhomb are the same picture, so an overlap between them is
                // invisible, where the hairline a shared clip edge leaves is
                // not. Across rhombs it costs half a pixel of occlusion.
                const gx = (sh.tri[0][0] + sh.tri[1][0] + sh.tri[2][0]) / 3;
                const gy = (sh.tri[0][1] + sh.tri[1][1] + sh.tri[2][1]) / 3;
                sh.tri.forEach(([x, y], ci) => {
                    const dx = x - gx, dy = y - gy;
                    const len = Math.hypot(dx, dy) || 1;
                    const px = x + 0.5 * dx / len, py = y + 0.5 * dy / len;
                    if (ci === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
                });
                tc.closePath();
                tc.clip();
                // The tile as the page paints a tile: faces, dressings, the
                // inlay, the bands — `drawRhombs` owns every one of them and
                // its own opacity with them.
                drawRhombs(tc, [sh.rhomb], cx, cy, true);
                // And its OUTLINE only if the page is outlining tiles. Jake:
                // *"Note that thick-thin edges may be on or off."* The stroke
                // is `drawRhombs` again, traced round the whole rhomb, so the
                // two diagonal cuts are never drawn — the clip is what hides
                // the parts of the outline another shard covers.
                if (features.penroseEdges) drawRhombs(tc, [sh.rhomb], cx, cy, false);
                tc.restore();
            }
            } finally {
                tileStyle.pentaFace = pFace;
                tileStyle.pentaEdge = pEdge;
            }
            // The P1 figure, over the tiles and over the gap between them.
            if (morphing) drawPentaMorph(tc, leaving, arriving, u, cx, cy);
            tc.restore();
        }
    }

    function drawResolutions(
        tc: CanvasRenderingContext2D, cx: number, cy: number, fill: boolean,
    ) {
        for (const r of currentResolutions()) {
            tc.beginPath();
            r.outline.forEach((v, i) => {
                const [x, y] = mathToScreen(v[0], v[1], cx, cy);
                if (i === 0) tc.moveTo(x, y); else tc.lineTo(x, y);
            });
            tc.closePath();
            if (fill) {
                // THE DRESSING'S GROUND, if it has claimed this — §31.17. The
                // blue the pentagons stand on everywhere else, under the tint
                // rather than instead of it, and on exactly the condition that
                // lays that blue on a tile: the P1 face pass.
                if (tileStyle.claimGround
                    && (tileStyle.pentaFace || tileStyle.nextPenta)) {
                    tc.save();
                    tc.globalAlpha = tileStyle.opacity;
                    tc.fillStyle = p1Ground();
                    tc.fill();
                    tc.restore();
                }
                // The background only as far as `bgTint` asks — §31.3. At 0
                // the 2k-gon is an outline over whatever is inside it.
                const style = tileStyle.bgTint > 0 ? resolutionFill(r) : null;
                if (style) {
                    tc.save();
                    tc.globalAlpha = tileStyle.opacity * tileStyle.bgTint;
                    tc.fillStyle = style;
                    tc.fill();
                    tc.restore();
                }
            } else {
                tc.strokeStyle = ink("#777");
                tc.lineWidth = 1;
                tc.stroke();
            }
        }
    }

    /**
     * The two gridlines through a tile, as bands — grow.html's drawing, here.
     *
     * In the tile's own coordinates a corner is v0 + a·vj + b·vk. Family j's
     * line enters through the b = 0 edge and leaves through b = 1, both parallel
     * to vj, so its band is a in [lo, hi] and b in [0, 1]; family k's is the
     * other way round; and where they cross is the composite square. Same three
     * quads, same lo/hi, as view/growth.ts.
     */
    function drawBands(
        tc: CanvasRenderingContext2D, r: Rhomb, sv: [number, number][], cx: number, cy: number,
    ) {
        const lo = 0.5 - tileStyle.band / 2, hi = 0.5 + tileStyle.band / 2;
        const vj = directions[r.j], vk = directions[r.k], v0 = r.vertices[0];
        const at = (a: number, b: number) =>
            mathToScreen(v0[0] + a * vj[0] + b * vk[0], v0[1] + a * vj[1] + b * vk[1], cx, cy);
        const quad = (corners: [number, number][], style: string) => {
            tc.beginPath();
            corners.forEach(([a, b], i) => {
                const [x, y] = at(a, b);
                if (i === 0) tc.moveTo(x, y); else tc.lineTo(x, y);
            });
            tc.closePath();
            // The ramp is a gradient in canvas space along the tile's diagonal,
            // so a quad inside the tile shades correctly under it too.
            tc.fillStyle = ramped(tc, r, sv, style);
            tc.fill();
        };
        if (tileStyle.band <= 0) return;
        quad([[lo, 0], [hi, 0], [hi, 1], [lo, 1]], COLORS[r.j % COLORS.length]);
        quad([[0, lo], [1, lo], [1, hi], [0, hi]], COLORS[r.k % COLORS.length]);
        quad([[lo, lo], [hi, lo], [hi, hi], [lo, hi]],
             pairColors.get(`${r.j},${r.k}`)?.replace(/,0\.55\)$/, ",1)") ?? "#888");
    }

    /** A bare tile: in no group, or on a patch where groups are undefined. */
    const NO_GROUP = "#ececec";

    /** What color a tile takes, under the current style. */
    /**
     * Kowalewski's color for a rhomb: the family it is symmetric about.
     *
     * A rhomb is an unordered pair of families {a, b}, and the ten pairs fall
     * into two classes of five — {i, i+1} thick (72°, adjacent) and {i, i+2}
     * thin. A Kowalewski color identifies one thin orientation with one thick
     * one, and the pairing is fixed by the floret: for color c,
     *
     *     (c+1) + (c−1)  ≡  (c+2) + (c−2)   (mod 5)
     *
     * so the thin {c−1, c+1} and the thick {c−2, c+2} share c — and both are
     * symmetric about the direction of family c, which is what makes them each
     * other's opposite. Taking the sums, a + b ≡ 2c (mod 5), and since 2·3 ≡ 1
     * the color is just **c = 3(a + b) mod 5**: the ten band-pair types collapse
     * to five, each color on exactly one thin orientation and the thick
     * orientation opposite it.
     *
     * The two pairs of a color partition the four families other than c, so c
     * is also the one family neither rhomb touches — and both pairs are
     * mirror-symmetric about vc. Measured: the thin's short diagonal (1/φ) and
     * the thick's long one (φ) both lie exactly along the line of vc, in ratio
     * φ². So the color is the rhomb's own AXIS, which is Jake's "angle /
     * perpendicular", and why a thick and a thin share it.
     *
     * The five colors themselves are arbitrary — see KOWALEWSKI_FILLS.
     */
    function kowalewski(a: number, b: number): number {
        return (3 * (a + b)) % 5;
    }

    /**
     * The color systems, in the order they paint: each over the last.
     *
     * One list, read by the face pass and by the panel, so the fold cannot
     * offer a system the drawing does not have or miss one it does. `at` is
     * where it applies — `kowalewski` is a pentagrid fact and `pair` is for
     * the other n, which is what the dropdown used to say by offering
     * different options at different n.
     */
    //
    // `in` says which panel row carries the line — PLAN §27.4 step 5, where
    // `system` stopped being a classification and its three members went to
    // the two places they belong. Declared here beside `at` for the same
    // reason `at` is: one list, so the panel cannot hold a second that drifts.
    //
    // `thick/thin` and `Kowalewski` are agnostic and go to GENERAL's `color`;
    // `rhomb groups` goes to Penrose's `for groups`, because `groupOf` runs
    // through `findClusters` and that needs the class. Note that agnostic
    // means "at any LI CLASS", not "at any n": Kowalewski is still `five`,
    // and says the same thing at every class it applies to.
    const SYSTEMS = [
        {
            key: "type" as const, label: "thick/thin", at: "any" as const,
            in: "color" as const,
            fill: (r: Rhomb) => typeFill(r.cls),
        },
        {
            key: "groups" as const, label: "rhomb groups", at: "five" as const,
            in: "groups" as const,
            fill: (r: Rhomb) => {
                const kind = groupOf(r);
                return kind ? CLUSTER_FILL[kind] : NO_GROUP;
            },
        },
        {
            key: "kowalewski" as const, label: "Kowalewski", at: "five" as const,
            in: "color" as const,
            fill: (r: Rhomb) => KOWALEWSKI_FILLS[kowalewski(r.j, r.k)],
        },
        // `families` was here, the two ribbons blended — retired 2026-11-21.
        // Jake: "So we don't really need families, just an opacity box for
        // bands." Measured: the band composite is `pairColors` with its alpha
        // swapped to 1, so a band at 100% width IS the families coloring, and
        // the band row says more besides — at any width below 100 you see the
        // two ribbons crossing, which a flat face cannot show. The one thing
        // it could do that bands cannot is sit UNDER a dressing, the band pass
        // being after the faces and before the edges; nobody wanted that.
    ];
    /** Whether a system applies at this n. */
    const systemHere = (at: "any" | "five" | "other") =>
        at === "any" || (at === "five" ? model.n === 5 : model.n !== 5);
    const faceOn = (key: typeof SYSTEMS[number]["key"]) =>
        tileStyle[`${key}Face` as const] && systemHere(
            SYSTEMS.find((x) => x.key === key)!.at);
    /**
     * Thick and thin, in whichever of the three modes is set — §31.4.
     *
     * `classFill` stays the vanilla answer and the module-level one, because
     * the growth view and the necker figure want a rhomb's own color without
     * a tileStyle to ask. This is the view's reading of it.
     */
    const MONO_THICK = "#ffffff", MONO_THIN = "#b8b8b8";
    function typeFill(cls: number): string {
        if (tileStyle.typeMode === "vanilla") return classFill(cls);
        // Odd classes are the thick family, even the thin — the same split
        // `classFill` makes, so this holds at every n and not just at five.
        const thick = cls % 2 === 1;
        // Through `ink`, which reflects a color's luma for dark mode and
        // keeps its tint — Jake, *"thin tint will follow light/dark mode
        // rules"*, and white tiles on a dark page would otherwise glare.
        // Vanilla is left exactly as it was: these two modes are new, and
        // changing the old pair's behavior is not what was asked.
        if (tileStyle.typeMode === "monochrome") {
            return ink(thick ? MONO_THICK : MONO_THIN);
        }
        return thick ? ink(MONO_THICK) : classFill(cls);     // thin tint
    }

    /** The systems to paint, in order, with the alpha each wants. */
    const activeSystems = () => SYSTEMS.filter((sys) => faceOn(sys.key))
        .map((sys) => ({ ...sys, alpha: tileStyle[`${sys.key}Opacity` as const] }));

    /**
     * The P1 tiling on one rhomb: blue, then every pentagon that reaches it
     * clipped to it and filled by type. A pentagon reaches at most a couple of
     * edges from its center, so only the near ones are tried.
     */
    /** Which blue-yellow-orange class a group-P1 region belongs to. */
    type P1Class = "blue" | "Pe3" | "Pe1";
    const p1Class = (kind: ClusterKind | null): P1Class =>
        kind === "Pe3" ? "Pe3" : kind === "Pe1" ? "Pe1" : "blue";
    /** Jake's cycle: yellow into blue, blue into orange, orange into yellow. */
    const p1PushesInto = (c: P1Class): P1Class =>
        c === "Pe3" ? "blue" : c === "blue" ? "Pe1" : "Pe3";
    let p1KindCache: Map<string, ClusterKind> | null = null;
    /** Every group-P1 pentagon by its center, to ask what is across an edge. */
    function p1Kinds(): Map<string, ClusterKind> {
        if (!p1KindCache) {
            p1KindCache = new Map();
            for (const pent of p1Pentagons())
                p1KindCache.set(centerKey(pent.x, pent.y), pent.kind);
        }
        return p1KindCache;
    }
    /**
     * Where a bend's apex sits, in the math plane — `bendEdge`'s twin, which
     * does the same in screen space because that is where it draws.
     */
    function bendApex(e: PentaSide, C: Vec2, ang: number): Vec2 {
        const mx = (e.a[0] + e.b[0]) / 2, my = (e.a[1] + e.b[1]) / 2;
        const ex = e.b[0] - e.a[0], ey = e.b[1] - e.a[1];
        const len = Math.hypot(ex, ey) || 1;
        const nx = -ey / len, ny = ex / len;
        const away = nx * (mx - C[0]) + ny * (my - C[1]) >= 0 ? 1 : -1;
        const h = (len / 2) * Math.tan(ang) * (e.outward ? away : -away);
        return [mx + nx * h, my + ny * h];
    }

    /** Is q inside the pentagon as the circles draw it? */
    function inPentaCircle(q: Vec2, C: Vec2, sides: PentaSide[]): boolean {
        const R = PENTA_R;
        const flank = (e: PentaSide, at: Vec2) =>
            (e.b[0] - e.a[0]) * (at[1] - e.a[1]) - (e.b[1] - e.a[1]) * (at[0] - e.a[0]);
        let inside = true;
        for (const e of sides) if (flank(e, q) * flank(e, C) < 0) { inside = false; break; }
        if (inside) {
            // Inside the straight pentagon, minus whatever the inward arcs took:
            // an inward arc is the circle about M, so what it removed is the
            // part of this side of the chord that lies within R of M.
            for (const e of sides)
                if (!e.outward && Math.hypot(q[0] - e.M[0], q[1] - e.M[1]) < R) return false;
            return true;
        }
        // Outside it, only an outward arc can reach: within R of the center and
        // past the chord.
        for (const e of sides) {
            if (!e.outward) continue;
            if (Math.hypot(q[0] - C[0], q[1] - C[1]) >= R) continue;
            if (flank(e, q) * flank(e, C) < 0) return true;
        }
        return false;
    }
    /**
     * Wherever the boundary paints a place twice, in the blue of the stars.
     *
     * Jake, of the circles and then of bend 36: color the intersecting part
     * blue, to match the stars and Pe5. There is such a part, and it is the one
     * place the construction is not a tiling. A bulge and the dent across the
     * same edge are the same curve, so neighbors that share an EDGE meet
     * exactly — that is what makes innie and outie fit. Two that share one
     * CORNER are another matter: their centers are 2·sin36/φ = 0.7265 apart
     * against a diameter of 2/φ² = 0.7639, so whatever each pushes out past
     * that corner reaches into the other, and the piece between was painted
     * twice, by whichever drew last. Blue settles it, and it is the blue of
     * what surrounds them.
     *
     * The same 178 pairs in innie and 582 in outie whichever form is drawn —
     * the pairing is the geometry, not the curve. What differs is how much:
     *
     *   circles   two 36° arcs, an almond. 0.10 and 0.33 of the 36 square
     *             units sampled on the sun.
     *   bend 36   the two bulge TRIANGLES clipped against each other, which is
     *             4.5 times the area: 0.476 and 1.427. The chevron contains the
     *             arc it was built from, so it must be the larger.
     *   bend 18   NOTHING. Zero pairs, zero area, by sampling and by
     *             construction. The one boundary of the four whose pieces
     *             genuinely tile the plane, which is the same 18° that makes
     *             them exact rhomb groups (PLAN §7 and tools/rhombgroups.mjs).
     *
     * Each figure was measured by Monte Carlo before it was built, and the
     * construction agrees with the sampling to within its noise.
     */
    function drawLensPass(
        tc: CanvasRenderingContext2D, pieces: Map<string, Piece>, cx: number, cy: number,
    ) {
        const form = tileStyle.pentaBoundary;
        if (form !== "circle" && form !== "bend36") return;
        const sides = new Map<string, { C: Vec2; sides: PentaSide[]; piece: Piece }>();
        const corners = new Map<string, string[]>();
        for (const [key, piece] of pieces) {
            const C = centroid(piece.pts);
            sides.set(key, { C, sides: pentaSides(piece.pts, piece.kind, C), piece });
            for (const [vx, vy] of piece.pts) {
                const vk = centerKey(vx, vy);
                const at = corners.get(vk);
                if (at) at.push(key); else corners.set(vk, [key]);
            }
        }
        const R = PENTA_R * scale;
        const done = new Set<string>();
        tc.save();
        for (const [vk, list] of corners) {
            if (list.length < 2) continue;
            for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
                const pair = list[i] < list[j] ? `${list[i]}|${list[j]}` : `${list[j]}|${list[i]}`;
                if (done.has(pair)) continue;
                const A = sides.get(list[i])!, B = sides.get(list[j])!;
                // Two corners in common means a shared edge, and those meet
                // exactly; only a lone shared corner makes a lens.
                let shared = 0;
                for (const u of A.piece.pts)
                    for (const w of B.piece.pts)
                        if (centerKey(u[0], u[1]) === centerKey(w[0], w[1])) shared++;
                if (shared !== 1) continue;
                done.add(pair);
                tc.globalAlpha = tileStyle.opacity * tileStyle.pentaOpacity
                    * Math.min(A.piece.alpha, B.piece.alpha);
                tc.fillStyle = ramped(tc, A.piece.rhomb, A.piece.sv, p1Ground());
                if (form === "bend36") {
                    // Straight legs, so the overlap is a polygon: each
                    // pentagon's bulge over the edge at this corner is the
                    // triangle (a, apex, b), and the piece painted twice is one
                    // clipped against the other. Both edges at the corner are
                    // tried rather than worked out, which is four clips at
                    // worst and says the same thing.
                    const at = (X: typeof A) => X.sides.filter((e) =>
                        e.outward && (centerKey(e.a[0], e.a[1]) === vk
                                      || centerKey(e.b[0], e.b[1]) === vk));
                    for (const ea of at(A)) for (const eb of at(B)) {
                        const ta = [ea.a, bendApex(ea, A.C, BEND.bend36), ea.b];
                        const tb = [eb.a, bendApex(eb, B.C, BEND.bend36), eb.b];
                        const cut = clipToConvex(ta.map((v) => [...v] as Vec2), tb);
                        if (cut.length < 3) continue;
                        let a2 = 0;
                        for (let i = 0; i < cut.length; i++) {
                            const u = cut[i], w = cut[(i + 1) % cut.length];
                            a2 += u[0] * w[1] - w[0] * u[1];
                        }
                        if (Math.abs(a2) < 1e-12) continue;
                        tc.beginPath();
                        cut.forEach(([x, y], i) => {
                            const [px, py] = mathToScreen(x, y, cx, cy);
                            if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
                        });
                        tc.closePath();
                        tc.fill();
                    }
                    continue;
                }
                const mid: Vec2 = [(A.C[0] + B.C[0]) / 2, (A.C[1] + B.C[1]) / 2];
                if (!inPentaCircle(mid, A.C, A.sides)) continue;
                if (!inPentaCircle(mid, B.C, B.sides)) continue;
                // The two crossings: this corner, and its mirror in the line of
                // centers, which is the corner reflected through `mid`'s own
                // perpendicular — so v' = 2·foot − v, the foot being where the
                // line of centers takes v.
                const v = A.piece.pts.find(([x, y]) => centerKey(x, y) === vk)!;
                const ux = B.C[0] - A.C[0], uy = B.C[1] - A.C[1];
                const uu = ux * ux + uy * uy;
                const t = ((v[0] - A.C[0]) * ux + (v[1] - A.C[1]) * uy) / uu;
                const foot: Vec2 = [A.C[0] + ux * t, A.C[1] + uy * t];
                const vp: Vec2 = [2 * foot[0] - v[0], 2 * foot[1] - v[1]];
                const [sv1x, sv1y] = mathToScreen(v[0], v[1], cx, cy);
                const [sv2x, sv2y] = mathToScreen(vp[0], vp[1], cx, cy);
                const arc = (at: Vec2, from: [number, number], to: [number, number]) => {
                    const [sx, sy] = mathToScreen(at[0], at[1], cx, cy);
                    const a0 = Math.atan2(from[1] - sy, from[0] - sx);
                    let d = Math.atan2(to[1] - sy, to[0] - sx) - a0;
                    while (d > Math.PI) d -= 2 * Math.PI;
                    while (d < -Math.PI) d += 2 * Math.PI;   // the minor arc, 36°
                    tc.arc(sx, sy, R, a0, a0 + d, d < 0);
                };
                tc.beginPath();
                tc.moveTo(sv1x, sv1y);
                arc(A.C, [sv1x, sv1y], [sv2x, sv2y]);
                arc(B.C, [sv2x, sv2y], [sv1x, sv1y]);
                tc.closePath();
                tc.fill();
            }
        }
        tc.restore();
    }


    /**
     * The matching curves as filled regions — Wikipedia's "Rhombus Penrose
     * tiling with arcs", read exactly from its SVG and placed by the indices.
     *
     * The SVG's two prototiles: on the thick, a dark sector of radius 1/4 at one
     * 72° corner and a blue band of radii 3/4..1 at the other; on the thin, a
     * blue sector of radius 1/4 at one 144° corner and a dark sector of radius
     * 1/4 at the other. Which corner is which is de Bruijn's: the dark sector
     * sits at the corner where the double arrows meet — the index extreme — and
     * the blue at the red corner. Tested on 781 shared edges: every curve meets
     * its continuation at the same point in the same color; the other
     * assignment fails on 482 of them.
     */

    /** The marking of ONE reading: the dark sector at `ext`, the blue opposite. */
    function drawCurveReading(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, sv: [number, number][],
        ext: 0 | 2, cx: number, cy: number,
    ) {
        const V = rhomb.vertices;
        const Y = ext === 0 ? 2 : 0;
        const sector = (c: number, rIn: number, rOut: number, style: string) => {
            const C = V[c], A = V[(c + 1) % 4], B = V[(c + 3) % 4];
            const a0 = Math.atan2(A[1] - C[1], A[0] - C[0]);
            const a1 = Math.atan2(B[1] - C[1], B[0] - C[0]);
            let d = a1 - a0;
            while (d > Math.PI) d -= 2 * Math.PI;
            while (d < -Math.PI) d += 2 * Math.PI;
            const N = 10;
            const pts: [number, number][] = [];
            for (let i = 0; i <= N; i++) {
                const t = a0 + d * i / N;
                pts.push([C[0] + rOut * Math.cos(t), C[1] + rOut * Math.sin(t)]);
            }
            if (rIn > 0) {
                for (let i = N; i >= 0; i--) {
                    const t = a0 + d * i / N;
                    pts.push([C[0] + rIn * Math.cos(t), C[1] + rIn * Math.sin(t)]);
                }
            } else {
                pts.push([C[0], C[1]]);
            }
            tc.beginPath();
            pts.forEach(([x, y], i) => {
                const [px, py] = mathToScreen(x, y, cx, cy);
                if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
            });
            tc.closePath();
            tc.fillStyle = ramped(tc, rhomb, sv, style);
            tc.fill();
        };
        sector(ext, 0, 0.25, CURVE_DARK);
        if (rhomb.thick) sector(Y, 0.75, 1, CURVE_BLUE);
        else sector(Y, 0, 0.25, CURVE_BLUE);
    }

    function drawCurves(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, sv: [number, number][], cx: number, cy: number,
    ) {
        // The near-white ground, unless it is CLEAR — §30.29. Jake: *"add
        // option to curve ... to make the white transparent, and make it a
        // default."* The figure is the two sectors; the white was the paper,
        // and it buried the ramp, the face colors and any dressing under it.
        if (!tileStyle.curveClear) {
            tc.fillStyle = ramped(tc, rhomb, sv, CURVE_FACE);
            tc.fill();
        }
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels === null) return;                     // no indices to place it by
        // One reading, or two at half strength, or four quarters — whichever
        // the tile and the KP subtype come to (§30.28). The marking itself is
        // `drawCurveReading`, which neither path duplicates.
        eachReading(tc, rhomb, sv, lo, levels, tileStyle.curveKp, (extAt, kp) => {
            if (drawFigureFor("curves", tc, rhomb, sv, cx, cy, lo, levels, extAt,
                              (role) => dressInk("curves", role), 1, kp)) return;
            drawCurveReading(tc, rhomb, sv, extAt, cx, cy);
        }, "curves");
    }

    /**
     * The P1 tiling at the big-rhomb scale: every thick rhomb holds a whole Pe3
     * (yellow), the Pe1 (orange) straddle the edges, and everything else — the
     * Pe5 and the star family alike — is blue, as penrose-mosaic's "pentas and
     * stars" over "big rhombs" draws it. Geometry in rhombPentagons; here the
     * tile is filled blue, clipped, and the pentagons laid over it so the pieces
     * meet across the edges without any tile knowing its neighbor.
     */
    /**
     * Where every penta-scale pentagon sits, and which kind it is.
     *
     * Needed because the bulge of an arc depends on what is across the edge,
     * and that is not a fact about one tile: an orange Pe1 straddles two, and
     * its yellow neighbor may be in either of them. Deciding per tile would
     * give the same pentagon two different curves depending on which tile drew
     * it. So the pentagons are collected once over the patch and keyed by
     * center; an edge then asks what lies at the mirror of its own center,
     * which is where the neighbor's center must be if there is one.
     */
    interface PentaScene {
        /** Pentagon kind, by center — what lies across an edge. */
        kinds: Map<string, "Pe3" | "Pe1">;
        /**
         * The 108° sectors a corner is covered by, as start angles. What is
         * left is blue, and the bisector of the blue beside an edge is the
         * tangent the conic form wants there.
         */
        corners: Map<string, number[]>;
    }
    let pentaKindCache: PentaScene | null = null;
    let pentaKindKey = "";
    const centerKey = (x: number, y: number) =>
        `${Math.round(x * 1e4)},${Math.round(y * 1e4)}`;
    function pentaKinds(): PentaScene {
        const key = String(tileStyle.offPenrose);
        if (pentaKindCache && key === pentaKindKey) return pentaKindCache;
        pentaKindKey = key;
        const out = new Map<string, "Pe3" | "Pe1">();
        const corners = new Map<string, number[]>();
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels !== null) {
            for (const r of currentRhombs()) {
                if (isStacked(r)) continue;
                // The amalgam, since this is a naming pass and not a drawing
                // one: it wants every pentagon a tile COULD carry, and the
                // cross-cut's quarters name a subset of those.
                for (const { extAt } of dressings(r, lo, levels, "amalgam")) {
                    const parts = rhombPentagons(r, lo, levels, extAt);
                    const add = (pts: Vec2[], kind: "Pe3" | "Pe1") => {
                        let x = 0, y = 0;
                        for (const [px, py] of pts) { x += px; y += py; }
                        out.set(centerKey(x / pts.length, y / pts.length), kind);
                        // The corner's own 108° sector: from one edge round to
                        // the other, the short way, since 108 is less than 180.
                        pts.forEach((v, i) => {
                            const prev = pts[(i + 4) % 5], next = pts[(i + 1) % 5];
                            const a = Math.atan2(prev[1] - v[1], prev[0] - v[0]);
                            const b = Math.atan2(next[1] - v[1], next[0] - v[0]);
                            const start = turn(b - a) < Math.PI ? a : b;
                            const k = centerKey(v[0], v[1]);
                            const at = corners.get(k);
                            if (at) at.push(start); else corners.set(k, [start]);
                        });
                    };
                    for (const o of parts.orange) add(o, "Pe1");
                    if (parts.yellow) add(parts.yellow, "Pe3");
                }
            }
        }
        pentaKindCache = { kinds: out, corners };
        return pentaKindCache;
    }

    /** An angle in [0, 2π). */
    const TAU = 2 * Math.PI;
    const turn = (a: number) => ((a % TAU) + TAU) % TAU;
    const SECTOR = (3 * Math.PI) / 5;          // a pentagon's corner, 108°
    /**
     * How much free angle there is at a corner, starting along `dir` and
     * sweeping the way `sign` says, before the next pentagon.
     */
    function freeWedge(corner: string, dir: number, sign: number): number {
        const occ = pentaKinds().corners.get(corner);
        if (!occ) return TAU;
        let best = TAU;
        for (const start of occ) {
            for (const edge of [start, start + SECTOR]) {
                const d = sign > 0 ? turn(edge - dir) : turn(dir - edge);
                if (d > 1e-6 && d < best) best = d;
            }
        }
        return best;
    }

    /**
     * One edge as a conic tangent to the blue bisector at each end.
     *
     * The tangent at a corner leans half the adjacent blue wedge off the
     * chord, which is the bisector of that wedge; `outward` takes it into the
     * blue and inward takes its mirror in the chord, so the innie/outie cycle
     * still decides the side. The two tangents cross at one point and the
     * conic of weight 1 through both corners tangent to both IS the quadratic
     * Bézier with that point as its control — a single native call.
     *
     * Returns false when the wedges cannot be had — at the rim of the patch,
     * where a corner's neighbors were never collected, or at the lone-Pe1
     * corners whose adjacent blue is a 252° reflex whose bisector points
     * backwards. The caller then draws the circle, which is the right thing to
     * fall back to and is what the rest of the tiling is doing anyway.
     */
    function bisectEdge(
        tc: CanvasRenderingContext2D, a: Vec2, b: Vec2, C: Vec2, outward: boolean,
        cx: number, cy: number, endScreen: [number, number],
    ): boolean {
        const chord = Math.atan2(b[1] - a[1], b[0] - a[0]);
        // Which way is away from this pentagon, at each end.
        const sideA = turn(Math.atan2(C[1] - a[1], C[0] - a[0]) - chord) < Math.PI ? -1 : 1;
        const sideB = turn(Math.atan2(C[1] - b[1], C[0] - b[0]) - (chord + Math.PI))
            < Math.PI ? -1 : 1;
        const wa = freeWedge(centerKey(a[0], a[1]), chord, sideA);
        const wb = freeWedge(centerKey(b[0], b[1]), chord + Math.PI, sideB);
        const LIMIT = (80 * Math.PI) / 180;         // or the curve leaves backwards
        if (!(wa / 2 > 1e-3 && wa / 2 < LIMIT && wb / 2 > 1e-3 && wb / 2 < LIMIT)) return false;
        const s = outward ? 1 : -1;
        const ta = chord + s * sideA * (wa / 2);
        const tb = chord + Math.PI + s * sideB * (wb / 2);
        // Where the two tangent rays cross: the control point.
        const d1 = [Math.cos(ta), Math.sin(ta)], d2 = [Math.cos(tb), Math.sin(tb)];
        const det = d1[0] * d2[1] - d1[1] * d2[0];
        if (Math.abs(det) < 1e-9) return false;     // parallel: no conic
        const t = ((b[0] - a[0]) * d2[1] - (b[1] - a[1]) * d2[0]) / det;
        if (!(t > 0)) return false;                 // crossing behind the start
        const P: Vec2 = [a[0] + d1[0] * t, a[1] + d1[1] * t];
        const [px, py] = mathToScreen(P[0], P[1], cx, cy);
        tc.quadraticCurveTo(px, py, endScreen[0], endScreen[1]);
        return true;
    }

    /** The two bends, by the angle their legs make with the chord. */
    const BEND: Record<string, number> = {
        bend36: Math.PI / 5,                    // 36°, the 72° arc's tangent
        bend18: Math.PI / 10,                   // 18°, half of it: the shallow one
    };
    /**
     * One edge as a BEND: two straight legs meeting over the middle of the
     * chord, each `ang` off it.
     *
     * At 36° this is the circle without the curve. A 72° chord meets its
     * circle at 36° — the tangent-chord angle is half the arc — so the legs
     * are the arc's own tangents at the two corners and their crossing is
     * where a Bézier control point would go, at tan 36° of the half chord off
     * the middle. 18° is the same thing read off half the arc. `outward` is
     * read exactly as the arc reads it: away from the pentagon's own center,
     * or toward it.
     *
     * Screen space throughout, since nothing here needs the math plane and the
     * two differ by a similarity.
     */
    function bendEdge(
        tc: CanvasRenderingContext2D, a: [number, number], b: [number, number],
        sc: [number, number], outward: boolean, ang: number,
    ) {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        const ex = b[0] - a[0], ey = b[1] - a[1];
        const len = Math.hypot(ex, ey) || 1;
        const nx = -ey / len, ny = ex / len;    // the chord's normal
        const away = nx * (mx - sc[0]) + ny * (my - sc[1]) >= 0 ? 1 : -1;
        const h = (len / 2) * Math.tan(ang) * (outward ? away : -away);
        tc.lineTo(mx + nx * h, my + ny * h);
        tc.lineTo(b[0], b[1]);
    }

    /**
     * Trace one pentagon: straight, or with each edge bowed into its arc.
     *
     * The arc is the pentagon's own circumscribed circle cut at the two
     * corners — radius PENTA_R, 72° — taken about one center or the other.
     * About its own center it bulges outward; about the mirror of that center
     * across the edge, which is the neighbor's center, it bulges in. So the
     * whole choice is which center, and the cycle decides it.
     */
    interface PentaSide { a: Vec2; b: Vec2; M: Vec2; outward: boolean }
    /**
     * Each boundary of a penta pentagon, with which way the cycle bows it.
     *
     * `M` is the mirror of the center across that edge — the chord's midpoint
     * is the foot of the perpendicular, so it is just a + b − C — and that is
     * where the neighboring P1 pentagon sits, so looking it up says what the
     * edge borders, and blue if nothing. Each pushes into the next: yellow into
     * blue, blue into orange, orange into yellow, and `outie` runs it the other
     * way.
     */
    function pentaSides(pts: readonly Vec2[], kind: "Pe3" | "Pe1", C: Vec2): PentaSide[] {
        const { kinds } = pentaKinds();
        const pushesInto = kind === "Pe3" ? "blue" : "Pe3";
        const innie = tileStyle.pentaShape === "innie";
        return pts.map((a, i) => {
            const b = pts[(i + 1) % pts.length];
            const M: Vec2 = [a[0] + b[0] - C[0], a[1] + b[1] - C[1]];
            const across = kinds.get(centerKey(M[0], M[1])) ?? "blue";
            return { a, b, M, outward: (across === pushesInto) === innie };
        });
    }
    const centroid = (pts: readonly Vec2[]): Vec2 => {
        let x = 0, y = 0;
        for (const [px, py] of pts) { x += px; y += py; }
        return [x / pts.length, y / pts.length];
    };

    function tracePentagon(
        tc: CanvasRenderingContext2D, pts: readonly Vec2[], kind: "Pe3" | "Pe1",
        cx: number, cy: number,
    ) {
        const shape = tileStyle.pentaShape;
        const screen = pts.map(([x, y]) => mathToScreen(x, y, cx, cy));
        if (shape === "penta") {
            tc.beginPath();
            screen.forEach(([px, py], i) => {
                if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
            });
            tc.closePath();
            return;
        }
        const C = centroid(pts);
        const sides = pentaSides(pts, kind, C);
        const R = PENTA_R * scale;
        tc.beginPath();
        tc.moveTo(screen[0][0], screen[0][1]);
        for (let i = 0; i < pts.length; i++) {
            const { a, b, M, outward } = sides[i];
            const next = screen[(i + 1) % pts.length];
            const form = tileStyle.pentaBoundary;
            // bisector falls back to the circle where the wedges cannot be
            // had — see bisectEdge — so the circle is both a choice and the
            // floor under the other two.
            if (form === "bisector"
                && bisectEdge(tc, a, b, C, outward, cx, cy, next)) continue;
            if (form in BEND) {
                bendEdge(tc, screen[i], next, mathToScreen(C[0], C[1], cx, cy),
                         outward, BEND[form]);
                continue;
            }
            const at = outward ? C : M;
            const [sx2, sy2] = mathToScreen(at[0], at[1], cx, cy);
            const [ax, ay] = screen[i], [bx, by] = next;
            const a0 = Math.atan2(ay - sy2, ax - sx2);
            let d = Math.atan2(by - sy2, bx - sx2) - a0;
            while (d > Math.PI) d -= 2 * Math.PI;
            while (d < -Math.PI) d += 2 * Math.PI;     // the minor arc, 72°
            tc.arc(sx2, sy2, R, a0, a0 + d, d < 0);
        }
        tc.closePath();
    }

    /**
     * The pentagons, drawn ONCE over the whole patch instead of once per tile.
     *
     * Per tile was right while every pentagon boundary was straight. A pentagon
     * straddling a tile edge is proposed identically by both tiles, each drew
     * its half clipped to itself, and the halves met exactly on the edge.
     * `outie` breaks that twice over. A boundary that bows OUTWARD reaches past
     * the tile edge, sometimes into a third tile that never proposes that
     * pentagon at all and so clips the overhang away; and where the neighbor
     * does propose it, the neighbor's own ground is laid afterward and paints
     * over the overhang that was already there. Jake: the outies bleed between
     * tiles.
     *
     * So: every ground first, every pentagon after, each drawn once, unclipped.
     * Deduplicated by center and reading, because the two tiles sharing a
     * pentagon each propose it and a half-alpha reading drawn twice is no
     * longer half. One thing comes free: the height ramp now shades a pentagon
     * by where the pentagon is. Before, each half took its own tile's shade and
     * a straddling pentagon came out in two tones.
     */
    interface Piece {
        pts: [number, number][]; kind: "Pe3" | "Pe1"; alpha: number;
        rhomb: Rhomb; sv: [number, number][];
        /** The quarter this piece is clipped to, when it came from a KP cut (§30.25). */
        clip?: [number, number][];
        /** Which quarter that is — two of them on one tile cannot overlap (§32.19). */
        quad?: number;
    }
    /** Every penta pentagon of the patch, once, by its center. */
    function pentaPieces(
        rhombs: Rhomb[], cx: number, cy: number,
    ): Map<string, Piece> {
        const pieces = new Map<string, Piece>();
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels === null) return pieces;              // no indices to place it by
        for (const rhomb of rhombs) {
            const sv = rhomb.vertices.map(([vx, vy]) =>
                mathToScreen(vx, vy, cx, cy)) as [number, number][];
            // THE KP VARIANT — §30.25, by this dressing's own picker (§30.29).
            // CROSS-CUT is a quarter at a time, each from its own reading and
            // clipped to itself: the pieces are no longer whole pentagons, so
            // they are keyed by the tile AND the quarter and nothing
            // deduplicates them against a neighbor's. ARROW-BUILD reads the
            // figure off the arrow word instead of off a reading — a union on
            // t′, a sliver on T′ (§30.8) — which is one whole figure again.
            const build = tileStyle.pentaKp === "arrowbuild";
            // A DATA FIGURE, when one is named — §32 phase 2. Its pieces go
            // through the same map as the coded ones, so the dedup, the
            // overlay/inlay clip and the quarters are untouched: what changes
            // is only where the pentagons come from, and a piece's ROLE is the
            // kind it is painted as.
            const figure = figureFor("pentaplex");
            // And whether that figure AUTHORS what a KP rhomb wears (§32 phase
            // 5), in which case there is one piece set and no quarters.
            const authored = !!figure && hasKp(figure, rhomb.thick);
            for (const { extAt, alpha, quad, kp } of
                 dressings(rhomb, lo, levels, tileStyle.pentaKp, authored)) {
                const parts = figure ? { yellow: null, orange: [] }
                    : build ? arrowPentagons(rhomb, kpArrows(rhomb, lo, levels, extAt))
                    : rhombPentagons(rhomb, lo, levels, extAt);
                const clip = quad === undefined ? undefined : quadrantPath(sv, quad);
                const keep = (pts: [number, number][], kind: "Pe3" | "Pe1") => {
                    let x = 0, y = 0;
                    for (const [px, py] of pts) { x += px; y += py; }
                    // Its center is its name, the same identity pentaKinds
                    // uses. NOT the center and `extAt`: extAt is the tile's own
                    // extreme corner, so the two tiles sharing a pentagon label
                    // it differently and keying on it deduplicates nothing.
                    // Where one tile reads a pentagon whole and another reads
                    // it as one of two half-strength alternatives, the whole
                    // reading wins: with one draw to give it, give it the
                    // stronger.
                    //
                    // As an INLAY there is nothing to deduplicate: each tile
                    // draws its own share clipped to itself, and the two
                    // shares of a shared pentagon are different pictures. So
                    // the tile goes in the key and both survive.
                    const at = centerKey(x / pts.length, y / pts.length);
                    const key = (tileStyle.pentaPlacement !== "inlay" && quad === undefined)
                        ? at
                        : `${at}|${rhomb.x0.toFixed(6)},${rhomb.y0.toFixed(6)}`
                            + `,${rhomb.j}${rhomb.k}${quad ?? ""}`;
                    const had = pieces.get(key);
                    if (!had || had.alpha < alpha)
                        pieces.set(key, { pts, kind, alpha, rhomb, sv, clip, quad });
                };
                if (figure) {
                    for (const shape of
                         renderFigure(figure, rhomb, lo, levels, extAt, !!kp) ?? []) {
                        if (shape.closed) keep(shape.points, shape.role === "Pe3" ? "Pe3" : "Pe1");
                    }
                } else {
                    for (const o of parts.orange) keep(o, "Pe1");
                    if (parts.yellow) keep(parts.yellow, "Pe3");
                }
            }
        }
        return pieces;
    }

    function drawPentaPass(
        tc: CanvasRenderingContext2D, pieces: Map<string, Piece>,
        cx: number, cy: number, part: "face" | "edge",
    ) {
        tc.save();
        tc.lineJoin = "round";
        const inlay = tileStyle.pentaPlacement === "inlay";
        for (const piece of pieces.values()) {
            tc.globalAlpha = tileStyle.opacity * tileStyle.pentaOpacity * piece.alpha;
            // As an inlay, the tile is a CLIP. The canvas's own clip, so the
            // innie/outie curves and the bends pass through it untouched, and
            // the cut adds no line of its own — a stroke inside a clip is
            // trimmed, never extended along the boundary. (Clipping by polygon
            // intersection instead would need the curves flattened and would
            // put an edge where the knife went; `view/growth.ts` does it that
            // way because a folded tile has no shared screen space to clip in,
            // and pays for it with `strokeOwnEdges`.)
            // A KP piece is clipped to its QUARTER whether the figure is an
            // inlay or an overlay — the quarter is what it is a piece of
            // (§30.25). Otherwise the inlay clips to the tile, as before.
            const bound = piece.clip ?? (inlay ? piece.sv : null);
            if (bound) {
                tc.save();
                tc.beginPath();
                bound.forEach(([x, y], i) => {
                    if (i === 0) tc.moveTo(x, y); else tc.lineTo(x, y);
                });
                tc.closePath();
                tc.clip();
            }
            tracePentagon(tc, piece.pts, piece.kind, cx, cy);
            if (part === "face" && tileStyle.pentaFace) {
                tc.fillStyle = ramped(tc, piece.rhomb, piece.sv, p1Fill(piece.kind));
                tc.fill();
            }
            if (part === "edge" && tileStyle.pentaEdge) {
                tc.strokeStyle = PENTA_EDGE();
                tc.lineWidth = tileStyle.boldEdges ? PENTA_EDGE_BOLD : PENTA_EDGE_W;
                tc.stroke();
            }
            if (bound) tc.restore();
        }
        if (part === "face" && tileStyle.pentaFace
            && tileStyle.pentaPlacement === "overlap") {
            paintOverlaps(tc, pieces, cx, cy);
        }
        tc.restore();
    }

    /**
     * WHERE TWO PIECES OVERLAP, THE GROUND — PLAN §32.19.
     *
     * Jake, 2026-12-24: *"the purple pentagon overlap shows sometimes as one
     * pentagon having priority (one outline covered) and another showing both
     * outlines. What I'd most like to see in overlay mode is both outlines, but
     * the overlapping area painted in background color."*
     *
     * The intersection is taken by CLIPPING rather than by intersecting
     * polygons: `tracePentagon` lays innie and outie as real curves, and a
     * polygon intersection would be an approximation of them — clip to the
     * first piece's path, fill the second, and the canvas gives the exact
     * region for every shape and every boundary family.
     *
     * Run after all the faces and before the edge pass, which is a pass of its
     * own, so both outlines are drawn over the result and neither is covered.
     *
     * Pairs are found by bucketing centers: two P1 pentagons can only overlap
     * if their centers are within 2R, so a grid of that cell size answers it in
     * one pass. Pieces that merely touch — side to side at 1/φ — are inside
     * that radius and paint a region of no area, which costs a fill and shows
     * nothing.
     *
     * At a figure opacity below 100 the result is approximate: the two faces
     * have already been laid twice where they overlap, and a ground painted at
     * the same alpha lightens that rather than replacing it. Exact at 100,
     * which is where the figure is read, and better than doubling at any value.
     */
    function paintOverlaps(
        tc: CanvasRenderingContext2D, pieces: Map<string, Piece>, cx: number, cy: number,
    ) {
        const R = PENTA_R * scale;
        const cell = 2 * R;
        if (!(cell > 0)) return;
        const at: { piece: Piece; x: number; y: number }[] = [];
        const grid = new Map<string, number[]>();
        for (const piece of pieces.values()) {
            const c = centroid(piece.pts);
            const [x, y] = mathToScreen(c[0], c[1], cx, cy);
            const i = at.length;
            at.push({ piece, x, y });
            const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
            const key = `${gx},${gy}`;
            (grid.get(key) ?? grid.set(key, []).get(key)!).push(i);
        }
        tc.fillStyle = p1Ground();
        for (let i = 0; i < at.length; i++) {
            const a = at[i];
            const gx = Math.floor(a.x / cell), gy = Math.floor(a.y / cell);
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    for (const j of grid.get(`${gx + dx},${gy + dy}`) ?? []) {
                        if (j <= i) continue;             // each pair once
                        const b = at[j];
                        if (Math.hypot(b.x - a.x, b.y - a.y) >= cell) continue;
                        // WHAT CANNOT OVERLAP, before anything is drawn.
                        //
                        // A clipped piece is confined to one quarter of one
                        // tile, and quarters are disjoint — on the same tile by
                        // the cut, on different tiles because tiles are. So two
                        // clipped pieces can only meet inside one quarter, and
                        // off the class that is nearly every pair in the patch.
                        if (a.piece.clip && b.piece.clip
                            && (a.piece.rhomb !== b.piece.rhomb
                                || a.piece.quad !== b.piece.quad)) continue;
                        // And two convex pieces with a line between them do not
                        // meet: the separating-axis test on their straight
                        // polygons, which is exact for `penta` and, with a
                        // margin past the deepest arc a 72° boundary can bow
                        // (R(1 − cos 36°) ≈ 0.19R), safe for innie and outie.
                        if (apart(a.piece.pts, b.piece.pts,
                                  tileStyle.pentaShape === "penta" ? 0 : 0.25 * PENTA_R)) {
                            continue;
                        }
                        tc.save();
                        // Each piece's own clip as well, so a quarter of the
                        // cross-cut overlaps only where it is actually drawn.
                        for (const piece of [a.piece, b.piece]) {
                            if (!piece.clip) continue;
                            tc.beginPath();
                            piece.clip.forEach(([px, py], k) => {
                                if (k === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
                            });
                            tc.closePath();
                            tc.clip();
                        }
                        tracePentagon(tc, a.piece.pts, a.piece.kind, cx, cy);
                        tc.clip();
                        tracePentagon(tc, b.piece.pts, b.piece.kind, cx, cy);
                        tc.globalAlpha = tileStyle.opacity * tileStyle.pentaOpacity
                            * Math.max(a.piece.alpha, b.piece.alpha);
                        tc.fill();
                        tc.restore();
                    }
                }
            }
        }
    }

    /**
     * Is there a line with one convex polygon on each side? — the separating
     * axis test, in tiling coordinates.
     *
     * `margin` grows both polygons, for a boundary that bows outward past the
     * straight one. Only the two polygons' own edge normals are tried, which is
     * the whole test for convex shapes.
     */
    function apart(a: readonly Vec2[], b: readonly Vec2[], margin = 0): boolean {
        for (const poly of [a, b]) {
            for (let i = 0; i < poly.length; i++) {
                const p = poly[i], q = poly[(i + 1) % poly.length];
                let nx = -(q[1] - p[1]), ny = q[0] - p[0];
                const L = Math.hypot(nx, ny) || 1;
                nx /= L; ny /= L;
                let aLo = Infinity, aHi = -Infinity, bLo = Infinity, bHi = -Infinity;
                for (const [x, y] of a) {
                    const d = x * nx + y * ny;
                    if (d < aLo) aLo = d;
                    if (d > aHi) aHi = d;
                }
                for (const [x, y] of b) {
                    const d = x * nx + y * ny;
                    if (d < bLo) bLo = d;
                    if (d > bHi) bHi = d;
                }
                if (aHi + margin <= bLo - margin || bHi + margin <= aLo - margin) return true;
            }
        }
        return false;
    }

    /**
     * `penta` one generation down: the pentagons of the deflated tiling, drawn
     * on the tile they fall in and clipped to it. The blue ground is the same
     * blue `penta` uses, so neighboring tiles join without a seam, and the
     * next generation's own rhomb edges are not drawn — Jake: without showing
     * the next-gen rhomb edges.
     */
    function drawNextPenta(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, sv: [number, number][], cx: number, cy: number,
    ) {
        const mx = (rhomb.vertices[0][0] + rhomb.vertices[2][0]) / 2;
        const my = (rhomb.vertices[0][1] + rhomb.vertices[2][1]) / 2;
        // A pentagon of this generation reaches at most its own radius past a
        // tile's half diagonal, 1.2 units, so the nine cells around the tile's
        // center hold every one that can touch it.
        const { cells } = nextPentas();
        const gx = Math.floor(mx / NEXT_CELL), gy = Math.floor(my / NEXT_CELL);
        const near: NextPenta[] = [];
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                const at = cells.get(`${gx + dx},${gy + dy}`);
                if (at) near.push(...at);
            }
        }
        for (const p of near) {
            if (Math.hypot(p.x - mx, p.y - my) > 1.2) continue;
            tc.globalAlpha = tileStyle.opacity * p.alpha;
            tc.beginPath();
            p.pts.forEach(([x, y], i) => {
                const [px, py] = mathToScreen(x, y, cx, cy);
                if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
            });
            tc.closePath();
            tc.fillStyle = ramped(tc, rhomb, sv, p.style);
            tc.fill();
        }
        tc.globalAlpha = tileStyle.opacity;
    }

    /**
     * The GROUP INLAY: one pentaplex figure per rhomb group — PLAN §11.18.
     *
     * Jake, 2026-11-30: *"under system rhomb-groups put a pentaplex fold with
     * face and edge. This will display the correct inlay in each of the three
     * rhombgroups."* Three figures in all, because there are three kinds of
     * group: the star's, the boat's, the diamond's.
     *
     * **The same shapes §11.17 draws — the 101 — but inside the group
     * outlines.** Jake, 2026-11-30: *"They should have the 101 shapes within
     * the group outlines. The same one as 'for group' pentaplex."* So the two
     * folds differ in their EXTENT, not their figure: the for-groups one lays
     * the inflated inlay over the whole patch, and this one shows only what
     * falls inside a rhomb group, each group clipping its own share.
     *
     * A first version computed this generation's own per-rhomb pentagons
     * instead and clipped those to the group. Wrong figure: that is `penta`
     * with the cuts moved, and what the groups want to hold is the generation
     * above. Jake, same message: *"I have plans for 'for group'."*
     */
    function drawGroupInlay(
        tc: CanvasRenderingContext2D, rhombs: readonly Rhomb[],
        cx: number, cy: number, part: "face" | "edge",
    ) {
        const laid = rhombs.filter((r) => !isStacked(r));
        const found = findClusters(laid);
        if (!found.defined) return;                 // off a Penrose patch there are none
        const { list, cells } = groupPentas();
        if (!list.length) return;
        for (const c of found.clusters) {
            if (!c.kind) continue;                  // cut by the patch edge
            const mine = c.rhombs.map((i) => laid[i]).filter(Boolean);
            if (!mine.length) continue;
            tc.save();
            // Clip to the GROUP: every member rhomb into one path, nonzero, so
            // the union is the group and its internal edges are not cuts.
            tc.beginPath();
            for (const r of mine) {
                r.vertices.forEach(([vx, vy], i) => {
                    const [px, py] = mathToScreen(vx, vy, cx, cy);
                    if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
                });
                tc.closePath();
            }
            tc.clip();
            // The ground: the group itself, blue. The path is still the union
            // the clip was made from — the star family and the Pe5 have no
            // geometry of their own, they are what the pentagons leave.
            tc.globalAlpha = tileStyle.opacity * tileStyle.groupPentaOpacity;
            if (part === "face") {
                tc.fillStyle = groupGround();
                tc.fill();
            } else {
                tc.strokeStyle = ink("#555");
                tc.lineWidth = 1.2;
                tc.lineJoin = "round";
            }
            // The 101 pentagons that can reach this group. Nine cells around
            // its center finds them; the distance test is what keeps the work
            // down, since the clip would otherwise discard most of them after
            // they had been drawn. A group reaches about 1.6 from its center
            // and a pentagon at this scale 1/φ, so 2.3 covers every one that
            // can touch and little else — measured, it cuts the draws by five.
            const gx = Math.floor(c.x / GROUP_CELL), gy = Math.floor(c.y / GROUP_CELL);
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    for (const q of cells.get(`${gx + dx},${gy + dy}`) ?? []) {
                        if (Math.hypot(q.x - c.x, q.y - c.y) > 2.3) continue;
                        tc.beginPath();
                        q.pts.forEach(([x, y], i) => {
                            const [px, py] = mathToScreen(x, y, cx, cy);
                            if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
                        });
                        tc.closePath();
                        if (part === "face") { tc.fillStyle = q.style; tc.fill(); }
                        else tc.stroke();
                    }
                }
            }
            tc.globalAlpha = 1;
            tc.restore();
        }
    }

    /**
     * STARS: the st\* at each rhomb group's center, completed — PLAN §21.
     *
     * Jake, 2026-12-09: *"The figures at the center of the three rhomb groups
     * are parts of stars surrounded by pentagons. The centers of these star
     * parts lie on indexes. I want to trace the completed stars. The sides of
     * the stars match the pentagons in pentaplex."*
     *
     * So: one star per rhomb group, centered on the group's own center — which
     * is an extreme-index vertex, Jake's *"lie on indexes"* — and §11.17 said
     * it all along: *"Every rhomb group has a matching pentaplex st\* in its
     * center."* What sits there is St5, St3 or St1, a star with five points,
     * three or one, and this traces the whole star each is part of.
     *
     * THE SIZE IS THE REAL St5's, measured. Jake: *"Let the star surrounded by
     * pentagons in the star rhomb group be your guide."* Taking the base
     * pentaplex's pentagons and reading off the corners around a Pe5 center:
     *
     *     5 corners at 1/φ² = 0.38197, in directions 54 + 72k
     *     5 corners at 1                in directions 18 + 72k
     *
     * — ratio φ², the pentagram, with its tips at **radius 1** and its inner
     * vertices at **1/φ²**. Nothing had to be inferred from a pentagon side;
     * the figure itself was there to measure, once there was a way to isolate
     * it (the radial march escapes through the corridors that join the gaps,
     * so it is the CORNERS that answer, not the profile).
     *
     *     tip     c + sign·vⱼ                radius 1
     *     inner   c + sign·(vⱼ + vⱼ₊₁)/φ³    |vⱼ + vⱼ₊₁| = φ, so radius 1/φ²
     *
     * `sign` is **`p1Pentagons`' own**: −1 at a minimum-index center, +1 at a
     * maximum. Measured the same way and unambiguous — a pentagon corner sits
     * at c + vⱼ for all five at every `hi` center, and at c − vⱼ for all five
     * at every `lo` one. So a star points the way the P1 pentagon sharing its
     * center does, and NOT the way the group's rhomb edges leave, which is
     * the opposite and is what turned an earlier build over. Jake: *"Your
     * stars are upside down, each one."* Two orientations, which is *"pointed
     * up and pointed down."*
     *
     * Nothing is clipped and no pentagons are drawn; a completed point reaches
     * into the neighbors, which is *"it will be multiplex."* Penrose class 0
     * only.
     */
    function drawGroupStars(
        tc: CanvasRenderingContext2D, rhombs: readonly Rhomb[],
        cx: number, cy: number, part: "face" | "edge",
    ) {
        if (model.n !== 5) return;
        if (penroseCondition(gammaSet.getSum(), model.n) !== true) return;
        const laid = rhombs.filter((r) => !isStacked(r));
        const found = findClusters(laid);
        if (!found.defined) return;

        let lo = Infinity;
        for (const r of laid) {
            for (const K of r.kTuples) {
                const m = vertexIndex(K);
                if (m < lo) lo = m;
            }
        }
        const dirs = model.directions
            .map(([x, y]) => [x, y] as Vec2)
            .sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
        const PHI3 = PHI * PHI * PHI;

        tc.save();
        tc.globalAlpha = tileStyle.opacity * tileStyle.groupPentaOpacity;
        tc.lineJoin = "round";
        for (const c of found.clusters) {
            if (!c.kind) continue;                  // cut by the patch edge
            const s = c.index === lo ? -1 : 1;      // p1Pentagons' own sign
            tc.beginPath();
            for (let j = 0; j < 5; j++) {
                const a = dirs[j], b = dirs[(j + 1) % 5];
                const [tx, ty] = mathToScreen(c.x + s * a[0], c.y + s * a[1], cx, cy);
                if (j === 0) tc.moveTo(tx, ty); else tc.lineTo(tx, ty);
                const [ix, iy] = mathToScreen(
                    c.x + s * (a[0] + b[0]) / PHI3,
                    c.y + s * (a[1] + b[1]) / PHI3, cx, cy);
                tc.lineTo(ix, iy);
            }
            tc.closePath();
            if (part === "face") {
                tc.fillStyle = groupGround();
                tc.fill();
            } else {
                tc.strokeStyle = PENTA_EDGE();     // Jake: "edges are black."
                tc.lineWidth = 1.4;
                tc.stroke();
            }
        }
        tc.globalAlpha = 1;
        tc.restore();
    }

    /**
     * The group pentaplex, as a pass over the whole patch — PLAN §11.17.
     *
     * A pass rather than a per-tile inlay, because these pentagons are φ times
     * the tiles and straddle them freely: clipping each to the tile under it
     * would cut every one into pieces and draw the cuts. `next-penta` can be an
     * inlay because its figure is SMALLER than a tile; this one cannot.
     */
    function drawGroupPenta(
        tc: CanvasRenderingContext2D, cx: number, cy: number, part: "face" | "edge",
    ) {
        const { list, tiles } = groupPentas();
        if (!list.length) return;
        tc.save();
        // The ground first: every inflated tile blue, which is the Pe5 and the
        // whole star family. The pentagons go over it. Only on the face pass —
        // an outline of the ground would just be the inflated tiling, and
        // `big-rhombs` draws that already.
        if (part === "face") {
            tc.globalAlpha = tileStyle.opacity * tileStyle.groupPentaOpacity;
            tc.fillStyle = groupGround();
            tc.beginPath();
            for (const q of tiles) {
                q.forEach(([x, y], i) => {
                    const [px, py] = mathToScreen(x, y, cx, cy);
                    if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
                });
                tc.closePath();
            }
            tc.fill();
        }
        if (part === "edge") {
            // A LITERAL width, like every other stroke here — §5.99 route B.
            tc.strokeStyle = ink("#555");
            tc.lineWidth = 1.2;
            tc.lineJoin = "round";
        }
        for (const q of list) {
            tc.globalAlpha = tileStyle.opacity * tileStyle.groupPentaOpacity * q.alpha;
            tc.beginPath();
            q.pts.forEach(([x, y], i) => {
                const [px, py] = mathToScreen(x, y, cx, cy);
                if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
            });
            tc.closePath();
            if (part === "face") { tc.fillStyle = q.style; tc.fill(); }
            else tc.stroke();
        }
        tc.globalAlpha = tileStyle.opacity * tileStyle.groupPentaOpacity;
        tc.restore();
    }

    /**
     * The next generation: the tile filled gold (thick') and its thin' pieces
     * laid over in gray. Geometry in rhombDeflation. With the edges off, what
     * shows is the deflated tiling — the halves on every edge meet their other
     * halves in the neighbor.
     */
    function drawNextGenFace(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, sv: [number, number][], cx: number, cy: number,
    ) {
        tc.fillStyle = ramped(tc, rhomb, sv, NEXTGEN_THICK);
        tc.fill();
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels === null) return;                     // no indices to place it by
        eachReading(tc, rhomb, sv, lo, levels, tileStyle.nextgenKp, (extAt, kp) => {
            if (drawFigureFor("nextgen", tc, rhomb, sv, cx, cy, lo, levels, extAt,
                              (role) => dressInk("nextgen", role), 1, kp)) return;
            for (const poly of rhombDeflation(rhomb, lo, levels, extAt).gray) {
                tc.beginPath();
                poly.forEach(([x, y], i) => {
                    const [px, py] = mathToScreen(x, y, cx, cy);
                    if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
                });
                tc.closePath();
                tc.fillStyle = ramped(tc, rhomb, sv, NEXTGEN_THIN);
                tc.fill();
            }
        }, "nextgen");
        tc.globalAlpha = tileStyle.opacity;
    }

    /**
     * The next generation's edges and nothing else — the figure's arrows,
     * including the ones hiding under the tile's own edges. The long diagonal
     * is a thick' diagonal and is not one of them.
     *
     * Its own switch, and drawn after every face: Jake wants the deflation
     * readable over whatever coloring is underneath, which is the same reason
     * penta-edge exists.
     */
    function drawNextGenEdge(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, cx: number, cy: number,
    ) {
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels === null) return;
        // The tile in screen coordinates, for the crosscut's clip (§30.28).
        const sv = rhomb.vertices.map(([vx, vy]) =>
            mathToScreen(vx, vy, cx, cy)) as [number, number][];
        eachReading(tc, rhomb, sv, lo, levels, tileStyle.nextgenKp, (extAt, kp) => {
            if (drawFigureFor("nextgen", tc, rhomb, sv, cx, cy, lo, levels, extAt,
                              () => "#777", 1, kp)) return;    // an edge set, not a face
            tc.strokeStyle = ink("#777");
            tc.lineWidth = tileStyle.boldEdges ? 2 : 1;
            tc.beginPath();
            for (const [a, b] of rhombDeflation(rhomb, lo, levels, extAt).edges) {
                const [ax, ay] = mathToScreen(a[0], a[1], cx, cy);
                const [bx, by] = mathToScreen(b[0], b[1], cx, cy);
                tc.moveTo(ax, ay);
                tc.lineTo(bx, by);
            }
            tc.stroke();
        }, "nextgen");
        tc.globalAlpha = tileStyle.opacity;
    }

    /**
     * Kites and darts: the tile filled kite, the dart laid over on a thick, and
     * P2's edges as hairlines — the halves on the rhomb edges meet their other
     * halves next door, so with the edges layer off the picture is P2.
     */
    function drawKitesFace(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, sv: [number, number][], cx: number, cy: number,
    ) {
        tc.fillStyle = ramped(tc, rhomb, sv, KITE);
        tc.fill();
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels === null) return;                     // no indices to place it by
        eachReading(tc, rhomb, sv, lo, levels, tileStyle.kitesKp, (extAt, kp) => {
            if (drawFigureFor("kites", tc, rhomb, sv, cx, cy, lo, levels, extAt,
                              (role) => dressInk("kites", role), 1, kp)) return;
            for (const poly of rhombKitesDarts(rhomb, lo, levels, extAt).darts) {
                tc.beginPath();
                poly.forEach(([x, y], i) => {
                    const [px, py] = mathToScreen(x, y, cx, cy);
                    if (i === 0) tc.moveTo(px, py); else tc.lineTo(px, py);
                });
                tc.closePath();
                tc.fillStyle = ramped(tc, rhomb, sv, DART);
                tc.fill();
            }
        }, "kites");
        tc.globalAlpha = tileStyle.opacity;
    }

    /**
     * The Ammann bars crossing one tile: five chords, one per gridline family,
     * chained end to end — consecutive chords of different families meet on an
     * edge, which is why one path draws them all.
     *
     * An outline set like the others, and the coarsest of them: the bars are
     * spaced √5/2 and φ√5/2 apart, wider than the tile they cross.
     */
    function drawAmmann(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, cx: number, cy: number,
    ) {
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels === null) return;
        // The tile in screen coordinates, for the crosscut's clip (§30.28).
        const sv = rhomb.vertices.map(([vx, vy]) =>
            mathToScreen(vx, vy, cx, cy)) as [number, number][];
        eachReading(tc, rhomb, sv, lo, levels, "crosscut", (extAt, kp) => {
            if (drawFigureFor("ammann", tc, rhomb, sv, cx, cy, lo, levels, extAt,
                              (role) => dressInk("ammann", role), 1.2, kp)) return;
            tc.strokeStyle = AMMANN_RED;
            tc.lineWidth = tileStyle.boldEdges ? 2 : 1.2;
            tc.beginPath();
            for (const c of rhombAmmann(model, rhomb, lo, levels, extAt)) {
                const [ax, ay] = mathToScreen(c.a[0], c.a[1], cx, cy);
                const [bx, by] = mathToScreen(c.b[0], c.b[1], cx, cy);
                tc.moveTo(ax, ay);
                tc.lineTo(bx, by);
            }
            tc.stroke();
        }, "ammann");
        tc.globalAlpha = tileStyle.opacity;
    }

    /** P2's edge set alone, on the same terms as drawNextGenEdge. */
    function drawKitesEdge(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, cx: number, cy: number,
    ) {
        const { lo } = indexRange();
        const levels = dressingLevels();
        if (levels === null) return;
        // The tile in screen coordinates, for the crosscut's clip (§30.28).
        const sv = rhomb.vertices.map(([vx, vy]) =>
            mathToScreen(vx, vy, cx, cy)) as [number, number][];
        eachReading(tc, rhomb, sv, lo, levels, tileStyle.kitesKp, (extAt, kp) => {
            if (drawFigureFor("kites", tc, rhomb, sv, cx, cy, lo, levels, extAt,
                              () => "#556", 1, kp)) return;
            tc.strokeStyle = "#556";
            tc.lineWidth = tileStyle.boldEdges ? 2 : 1;
            tc.beginPath();
            for (const [a, b] of rhombKitesDarts(rhomb, lo, levels, extAt).edges) {
                const [ax, ay] = mathToScreen(a[0], a[1], cx, cy);
                const [bx, by] = mathToScreen(b[0], b[1], cx, cy);
                tc.moveTo(ax, ay);
                tc.lineTo(bx, by);
            }
            tc.stroke();
        }, "kites");
        tc.globalAlpha = tileStyle.opacity;
    }

    /** A tile's fill for a base color: the color, or the ramp over it. */
    function ramped(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, sv: [number, number][], base: string,
    ): string | CanvasGradient {
        return tileStyle.ramp > 0 ? heightGradient(tc, rhomb, sv, base) : base;
    }

    /**
     * The height ramp across one tile — wieringa-roof's shading, on the canvas.
     *
     * The roof shades per VERTEX and lets the mesh interpolate, so a face is a
     * gradient between its corner colors. That maps onto a rhomb exactly: its
     * corners are always (m, m+1, m+2, m+1) — `computeRhomb` emits base,
     * base+e_j, base+e_j+e_k, base+e_k — so the low corner is v0, the high corner
     * is v2, and the two side corners project onto the midpoint of that diagonal
     * by the symmetry of a rhombus. A linear gradient from v0 to v2 with three
     * stops — low, mid, high — reproduces the vertex interpolation precisely,
     * heads and tails included: which way the low corner points is which way
     * the face tilts.
     */
    function heightGradient(
        tc: CanvasRenderingContext2D, rhomb: Rhomb, sv: [number, number][], base: string,
    ): CanvasGradient {
        const m = vertexIndex(rhomb.kTuples[0]);
        const g = tc.createLinearGradient(sv[0][0], sv[0][1], sv[2][0], sv[2][1]);
        g.addColorStop(0, rampColor(base, rampT(m)));
        g.addColorStop(0.5, rampColor(base, rampT(m + 1)));
        g.addColorStop(1, rampColor(base, rampT(m + 2)));
        return g;
    }

    /**
     * Which indexes the outlines are switched on for — see `TileStyle`.
     *
     * `m` is the index AS THE MARKS NUMBER IT, 1 at the patch's lowest level.
     * The caller normalizes, because `indexRange()` is cached per draw and
     * this is asked four times a tile.
     */
    const outlineOn = (m: number): boolean => {
        switch (m) {
            case 1: return tileStyle.outline1;
            case 2: return tileStyle.outline2;
            case 3: return tileStyle.outline3;
            case 4: return tileStyle.outline4;
            case 5: return tileStyle.outline5;
            // An index outside the five is off rather than clamped: the point
            // of the switches is to say which levels you want, and a level with
            // no switch is a level nobody asked for.
            default: return false;
        }
    };
    /** Is anything switched on? Also the layer's visibility. */
    const anyOutline = () => tileStyle.outline1 || tileStyle.outline2
        || tileStyle.outline3 || tileStyle.outline4 || tileStyle.outline5;

    /**
     * The outlines: tile edges whose BOTH endpoints are on a switched-on index.
     *
     * Heavy, dark and round-capped, so what survives reads as one path rather
     * than a scatter of segments — which is the point when the thing left
     * standing is a rhomb group's boundary.
     *
     * An interior edge belongs to two tiles and is therefore stroked twice.
     * That is deliberate rather than overlooked: at full opacity the second
     * stroke lands exactly on the first, and deduplicating would need an edge
     * key per pair of rounded coordinates — the same keying that has bitten
     * this file before. If these ever take an alpha, that is the moment to do
     * the work.
     */
    function drawOutlines(
        tc: CanvasRenderingContext2D, rhombs: readonly Rhomb[], cx: number, cy: number,
    ) {
        // The same shift the index marks draw with, so a switch means the
        // number on the vertex rather than the number underneath it.
        const { lo } = indexRange();
        const shown = (K: readonly number[]) => vertexIndex(K) - lo + 1;
        tc.save();
        // A LITERAL, like every other stroke here. `tools/stateinv.test.mjs`
        // holds the premise: PLAN §5.99 route B applies one export scale in
        // the recording context, which only works while no call site has
        // already scaled itself. Heavy is 3.2 against the ordinary edge's 2.2.
        tc.lineWidth = 3.2;
        tc.lineCap = "round";
        tc.lineJoin = "round";

        // By PAIR when the mode is on, else the one near-black — PLAN §22.
        // Collected per pair and stroked once each, because a canvas path has
        // a single stroke color: four passes over the edges rather than four
        // over the tiles.
        const pairs = new Map<number, [number, number][][]>();
        for (const r of rhombs) {
            for (let i = 0; i < 4; i++) {
                const j = (i + 1) % 4;
                const mi = shown(r.kTuples[i]), mj = shown(r.kTuples[j]);
                if (!outlineOn(mi) || !outlineOn(mj)) continue;
                // The lower of the two names the pair: 1 is 12, 2 is 23, and
                // so on. An edge joins consecutive indexes, so this is exact.
                const key = Math.min(mi, mj);
                const a = mathToScreen(r.vertices[i][0], r.vertices[i][1], cx, cy);
                const b = mathToScreen(r.vertices[j][0], r.vertices[j][1], cx, cy);
                const at = pairs.get(key);
                if (at) at.push([a, b]); else pairs.set(key, [[a, b]]);
            }
        }
        for (const [key, segs] of [...pairs].sort((p, q) => p[0] - q[0])) {
            tc.strokeStyle = tileStyle.outlinePairs
                ? ink(PAIR_INK[Math.min(Math.max(key, 1), PAIR_INK.length) - 1])
                : ink("#141414");
            tc.beginPath();
            for (const [a, b] of segs) {
                tc.moveTo(a[0], a[1]);
                tc.lineTo(b[0], b[1]);
            }
            tc.stroke();
        }
        tc.restore();
    }

    /**
     * A ball on every non-Penrose vertex environment — PLAN §22.
     *
     * `vertexStars` does the classifying; this only decides which letters are
     * worth marking and where. Seven of the sixteen are Penrose and are left
     * bare, so on a class-0 patch this draws NOTHING — which is the point of
     * it as a detective tool: anything that appears is off the class.
     *
     * **The ball's color is the INDEX**, and the letter rides it — which is
     * `drawIndexMark`, the same call the `ve` vertex mark makes, so the two
     * cannot say different things about one vertex. Jake, 2026-12-12: *"The
     * VE balls (non-penrose) The colors do not correspond to the index. The
     * normal VE's in the drop do."* They did not: the ball number came from a
     * letter → ball table, so a `U` was purple wherever it stood. A letter is
     * what the GLYPH says; a color that says it again, in a scheme the mark
     * beside it uses for something else, is one encoding too many.
     */
    function drawVeBalls(
        tc: CanvasRenderingContext2D, rhombs: readonly Rhomb[], cx: number, cy: number,
    ) {
        const stars = vertexStars(rhombs);
        // Big enough for a letter, and it does not grow without bound on a
        // deep zoom: the ball marks a point, it is not a tile.
        const r = Math.max(7, Math.min(16, scale * 0.17));
        // The index at each vertex, keyed the way `vertexStars` keys — 1e4,
        // the same rounding, which is what lets the two be joined at all.
        const { lo } = indexRange();
        const level = new Map<string, number>();
        for (const rhomb of rhombs) {
            for (let i = 0; i < 4; i++) {
                const [vx, vy] = rhomb.vertices[i];
                const key = `${Math.round(vx * 1e4)},${Math.round(vy * 1e4)}`;
                if (!level.has(key)) {
                    level.set(key, vertexIndex(rhomb.kTuples[i]) - lo + 1);
                }
            }
        }
        // The caller owns the font, as `drawDualVertices` does for the marks.
        tc.save();
        tc.font = `bold ${Math.round(r * 1.4)}px sans-serif`;
        tc.textAlign = "center";
        tc.textBaseline = "middle";
        tc.lineWidth = 1;
        for (const [key, v] of stars) {
            if (!v.complete || !v.code) continue;
            if (PENROSE_CODES.includes(v.code)) continue;
            const m = level.get(key);
            if (m === undefined) continue;
            const [sx, sy] = mathToScreen(v.x, v.y, cx, cy);
            if (sx < -20 || sy < -20 || sx > canvas.w + 20 || sy > canvas.h + 20) continue;
            // `*` sits high in a text font, so it is dropped and enlarged to
            // read as the centered glyph the other eight are — the same
            // handling the `ve` mark gives it.
            tc.save();
            if (v.code === "*") tc.font = `bold ${Math.round(r * 2)}px sans-serif`;
            drawIndexMark(tc, sx, sy, r, m, true, v.code,
                          v.code === "*" ? r * 0.42 : 0.5);
            tc.restore();
        }
        tc.restore();
    }

    /**
     * Figure 7's five, sampled from the paper rather than guessed.
     *
     * Reitebuch draws his five linked starfish / ivy leaf / hexagon tilings in
     * these, one per friend — so when a page comes to draw all five at once
     * (PLAN §17.3) the colors are already the right ones and in his order.
     * Taken as the modal ink of each disk, with gray, white and the tinted
     * paper filtered out: a straight average came out muddy on the two light
     * ones, which is the usual anti-aliasing trap.
     */
    /** Figure 7's order: friend k takes the k-th color. §17.3's table. */
    /**
     * The friend palettes, by FIGURE — deca, sun, star, star′, sun′. §17.15.
     *
     * `reitebuch` is Figure 7's own, re-sampled off the paper (§11.16). The
     * other two are Jake's, 2026-12-04, handed over as hex: *"I want to add
     * two new color schemes in addition to rietebach's, christmas and
     * patriotic."* Patriotic is a U.S. flag five; its order is the one in the
     * linked-rings render he sent with it, left to right.
     *
     * White is in both of the new ones and is the awkward member — see
     * `friendShade` for what it can and cannot do, and the fold's note for
     * where it disappears.
     */
    const FRIEND_PALETTES = {
        reitebuch: ["#3737b4", "#4293e4", "#84dec0", "#fcf084", "#2f8268"],
        christmas: ["#c62828", "#146b3a", "#d4af37", "#c0c0c0", "#ffffff"],
        patriotic: ["#b22234", "#003366", "#ffffff", "#65b5e8", "#d4af37"],
    } as const satisfies Record<TileStyle["friendPalette"], readonly string[]>;
    /** The ink for a figure, under whichever palette is chosen. */
    const friendInk = (name: number) =>
        FRIEND_PALETTES[tileStyle.friendPalette][name] ?? "#888888";

    /**
     * Figure 7's own colors, by FIGURE — PLAN §17.8.
     *
     * Read off the paper's five panels: deca indigo, sun blue, star mint,
     * star′ yellow, sun′ green. Indexed by the figure's name, NOT by the
     * friend offset, because those two are not the same thing — see
     * `friendCuts`. Jake, 2026-12-01: *"our goal is to have the five patterns
     * match their colors in the document's example."*
     */
    const FRIEND_COLORS: TileStyle["cutColor"][] =
        ["indigo", "blue", "mint", "yellow", "green"];
    /** And §4.3's names for them — ours, not Schoen's. */
    const FRIEND_NAMES = ["deca", "sun", "star", "star′", "sun′"] as const;

    /**
     * Hills and dales on a friend's band — PLAN §17.9.
     *
     * The weave already paints by height; this makes the height itself
     * visible, shading each slice from its level-2 end to its level-3 one. The
     * height fold's own slider drives it, so at ramp 0 nothing changes.
     *
     * Exaggerated past the tiles' `RAMP`, because the span is so much smaller:
     * a tile's shading covers the whole index window, a band's covers 2 to 3
     * and nothing else. Jake, 2026-12-02: *"since we are dealing with values
     * between 2 and 3, the friends can exagerate the light and dark a bit
     * more."*
     */
    const FRIEND_RAMP = 0.7;
    /**
     * And asymmetrically, by how bright the ink already is.
     *
     * Jake: *"Treat yellow and mint a bit different because of the basic
     * brighness, dark can be darker, and with indigo, grean and blue, light
     * can be lighter."* Which is the right instinct: lightening yellow is
     * wasted — it is already at 0.91 and has nowhere to go but white — while
     * darkening indigo at 0.27 only makes mud. So each ink swings into the
     * room it actually has.
     *
     * DERIVED FROM LUMINANCE, not listed per ink. It was a table keyed by the
     * five Reitebuch names until 2026-12-04, when two more palettes arrived
     * and a table of names had nothing to say about `#c0c0c0`. Three bands on
     * the ink's own luminance reproduce the hand-tuned five **exactly** — the
     * test checks that — and answer for any color at all.
     *
     * Jake's grouping is luminance's, with one honest exception: he put blue
     * (0.52) with the dark inks by eye, and 0.6 is the cut that agrees.
     */
    function friendSwing(hex: string): { up: number; down: number } {
        const L = luminance(hex);
        if (L < 0.6) return { up: 1, down: 0.3 };            // lighten freely
        if (L < 0.85) return { up: 0.45, down: 0.65 };       // darken instead
        return { up: 0.25, down: 0.8 };                      // nowhere to go but down
    }
    /** A friend's ink at height u, 0 at its level-2 end and 1 at its level-3. */
    function friendShade(name: number, u: number): string {
        const hue = friendInk(name);
        if (!(tileStyle.ramp > 0)) return hue;
        const t = 2 * u - 1;                                  // −1 low, +1 high
        const sw = friendSwing(hue);
        return shade(hue, t * (t >= 0 ? sw.up : sw.down) * FRIEND_RAMP * tileStyle.ramp);
    }
    const friendKeys = [0, 1, 2, 3, 4].map(
        (k) => `friend${k}` as "friend0" | "friend1" | "friend2" | "friend3" | "friend4");
    const friendOn = (k: number) => tileStyle[friendKeys[k]];
    const anyFriend = () => friendKeys.some((f) => tileStyle[f]);
    /**
     * Figure 7's five inks — §11.16, re-sampled 2026-12-02.
     *
     * The first three were taken from the paper by eye and came out too dark:
     * the sample had caught antialiased edge pixels rather than the solid
     * stroke. Measured off the PDF at 400 dpi, by color histogram, the paper's
     * own inks are green #2c755c, indigo #2f2e9a, blue #3c8cdd — all brighter
     * than what we had. Jake, 2026-12-02: *"an adjustment to the too dark
     * indigo, blue and green… To my eyes, on the swatch, they appear dark
     * grayish."*
     *
     * So these are the measured hues lifted a little further again, which
     * spreads them apart as well as brightening them — the perceived
     * lightnesses go 0.16 → 0.27 (indigo), 0.33 → 0.40 (green), 0.40 → 0.52
     * (blue), indigo having been much the worst offender. Mint and yellow are
     * left alone: they were never dark, and the paper's own are no brighter.
     */
    const CUT_COLORS: Record<TileStyle["cutColor"], string> = {
        green: "#2f8268",
        indigo: "#3737b4",
        blue: "#4293e4",
        mint: "#84dec0",
        yellow: "#fcf084",
    };

    /**
     * One band's closed path, appended to whatever is current — §11.16.
     *
     * Shared by the single-tiling cut lines and by the friends, so the two
     * cannot draw the same band differently. Three pieces past the apothem,
     * where the arcs cross; one below it.
     */
    function cutBandPath(
        tc: CanvasRenderingContext2D, cuts: ReturnType<typeof buildCuts>,
        b: CutBand, R: number, cx: number, cy: number,
    ) {
        const seat = (a: CutArc): [number, number] => {
            const c = cuts.circles[a.ci];
            return mathToScreen(c[0], c[1], cx, cy);
        };
        const at = (a: CutArc, t: number): [number, number] => {
            const c = cuts.circles[a.ci];
            return mathToScreen(c[0] + cuts.r * Math.cos(t),
                                c[1] + cuts.r * Math.sin(t), cx, cy);
        };
        const seg = (a: CutArc, t0: number, t1: number) => {
            const [sx, sy] = seat(a);
            tc.arc(sx, sy, R, -t0, -t1, t1 > t0);
        };
        const piece = (
            l: CutArc, l0: number, l1: number,
            r2: CutArc, r0: number, r1: number,
        ) => {
            const [x0, y0] = at(l, l0);
            tc.moveTo(x0, y0);
            seg(l, l0, l1);
            const [x1, y1] = at(r2, r0);
            tc.lineTo(x1, y1);
            seg(r2, r0, r1);
            tc.closePath();
        };
        const t = b.tips;
        if (!t) {
            piece(b.left, b.left.a0, b.left.a1, b.right, b.right.a1, b.right.a0);
            return;
        }
        piece(b.left, b.left.a0, t.lA, b.right, t.rA, b.right.a0);
        piece(b.left, t.lA, t.lB, b.right, t.rB, t.rA);
        piece(b.left, t.lB, b.left.a1, b.right, b.right.a1, t.rB);
    }

    /** One band's two arcs, for stroking. */
    function cutArcPath(
        tc: CanvasRenderingContext2D, cuts: ReturnType<typeof buildCuts>,
        b: CutBand, R: number, cx: number, cy: number,
    ) {
        for (const a of [b.left, b.right]) {
            const c = cuts.circles[a.ci];
            const [sx, sy] = mathToScreen(c[0], c[1], cx, cy);
            const [x, y] = mathToScreen(c[0] + cuts.r * Math.cos(a.a0),
                                        c[1] + cuts.r * Math.sin(a.a0), cx, cy);
            tc.moveTo(x, y);
            tc.arc(sx, sy, R, -a.a0, -a.a1, a.a1 > a.a0);
        }
    }

    /**
     * The k-gon that closes one terrace, added to the current path.
     *
     * Appended to the SAME path as the bands and filled nonzero, so the terrace
     * merges with them instead of seaming against them — and never left out,
     * which is the blank triangle or pentagon §11.16 had to fix once already.
     */
    function cutTerracePath(
        tc: CanvasRenderingContext2D, poly: readonly CutPoint[],
        cx: number, cy: number,
    ) {
        const q = poly.map((p) => mathToScreen(p[0], p[1], cx, cy));
        tc.moveTo(q[0][0], q[0][1]);
        for (let i = 1; i < q.length; i++) tc.lineTo(q[i][0], q[i][1]);
        tc.closePath();
    }

    /**
     * One terrace, domed by the height over it — PLAN §17.13.
     *
     * Its own fill, because its own gradient: center at the vertex, rim at
     * `1 − R` of the ramp where R is the farthest corner. See the call site
     * for why two stops are exact.
     */
    function terraceFill(
        tc: CanvasRenderingContext2D, f: FriendCuts, j: number,
        cx: number, cy: number,
    ) {
        const poly = f.cuts.terraces[j], v = f.cuts.terraceVerts[j];
        let R = 0;
        for (const p of poly) R = Math.max(R, Math.hypot(p[0] - v[0], p[1] - v[1]));
        const high = f.terraceLevel[j] >= 2.5;
        const [vx, vy] = mathToScreen(v[0], v[1], cx, cy);
        const g = tc.createRadialGradient(vx, vy, 0, vx, vy, Math.max(R * scale, 0.01));
        g.addColorStop(0, friendShade(f.name, high ? 1 : 0));
        g.addColorStop(1, friendShade(f.name, high ? 1 - R : R));
        tc.fillStyle = g;
        tc.beginPath();
        cutTerracePath(tc, poly, cx, cy);
        tc.fill();
    }

    /** One slab's slice of a band — the same shape as a whole band, cut short. */
    function cutSlicePath(
        tc: CanvasRenderingContext2D, cuts: ReturnType<typeof buildCuts>,
        b: CutBand, sl: CutSlice, R: number, cx: number, cy: number,
    ) {
        const at = (a: CutArc, t: number): [number, number] => {
            const c = cuts.circles[a.ci];
            return mathToScreen(c[0] + cuts.r * Math.cos(t),
                                c[1] + cuts.r * Math.sin(t), cx, cy);
        };
        const seg = (a: CutArc, t0: number, t1: number) => {
            const c = cuts.circles[a.ci];
            const [sx, sy] = mathToScreen(c[0], c[1], cx, cy);
            tc.arc(sx, sy, R, -t0, -t1, t1 > t0);
        };
        const [x0, y0] = at(b.left, sl.l0);
        tc.moveTo(x0, y0);
        seg(b.left, sl.l0, sl.l1);
        const [x1, y1] = at(b.right, sl.r1);
        tc.lineTo(x1, y1);
        seg(b.right, sl.r1, sl.r0);
        tc.closePath();
    }

    /**
     * A slice's two arcs, for stroking — and ONLY the arcs.
     *
     * The cross-cuts at the slab boundaries are not boundaries of anything:
     * they are where the sweep chopped the band, not where the material ends.
     * Stroke them and the figure comes out rungbed like a ladder.
     */
    function cutSliceArcs(
        tc: CanvasRenderingContext2D, cuts: ReturnType<typeof buildCuts>,
        b: CutBand, sl: CutSlice, R: number, cx: number, cy: number,
    ) {
        for (const [a, t0, t1] of [[b.left, sl.l0, sl.l1],
                                   [b.right, sl.r0, sl.r1]] as const) {
            const c = cuts.circles[a.ci];
            const [sx, sy] = mathToScreen(c[0], c[1], cx, cy);
            const [x, y] = mathToScreen(c[0] + cuts.r * Math.cos(t0),
                                        c[1] + cuts.r * Math.sin(t0), cx, cy);
            tc.moveTo(x, y);
            tc.arc(sx, sy, R, -t0, -t1, t1 > t0);
        }
    }

    /**
     * All five friends' outlines, each in its own color — PLAN §17.7.
     *
     * Reitebuch's Figure 9, *"all cut lines for all five friend tilings"*. The
     * friends are γ + k/5 in every component: one phase vector gives the five,
     * and k = 0 is the tiling on screen. They are in register by construction —
     * same directions, same coordinates, only the phases moved — so no scaling
     * or translation is needed, which is what separates this from the
     * generation-above figures.
     *
     * Each friend is reduced by ITS OWN index range, not this one's. §17.5
     * measured why: a Penrose patch and the sun share nothing of the sort —
     * the window slides with Σγ, so friend k's levels are k higher, and the
     * switches in this fold have to mean "the 2nd and 3rd of your own window"
     * rather than a fixed pair of numbers.
     *
     * No over-and-under here. That is Figure 10 and wants the height rule
     * (§17.7); Figure 9 is outlines alone, where nothing can hide anything.
     */
    /**
     * `level` is what the weave needs: the normalized index of every vertex,
     * 2 or 3 on the drawn edges. Every friend is lifted by s − n, so the
     * numbers mean the same height whichever friend they came from — which is
     * what makes two friends' heights comparable at a crossing at all (§17.2e).
     */
    interface FriendCuts {
        k: number;
        cuts: ReturnType<typeof buildCuts>;
        level: Map<string, number>;
        /** Per band: true when the chord's `a` end is the level-3 one. */
        flip: boolean[];
        /** Per terrace: the level of the vertex it closes around, 2 or 3. */
        terraceLevel: number[];
        /** Per slab, per band: the slice to paint, or null past the pinch. */
        slices: (CutSlice | null)[][];
        /** Which FIGURE this is — 0 deca … 4 sun′ — off its own window. */
        name: number;
    }

    /**
     * How finely the weave sweeps the height — PLAN §17.7.
     *
     * The picture is painted low to high, and two strands can only come out
     * in the wrong order where their heights differ by less than one slab.
     * A band ramps the whole way from 2 to 3 along its length, so a slab is
     * 1/24 of an edge: about four screen pixels at the zoom the weave is
     * worth looking at, and the error is a sliver of that.
     */
    const WEAVE_SLABS = 24;
    /**
     * How far each slice reaches into the next slab.
     *
     * Two slices of one band abut along a cut that is not an edge of
     * anything, and abutting fills leave an antialiased hairline. A hair of
     * overlap closes it; it is the same color on both sides, and 0.4% of an
     * edge is far below anything it could wrongly cover.
     */
    const WEAVE_SEAM = 0.004;
    let friendCache: FriendCuts[] | null = null;
    let friendKey = "";
    function friendCuts(): FriendCuts[] {
        const rect = computeRect();
        const key = [
            model.gamma.join(","), tileStyle.cutWidth, tileStyle.outlineCut,
            [tileStyle.outline1, tileStyle.outline2, tileStyle.outline3,
             tileStyle.outline4, tileStyle.outline5].map((b) => (b ? 1 : 0)).join(""),
            friendKeys.map((f) => (tileStyle[f] ? 1 : 0)).join(""),
            `${tileStyle.decaDown ? "d" : "u"}${tileStyle.decaFifth}`,
            gammaSet.getHeightFlip() ? "dale" : "hill",
            rect.xMin.toFixed(2), rect.xMax.toFixed(2),
            rect.yMin.toFixed(2), rect.yMax.toFixed(2),
        ].join("|");
        if (friendCache && key === friendKey) return friendCache;
        friendKey = key;
        const n = model.n;
        const out: FriendCuts[] = [];

        const lay = (gk: number[]) => {
            const rh = geoCollectRhombs(
                { n, directions: model.directions, gamma: gk, edges: model.edges },
                rect, { gain: gridGain() },
            );
            // Its own range, off the laid tiles — a stacked crossing carries
            // the 2k-gon's ghost levels and would widen it, the same trap
            // `indexRange` and `nextPentas` both avoid.
            const crowd = new Map<string, number>();
            for (const r of rh) {
                const kk = `${r.x0.toFixed(6)},${r.y0.toFixed(6)}`;
                crowd.set(kk, (crowd.get(kk) ?? 0) + 1);
            }
            let lo = Infinity, stacked = 0;
            for (const r of rh) {
                if ((crowd.get(`${r.x0.toFixed(6)},${r.y0.toFixed(6)}`) ?? 0) > 1) {
                    stacked++;
                    continue;
                }
                for (const K of r.kTuples) lo = Math.min(lo, vertexIndex(K));
            }
            return { rh, lo, stacked };
        };

        /**
         * One friend's tiles — resolved if its own phases are singular.
         *
         * The deca is the catch. At a uniform γ exactly one friend has every
         * phase on an integer, and that one is not a tiling at all: all five
         * line families run through the origin and the ten rhombi of the
         * decagon collapse onto the single point f(K). Measured at γ = 0, the
         * c = 0 friend: 27 stacked positions, one of them ten deep. Jake:
         * *"Your deca still doesn't look like a valid tiling."* It wasn't one.
         *
         * The resolution is §17.2's, and the `deca` preset already carries it:
         * *"what Γ = 0 RESOLVES INTO under a mirror-symmetric nudge, γ1 = γ4
         * and γ2 = γ3 with the total at zero"* — one Pe3 flanked by two Pe1,
         * 5 thick + 5 thin, which is exactly what the 5-fold singularity
         * holds. Jake, 2026-12-01: *"You have to jiggle the grid
         * strategically. Look at the reticulum preset."*
         *
         * So the jiggle is the preset's own vector, and it is mirror-symmetric
         * for a second reason beyond the figure it picks: it sums to **zero**,
         * so Σγ does not move and neither does the index window — which is
         * what names the friend (§17.8). A guard-style nudge would not do: it
         * offsets every family differently and shifts the sum.
         *
         * WHICH of the ten it picks is `decaDown` and `decaFifth`, and the two
         * are exactly the two turns the orbit has: **cycling the vector by m
         * turns the figure m × 72° counterclockwise**, and negating it turns
         * it the remaining 180° — both measured exactly, every tile. Ten
         * configurations, not five, and deflation moves between the two ends
         * of each (§17.7's orbit notes). Jake, 2026-12-02: *"two cycles, the
         * first up and down, the second fifths… starts at up and 0. This is
         * the way we've always oriented pieces in penrose mosaic."*
         *
         * Safe to turn: at a uniform γ the other four friends are five-fold
         * symmetric and a 72° rotation leaves them exactly where they were, so
         * nothing goes out of register with the weave. And a uniform γ is the
         * only way a friend is singular in the first place.
         *
         * Detected by the PHASES, not by what the lay came back with. The
         * first version asked whether the tiles came out stacked, and that
         * misses the case Jake was actually looking at: with γ's own guard on,
         * the base has already been nudged a thirty-thousandth off the
         * integers, so the grid is technically regular, nothing stacks — and
         * the deca still comes out wrong, because the guard's nudge is
         * asymmetric and resolves the decagon into a figure whose center
         * vertices fall outside the 2–3 window. Measured, γ = 0 with the guard
         * on: no stacking, axis back at 90°, and 1.48 units of nothing around
         * the origin. Jake: *"the first one is what I currently see."*
         *
         * So: if every phase is within a hundredth of a whole number this is
         * the deca, and it is snapped to the singularity and resolved from
         * there — which overrides whatever the guard did and gives the same
         * figure every time.
         */
        /** The `deca` preset's own vector: Σ = 0, mirror about family 0. */
        const PRESET = [0, 1, -1, -1, 1];
        const JIGGLE_SIZE = 1 / 1000;            // the preset's thousandth
        const fifth = ((Math.round(tileStyle.decaFifth) % 5) + 5) % 5;
        const sign = tileStyle.decaDown ? -1 : 1;
        // Cycling by `fifth` is the counterclockwise fifth; the sign is the
        // half-turn. Σ stays 0 either way, so the window does not move.
        const JIGGLE = PRESET.map((_, j) => sign * PRESET[((j - fifth) % 5 + 5) % 5]);
        const NEAR_WHOLE = 1 / 100;              // ≫ the guard's 1/30000
        const laid = (k: number) => {
            const gk = model.gamma.map((g) => g + k / 5);
            const deca = n === 5
                && gk.every((g) => Math.abs(g - Math.round(g)) < NEAR_WHOLE);
            if (!deca) return lay(gk);
            return lay(gk.map((g, j) => Math.round(g) + JIGGLE[j] * JIGGLE_SIZE));
        };
        /** The figure a window belongs to: window {n+1…n+4} is figure n. */
        const nameOf = (lo: number) => (((lo - 1) % 5) + 5) % 5;

        // ── which friend is which FIGURE ──────────────────────────────────
        //
        // The switches name figures — deca, sun, star, star′, sun′ — and a
        // figure is NOT a fixed offset from γ. Measured: friend k shows figure
        // (k + Σγ) mod 5, so the whole set rotates every time Σγ crosses an
        // integer, all of it still Penrose (the LI class is Σγ mod 1; it is
        // the integer part that slides the window). §17.6's translation
        // progression, surfacing in the labels.
        //
        // Jake, 2026-12-01, looking at a Σγ = 1 view: *"Your c=0 (deca?) is
        // drawn incorrectly."* It was drawn correctly and labeled wrongly —
        // the deca had moved to c = 4. So the name is read off the window
        // rather than assumed from the offset, and `deca` is the deca at
        // every Σγ. PLAN §17.8.
        const anchor = laid(0);
        if (!Number.isFinite(anchor.lo)) { friendCache = out; return out; }
        const here = nameOf(anchor.lo);
        for (let want = 0; want < 5; want++) {
            if (!friendOn(want)) continue;          // only what is switched on
            const k = (((want - here) % 5) + 5) % 5;
            const { rh, lo } = k === 0 ? anchor : laid(k);
            if (!Number.isFinite(lo)) continue;
            const chords = outlineChords(rh, (K) => outlineOn(vertexIndex(K) - lo + 1));
            if (!chords.length) continue;
            const level = new Map<string, number>();
            for (const r of rh) {
                for (let i = 0; i < 4; i++) {
                    const v = r.vertices[i];
                    // Hills for dales, if the convention says so — §17.9.
                    // Flipped HERE and nowhere else: `flip`, `terraceLevel` and
                    // the sweep all read this map, so one negation turns the
                    // weave and its shading together. Which edges are DRAWN is
                    // chosen from the raw index above and so does not move —
                    // the keep set {2,3} is symmetric under s ↦ 5 − s anyway.
                    const lv = vertexIndex(r.kTuples[i]) - lo + 1;
                    level.set(`${v[0].toFixed(5)},${v[1].toFixed(5)}`,
                              gammaSet.getHeightFlip() ? 5 - lv : lv);
                }
            }
            const cuts = buildCuts(chords, tileStyle.cutWidth);
            // Which way each band ramps, and where each terrace sits — both
            // read off `level`, and both fixed geometry, so the sweep can
            // have them once rather than per frame.
            const vkey = (p: readonly number[]) =>
                `${p[0].toFixed(5)},${p[1].toFixed(5)}`;
            const flip = cuts.chords.map(
                (c) => (level.get(vkey(c.a)) ?? 2) > (level.get(vkey(c.b)) ?? 3));
            const terraceLevel = cuts.terraceVerts.map((v) => level.get(vkey(v)) ?? 2.5);
            const slices: (CutSlice | null)[][] = [];
            for (let sl = 0; sl < WEAVE_SLABS; sl++) {
                const u0 = sl / WEAVE_SLABS;
                const u1 = Math.min(1, (sl + 1) / WEAVE_SLABS + WEAVE_SEAM);
                slices.push(cuts.bands.map((_, i) => bandSlice(
                    cuts, i,
                    flip[i] ? 1 - u1 : u0,
                    flip[i] ? 1 - u0 : u1,
                )));
            }
            // Named off its OWN window, not off `want`: if the friends ever
            // stopped stepping one figure per offset, the color would still
            // follow the figure rather than the switch.
            out.push({ k, name: nameOf(lo), cuts, level, flip, terraceLevel, slices });
        }
        friendCache = out;
        return out;
    }

    function drawFriends(tc: CanvasRenderingContext2D, cx: number, cy: number) {
        const all = friendCuts();
        if (!all.length) return;
        const weave = tileStyle.friendWeave;
        tc.save();
        // A LITERAL width, like every other stroke here — §5.99 route B.
        tc.lineWidth = 1.4;
        tc.lineCap = "round";
        tc.lineJoin = "round";

        if (!weave) {
            // Figure 9: outlines alone, each in its own color. Nothing can
            // hide anything, so there is nothing to decide.
            for (const f of all) {
                const R = f.cuts.r * scale;
                if (R <= 0) continue;
                tc.strokeStyle = friendInk(f.name);
                tc.beginPath();
                for (const b of f.cuts.bands) cutArcPath(tc, f.cuts, b, R, cx, cy);
                tc.stroke();
            }
            tc.restore();
            return;
        }

        // ── the weave: paint by height, low to high ───────────────────────
        //
        // Reitebuch's rule is *"linear interpolation of vertex heights along
        // the edges"*, and height is a plain number at every point of the
        // figure: a band ramps from the 2 at one end to the 3 at the other,
        // and a terrace k-gon sits at one vertex and so is all at that vertex's
        // own level. Whoever is higher at a point is on top there.
        //
        // Which makes the whole thing a painter's sweep and nothing else. No
        // pairs, no crossings, no order to get right: paint the material at
        // height 2 first and the material at height 3 last, and every overlap
        // comes out correct on its own — two friends, three, or five.
        //
        // The first version resolved CHORD CROSSINGS instead, and that was
        // the wrong unit. The crossings are a measure-zero slice of the
        // material; the picture is made of bands, and they overlap over
        // AREAS. Measured on a patch, every one of the ten pairs overlaps and
        // every one is mixed — 88/12 for a neighbor pair, 42/58 for a
        // non-neighbor — and three friends' material overlaps in about a
        // twentieth of it. Resolving the crossings alone left eight of the
        // ten pairs with no weave at all. Jake, 2026-12-01: *"Many do not
        // show weaving. Shouldn't they all."* They should, and the paper says
        // so: *"the edge graphs of all pairs of tilings are linked into each
        // other."*
        const slab = (lv: number) => lv >= 2.5 ? WEAVE_SLABS - 1 : 0;
        // One friend has nothing to be above or below, so it goes down whole:
        // the sweep would draw it in two dozen pieces to the same picture.
        // Unless it is being SHADED, in which case the slices are the thing —
        // each one is a different height and so a different color.
        const sweep = all.length > 1 || tileStyle.ramp > 0 ? WEAVE_SLABS : 1;
        for (let s = 0; s < sweep; s++) {
            for (const f of all) {
                const R = f.cuts.r * scale;
                if (R <= 0) continue;
                const cut = sweep > 1 ? f.slices[s] : null;
                let any = false;

                // The slab's own height, at its middle — hills and dales.
                tc.fillStyle = cut
                    ? friendShade(f.name, (s + 0.5) / WEAVE_SLABS)
                    : friendInk(f.name);
                tc.beginPath();
                for (let i = 0; i < f.cuts.bands.length; i++) {
                    const sl = cut?.[i];
                    if (sl) {
                        cutSlicePath(tc, f.cuts, f.cuts.bands[i], sl, R, cx, cy);
                        any = true;
                    } else if (!cut || s === WEAVE_SLABS >> 1) {
                        // Past the pinch the band is three pieces rather than
                        // a strip and will not slice; it goes down whole, at
                        // the middle of its own range. Those widths are far
                        // past anything the weave is readable at.
                        cutBandPath(tc, f.cuts, f.cuts.bands[i], R, cx, cy);
                        any = true;
                    }
                }
                // The PLATEAUS — §17.13. Flat only in the sense that they are
                // not bands: each one is the k-gon closing a vertex, and the
                // height over it is not constant.
                //
                // Every chord at a level-3 vertex runs 2 → 3, so leaving that
                // vertex in ANY chord direction the height falls at 1 per unit
                // of distance. Hence h(p) = 3 − |p − v| — exact along the
                // chords, isotropic between them, and so a RADIAL gradient
                // about the vertex. Jake, 2026-12-04, asking for exactly this:
                // *"gradient current pentagon color to edge (preferred)…
                // just so long as the center of the pentagon triangle has no
                // angles. (rounded)"* Rounded by construction.
                //
                // Two stops are enough and are EXACT: `shade` is linear in t,
                // u → t is linear, and a terrace never crosses t = 0 — its rim
                // reaches only u ≈ 0.18 from its own end of the ramp.
                //
                // Painting the whole k-gon at the vertex's own shade is what
                // made it show. The rim sits 0.177 from the vertex, better
                // than four slabs of ramp, so a flat fill was far too light at
                // a level-3 vertex and far too dark at a level-2 one — Jake's
                // list: *"deca light indigo pentagon visible is too light…
                // star′ dark yellow pentagon visible. too dark."*
                const flat = !cut || !(tileStyle.ramp > 0);
                for (let j = 0; j < f.cuts.terraces.length; j++) {
                    if (cut && slab(f.terraceLevel[j]) !== s) continue;
                    if (flat) {
                        // No ramp: one ink, so it rides in the bands' own path.
                        cutTerracePath(tc, f.cuts.terraces[j], cx, cy);
                        any = true;
                        continue;
                    }
                    if (any) { tc.fill(); tc.beginPath(); any = false; }
                    terraceFill(tc, f, j, cx, cy);
                }
                if (!any) continue;
                // OPAQUE, not `tileStyle.opacity`: you cannot read which
                // strand is on top through a transparent one, which is half
                // of Jake's complaint about Figure 8 — *"Some parts cover
                // (opaquely or transparently) the other colors parts."*
                tc.fill();

                // The arcs of this slab's slices, and only the arcs: a slab
                // boundary is where the sweep cut the band, not where the
                // material ends, so stroking it would rung the figure like a
                // ladder.
                tc.strokeStyle = ink("#141414");
                tc.beginPath();
                for (let i = 0; i < f.cuts.bands.length; i++) {
                    const sl = cut?.[i];
                    if (sl) cutSliceArcs(tc, f.cuts, f.cuts.bands[i], sl, R, cx, cy);
                    else if (!cut || s === WEAVE_SLABS >> 1) {
                        cutArcPath(tc, f.cuts, f.cuts.bands[i], R, cx, cy);
                    }
                }
                tc.stroke();
            }
        }
        tc.restore();
    }

    /**
     * The same edges as circular cut lines — PLAN §11.16.
     *
     * Every selected edge is a unit chord of two decagon circles, one each
     * side, and the shape between those two arcs is the edge. The arcs run to
     * the ends `geometry/cuts.ts` worked out: straight through a 144° terrace,
     * where the neighbor is a chord of the SAME circle and there is no terrace to
     * draw, and stopping at the neighbor's circle anywhere else.
     *
     * A first version tried to get this by clipping to the complement of every
     * disk, which is wrong and worth recording: the centers are dense — a
     * chord's midpoint is 0.36 from the nearest center that is not one of its
     * own two — so foreign circles run straight through the band and the green
     * came out at 0.1% of the patch. A band is bounded by ITS OWN two circles.
     */
    function drawCuts(
        tc: CanvasRenderingContext2D, rhombs: readonly Rhomb[], cx: number, cy: number,
    ) {
        const { lo } = indexRange();
        const cuts = buildCuts(
            outlineChords(rhombs, (K) => outlineOn(vertexIndex(K) - lo + 1)),
            tileStyle.cutWidth);
        if (!cuts.bands.length) return;
        const R = cuts.r * scale;
        if (R <= 0) return;

        /** Where an arc's center is on screen. */
        const seat = (a: CutArc): [number, number] => {
            const c = cuts.circles[a.ci];
            return mathToScreen(c[0], c[1], cx, cy);
        };
        /** A point on an arc's circle, at a math angle. */
        const at = (a: CutArc, t: number): [number, number] => {
            const c = cuts.circles[a.ci];
            return mathToScreen(c[0] + cuts.r * Math.cos(t),
                                c[1] + cuts.r * Math.sin(t), cx, cy);
        };
        /**
         * Append part of an arc, t0 → t1.
         *
         * Screen y is flipped, so a math angle θ is screen angle −θ and a
         * math-increasing sweep runs the other way round the dial.
         */
        const seg = (a: CutArc, t0: number, t1: number) => {
            const [sx, sy] = seat(a);
            tc.arc(sx, sy, R, -t0, -t1, t1 > t0);
        };
        /**
         * One closed piece: along the left arc, across, back along the right.
         *
         * The crossing points are on both circles, so where a piece ends at one
         * the two arcs already meet and the closing line has zero length.
         */
        const piece = (
            l: CutArc, l0: number, l1: number,
            r2: CutArc, r0: number, r1: number,
        ) => {
            const [x0, y0] = at(l, l0);
            tc.moveTo(x0, y0);
            seg(l, l0, l1);
            const [x1, y1] = at(r2, r0);
            tc.lineTo(x1, y1);
            seg(r2, r0, r1);
            tc.closePath();
        };

        tc.save();
        tc.beginPath();
        for (const b of cuts.bands) {
            const t = b.tips;
            if (!t) {
                // One piece: the arcs do not meet, so the band is the strip
                // between them with a straight end at each vertex.
                piece(b.left, b.left.a0, b.left.a1,
                      b.right, b.right.a1, b.right.a0);
                continue;
            }
            // Three: a lobe at each end, where the arcs are still the way round
            // they were, and the lens between where they have swapped.
            piece(b.left, b.left.a0, t.lA, b.right, t.rA, b.right.a0);
            piece(b.left, t.lA, t.lB, b.right, t.rB, t.rA);
            piece(b.left, t.lB, b.left.a1, b.right, b.right.a1, t.rB);
        }
        // And the polygon that closes each terrace — the blank triangles and
        // pentagons at the junctions, which are exactly the k-gon between the
        // k bands meeting at a vertex. Same path, nonzero, so they merge with
        // the bands rather than seaming against them.
        for (const poly of cuts.terraces) {
            const q = poly.map((p) => mathToScreen(p[0], p[1], cx, cy));
            tc.moveTo(q[0][0], q[0][1]);
            for (let i = 1; i < q.length; i++) tc.lineTo(q[i][0], q[i][1]);
            tc.closePath();
        }
        if (tileStyle.cutFill) {
            tc.fillStyle = CUT_COLORS[tileStyle.cutColor] ?? CUT_COLORS.green;
            tc.globalAlpha = tileStyle.opacity;
            tc.fill();
            tc.globalAlpha = 1;
        }

        // And the two arcs that bound each one. A LITERAL width, like every
        // other stroke here — §5.99 route B applies one export scale in the
        // recording context, and a call site that scales itself breaks that.
        if (tileStyle.cutOutline) {
            tc.strokeStyle = ink("#141414");
            tc.lineWidth = 1.4;
            tc.lineCap = "round";
            tc.lineJoin = "round";
            tc.beginPath();
            for (const b of cuts.bands) {
                for (const a of [b.left, b.right]) {
                    const [x, y] = at(a, a.a0);
                    tc.moveTo(x, y);
                    seg(a, a.a0, a.a1);
                }
            }
            tc.stroke();
        }
        tc.restore();
    }

    function drawRhombs(
        tc: CanvasRenderingContext2D, rhombs: Rhomb[], cx: number, cy: number,
        fill: boolean, dotted = false,
    ) {
        if (dotted) { tc.save(); tc.setLineDash([2, 3]); }
        // Collected once and read by the face pass, the lenses and the edge
        // pass, which are at three different heights.
        let pentaPass: { pieces: Map<string, Piece>; cx: number; cy: number } | null = null;
        for (const rhomb of rhombs) {
            const sv = rhomb.vertices.map(([vx, vy]) =>
                mathToScreen(vx, vy, cx, cy)) as [number, number][];

            tc.beginPath();
            tc.moveTo(sv[0][0], sv[0][1]);
            tc.lineTo(sv[1][0], sv[1][1]);
            tc.lineTo(sv[2][0], sv[2][1]);
            tc.lineTo(sv[3][0], sv[3][1]);
            tc.closePath();

            // Fill OR stroke, never both. The tile column owns the fill and the
            // edge column owns the outline — a call that did both meant ticking
            // `tile` silently gave you edges as well, which is the two columns
            // conflated in the one place the table is trying to keep apart.
            if (fill) {
                tc.save();
                tc.globalAlpha = tileStyle.opacity;
                // The system first — what a bare tile is — and then every
                // dressing that is on, over it. One dropdown used to hold both
                // and they were alternatives; they are not.
                // The system is the FACE: no faces, no thick/thin ground, and
                // the dressings go straight onto the page.
                if (features.penroseTiles) {
                    // Every system that is on, in order, each at its own
                    // opacity over the last — so three at a third each is a
                    // legible question about where they agree, which is the
                    // thing the dropdown could not ask.
                    for (const sys of activeSystems()) {
                        tc.globalAlpha = tileStyle.opacity * sys.alpha;
                        const base = sys.fill(rhomb);
                        tc.fillStyle = ramped(tc, rhomb, sv, base);
                        tc.fill();
                        // OWN EDGES — §31.4. The face outlines itself, in a
                        // darker shade of what it is painted, so the shapes
                        // read without the edge layer and without the one
                        // flat ink `face edges` uses.
                        if (sys.key === "type" && tileStyle.typeEdges) {
                            tc.strokeStyle = shade(base, -0.45);
                            tc.lineWidth = 1;
                            tc.stroke();
                        }
                    }
                    tc.globalAlpha = tileStyle.opacity;   // back, for the dressings
                }
                // Clip to the tile ONCE, here, while the current path is still
                // the tile. Each dressing used to do its own, which worked for
                // the first and then not: a dressing leaves the path as the
                // last shape it drew, so the second clipped itself to one of
                // the first's pentagons and almost nothing of it survived.
                // Jake: set penta-edge, set next-penta, most of them blank.
                if (dressed()) tc.clip();
                // And every dressing starts from the TILE's path. They each
                // begin by filling their own ground, which is `fill()` on
                // whatever path is current — and a dressing leaves that as the
                // last shape it drew, so the second one's ground came out as a
                // pentagon of the first. Re-traced before each, so no dressing
                // can be made to depend on which ran before it.
                const retrace = () => {
                    tc.beginPath();
                    tc.moveTo(sv[0][0], sv[0][1]);
                    for (let i = 1; i < 4; i++) tc.lineTo(sv[i][0], sv[i][1]);
                    tc.closePath();
                };
                // The P1 ground, laid once by whoever wants it. It used to
                // belong to each pentagon dressing, which forced them to draw in
                // the order their grounds allowed; separated, they can be drawn
                // in the order they should be READ.
                if (tileStyle.pentaFace || tileStyle.nextPenta) {
                    retrace();
                    tc.fillStyle = ramped(tc, rhomb, sv, p1Ground());
                    tc.fill();
                }
                // Every FACE first, coarse to fine. Each of them begins by
                // filling the tile, so a face laid after an edge set would
                // bury it.
                if (tileStyle.curves) { retrace(); drawCurves(tc, rhomb, sv, cx, cy); }
                if (tileStyle.nextgenFace) { retrace(); drawNextGenFace(tc, rhomb, sv, cx, cy); }
                if (tileStyle.nextPenta) { retrace(); drawNextPenta(tc, rhomb, sv, cx, cy); }
                if (tileStyle.kitesFace) { retrace(); drawKitesFace(tc, rhomb, sv, cx, cy); }
                // No EDGE set is drawn here. They all come after the passes,
                // below — Jake: next-gen edge should write over any face,
                // namely the group faces, and those are passes.
                tc.restore();
            } else {
                tc.strokeStyle = ink(dotted ? "#999" : (tileStyle.boldEdges ? "#222" : "#777"));
                tc.lineWidth = tileStyle.boldEdges && !dotted ? 2 : 1;
                tc.stroke();
            }
        }
        // EVERY face, and then every outline over all of them.
        //
        // The faces that belong to one tile are above, in the loop. These two
        // are passes over the whole patch, because a pentagon straddles tiles:
        // the group P1 first and penta over it, the order they had when both
        // were drawn per tile — the group pentagons are the coarser figure.
        //
        // Then the outlines, coarse to fine: the group P1 at radius 1, the
        // deflation and P2 at the tile's own scale, penta at 1/φ². Jake:
        // next-gen edge should write over any face, namely the group faces.
        // Which is what an outline switch is FOR — a generation read through
        // whatever is coloring the tiles — and it could not do it from inside
        // the loop, where the passes came after it.
        if (fill) {
            // The group INLAY first: it is a system reading, so the
            // dressings and the overlay go over it.
            if (tileStyle.groupInlayFace) drawGroupInlay(tc, rhombs, cx, cy, "face");
            if (tileStyle.starsFace) drawGroupStars(tc, rhombs, cx, cy, "face");
            if (tileStyle.groupPentaFace) drawGroupPenta(tc, cx, cy, "face");
            if (tileStyle.pentaFace || tileStyle.pentaEdge) {
                const pieces = pentaPieces(rhombs, cx, cy);
                if (tileStyle.pentaFace) drawPentaPass(tc, pieces, cx, cy, "face");
                // The circles are the one boundary that overlaps itself, and
                // the almonds go in blue over the faces that painted them.
                // The circles and bend 36 both paint places twice; bend 18
                // and the straight tiling do not. drawLensPass decides.
                if (tileStyle.pentaFace && tileStyle.pentaShape !== "penta") {
                    drawLensPass(tc, pieces, cx, cy);
                }
                pentaPass = { pieces, cx, cy };
            }
            // The bands, over every face and under every outline — their own
            // place in the order, between the two. Jake: "They get drawn
            // (z-order) after the face treatments, but before the edge
            // treatments. special."
            //
            // They used to replace the tile's fill, which is why the gaps
            // between them came out white: nothing had painted there. As a
            // pass they lie over whatever the faces left, and only the colored
            // part is theirs — the gaps are not drawn on at all, so every
            // decoration underneath shows through. Jake: "only the colored
            // part, the white background is not part of them."
            //
            // A 2k-gon takes its face and no band: a stack has no one pair of
            // families to take its colors from.
            //
            // Not called `ribbons` anywhere, though Jake notes that is one of
            // their names: this panel already has a `ribbons` row, and it is
            // the grid-side one about a family carrying a line SET.
            if (bandsOn()) {
                for (const rhomb of rhombs) {
                    const sv = rhomb.vertices.map(([vx, vy]) =>
                        mathToScreen(vx, vy, cx, cy)) as [number, number][];
                    tc.save();
                    tc.globalAlpha = tileStyle.opacity * tileStyle.bandOpacity;
                    drawBands(tc, rhomb, sv, cx, cy);
                    tc.restore();
                }
            }
            if (tileStyle.ammann || tileStyle.nextgenEdge || tileStyle.kitesEdge) {
                // Coarsest first: the bars are spaced wider than a tile, the
                // group P1 is radius 1, and P2 and the deflation are the tile's
                // own scale.
                for (const rhomb of rhombs) {
                    if (tileStyle.ammann) drawAmmann(tc, rhomb, cx, cy);
                }
            }
            if (tileStyle.groupInlayEdge) drawGroupInlay(tc, rhombs, cx, cy, "edge");
            if (tileStyle.starsEdge) drawGroupStars(tc, rhombs, cx, cy, "edge");
            if (tileStyle.groupPentaEdge) drawGroupPenta(tc, cx, cy, "edge");
            if (tileStyle.nextgenEdge || tileStyle.kitesEdge) {
                for (const rhomb of rhombs) {
                    if (tileStyle.kitesEdge) drawKitesEdge(tc, rhomb, cx, cy);
                    if (tileStyle.nextgenEdge) drawNextGenEdge(tc, rhomb, cx, cy);
                }
            }
            if (tileStyle.pentaEdge && pentaPass) {
                drawPentaPass(tc, pentaPass.pieces, pentaPass.cx, pentaPass.cy, "edge");
            }
        }
        // The outlines last, over everything. They used to be drawn with each
        // tile, which was the same thing while the dressings were clipped to
        // their own tile; the penta pass is not, so an outline drawn in the
        // loop would go under the pentagons of the tiles that come after.
        if (fill && (tileStyle.isogloss || tileStyle.faceEdges)) {
            for (const rhomb of rhombs) {
                const sv = rhomb.vertices.map(([vx, vy]) =>
                    mathToScreen(vx, vy, cx, cy)) as [number, number][];
                if (tileStyle.isogloss) drawIsogloss(tc, sv, rhomb.thick);
                if (tileStyle.faceEdges) {
                    // The outline alone, from the tile layer, so a face can be
                    // read with the edge layer off.
                    tc.beginPath();
                    tc.moveTo(sv[0][0], sv[0][1]);
                    for (let i = 1; i < 4; i++) tc.lineTo(sv[i][0], sv[i][1]);
                    tc.closePath();
                    tc.strokeStyle = tileStyle.boldEdges ? "#222" : "#777";
                    tc.lineWidth = tileStyle.boldEdges ? 2 : 1;
                    tc.stroke();
                }
            }
        }
        if (dotted) tc.restore();
    }

    /**
     * The quasilattice: every bar of every family, as a full line.
     *
     * The bars are assembled from the patch — a chord knows its family and its
     * offset, and chords that agree on both are one bar — so the lines reach
     * as far as the tiles do, which is the view and a margin. Drawn in the
     * TILING frame, since that is where the offsets are measured.
     */
    function drawAmmannGrid(
        tc: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number,
    ) {
        const levels = dressingLevels();
        if (levels === null) return;                 // nothing to place them by
        const { lo } = indexRange();
        const bars = ammannBars(model, currentRhombs().filter((r) => !isStacked(r)), lo, levels);
        const extent = Math.hypot(w, h);
        tc.save();
        tc.lineWidth = grid.gridLineWidth;
        for (const bar of bars) {
            const [vx, vy] = directions[bar.family];
            const px = -vy, py = vx;                 // along the line
            const ox = vx * bar.at, oy = vy * bar.at;
            const [x1, y1] = mathToScreen(ox - px * extent, oy - py * extent, cx, cy);
            const [x2, y2] = mathToScreen(ox + px * extent, oy + py * extent, cx, cy);
            tc.strokeStyle = COLORS[bar.family % COLORS.length];
            tc.beginPath();
            tc.moveTo(x1, y1);
            tc.lineTo(x2, y2);
            tc.stroke();
        }
        tc.restore();
    }

    // ── K-region visualization ────────────────────────────────────────

    function hslToRgb(h: number, s: number, l: number): [number, number, number] {
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs((h / 60) % 2 - 1));
        const m = l - c / 2;
        let r = 0, g = 0, b = 0;
        if (h < 60) { r = c; g = x; }
        else if (h < 120) { r = x; g = c; }
        else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; }
        else if (h < 300) { r = x; b = c; }
        else { r = c; b = x; }
        return [
            Math.round((r + m) * 255),
            Math.round((g + m) * 255),
            Math.round((b + m) * 255),
        ];
    }


    // The bitmap depends on γ, the frame and the view — never on a switch — so
    // it is cached on those (the old PLAN item 5), and the per-pixel loop is
    // written flat: no arrays, no calls, the hue palette computed once. It was
    // 83 ms a draw, on every checkbox; the tiles and edges together are 1 ms.
    let kBitmap: ImageData | null = null;
    let kBitmapKey = "";
    const K_PALETTE: [number, number, number][] = [];
    for (let hue = 0; hue < 360; hue++) K_PALETTE.push(hslToRgb(hue, 0.45, 0.82));
    function drawKRegions(tc: CanvasRenderingContext2D, cx: number, cy: number) {
        const w = canvas.w;
        const h = canvas.h;
        const key = [
            w, h, cx, cy, scale.toFixed(6), viewX.toFixed(6), viewY.toFixed(6),
            gammaSet.exact().join(",") + replayTag,
            String(gammaSet.getSymmetry()),
        ].join("|");
        if (!kBitmap || key !== kBitmapKey) {
            const imgData = tc.createImageData(w, h);
            const data = imgData.data;
            const n = model.n;
            const dirs = model.directions, gamma = model.gamma;
            const vx: number[] = [], vy: number[] = [], gj: number[] = [];
            for (let j = 0; j < n; j++) { vx.push(dirs[j][0]); vy.push(dirs[j][1]); gj.push(gamma[j] - K_EPS); }
            // The whole canvas, gutter included. Stopping at the margin left a
            // blank strip round the edge with source regions missing from it.
            let idx = 0;
            for (let py = 0; py < h; py++) {
                const my = viewY - (py - cy) / scale;
                for (let px = 0; px < w; px++) {
                    const mx = viewX + (px - cx) / scale;
                    // Hash the K-tuple to a hue, family by family.
                    let hash = 0;
                    for (let j = 0; j < n; j++) {
                        const K = Math.ceil(mx * vx[j] + my * vy[j] + gj[j]);
                        hash = ((hash << 5) - hash + K + 50) | 0;
                    }
                    const rgb = K_PALETTE[(((hash * 137) % 360) + 360) % 360];
                    data[idx] = rgb[0];
                    data[idx + 1] = rgb[1];
                    data[idx + 2] = rgb[2];
                    data[idx + 3] = 255;
                    idx += 4;
                }
            }
            kBitmap = imgData;
            kBitmapKey = key;
        }
        tc.putImageData(kBitmap, 0, 0);
    }

    // ── K edge labels ─────────────────────────────────────────────────

    function drawKEdgeLabels(tc: CanvasRenderingContext2D, cx: number, cy: number) {
        const w = canvas.w;
        const h = canvas.h;
        tc.font = "10px sans-serif";

        interface LabelInfo {
            x: number; y: number;
            text: string;
            color: string;
        }
        const labels: LabelInfo[] = [];

        // Pass 1: gradient-filled parallelograms, collect label positions
        for (let j = 0; j < model.n; j++) {
            if (!familyShown(j)) continue;         // no line, no label for it
            const [vx, vy] = directions[j];
            const [r, g, b] = hexToRgb(COLORS[j]);
            const colorStr = `rgba(${r},${g},${b},0.2)`;
            const clearStr = `rgba(${r},${g},${b},0)`;

            // --- Top & Bottom edges ---
            if (Math.abs(vx) > 1e-6) {
                for (const edge of [0, 1]) { // 0=top, 1=bottom
                    const edgeSy = edge === 0 ? canvas.margin : h - canvas.margin;
                    const outerY = edge === 0 ? 0 : h;
                    const [, myEdge] = screenToMath(0, edgeSy, cx, cy);

                    const [mxL] = screenToMath(canvas.margin, edgeSy, cx, cy);
                    const [mxR] = screenToMath(w - canvas.margin, edgeSy, cx, cy);
                    const dotL = vx * mxL + vy * myEdge + gamma[j];
                    const dotR = vx * mxR + vy * myEdge + gamma[j];
                    const nLo = Math.floor(Math.min(dotL, dotR)) - 1;
                    const nHi = Math.ceil(Math.max(dotL, dotR)) + 1;

                    const xs: number[] = [canvas.margin];
                    for (let n = nLo; n <= nHi; n++) {
                        const mx = (n - gamma[j] - vy * myEdge) / vx;
                        const sx = cx + (mx - viewX) * scale;
                        if (sx > canvas.margin + 1 && sx < w - canvas.margin - 1) xs.push(sx);
                    }
                    xs.push(w - canvas.margin);
                    xs.sort((a, b) => a - b);

                    // Screen-x shift from inner edge to outer border along grid line
                    const shift = edge === 0
                        ? -vy * canvas.margin / vx
                        : vy * canvas.margin / vx;

                    // Gradient perpendicular to border
                    const grad = edge === 0
                        ? tc.createLinearGradient(0, 0, 0, canvas.margin)
                        : tc.createLinearGradient(0, h - canvas.margin, 0, h);
                    if (edge === 0) {
                        grad.addColorStop(0, clearStr);
                        grad.addColorStop(0.5, colorStr);
                        grad.addColorStop(1, colorStr);
                    } else {
                        grad.addColorStop(0, colorStr);
                        grad.addColorStop(0.5, colorStr);
                        grad.addColorStop(1, clearStr);
                    }

                    const ly = edge === 0 ? canvas.margin / 2 : h - canvas.margin / 2;

                    for (let i = 0; i < xs.length - 1; i++) {
                        const midX = (xs[i] + xs[i + 1]) / 2;
                        const stripW = xs[i + 1] - xs[i];

                        const probeSy = edge === 0 ? canvas.margin + 2 : h - canvas.margin - 2;
                        const [pmx, pmy] = screenToMath(midX, probeSy, cx, cy);
                        const K = Math.ceil(vx * pmx + vy * pmy + gamma[j] - 1e-9);

                        if (K < -1 || K > 1) continue;

                        // Fill parallelogram following grid line slope
                        tc.beginPath();
                        tc.moveTo(xs[i], edgeSy);
                        tc.lineTo(xs[i + 1], edgeSy);
                        tc.lineTo(xs[i + 1] + shift, outerY);
                        tc.lineTo(xs[i] + shift, outerY);
                        tc.closePath();
                        tc.fillStyle = grad;
                        tc.fill();

                        const label = `K${SUBSCRIPTS[j]}=${K}`;
                        const tw = tc.measureText(label).width;
                        if (stripW >= tw + 4) {
                            labels.push({
                                x: midX + shift / 2,
                                y: ly,
                                text: label,
                                color: COLORS[j],
                            });
                        }
                    }
                }
            }

            // --- Left & Right edges ---
            if (Math.abs(vy) > 1e-6) {
                for (const edge of [0, 1]) { // 0=left, 1=right
                    const edgeSx = edge === 0 ? canvas.margin : w - canvas.margin;
                    const outerX = edge === 0 ? 0 : w;
                    const [mxEdge] = screenToMath(edgeSx, 0, cx, cy);

                    const [, myT] = screenToMath(edgeSx, canvas.margin, cx, cy);
                    const [, myB] = screenToMath(edgeSx, h - canvas.margin, cx, cy);
                    const dotT = vx * mxEdge + vy * myT + gamma[j];
                    const dotB = vx * mxEdge + vy * myB + gamma[j];
                    const nLo = Math.floor(Math.min(dotT, dotB)) - 1;
                    const nHi = Math.ceil(Math.max(dotT, dotB)) + 1;

                    const ys: number[] = [canvas.margin];
                    for (let n = nLo; n <= nHi; n++) {
                        const my = (n - gamma[j] - vx * mxEdge) / vy;
                        const sy = cy - (my - viewY) * scale;
                        if (sy > canvas.margin + 1 && sy < h - canvas.margin - 1) ys.push(sy);
                    }
                    ys.push(h - canvas.margin);
                    ys.sort((a, b) => a - b);

                    // Screen-y shift from inner edge to outer border along grid line
                    const shift = edge === 0
                        ? -vx * canvas.margin / vy
                        : vx * canvas.margin / vy;

                    // Gradient perpendicular to border
                    const grad = edge === 0
                        ? tc.createLinearGradient(0, 0, canvas.margin, 0)
                        : tc.createLinearGradient(w - canvas.margin, 0, w, 0);
                    if (edge === 0) {
                        grad.addColorStop(0, clearStr);
                        grad.addColorStop(0.5, colorStr);
                        grad.addColorStop(1, colorStr);
                    } else {
                        grad.addColorStop(0, colorStr);
                        grad.addColorStop(0.5, colorStr);
                        grad.addColorStop(1, clearStr);
                    }

                    const lx = edge === 0 ? canvas.margin / 2 : w - canvas.margin / 2;

                    for (let i = 0; i < ys.length - 1; i++) {
                        const midY = (ys[i] + ys[i + 1]) / 2;
                        const stripH = ys[i + 1] - ys[i];

                        const probeSx = edge === 0 ? canvas.margin + 2 : w - canvas.margin - 2;
                        const [pmx, pmy] = screenToMath(probeSx, midY, cx, cy);
                        const K = Math.ceil(vx * pmx + vy * pmy + gamma[j] - 1e-9);

                        if (K < -1 || K > 1) continue;

                        // Fill parallelogram following grid line slope
                        tc.beginPath();
                        tc.moveTo(edgeSx, ys[i]);
                        tc.lineTo(edgeSx, ys[i + 1]);
                        tc.lineTo(outerX, ys[i + 1] + shift);
                        tc.lineTo(outerX, ys[i] + shift);
                        tc.closePath();
                        tc.fillStyle = grad;
                        tc.fill();

                        const label = `K${SUBSCRIPTS[j]}=${K}`;
                        const th = 12;
                        if (stripH >= th + 2) {
                            labels.push({
                                x: lx,
                                y: midY + shift / 2,
                                text: label,
                                color: COLORS[j],
                            });
                        }
                    }
                }
            }
        }

        // Pass 2: draw all text labels on top of gradient fills
        tc.font = "10px sans-serif";
        tc.textAlign = "center";
        tc.textBaseline = "middle";
        for (const { x, y, text, color } of labels) {
            const tw = tc.measureText(text).width;
            tc.fillStyle = ink("rgba(255,255,255,0.7)");
            tc.fillRect(x - tw / 2 - 2, y - 6, tw + 4, 12);
            tc.fillStyle = color;
            tc.fillText(text, x, y);
        }
    }

    // ── Main draw ─────────────────────────────────────────────────────

    /**
     * Called after every draw, once the picture is current.
     *
     * One subscriber so far: the session save (§9.4). A draw is the right
     * signal because every path that changes anything ends in one — the panel,
     * the γ set's listeners, a pan, an attribute mutation — so nothing has to
     * remember to announce itself, which is the mistake a dozen call sites
     * would eventually make.
     */
    const afterDraw: (() => void)[] = [];

    function draw() {
        // The scan FIRST. The tiles layer reads it — which rhombs are stacked
        // in a 2k-gon, and the 2k-gons themselves — so it has to be current
        // for this γ and view before anything draws. It used to run after
        // drawAll, so every γ change drew the tiles against the previous
        // γ's concurrencies: the singular tiles went blank, and a second
        // redraw (toggling tiles) fixed it. Jake: "transitions leave many
        // blank tiles (from singularity); click tiles off and on, all okay."
        scanSmallRegions();
        // Every layer decides for itself whether it is wanted; see the specs above.
        stack.drawAll();
        viewStats?.();          // pan and zoom change it, not just the panel
        updatePenroseStatus();
        updateMeter();
        if (loupe.view) { loupe.redraw(); drawFootprint(); }
        for (const cb of afterDraw) cb();
    }

    // ── Panel ─────────────────────────────────────────────────────────

    const featureBoxes: { key: keyof Features; cb: HTMLInputElement }[] = [];

    /**
     * The panel's reading order.
     *
     * A row is built where its code lives, which is not the order anyone wants
     * to read it in, so the order is declared here and applied once at the end
     * of the build. The sections are the page's own argument: what you are
     * looking at, then the grid, then what holds for EVERY γ, then what only
     * Penrose has. With `panelP` the last section is the whole of the right
     * panel and the rest are the left — which is split.html's layout, and now
     * method.html's order as well, so the two pages cannot drift apart.
     *
     * The `general` / `Penrose MLD` line is the one Jake drew, 2026-12-11: *"I
     * want to create two sections, a general section that applies to all LI
     * classes ... Then a Penrose MLD section that deals with finer
     * orientation (arrows)."* It starts blank and fills in a row at a time —
     * PLAN §27.4 — so this is a cut, not a rewrite.
     */
    /**
     * A section may FOLD — PLAN §26. Jake, 2026-12-11: *"Fold the GRID onto
     * it's own line."*
     *
     * `grid` and `view` do. Their rows are the ones not usually being
     * changed once the Penrose side grew its dressing folds. Shut, each reads
     * as one line; the summary names whichever of its switches are up, so
     * folding does not hide what is DRAWN — the same bargain the dressing
     * folds make.
     *
     * `view` folds too (Jake, same day: *"Do the same with the view and it's
     * settings"*), which takes its `settings` row — the buttons, the export
     * and the reticulum's own settings — down with it. `general` folds as
     * well (*"I'll start with a blank GENERAL fold"*) and still shows its
     * `status`, which lives in the summary rather than behind it: shut, the
     * class readout is the line. `Penrose MLD` does not fold — its rows already
     * fold one at a time.
     */
    const SECTIONS: {
        title: string;
        rows: readonly string[];
        fold?: { on: () => string[]; open?: boolean };
        /** Carries `penroseStatus` in its heading. At most one section may. */
        status?: boolean;
        /**
         * Which panel the section goes in when `panelP` exists — split.html.
         * `"P"` is the dual's side. The question is not which LI classes a
         * control holds for, which is what the GENERAL/Penrose cut is about,
         * but which PICTURE it changes: `general`'s rows all dress the
         * tiling, so they belong beside the tiling.
         */
        side?: "P";
    }[] = [
        // `ribbons` is addressed in GRID terms — family j, line n — and its
        // state lives on the GammaSet with the rest of the grid, so Jake wants
        // it up here with the view rather than down among the Penrose
        // dressings, even though what it changes is which crossings dualize.
        // Properly it is a reticulum extension: a family carrying a line SET
        // rather than all of ℤ, which is the same generalization Ammann bars
        // want (PLAN §7.4). When that exists this row is a case of it.
        {
            title: "view",
            rows: ["View", "ribbons", "settings"],
            fold: {
                on: () => {
                    const lit: string[] = [];
                    for (const [key, text] of [
                        ["axes", "axes"], ["center", "center"],
                    ] as const) {
                        if (features[key]) lit.push(text);
                    }
                    return lit;
                },
            },
        },
        {
            title: "grid",
            rows: ["Pentagrid", "style"],
            fold: {
                on: () => {
                    const lit: string[] = [];
                    for (const [key, text] of [
                        ["kRegions", "K-regions"], ["gridLines", "gridlines"],
                        ["intersectionDots", "intersections"],
                        ["kLabels", "K-labels"], ["ammannGrid", "ammann"],
                    ] as const) {
                        if (features[key]) lit.push(text);
                    }
                    return lit;
                },
            },
        },
        // What holds at EVERY γ. It carries the class display — the readout
        // that says WHICH LI class you are in, so it belongs to the section
        // that holds for all of them rather than the one that holds for class
        // 0 — and, since PLAN §27.4 step 3, the rows that moved whole:
        //
        //   objects      vertices, edges, faces — the dual's three objects,
        //                drawn from K-tuples and nothing else
        //   faces        everything a FACE can carry: the height ramp, the
        //                bands, thick/thin and Kowalewski. It was `color`
        //                beside a separate `face shade` row until PLAN §31
        //                put them together — Jake, *"change name to faces"*
        //   vertex       the mark dropdown and the VE balls, which §22 built
        //                FOR the non-Penrose classes
        //   singularities the four k-gons, agnostic outright
        //   misc         face edges, what step 4 left of the row once §30.29
        //                took ammann to the Penrose side
        //   edges        bold, arcs, the index-pair filter, its pool-ball
        //                coloring and the circular cut — step 6's half of
        //                §27.3's seam, plus what step 7 took from `edge
        //                style`
        //
        // The three hover rows are listed under objects in §27.2 and are not
        // here: §28 parked them inside `settings` the same day, so they are
        // in no section at all. Moving them would resurrect them.
        {
            title: "general",
            rows: ["objects", "faces", "edges", "vertex",
                   "singularities", "misc"],
            status: true,
            side: "P",
            fold: {
                // Open on arrival, unlike `grid` and `view`. Those two fold
                // because their rows are the ones NOT usually being changed;
                // GENERAL's are the opposite — face shade, the bands, the
                // vertex marks — so the same reason says leave it up.
                open: true,
                on: () => {
                    const lit: string[] = [];
                    for (const [key, text] of [
                        ["penroseVertices", "vertices"],
                        ["penroseEdges", "edges"], ["penroseTiles", "faces"],
                    ] as const) {
                        if (features[key]) lit.push(text);
                    }
                    return lit;
                },
            },
        },
        // What only the Penrose class has — PLAN §27.4 step 8, the last of
        // them. MLD is the claim the name makes: every row here is mutually
        // locally derivable with the tiling, which is a stronger statement
        // than "Penrose-only" and the reason the section is worth having.
        // §27.1 gives the test that put each row on this side rather than
        // the other: whether it has to PICK one of a tile's two readings.
        {
            title: "Penrose MLD",
            // `off Penrose` leads: it is the license for everything under it
            // to be drawn off the class — PLAN §27.2, §27.4 step 4.
            // `orientation` leads the dressings: §27.2 puts it first, being
            // the one group whose whole subject is the choosing §27.1 names.
            // `curves` and `ammann` arrived 2026-12-23 — §30.29. The curves
            // left `orientation` when they grew a fold; ammann left GENERAL's
            // `misc`, the dressing being placed by a reading even though the
            // bars themselves hold at every class.
            rows: ["off Penrose", "orientation", "curves", "pentaplex", "next-rhomb",
                   "kites", "ammann", "for groups", "friends"],
            side: "P",
        },
    ];
    /**
     * Which panel a row belongs in. One panel is the usual case; with `panelP`
     * the rows that dress the dual — the P side of the G/P split — go there
     * instead.
     *
     * **Derived from `SECTIONS`, not listed twice.** This was a `P_ROWS` set
     * naming the same fourteen rows the last section already names, and the
     * two had drifted: the set still carried `penrose face`, a row that the
     * dressing folds replaced and nobody builds. Jake, 2026-11-15: *"I think
     * P_ROWS is a candidate for retirement."* The section list is the one that
     * has to be right — it decides the reading order — so the panel question
     * asks it instead of answering alongside it.
     *
     * It asks for `side: "P"` rather than "the last section", which was the
     * same answer while there was one Penrose section and the wrong one from
     * the moment PLAN §27 split it in two: `general`'s rows dress the dual as
     * much as the MLD ones do, and so does its heading's class display.
     */
    const pSide = (): ReadonlySet<string> => {
        const out = new Set<string>();
        for (const spec of SECTIONS) {
            if (spec.side === "P") for (const r of spec.rows) out.add(r);
        }
        return out;
    };
    const panelOf = (spec: { side?: "P" }): HTMLElement =>
        config.panelP && spec.side === "P" ? config.panelP : layerPanelDiv;
    function panelFor(title: string): HTMLElement {
        return config.panelP && pSide().has(title) ? config.panelP : layerPanelDiv;
    }

    const sectionEls: { el: HTMLElement; rows: HTMLElement[] }[] = [];
    /**
     * The `general` heading, which carries the state of the patch beside its
     * name — the section flagged `status` in `SECTIONS`, which was Penrose's
     * until PLAN §27.4 cut the panel in two.
     */
    let penroseStatus: HTMLElement | null = null;

    /** Lay the built rows out in SECTIONS order, in whichever panel each is in. */
    function sectionPanel() {
        for (const panel of [layerPanelDiv, config.panelP].filter(Boolean) as HTMLElement[]) {
            for (const spec of SECTIONS) {
                const mine = spec.rows
                    .filter((label) => panelFor(label) === panel)
                    .filter((label) => panelRows.has(label));
                // A section with no rows of its own is a deliberate heading
                // and builds once, on its own side — or the split would build
                // it twice and leave `penroseStatus` pointing at the copy
                // nobody can see. Nothing is rowless today; `general` was,
                // between PLAN §27.4 steps 2 and 3.
                if (!mine.length && !(spec.rows.length === 0 && panel === panelOf(spec))) {
                    continue;
                }
                const box = document.createElement("div");
                box.className = "panel-section";
                // What the patch IS, beside the heading of the section whose
                // controls all hold regardless: whether Σγ meets de Bruijn's
                // condition, which local-isomorphism class that puts it in,
                // and whether any lines are concurrent in view. Three facts
                // about γ that every control below depends on and none of
                // them states.
                const state = spec.status ? document.createElement("span") : null;
                if (state) {
                    state.className = "panel-section-state";
                    penroseStatus = state;
                }
                // The heading's NAME is the heading's own textContent, not a
                // child span: everything that reads a heading — the panel
                // tests, the method page — reads textContent, and writing the
                // name into a child would make every one of them read blank.
                // A folded heading rewrites that text as switches go on and
                // off, which in a real DOM drops the state span with it, so
                // the span goes back after each write.
                const relabel = (el: HTMLElement, text: string) => {
                    el.textContent = text;
                    if (state && Array.prototype.indexOf.call(el.children, state) < 0) {
                        el.appendChild(state);
                    }
                };
                // A folded section puts its rows inside a <details> whose
                // summary IS the heading, so shut it is one line — PLAN §26.
                // The heading keeps its class either way, so the section rule
                // and the uppercase styling do not care which it is.
                let into: HTMLElement = box;
                if (spec.fold) {
                    const det = document.createElement("details");
                    det.className = "row-fold section-fold";
                    const sum = document.createElement("summary");
                    sum.className = "panel-section-title";
                    det.appendChild(sum);
                    const body = document.createElement("div");
                    body.className = "section-body";
                    det.appendChild(body);
                    det.open = spec.fold.open === true;
                    box.appendChild(det);
                    into = body;
                    const paint = () => {
                        const lit = det.open ? [] : spec.fold!.on();
                        relabel(sum, lit.length
                            ? `${spec.title} · ${lit.join(" ")}` : spec.title);
                    };
                    det.addEventListener("toggle", paint);
                    panelSyncs.push(paint);
                    paint();
                } else {
                    const head = document.createElement("div");
                    head.className = "panel-section-title";
                    relabel(head, spec.title);
                    box.appendChild(head);
                }
                const rows: HTMLElement[] = [];
                for (const label of mine) {
                    const el = panelRows.get(label)!;
                    // Lifted out of wherever it was built, not just re-appended:
                    // the DOM would move it, a stub would not, and a test that
                    // walks the panel has to see one of each.
                    rowParent.get(label)?.removeChild(el);
                    into.appendChild(el);
                    rows.push(el);
                }
                panel.appendChild(box);
                sectionEls.push({ el: box, rows });
            }
        }
    }

    /**
     * One row of the panel. `title` keys it; `display` is what the label reads,
     * and may be empty — the correspondence rows are named by their section
     * heading, but they keep the label column so their cells line up with the
     * labeled rows below them.
     */
    function row(parent: HTMLElement, title: string, display = title): HTMLElement {
        const wrap = document.createElement("div");
        wrap.className = "panel-row";
        // The key, on the element: a row's label may be empty (the
        // correspondence rows are named by their section), so anything looking
        // for a row by name — a test, a page exposing a subset — needs this.
        if (title) wrap.dataset.row = title;
        if (title) {
            const t = document.createElement("span");
            t.className = "panel-label";
            t.textContent = display;
            wrap.appendChild(t);
            panelRows.set(title, wrap);      // so a page can expose a subset
            rowParent.set(title, parent);    // and sectionPanel can re-home it
        }
        parent.appendChild(wrap);
        return wrap;
    }

    /**
     * A switch. Pass a THUNK rather than a value to bind it to the state —
     * PLAN §31.20.
     *
     * Jake, 2026-12-17: *"Page reset doesn't seem actually be resetting the
     * page to known defaults. For example I see penteplex edge and face left
     * on."* They were not left on: the STATE went home and the boxes did not,
     * because a box built from a plain value never reads that value again.
     * Which also explains the other half of it — *"Turning on
     * Penrose->pentaples->edge and/or face does not turn them on. toggling
     * them succeeds though"* — a box showing the opposite of the state sets
     * it to what it already is on the first click and changes it on the
     * second.
     *
     * So the read-back belongs to the constructor, not to each caller
     * remembering: with a thunk, `syncPanel` puts the box right whatever
     * moved the state — a reset, an attribute, a query, the session, a host.
     */
            /**
     * 0 to 100 in the box, 0 to 1 underneath. Scrollable.
     *
     * Panel scope since PLAN §31.23, because the pentaplex and the group
     * pentaplex want one too and it was declared inside the `faces` block.
     * Like `checkbox` and `slider` it takes a THUNK to bind itself to the
     * state and register its own read-back (§31.20).
     */
    const percentBox = (
        parent: HTMLElement, value: number | (() => number), title: string,
        onInput: (v: number) => void, modifier = "",
    ) => {
        const read = typeof value === "function" ? value : null;
        const at = read ? read() : value as number;
        const box = document.createElement("input");
        box.type = "number";
        // A modifier where the caller gives one, the way `cut-box` and
        // `ms-box` do: a test enumerates the BARE `pct-box` elements to check
        // the faces fold offers one opacity per system, and a figure's
        // opacity is not one of those.
        box.className = modifier ? `pct-box ${modifier}` : "pct-box";
        box.min = "0"; box.max = "100"; box.step = "5";
        box.value = String(Math.round(at * 100));
        box.title = title;
        if (read) {
            panelSyncs.push(() => {
                const want = String(Math.round(read() * 100));
                if (box.value !== want) box.value = want;
            });
        }
        const set = (pct: number) => {
            const c = Math.min(100, Math.max(0, Math.round(pct)));
            box.value = String(c);
            onInput(c / 100);
        };
        box.addEventListener("input", () => set(Number(box.value) || 0));
        // Jake: "the opacity boxes are scrollable." Not passive, since
        // the panel must not scroll under the pointer while the box is
        // taking the gesture.
        box.addEventListener("wheel", (e) => {
            const ev = e as WheelEvent;
            ev.preventDefault();
            set((Number(box.value) || 0) + (ev.deltaY < 0 ? 5 : -5));
        }, { passive: false });
        parent.appendChild(box);
        return box;
    };

    function checkbox(
        parent: HTMLElement, label: string, checked: boolean | (() => boolean),
        onChange: (v: boolean) => void, swatch?: string,
    ): HTMLInputElement {
        const read = typeof checked === "function" ? checked : null;
        const lbl = document.createElement("label");
        lbl.className = "layer-toggle";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = read ? read() : checked as boolean;
        if (read) panelSyncs.push(() => { cb.checked = read(); });
        cb.addEventListener("change", () => onChange(cb.checked));
        lbl.appendChild(cb);
        if (swatch) {
            const sw = document.createElement("span");
            sw.className = "layer-swatch";
            sw.style.background = swatch;
            lbl.appendChild(sw);
        }
        lbl.appendChild(document.createTextNode(label));
        parent.appendChild(lbl);
        return cb;
    }

    /** A checkbox bound to one feature flag, re-synced when a step preset lands. */
    /** Features whose switching-on the narrative wants to hear about. */
    const onFeatureOnKeys = new Set<keyof Features>();

    /**
     * A named slider with a fixed-width readout: name, slider, value.
     *
     * The value sits AFTER the slider in a span of fixed width, so "50%" becoming
     * "100%" cannot change the label's width — which reflowed the row and moved
     * the slider under the pointer, the jitter Jake saw. Tabular digits so the
     * text does not wobble either.
     */
    /**
     * A slider, with the same rule as `checkbox`: a THUNK binds it to the
     * state and registers its own read-back (§31.20). A slider built from a
     * plain number is as stale after a reset as a box was.
     */
    function slider(
        parent: HTMLElement, name: string, title: string,
        range: { min: number; max: number; step: number },
        value: number | (() => number),
        format: (v: number) => string, onInput: (v: number) => void,
    ): HTMLLabelElement {
        const read = typeof value === "function" ? value : null;
        const at: number = read ? read() : value as number;
        const wrap = document.createElement("label");
        wrap.className = "band-setting";
        wrap.title = title;
        const nm = document.createElement("span");
        nm.textContent = name;
        const input = document.createElement("input");
        input.type = "range";
        input.min = String(range.min); input.max = String(range.max);
        input.step = String(range.step);
        input.value = String(at);
        input.style.width = "80px";
        const val = document.createElement("span");
        val.className = "slider-val";
        val.textContent = format(at);
        const set = (v: number) => {
            const c = Math.min(range.max, Math.max(range.min, v));
            // Back onto the step, or a wheel's worth of 0.02s drifts into
            // 0.30000000000000004 and the readout wobbles.
            const q = Math.round(c / range.step) * range.step;
            const r = Math.round(q * 1e6) / 1e6;
            input.value = String(r);
            val.textContent = format(r);
            onInput(r);
        };
        if (read) {
            panelSyncs.push(() => {
                const want = read();
                if (parseFloat(input.value) !== want) input.value = String(want);
                const text = format(want);
                if (val.textContent !== text) val.textContent = text;
            });
        }
        input.addEventListener("input", () => {
            const v = parseFloat(input.value);
            val.textContent = format(v);
            onInput(v);
        });
        // Scroll over a slider to nudge it. Jake: "allow scrolling on band and
        // opacity bars." Not passive, because the page must NOT scroll under
        // the pointer while the bar is taking the gesture.
        input.addEventListener("wheel", (e) => {
            const ev = e as WheelEvent;
            ev.preventDefault();
            const dir = ev.deltaY < 0 ? 1 : -1;
            set(parseFloat(input.value) + dir * range.step);
        }, { passive: false });
        wrap.append(nm, input, val);
        parent.appendChild(wrap);
        return wrap;
    }

    function featureToggle(
        parent: HTMLElement, key: keyof Features, label: string,
    ): HTMLInputElement {
        const cb = checkbox(parent, label, features[key], (v) => {
            const wasOn = features.penroseTiles;
            features[key] = v;
            if (key === "penroseTiles" && !wasOn && v) tilesOn?.();
            syncPanel();
            draw();
            if (v && onFeatureOnKeys.has(key)) {
                for (const listener of featureOnListeners) listener(key);
            }
        });
        featureBoxes.push({ key, cb });
        return cb;
    }


    /** Refreshes the viewport read-out. Set when the panel is built. */
    let viewStats: (() => void) | null = null;
    /** Runs when the tiles go from off to on. Set when the panel is built. */
    let tilesOn: (() => void) | null = null;

    /**
     * Controls that are not a plain feature checkbox but still have to follow
     * the state when something else writes it — a preset, a reset, an
     * attribute. Each pushes a closure that reads the state and writes itself.
     */
    const panelSyncs: (() => void)[] = [];

    function syncPanel() {
        for (const { key, cb } of featureBoxes) cb.checked = features[key];
        for (const sync of panelSyncs) sync();
        syncHosts();
        applyRowVisibility();
        viewStats?.();
    }

    /**
     * The host's own read-backs, alone. Called on a VIEW move as well as a
     * style write, because the patch a host is reporting is a fact about the
     * view while it follows the view — and zooming does not touch the style.
     * The rest of `syncPanel` is not called from there: a pan would be
     * re-reading every row's visibility sixty times a second for nothing.
     */
    function syncHosts() {
        for (const watch of styleWatchers) watch();
    }

    function buildLayerPanel() {
        // ── Gridline tiles: a filter on the tiling, P not G ────────────
        //
        // Which gridlines get dualized when `tile` is on. The grid itself draws
        // every family regardless; this row only decides which crossings become
        // tiles. Each family is all, none, or one line (the K number beside it);
        // the button in front reports the families as a whole — all, some or
        // none — and cycles them: all -> none, some -> all, none -> all. The
        // values are kept while the tiles are off, and none is not allowed when
        // they come back on: that is the one case where the row rewrites itself.
        const tilesRow = row(panelFor("ribbons"), "ribbons");
        // Not in P_ROWS: on the split it belongs to the LEFT panel with the
        // grid, which is where its inputs come from.

        const perFamily: { mode: HTMLSelectElement; n: HTMLInputElement }[] = [];
        const status = document.createElement("button");
        status.type = "button";
        status.className = "line-pick";
        status.style.width = "42px";
        status.title = "all, some or none of the families are dualized. Click to cycle: "
            + "all -> none, some -> all, none -> all.";

        /** all / some / none, read off the family modes. */
        const familyStatus = (): "all" | "some" | "none" => {
            const modes = perFamily.map((f) => f.mode.value);
            if (modes.every((m) => m === "all")) return "all";
            if (modes.every((m) => m === "none")) return "none";
            return "some";
        };
        /** Push one family's control into the set, which is what the tiles read. */
        const applyFamily = (j: number) => {
            const m = perFamily[j].mode.value;
            gammaSet.setFamilyEnabled(j, m !== "none");
            gammaSet.setFamilyLine(j, m === "one"
                ? parseInt(perFamily[j].n.value, 10) || 0 : null);
        };
        const setAll = (mode: "all" | "none") => {
            for (let j = 0; j < model.n; j++) {
                perFamily[j].mode.value = mode;
                applyFamily(j);
            }
        };
        const showStatus = () => { status.textContent = familyStatus(); };
        status.addEventListener("click", () => {
            setAll(familyStatus() === "all" ? "none" : "all");
            showStatus();
            draw();
        });
        tilesRow.appendChild(status);

        // Five families on one line, at the canvas width: no swatch — the two
        // fields wear the family's color instead, as a wash behind and a rule
        // around — and the fields are as narrow as their contents allow.
        for (let j = 0; j < model.n; j++) {
            const wrap = document.createElement("label");
            wrap.className = "layer-toggle ribbon-family";
            wrap.title = `Family ${j}: dualize all its lines, none, or the one numbered here.`;
            const color = COLORS[j % COLORS.length];
            const tint = (el: HTMLElement) => {
                el.style.background = lighten(color, 0.8);
                el.style.borderColor = color;
            };

            const mode = document.createElement("select");
            mode.className = "line-pick";
            mode.style.width = "48px";
            for (const v of ["all", "none", "one"]) {
                const o = document.createElement("option");
                o.value = v;
                o.textContent = v;
                mode.appendChild(o);
            }
            mode.value = "all";
            tint(mode);

            const nBox = document.createElement("input");
            nBox.type = "number";
            nBox.className = "line-pick";
            nBox.style.width = "34px";
            nBox.value = "0";
            nBox.title = "Which line, when the mode is `one`.";
            tint(nBox);

            perFamily.push({ mode, n: nBox });
            mode.addEventListener("change", () => { applyFamily(j); showStatus(); draw(); });
            nBox.addEventListener("input", () => {
                if (mode.value === "one") { applyFamily(j); draw(); }
            });

            wrap.appendChild(mode);
            wrap.appendChild(nBox);
            tilesRow.appendChild(wrap);
        }
        showStatus();

        // Tiles coming on with no family dualized would show nothing and say
        // nothing about why; that is the one transition that rewrites the row.
        tilesOn = () => {
            if (familyStatus() === "none") { setAll("all"); showStatus(); }
        };

        // ── View: the viewport itself, and what it is showing ─────────
        const viewRow = row(layerPanelDiv, "View");
        const axesLayer = stack.get("axes");
        if (axesLayer) {
            featureToggle(viewRow, "axes", "axes");
            featureToggle(viewRow, "center", "center").title = "Ring the origin.";
        }
        // And a way back TO the origin, beside the switch that rings it. Jake,
        // 2026-11-15: "In view, add a button next to the 'center' checkbox to
        // center the view."
        //
        // The pan only, at whatever scale you are at — which is what separates
        // it from double-clicking the canvas, and is the useful half: having
        // zoomed in and wandered, you want to come home without losing the
        // magnification. `notifyView` after both numbers, so a relayed canvas
        // (split, moiré) is told the whole move at once rather than being
        // handed one coordinate and the other later.
        // Off on a page that offers one button for a PAIR of canvases — see
        // `recenterButton` on the config, and moiré's bar.
        if (config.recenterButton !== false) {
            const recenter = document.createElement("button");
            recenter.type = "button";
            recenter.className = "ret-bump";
            recenter.textContent = "recenter";
            recenter.title = "Put the origin back in the middle. The pan only — the "
                + "scale stays where you have it. (Double-clicking the canvas resets "
                + "both.)";
            recenter.addEventListener("click", recenterView);
            viewRow.appendChild(recenter);
        }
        const stats = document.createElement("span");
        stats.className = "view-stats";
        viewRow.appendChild(stats);
        viewStats = () => {
            const vis = getVisibleRect();
            const m = gammaSet.getGeneration();
            stats.textContent = `×${scale.toFixed(0)} · `
                + `${(vis.xMax - vis.xMin).toFixed(1)}×${(vis.yMax - vis.yMin).toFixed(1)} `
                + `at (${viewX.toFixed(2)}, ${viewY.toFixed(2)})`
                + (m ? ` · λ = φ${superscript(m)}` : "");
        };
        viewStats();

        // ── Rendering: the correspondence, as a table ─────────────────
        //
        // Three columns, one per pairing, and three rows: the grid object, the
        // hover helper, the Penrose object. Read down a column and you have a
        // thing, its counterpart, and the helper that shows you one from the
        // other. Rendering only — none of it changes the tiling.
        const CORRESPONDENCE = [
            { grid: ["kRegions", "regions"], gridHover: "hoverRegion",
              pen: ["penroseVertices", "vertices"], penHover: "hoverVertex" },
            { grid: ["gridLines", "segments"], gridHover: "hoverSegment",
              pen: ["penroseEdges", "edges"], penHover: "hoverEdge" },
            { grid: ["intersectionDots", "intersections"], gridHover: "hoverCrossing",
              pen: ["penroseTiles", "faces"], penHover: "hoverFace" },
        ] as const;

        const corrRow = (
            label: string,
            pick: (c: typeof CORRESPONDENCE[number]) => readonly [keyof Features, string],
        ) => {
            const r = row(panelFor(label), label, "");
            for (const c of CORRESPONDENCE) {
                const cell = document.createElement("span");
                cell.className = "corr-cell";     // fixed width, so columns line up
                r.appendChild(cell);
                const [key, text] = pick(c);
                featureToggle(cell, key, text);
            }
        };

        // Ticking K-region tells the narrative, which may take you to the page it
        // is about. The view reports; it does not decide.
        onFeatureOnKeys.add("kRegions");

        // Each side gets its own hover row, under its own objects, and they are
        // DIFFERENT switches: the grid row takes a grid element and lights its
        // Penrose counterpart, the Penrose row takes a Penrose element and
        // lights the grid one. One screen in, the other out; nothing
        // synchronizes.
        corrRow("Pentagrid", (c) => c.grid);
        corrRow("Hover", (c) => [c.gridHover, "hover"] as const);
        // `objects`, not `Penrose`: a correspondence row is named by its
        // section heading rather than by a label of its own, and this one
        // moved to GENERAL at PLAN §27.4 step 3 — vertices, edges and faces
        // are read off K-tuples and hold at every class. Leaving the key as
        // "Penrose" would have put a row called Penrose under GENERAL, next
        // to a section still called Penrose.
        corrRow("objects", (c) => c.pen);
        corrRow("Penrose hover", (c) => [c.penHover, "hover"] as const);

        // K-labels belong with the regions rather than on their own row.
        // G only — the counterpart of Tile style. The Penrose dressings are on
        // that row, and "Penrose in front" has no control any more: it is
        // always in front.
        const extras = row(layerPanelDiv, "style");
        featureToggle(extras, "kLabels", "K-labels");
        featureToggle(extras, "ammannGrid", "ammann").title =
            "The Ammann quasilattice drawn ON the grid, in the family colors: the bars "
            + "as full lines rather than the per-tile chords the penrose-face switch "
            + "draws in red. A gridline family is evenly spaced and its bar family is "
            + "not — two gaps in the ratio φ, in Conway's musical sequence, and φ bars "
            + "to a gridline. Under the tiles, as a grid object should be.";
        slider(extras, "gridline width", "How thick the grid lines are drawn.",
            { min: 0.5, max: 4, step: 0.5 }, () => grid.gridLineWidth, (v) => v.toFixed(1),
            (v) => { grid.gridLineWidth = v; draw(); });

        // ── Penrose: the system, then the dressings over it ───────────
        {
            // The agnostic color systems, a fold with a line each. Jake,
            // 2026-11-21: "make dropdown system/kowalewski a fold. give it a
            // face checkmark, and a separate opacity box, 0 to 100. remove
            // from dropdown and put in next line under system. Do similar
            // with rhomb groups... That leaves thin and thick. do the same
            // with that."
            //
            // So the dropdown is gone and nothing is exclusive any more: each
            // system has a face of its own and an opacity of its own, and they
            // stack in SYSTEMS order. The summary names what is on and at what
            // strength, the way the dressing folds name their switches.
            //
            // It is `color`, not `system`, since PLAN §27.4 step 5. Jake:
            // *"Get rid of system as a classification"* and *"Kawalewsi and
            // bands can probably be generalised together... Just put them
            // together."* So the row holds the two agnostic systems and the
            // bands, which are a third way of coloring a bare tile and were a
            // row of their own; `rhomb groups` left for `for groups`, which
            // is where everything placed BY a group now lives. What is left
            // is not a classification of tiles — it is how a tile is painted
            // when nothing is placed on it, at any LI class.
            const sRow = row(panelFor("faces"), "faces", "");
            for (const kid of Array.from(sRow.children)) {
                if ((kid as HTMLElement).className === "panel-label") {
                    sRow.removeChild(kid);
                }
            }
            // Inline, like `edges` and `vertex` — Jake, 2026-12-15: *"Put
            // faces at same level as edges and vertex. (no indent)"* It was
            // a full-width row of its own among folds that flow together,
            // which reads as a level rather than as a sibling.
            sRow.classList.add("inline-fold");
            const sFold = document.createElement("details");
            sFold.className = "row-fold system-fold";
            const sHead = document.createElement("summary");
            sFold.appendChild(sHead);
            const sBody = document.createElement("div");
            sBody.className = "system-lines";
            sFold.appendChild(sBody);
            sRow.appendChild(sFold);
            // How the fill is shaded.
            // `height` folds the two things that shade a FACE -- the contour
            // lines and the Wieringa ramp -- and says which are running when it
            // is shut. The ramp lost its separate on/off switch: a strength of
            // zero is off, so the one number says both. Jake: "folded word
            // 'height' with 'isogloss' and 'shading' percent shown if not
            // false/0."
            // INTO `faces`, since PLAN §31. Jake, 2026-12-15: *"change name
            // to faces. inside this 'faces' fold put or move these folds:
            // Height, Bands, Thick and thin […] Kawalewsky."* It was a row of
            // its own called `face shade`, which named the ramp rather than
            // what the ramp is one of.
            const hFold = document.createElement("details");
            // `faces-fold`, not `dress-fold`: it is a LINE inside `faces`
            // now, not one of the dressing folds that flow together on one
            // row when shut — and a test enumerates those by class.
            hFold.className = "row-fold faces-fold";
            const hHead = document.createElement("summary");
            hFold.appendChild(hHead);
            const hBody = document.createElement("div");
            hBody.className = "dress-line";
            hFold.appendChild(hBody);
            sBody.appendChild(hFold);
            const hSync = () => {
                const on: string[] = [];
                if (!hFold.open) {
                    if (tileStyle.isogloss) on.push("isogloss");
                    if (tileStyle.ramp > 0) {
                        on.push(tileStyle.ramp >= 0.75 ? "full" : "light");
                    }
                }
                hHead.textContent = on.length ? `height · ${on.join(" ")}` : "height";
            };
            hFold.addEventListener("toggle", hSync);
            panelSyncs.push(hSync);

            const iso = checkbox(hBody, "isogloss", () => tileStyle.isogloss, (v) => {
                tileStyle.isogloss = v;
                syncPanel();
                draw();
            });
            iso.title = "Contour lines across each tile, perpendicular to its long diagonal.";
            // A DROPDOWN, not a slider — PLAN §31.23. Jake, 2026-12-17:
            // *"height only needs a shading switch, maybe a dropdown."* The
            // strength is still the number it always was — `ramp`, 0 for off,
            // which is why there is no separate switch — but a reader wants
            // the ramp on or off and occasionally gentle, not a hunt for 45%.
            // Three named stops, and a value from anywhere else (an
            // attribute, a link, a saved setup) is shown as the nearest.
            const RAMPS = [["off", 0], ["light", 0.5], ["full", 1]] as const;
            const shadePick = document.createElement("select");
            shadePick.className = "line-pick";
            shadePick.style.width = "74px";
            shadePick.title = "The Wieringa height ramp: lighter towards the top of the "
                + "patch, darker towards the bottom, each tile a gradient from its low "
                + "corner to its high. Over any color, bands included. off, light (half "
                + "strength) or full — and a strength from somewhere else reads as the "
                + "nearest of the three.";
            for (const [text] of RAMPS) {
                const o = document.createElement("option");
                o.value = text;
                o.textContent = text;
                shadePick.appendChild(o);
            }
            const shadeName = document.createElement("span");
            shadeName.className = "panel-group";
            shadeName.textContent = "shading";
            hBody.append(shadeName, shadePick);
            const nearestRamp = () => RAMPS.reduce((best, r) =>
                Math.abs(r[1] - tileStyle.ramp) < Math.abs(best[1] - tileStyle.ramp)
                    ? r : best, RAMPS[0])[0];
            shadePick.value = nearestRamp();
            shadePick.addEventListener("change", () => {
                tileStyle.ramp = (RAMPS.find((r) => r[0] === shadePick.value) ?? RAMPS[0])[1];
                syncPanel();
                draw();
            });
            panelSyncs.push(() => {
                const want = nearestRamp();
                if (shadePick.value !== want) shadePick.value = want;
            });
            hSync();
            // The general `opacity` slider is GONE — Jake, 2026-12-15:
            // *"Get rid of the general `opacity` slider."* Each system
            // carries its own, which is the question that was being asked
            // twice. The field stays, since attributes, links and presets
            // name it and the drawing still multiplies by it; what goes is
            // the control.

            sRow.title = "How a bare tile is painted, at every LI class — the palettes "
                + "are assignable, the distinction is the point. They are not "
                + "alternatives: each has its own face and its own opacity, and they "
                + "paint in the order listed, so two at half strength show where the "
                + "two classifications agree. The bands are the third, over both. "
                + "What is placed BY a rhomb group is in `for groups` instead.";

            /**
             * One system's line: its name, a face switch and an opacity.
             *
             * A function rather than the body of a loop since PLAN §27.4 step
             * 5, because the three lines no longer go in one row — the two
             * agnostic ones are GENERAL's `color` and `rhomb groups` is in
             * `for groups`, built further down. One builder, so a line reads
             * and syncs the same wherever it is.
             */
            const systemLine = (into: HTMLElement, sys: typeof SYSTEMS[number]) => {
                const line = document.createElement("div");
                line.className = "system-line";
                const nm = document.createElement("span");
                nm.className = "system-name";
                nm.textContent = sys.label;
                line.appendChild(nm);
                const faceKey = `${sys.key}Face` as const;
                const opKey = `${sys.key}Opacity` as const;
                const box = checkbox(line, "face", tileStyle[faceKey], (v) => {
                    tileStyle[faceKey] = v;
                    syncPanel();
                    draw();
                });
                box.title = `Paint every tile by ${sys.label}. Stacks with the `
                    + "others, at the opacity beside it.";
                const pct = percentBox(line, tileStyle[opKey],
                    `How strongly ${sys.label} is painted, 0 to 100. Scroll it.`,
                    (v) => { tileStyle[opKey] = v; syncPanel(); draw(); });
                // Thick and thin alone carry a MODE and their own edges —
                // §31.4. The other systems have one palette each and nothing
                // to choose between.
                if (sys.key === "type") {
                    const pick = document.createElement("select");
                    pick.className = "line-pick";
                    pick.style.width = "104px";
                    pick.title = "What thick and thin are painted. vanilla: the warm "
                        + "and cool pair. monochrome: white thicks, gray thins — the "
                        + "shapes alone. thin tint: white thicks with the thins "
                        + "keeping their color, so the thin rhombs are the only thing "
                        + "carrying one. All three follow light and dark.";
                    for (const v of ["vanilla", "monochrome", "thin tint"] as const) {
                        const o = document.createElement("option");
                        o.value = v;
                        o.textContent = v;
                        pick.appendChild(o);
                    }
                    pick.value = tileStyle.typeMode;
                    pick.addEventListener("change", () => {
                        tileStyle.typeMode = pick.value as TileStyle["typeMode"];
                        syncPanel();
                        draw();
                    });
                    line.appendChild(pick);
                    const own = checkbox(line, "own edges", tileStyle.typeEdges, (v) => {
                        tileStyle.typeEdges = v;
                        syncPanel();
                        draw();
                    });
                    own.title = "Outline each tile in a darker shade of its own fill, "
                        + "so the shapes read without the edge layer.";
                    panelSyncs.push(() => {
                        if (pick.value !== tileStyle.typeMode) pick.value = tileStyle.typeMode;
                        own.checked = tileStyle.typeEdges;
                    });
                }
                into.appendChild(line);
                panelSyncs.push(() => {
                    box.checked = tileStyle[faceKey];
                    const want = String(Math.round(tileStyle[opKey] * 100));
                    if (pct.value !== want) pct.value = want;
                });
                return line;
            };

            // ── The bands ─────────────────────────────────────────
            //
            // The ribbons were a `band` row of their own, a dress fold after
            // `misc`. Jake, 2026-12-11: *"Kawalewsi and bands can probably be
            // generalised together. the two dimensional colors of bands make
            // 10 colors that can be remapped. Just put them together."* So
            // they are a line here beside the other two, which is what they
            // always were: a way of painting a bare tile, over the faces and
            // under the outlines. Second, after `height` — Jake's order in
            // PLAN §31: *"Height, Bands, Thick and thin […] Kawalewsky."*
            //
            // At every n, like `thick/thin`. The drawing always worked off the
            // pentagrid — `pairColors` is built for every n — but until
            // 2026-11-21 the control sat in with the Penrose dressings, so a
            // heptagrid drew bands nobody could switch on. That gap is why
            // `families` existed as a face system: it was the only way to the
            // family coloring off the pentagrid. It is not, and `families` is
            // retired.
            //
            // The line keeps two SLIDERS where the others have a checkbox and
            // a box, because width is the switch: 0 is off, and above it the
            // number asks something the other systems have no analog for —
            // how much of the tile the ribbons cover, as against how strongly
            // they are painted.
            const bandLine = document.createElement("div");
            bandLine.className = "system-line";
            const bandName = document.createElement("span");
            bandName.className = "system-name";
            bandName.textContent = "bands";
            bandLine.appendChild(bandName);
            sBody.appendChild(bandLine);
            slider(bandLine, "width",
                "Width of each gridline's band across the tile, as a fraction of "
                + "the edge — and the switch for the bands themselves. 0 is none; "
                + "above it the families2 ribbons lie over every face and under "
                + "every outline, 100% covering the tile. At 100% the composite "
                + "square covers the tile and it reads as the two gridline colors "
                + "blended — which is what the `families` system used to be. A "
                + "2k-gon takes none: a stack has no one pair of families to color.",
                { min: 0, max: 1, step: 0.02 }, () => tileStyle.band,
                (v) => `${Math.round(v * 100)}%`,
                (v) => { tileStyle.band = v; syncPanel(); draw(); });
            slider(bandLine, "opacity",
                "How strongly the bands are painted, over whatever face is under "
                + "them. The width says how much of the tile they cover and this "
                + "says how much of it shows through — the two questions the one "
                + "number could not ask apart.",
                { min: 0, max: 1, step: 0.05 }, () => tileStyle.bandOpacity,
                (v) => `${Math.round(v * 100)}%`,
                (v) => { tileStyle.bandOpacity = v; syncPanel(); draw(); });


            for (const sys of SYSTEMS) {
                // `in` and `at`, not a second list.
                if (sys.in !== "color" || !systemHere(sys.at)) continue;
                systemLine(sBody, sys);
            }

            const sSync = () => {
                sRow.classList.toggle("fold-open", sFold.open);
                const on = SYSTEMS
                    .filter((x) => x.in === "color" && systemHere(x.at)
                                   && tileStyle[`${x.key}Face` as const])
                    .map((x) => `${x.label} ${Math.round(tileStyle[`${x.key}Opacity` as const] * 100)}%`);
                // The bands are the third coloring in the row, so they belong
                // in its summary on the same terms. Width is their switch.
                if (tileStyle.band > 0) {
                    on.push(`bands ${Math.round(tileStyle.band * 100)}%`);
                }
                sHead.textContent = sFold.open || !on.length
                    ? "faces" : `faces · ${on.join("  ")}`;
            };
            sFold.addEventListener("toggle", sSync);
            panelSyncs.push(sSync);
            sSync();


            // The dressings, each over the system rather than instead of it.
            //
            // Two rows, since penta has grown two dropdowns of its own: the
            // pentaplex line is that one decoration end to end — which P1,
            // what its boundary is, and how much of it to draw — and the
            // Folded rows, used by the bands and by every dressing below.
            const dressFold = (
                name: string, parts: () => string[],
            ): HTMLElement => {
                const outer = row(panelFor(name), name, "");
                for (const kid of Array.from(outer.children)) {
                    if ((kid as HTMLElement).className === "panel-label") {
                        outer.removeChild(kid);
                    }
                }
                // Shut, these four sit on one line together rather than
                // taking a row each — Jake: "is it possible to flow the
                // pentaplex, next rhomb, kites and misc on the same line
                // when collapsed." Open, the row takes its width back so
                // its controls lay out. The class is toggled rather than
                // left to `:has(details[open])`, so it is deterministic
                // and a test can read it.
                outer.classList.add("inline-fold");
                const fold = document.createElement("details");
                fold.className = "row-fold dress-fold";
                const head = document.createElement("summary");
                fold.appendChild(head);
                const body = document.createElement("div");
                body.className = "dress-line";
                fold.appendChild(body);
                outer.appendChild(fold);
                const sync = () => {
                    outer.classList.toggle("fold-open", fold.open);
                    const on = fold.open ? [] : parts();
                    head.textContent = on.length ? `${name} · ${on.join(" ")}` : name;
                };
                fold.addEventListener("toggle", sync);
                panelSyncs.push(sync);
                sync();
                return body;
            };

            /** Which of a set of dressings are on, by their labels. */
            const onOf = (...pairs: [keyof TileStyle, string][]) =>
                pairs.filter(([k]) => tileStyle[k]).map(([, label]) => label);

            /**
             * Which KP figure one dressing wears — PLAN §30.29. Jake,
             * 2026-12-23: *"Add dropdown in pentaplex: kp: crosscut(default),
             * amalgam, arrow-build."*
             *
             * The option text carries the `kp` itself — "kp cross-cut" — so
             * the picker names its own subject where a label would cost the
             * row a column, and a fold holding three other dropdowns still
             * reads. Only KP-read tiles answer to it.
             */
            /**
             * WHICH FIGURE a dressing wears — PLAN §32 phase 2. Jake,
             * 2026-12-23: *"the user will have the option of selecting it
             * immediately through the dressing's dropdown and seeing the
             * edited changes in real time."*
             *
             * The options are rebuilt on every panel sync, since the library
             * changes while the page is open: the designer saves a figure and
             * it is in this list on the next redraw, with nothing to refresh by
             * hand. HIDDEN while the only thing on offer is the coded figure,
             * so a dressing with no figures yet costs the panel nothing — it
             * appears when there is a choice to make.
             *
             * A name the library does not have is kept as an option of its own,
             * marked, rather than quietly reset: a link may name a figure this
             * browser has not imported (§32.5), and silently forgetting what was
             * asked for is worse than saying it is missing.
             */
            const figurePick = (into: HTMLElement, dressing: Dressing) => {
                const key = FIGURE_KEYS[dressing];
                const pick = document.createElement("select");
                pick.className = "line-pick";
                pick.style.width = "96px";
                pick.title = "Which FIGURE this dressing draws. built-in is the one in the "
                    + "code, and the default; the others come from the figure library — the "
                    + "ones that ship, then whatever has been designed into this browser's "
                    + "storage. A figure is geometry only: the colors stay this dressing's "
                    + "own. A name this browser does not have is shown as missing and the "
                    + "dressing draws its built-in until the figure is imported.";
                const sync = () => {
                    const want = String(tileStyle[key] ?? "");
                    const names = ["", ...listFigures(dressing).map((f) => f.name)];
                    if (want && !names.includes(want)) names.push(want);
                    const missing = missingFigure(dressing);
                    const text = (n: string) => (n === ""
                        ? "built-in" : n === missing ? `${n} (missing)` : n);
                    // Rebuilt only when it would differ, so the open dropdown
                    // is not yanked out from under a pointer on every redraw.
                    // Cleared through `children` rather than `firstChild`: the
                    // list is what both a real DOM and the test stub agree
                    // about, and `while (firstChild)` against the stub is a
                    // loop that never ends.
                    const was = Array.from(pick.children) as HTMLOptionElement[];
                    const had = was.length === names.length
                        && names.every((n, i) =>
                            was[i].value === n && was[i].textContent === text(n));
                    if (!had) {
                        for (const o of was) pick.removeChild(o);
                        for (const n of names) {
                            const o = document.createElement("option");
                            o.value = n;
                            o.textContent = text(n);
                            pick.appendChild(o);
                        }
                    }
                    pick.value = want;
                    // Hidden, not absent: the state is still there and still
                    // travels, and the control comes back the moment the
                    // dressing has a figure to offer.
                    pick.hidden = names.length < 2;
                };
                pick.addEventListener("change", () => {
                    (tileStyle as unknown as Record<string, string>)[key] = pick.value;
                    syncPanel();
                    draw();
                });
                into.appendChild(pick);
                panelSyncs.push(sync);
                sync();
                return pick;
            };

            const kpPick = (
                into: HTMLElement, read: () => string, write: (v: string) => void,
                build = false,
            ) => {
                const pick = document.createElement("select");
                pick.className = "line-pick";
                pick.style.width = build ? "116px" : "104px";
                pick.title = "Which figure this dressing gives a KP rhomb — the tiles the "
                    + "KP switch reads as T′ or t′, and nothing else. cross-cut: the rhomb "
                    + "cut on both diagonals with two opposite quarters taken from the "
                    + "other reading, which is the construction itself. amalgam: both "
                    + "readings at half strength, what the page drew before there was a "
                    + "decision to draw, kept as a candidate."
                    + (build
                        ? " arrow-build: the figure read off the ARROW WORD rather than "
                          + "off a reading — a union of two Pe1 on t′, a Pe3 cut to a "
                          + "sliver on T′, and the only one of the three that needs no "
                          + "reading at all."
                        : "");
                const opts: [string, string][] = [["crosscut", "kp cross-cut"],
                                                  ["amalgam", "kp amalgam"]];
                if (build) opts.push(["arrowbuild", "kp arrow-build"]);
                for (const [value, text] of opts) {
                    const o = document.createElement("option");
                    o.value = value;
                    o.textContent = text;
                    pick.appendChild(o);
                }
                pick.value = read();
                pick.addEventListener("change", () => {
                    write(pick.value);
                    syncPanel();
                    draw();
                });
                panelSyncs.push(() => { pick.value = read(); });
                into.appendChild(pick);
                return pick;
            };

            const dress = (
                parent: HTMLElement,
                key: "pentaFace" | "pentaEdge" | "nextgenFace" | "nextgenEdge"
                    | "nextPenta" | "kitesFace" | "kitesEdge" | "ammann"
                    | "curves",
                label: string, title: string,
            ) => {
                const cb = checkbox(parent, label, () => !!tileStyle[key], (v) => {
                    tileStyle[key] = v;
                    syncPanel();          // a shut fold names what is on
                    draw();
                });
                cb.title = title;
            };

            // ── misc, in GENERAL — PLAN §27.4 step 4 ──────────────
            //
            // Jake: "misc splits: ammann + face edges to GENERAL". What is
            // left of the row is two switches that hold at every LI class:
            //
            //   ammann      the bars come out STRAIGHT exactly when the
            //               tiling is Penrose, which is a thing to look at
            //               off the class, not a reason to hide the switch
            //   face edges  outlines a face from the tile layer; pure
            //               geometry, nothing read from an index
            //
            // `off Penrose` and `curves` left — the first to the head of the
            // Penrose section, the second to `edge style` beside the arrows
            // it belongs with.
            //
            // Built OUTSIDE the n = 5 block, which `face edges` had been
            // trapped inside: a heptagrid could not outline its faces though
            // nothing about that reads an index. `ammann` is still n = 5,
            // like the arrows dropdown in `edge style` — `rhombAmmann` works
            // off THICK_POINTS and a rhomb's thick/thin, which are pentagrid
            // facts. Agnostic means at any LI CLASS, not at any n.
            // `ammann` LEFT THIS ROW — §30.29. Jake, 2026-12-23: *"Move ammann
            // checkbox to penrose MLD set."* §27.4 step 4 filed it under
            // GENERAL because the bars exist at every LI class, which is true
            // of the bars and no longer true of the DRESSING: the chords are
            // placed off a tile's extreme corner, so off the class the figure
            // has to pick one of a tile's two readings — §27.1's own test for
            // which side of the panel a control belongs on. It is a fold of
            // its own in the Penrose section now.
            const mRow = dressFold("misc", () => onOf(["faceEdges", "face edges"]));
            const fe = checkbox(mRow, "face edges", () => tileStyle.faceEdges, (v) => {
                tileStyle.faceEdges = v;
                syncPanel();
                draw();
            });
            fe.title = "Outline each face from the tile layer, so the edges can be seen "
                + "with the edge layer off — which is what examining penta or kites wants.";

            // ── edges, in GENERAL — PLAN §27.4 step 7 ─────────────
            //
            // Jake: *"Circlular cut goes into the general edge section along
            // with bold. ... Make edges as agnostic as possible."* This is
            // that section. It is `outlines` from step 6 — the index filter,
            // its pool-ball coloring and the circular cut — with the two
            // switches `edge style` was holding that say nothing about
            // orientation:
            //
            //   bold   the tile edges as real lines rather than a hairline.
            //          A weight, at any n and any class.
            //   arcs   §27.1's own example: *"the arcs draw both; the arrows
            //          choose."* `rhombArcs` reads r.j, r.k and vertices 0
            //          and 2 — no index, no `lo`, no `extremeCorner` — so it
            //          needs no patch and works at any class and any n.
            //
            // §27.2 filed `arcs` under height/elevation on the premise that
            // they are index based. They are not, which §27.1 then said
            // outright, so they are here with the other edge treatments
            // instead — an edge decoration among edge decorations.
            //
            // Built OUTSIDE the n = 5 block because `bold` and `arcs` were:
            // the filter and the cut go in further down, at n = 5 only, for
            // the reason §27.5 records.
            const INDEXES = [1, 2, 3, 4, 5] as const;
            const outlineKey = (m: number) =>
                `outline${m}` as "outline1" | "outline2"
                    | "outline3" | "outline4" | "outline5";
            const eRow = dressFold("edges", () => [
                ...(tileStyle.boldEdges ? ["bold"] : []),
                ...(features.penroseDecor ? ["arcs"] : []),
                ...(model.n === 5
                    ? [...INDEXES.filter((m) => tileStyle[outlineKey(m)])
                        .map((m) => String(m)),
                        ...(tileStyle.outlinePairs ? ["pairs"] : []),
                        ...(tileStyle.outlineCut ? ["cut"] : [])]
                    : []),
            ]);
            const bold = checkbox(eRow, "bold", () => tileStyle.boldEdges, (v) => {
                tileStyle.boldEdges = v;
                syncPanel();          // a shut fold names what is on
                draw();
            });
            bold.title = "Draw the tile edges as real lines, dark and two wide, rather than a gray hairline.";
            featureToggle(eRow, "penroseDecor", "arcs");

            // penrose face line is every other dressing, in pairs.
            if (model.n === 5) {
                // One decoration end to end, folded away: seven controls is
                // the second-widest thing in the panel and most of it is set
                // once. Jake, 2026-10-23: "now a collapsable section. When
                // pentaplex section is collapsed, it just says pentaplex."
                //
                // The summary IS the row's label — it sits in the label column
                // at the left margin, like `face shade` above it, and the two
                // control lines start where every other row's controls do. The
                // first version kept an empty label span beside it, which
                // pushed the name a column to the right of every other name in
                // the panel. Jake: "move pentaplex to the left, the left
                // margin, under opacity."
                const pOuter = row(panelFor("pentaplex"), "pentaplex", "");
                for (const kid of Array.from(pOuter.children)) {
                    if ((kid as HTMLElement).className === "panel-label") {
                        pOuter.removeChild(kid);
                    }
                }
                pOuter.classList.add("inline-fold");
                const pFold = document.createElement("details");
                pFold.className = "row-fold penta-fold";
                const pHead = document.createElement("summary");
                pFold.appendChild(pHead);
                // Shut, it says which of the two halves are running. Jake:
                // "while Pentaplex is collapsed, show edge and/or face only
                // when set. Uncollapsed show all."
                const pSync = () => {
                    pOuter.classList.toggle("fold-open", pFold.open);
                    const on = pFold.open
                        ? []
                        : [["pentaEdge", "edge"], ["pentaFace", "face"]]
                            .filter(([k]) => tileStyle[k as keyof TileStyle])
                            .map(([, label]) => label);
                    pHead.textContent = on.length ? `pentaplex · ${on.join(" ")}` : "pentaplex";
                };
                pFold.addEventListener("toggle", pSync);
                panelSyncs.push(pSync);
                pSync();
                pOuter.appendChild(pFold);
                // Two lines beside the name, not one long one. Jake, 2026-10-23:
                // "Make it a little looser. space it out over two lines. And
                // nail the pentaplex text to the left side." He had already
                // marked where to break it — the double space in his own
                // listing, after `overlay` — so the figure and its boundary go
                // on the first line and what else to draw on the second.
                const pLines = document.createElement("div");
                pLines.className = "penta-lines";
                const pLine1 = document.createElement("div");
                pLine1.className = "penta-line";
                const pLine2 = document.createElement("div");
                pLine2.className = "penta-line";
                pLines.appendChild(pLine1);
                pLines.appendChild(pLine2);
                pFold.appendChild(pLines);
                const pRow = pLine1;
                /**
                 * A folded row of dressings: its name alone while open, its
                 * name plus whatever is switched ON while shut.
                 *
                 * Jake, 2026-10-28: "collapse next-rhomb. show edge and/or
                 * face only when set. Uncollapsed show all." A dressing row is
                 * mostly off, and a shut fold that says nothing about what is
                 * on makes you open all four to find the one you left running.
                 */
                // Three colorings, one set of pentagons: what changes is the
                // boundary between the colors. The face and edge switches are
                // shared, so the dropdown says WHICH and they say how much.
                const shape = document.createElement("select");
                shape.className = "line-pick";
                shape.style.width = "66px";
                shape.title = "penta: the straight-edged tiling. innie: every boundary bowed "
                    + "into a 72° arc of the pentagon's own radius, yellow convex to blue, "
                    + "blue convex to orange, orange convex to yellow — each pushing into the "
                    + "next. outie: the same cycle backwards. The face and edge switches "
                    + "beside this apply to all three.";
                for (const [value, text] of [["penta", "penta"], ["innie", "innie"],
                                             ["outie", "outie"]] as const) {
                    const o = document.createElement("option");
                    o.value = value;
                    o.textContent = text;
                    shape.appendChild(o);
                }
                shape.value = tileStyle.pentaShape;
                shape.addEventListener("change", () => {
                    tileStyle.pentaShape = shape.value as TileStyle["pentaShape"];
                    draw();
                });
                // appended below, after edge and face: Jake's order is
                // "[ ] edge, [ ] face, [penta], [circle], [X] overlay,
                // [ ] deflation, [standard/afterimage]".
                // And what the boundary IS, which is the same three-way choice
                // along one family: circles at weight cos 36°, bisectors at 1,
                // bend at the limit where the curve is its control polygon.
                const bound = document.createElement("select");
                bound.className = "line-pick";
                bound.style.width = "78px";
                bound.title = "What an innie or outie boundary is. circles: the pentagon's "
                    + "own 72° arc. bisectors: a conic tangent to the bisector of the blue "
                    + "wedge at each end, so the curves continue THROUGH a corner rather "
                    + "than meeting it — weight 1, the parabola. bend 36: no curve, two "
                    + "straight legs 36° off the chord, which are the arc's own tangents "
                    + "and so the same family at the far end of it. bend 18: the shallow "
                    + "one, the same reading of half the arc.";
                for (const [value, text] of [["circle", "circles"],
                                             ["bisector", "bisectors"],
                                             ["bend18", "bend 18"],
                                             ["bend36", "bend 36"]] as const) {
                    const o = document.createElement("option");
                    o.value = value;
                    o.textContent = text;
                    bound.appendChild(o);
                }
                bound.value = tileStyle.pentaBoundary;
                bound.addEventListener("change", () => {
                    tileStyle.pentaBoundary = bound.value as TileStyle["pentaBoundary"];
                    draw();
                });
                // Outline before face, the way they are read: the edge is the
                // figure and the face is how much of it is filled in.
                dress(pRow, "pentaEdge", "edge", "The P1 pentagons at the big-rhomb scale as "
                    + "OUTLINES and nothing else, so they can be laid over next-rhomb and "
                    + "the deflation still seen through them.");
                dress(pRow, "pentaFace", "face", "The same pentagons filled: blue ground, "
                    + "orange Pe1, yellow Pe3. With edge as well, filled and outlined.");
                pRow.appendChild(shape);
                pRow.appendChild(bound);
                // Where the figure LIES: over the patch, or set into each tile
                // — PLAN §5.6-a axis A, and a third value since §32.19. A
                // dropdown where there was a checkbox, because `overlap` is a
                // third answer to one question and not a modifier on a second.
                const over = document.createElement("select");
                over.className = "line-pick";
                over.style.width = "72px";
                over.title = "Where the figure LIES. overlay: the pentagons laid OVER the "
                    + "patch, each drawn once and unclipped, so a pentagon straddling a tile "
                    + "edge is one figure — what the pentaplex has always been, and what "
                    + "innie and outie need to interlock. overlap: the same, with every "
                    + "overlap of two pieces painted in the ground color, so BOTH outlines "
                    + "survive and the shared area reads as neither pentagon — which is also "
                    + "what stops an overlap coming out darker than either piece at a figure "
                    + "opacity below 100. inlay: the same pentagons clipped to the tile that "
                    + "proposes them, so nothing crosses an edge and every rhomb carries a "
                    + "self-contained figure. Measured: only the thick's yellow lies inside "
                    + "its own tile to begin with, and 61.7% of the pentagon area does.";
                for (const v of ["overlay", "overlap", "inlay"] as const) {
                    const o = document.createElement("option");
                    o.value = v;
                    o.textContent = v;
                    over.appendChild(o);
                }
                over.value = tileStyle.pentaPlacement;
                over.addEventListener("change", () => {
                    tileStyle.pentaPlacement = over.value as TileStyle["pentaPlacement"];
                    syncPanel();
                    draw();
                });
                pRow.appendChild(over);
                panelSyncs.push(() => { over.value = tileStyle.pentaPlacement; });
                // ── phase flip, a fold of its own ────────────────
                //
                // Jake, 2026-12-16: *"The pentaplex section should have a
                // phase-flip fold. checkbox: claim ground: choice decagon or
                // degagram."* Both of its controls are about one moment —
                // what the dressing does while a pentagon crosses a flip —
                // and neither is touched once set, which is what a fold is
                // for. Shut, it says which of the two are in force.
                const flipOuter = document.createElement("div");
                flipOuter.className = "penta-line inline-fold";
                const flipFold = document.createElement("details");
                flipFold.className = "row-fold dress-fold";
                const flipHead = document.createElement("summary");
                flipFold.appendChild(flipHead);
                const flipBody = document.createElement("div");
                flipBody.className = "dress-line";
                flipFold.appendChild(flipBody);
                flipOuter.appendChild(flipFold);

                // The ground, first: it is the one that changes the picture
                // when nothing is moving.
                const groundBox = checkbox(flipBody, "claim ground",
                    tileStyle.claimGround, (v) => {
                        tileStyle.claimGround = v;
                        syncPanel();
                        draw();
                    });
                groundBox.title = "Paint the 2k-gon the P1 blue — the same ground the "
                    + "pentagons stand on everywhere else — instead of leaving the page's "
                    + "own background showing through. A singularity is the one empty "
                    + "place in the picture, since its superposed rhombs are not drawn, "
                    + "so a pentagon crossing it travels over a hole without this. "
                    + "Needs the P1 face, which is what lays that blue on a tile.";

                const flipSync = () => {
                    flipOuter.classList.toggle("fold-open", flipFold.open);
                    groundBox.checked = tileStyle.claimGround;
                    // Shut, it names the two settings the way `singularities`
                    // names its speed: the shape has no off, so it always says
                    // which end of the knob it is at.
                    const on = flipFold.open ? [] : [
                        ...(tileStyle.claimGround ? ["ground"] : []),
                        // The midpoint shape is settled, not chosen (§31.22),
                        // so the fold names the one control it still has.
                        "18° decagon",
                    ];
                    flipHead.textContent = on.length
                        ? `phase flip · ${on.join(" ")}` : "phase flip";
                };
                flipFold.addEventListener("toggle", flipSync);
                panelSyncs.push(flipSync);
                flipSync();
                pLines.appendChild(flipOuter);

                                dress(pLine2, "nextPenta", "deflation", "penta one generation down: the P1 "
                    + "pentagons of the deflated tiling, at 1/φ, clipped to the tile they "
                    + "fall in — an inlay in its own right, and the next generation's own "
                    + "rhomb edges are not drawn.");
                // Three palettes, one dropdown — and TWO of them since §31.23,
                // the tile's own figure and the group's, so it is a builder.
                const palettePick = (
                    into: HTMLElement, read: () => TileStyle["p1Palette"],
                    write: (v: TileStyle["p1Palette"]) => void, title: string,
                ) => {
                    const pick = document.createElement("select");
                    pick.className = "line-pick";
                    pick.style.width = "92px";
                    pick.title = title;
                    for (const v of ["classic", "afterimage", "patriotic"] as const) {
                        const o = document.createElement("option");
                        o.value = v;
                        o.textContent = v;
                        pick.appendChild(o);
                    }
                    pick.value = read();
                    pick.addEventListener("change", () => {
                        write(pick.value as TileStyle["p1Palette"]);
                        syncPanel();
                        draw();
                    });
                    panelSyncs.push(() => {
                        if (pick.value !== read()) pick.value = read();
                    });
                    into.appendChild(pick);
                    return pick;
                };
                const after = document.createElement("select");
                after.className = "line-pick";
                after.style.width = "92px";
                after.title = "classic: the P1 palette — blue ground, orange Pe1, yellow "
                    + "Pe3, and the default. afterimage: its complement, pale — what the "
                    + "colors look like when you have stared at the pentagons and the faces "
                    + "go off. Computed from the palette, not listed beside it. patriotic: "
                    + "the flag — white Pe5 and white ground (the stars, boats and "
                    + "diamonds), blue Pe1, red Pe3, in Old Glory's own three.";
                for (const [value, text] of [["classic", "classic"],
                                             ["afterimage", "afterimage"],
                                             ["patriotic", "patriotic"]] as const) {
                    const o = document.createElement("option");
                    o.value = value;
                    o.textContent = text;
                    after.appendChild(o);
                }
                after.value = tileStyle.p1Palette;
                after.addEventListener("change", () => {
                    tileStyle.p1Palette = after.value as TileStyle["p1Palette"];
                    // `syncPanel` as well as `draw`, which every other picker
                    // on this row does: it is what runs `onStyleChange`, and a
                    // host drawing the same figures — the tile designer — was
                    // left in the old scheme until something else moved. Jake,
                    // 2026-12-23: *"If color in pentaplex fold changes from
                    // classic to afterimage, change should be immediate in
                    // editor."*
                    syncPanel();
                    draw();
                });
                panelSyncs.push(() => { after.value = tileStyle.p1Palette; });
                pLine2.appendChild(after);
                // ITS OWN OPACITY — Jake, 2026-12-17: *"add an opacity control
                // on each."* Over the top of the general one, so the figure
                // can be laid in faintly over a patch that is itself solid.
                kpPick(pLine2, () => tileStyle.pentaKp,
                       (v) => { tileStyle.pentaKp = v as TileStyle["pentaKp"]; }, true);
                figurePick(pLine2, "pentaplex");
                percentBox(pLine2, () => tileStyle.pentaOpacity,
                    "How strongly the pentaplex figure is painted, 0 to 100 — its "
                    + "ground, its pentagons and its outlines together, over whatever "
                    + "is coloring the tiles. Scroll it.",
                    (v) => { tileStyle.pentaOpacity = v; syncPanel(); draw(); },
                    "fig-box");

                // And the rest, a fold each. They used to be three groups on
                // one `penrose face` row, which Jake asked to be rid of: the
                // name said nothing the three group labels did not, and the
                // row was the widest thing in the panel.
                const nRow = dressFold("next-rhomb",
                    () => onOf(["nextgenEdge", "edge"], ["nextgenFace", "face"]));
                dress(nRow, "nextgenEdge", "edge", "The next generation's edges and nothing "
                    + "else, drawn over every face — so the deflation can be read through "
                    + "whatever is coloring the tiles.");
                dress(nRow, "nextgenFace", "face", "The deflation filled: thick gold and "
                    + "thin gray at 1/φ. With edge as well and the face edges off, the tile "
                    + "IS the next generation.");
                kpPick(nRow, () => tileStyle.nextgenKp,
                       (v) => { tileStyle.nextgenKp = v as TileStyle["nextgenKp"]; });
                figurePick(nRow, "nextgen");

                const kRow = dressFold("kites",
                    () => onOf(["kitesEdge", "edge"], ["kitesFace", "face"]));
                dress(kRow, "kitesEdge", "edge", "P2's edges and nothing else, over every "
                    + "face — the kite and dart boundaries read through the coloring.");
                dress(kRow, "kitesFace", "face", "P2 on the rhombs, filled: kites light, a "
                    + "dart in every thick.");
                kpPick(kRow, () => tileStyle.kitesKp,
                       (v) => { tileStyle.kitesKp = v as TileStyle["kitesKp"]; });
                figurePick(kRow, "kites");

                // THE AMMANN BARS, out of GENERAL's `misc` — §30.29. One
                // switch, so the fold is shut and says "ammann" either way;
                // it is here for the reason the other dressings are, which is
                // that off the class the chords are placed by a reading.
                const aRow = dressFold("ammann", () => onOf(["ammann", "on"]));
                dress(aRow, "ammann", "ammann", "Ammann bars: five families of lines parallel "
                    + "to the gridlines, spaced in Conway's musical sequence — the Fibonacci "
                    + "word, gaps of √5/2 and φ√5/2. Five chords a tile, one per family, and "
                    + "they come out straight exactly when the tiling is Penrose. Every LI "
                    + "class carries them; a superposed 2k-gon tile carries none. On a KP "
                    + "rhomb the chords are drawn to the cross-cut, with no picker of their "
                    + "own.");
                figurePick(aRow, "ammann");

                // ── The index filter, into GENERAL's `edges` ───────
                //
                // Jake, 2026-11-15: "add new fold: outlines... one checkbox for
                // each index. All off. Edges will only be drawn between indexes
                // that are turned on."
                //
                // The summary names the indexes that are up — "edges · 2 3" —
                // because that IS the setting, and six boxes shut would
                // otherwise say nothing about what is drawn.
                // 1 to 5, the way the marks number them: normalized, the
                // patch's lowest level IS 1, so there is no 0 to offer.
                //
                // Still inside the n = 5 block, which is the one thing step 6
                // left: the filter WOULD answer at any n, but five switches
                // reach five of a heptagrid's eight levels and how many to
                // offer is a design question — PLAN §27.5.
                // THE GROUPS, SEPARATED — Jake, 2026-12-17: *"edges. separate
                // related functions with light vertical bar. Like the 1 2 3 4 5
                // pair are related."* `bold` and `arcs` are how every edge is
                // drawn; the five indexes and `pairs` are WHICH edges and in
                // what color. One hairline says that, where a gap would read
                // as nothing.
                const groupBar = (into: HTMLElement) => {
                    const bar = document.createElement("span");
                    bar.className = "group-bar";
                    into.appendChild(bar);
                };
                groupBar(eRow);
                for (const m of INDEXES) {
                    const box = checkbox(eRow, String(m), () => tileStyle[outlineKey(m)], (v) => {
                        tileStyle[outlineKey(m)] = v;
                        syncPanel();
                        draw();
                    });
                    box.title = `Draw tile edges whose BOTH ends are at index ${m}`
                        + " or another switched-on index. Heavy and dark, in their own"
                        + " layer above the ordinary edges — the edge style, the arrows"
                        + " and the pseudo edges are not consulted either way."
                        + (m === 5
                            ? " This level only occurs off the Penrose class."
                            : "")
                        + " The number is the one the vertex marks show — 1 at the"
                        + " patch's lowest level — so a pair of switches draws the"
                        + " edges running between those two levels and nothing else.";
                    panelSyncs.push(() => { box.checked = tileStyle[outlineKey(m)]; });
                }

                // The pair colors — PLAN §22. Beside the index switches
                // because it is about the same edges, and after them because
                // it only means anything once some are lit.
                const pairBox = checkbox(eRow, "pairs", tileStyle.outlinePairs, (v) => {
                    tileStyle.outlinePairs = v;
                    syncPanel();
                    draw();
                });
                pairBox.title = "Color each outline by the two indexes its edge joins, in "
                    + "pool-ball colors: 12 yellow, 23 blue, 34 red, 45 purple. A rhomb "
                    + "edge always joins consecutive indexes, so there are four pairs and "
                    + "no 01. Light all five switches and the four come out at once — "
                    + "which is how 2–3 and 3–4 can be told apart, the two terrace "
                    + "families of §17.17. Off: the one heavy near-black.";
                panelSyncs.push(() => { pairBox.checked = tileStyle.outlinePairs; });
                groupBar(eRow);

                // How those edges are drawn — PLAN §11.16. On its own line
                // under the index switches, because it is about the treatment
                // and they are about which edges get it.
                // Its own class, not the systems fold's: `system-line` is what
                // a SYSTEM row is, and a test enumerates those to check the
                // fold offers thick/thin, rhomb groups and Kowalewski and
                // nothing else. Borrowing the look would have made this line a
                // fourth system.
                //
                // The box sits immediately before its name and the name is the
                // label — a separate "on" beside it said nothing the checkbox
                // did not. Jake: "circular-cut checkbox should be right before
                // the circular-cut text, on is redundant."
                const cutLine = document.createElement("div");
                cutLine.className = "cut-line";
                const cutBox = checkbox(cutLine, "circular cut", tileStyle.outlineCut, (v) => {
                    tileStyle.outlineCut = v;
                    syncPanel();
                    draw();
                });
                cutBox.title = "Draw the switched-on edges as circular cut lines "
                    + "instead of heavy lines: every edge is a unit chord of two "
                    + "decagon circles, one each side, and the shape between them "
                    + "is the edge. Figure 6 of the starfish / ivy-leaf / hexagon "
                    + "paper, fourth panel.";
                /**
                 * The band's width at its middle, signed and in tiling units.
                 *
                 * The radius is what the geometry uses and a bad thing to
                 * scroll: its whole positive-lens range is the top 4.8% of its
                 * travel. The width runs smoothly from a fat concave band,
                 * through 0 where the two circles are tangent, to a thin convex
                 * lens — and it is the thing you can see.
                 */
                const wBox = document.createElement("input");
                wBox.type = "number";
                wBox.className = "pct-box cut-box";
                wBox.min = CUT_WIDTH_MIN.toFixed(2);
                wBox.max = CUT_WIDTH_MAX.toFixed(2);
                wBox.step = "0.01";
                wBox.title = "The band's width at its middle, in tiling units. "
                    + "Negative is the concave band, 0 the pinch where an edge's "
                    + "two circles are tangent at the inscribed circle, positive "
                    + "the lens between them. At "
                    + `${CUT_WIDTH_LENS.toFixed(3)} the lens's tips reach the two `
                    + "vertices, which is the circumscribed circle; past that the "
                    + "crossings run outside the edge and the band is one piece "
                    + "again, fattening until the green closes over. Scroll it.";
                const showW = () => CUT_WIDTH_MIN > tileStyle.cutWidth
                    ? CUT_WIDTH_MIN.toFixed(2) : tileStyle.cutWidth.toFixed(2);
                wBox.value = showW();
                const setW = (v: number) => {
                    const c = Math.max(CUT_WIDTH_MIN, Math.min(CUT_WIDTH_MAX, v));
                    tileStyle.cutWidth = Math.round(c * 1000) / 1000;
                    wBox.value = showW();
                    syncPanel();
                    draw();
                };
                wBox.addEventListener("input", () => setW(Number(wBox.value) || 0));
                wBox.addEventListener("wheel", (e) => {
                    const ev = e as WheelEvent;
                    ev.preventDefault();
                    // Finer near the pinch, because that is where the picture
                    // changes fastest: the whole lens regime is 0.158 wide,
                    // and at one step per hundredth the far end would be six
                    // hundred notches away.
                    const w = tileStyle.cutWidth;
                    const step = Math.abs(w) < 0.25 ? 0.01 : 0.05;
                    setW(w + (ev.deltaY < 0 ? step : -step));
                }, { passive: false });
                cutLine.appendChild(wBox);

                // How it is painted. Jake, 2026-11-29: "dropdown for color and
                // checkboxes for fill and outline." The five are Figure 7's,
                // one per friend, sampled from the paper — so a page that
                // eventually draws all five has them already (§17.3).
                const cPick = document.createElement("select");
                cPick.className = "line-pick cut-pick";
                cPick.title = "Which of Figure 7's five colors the band is "
                    + "painted. Reitebuch draws his five linked tilings in "
                    + "these, one per friend.";
                for (const name of ["green", "indigo", "blue", "mint", "yellow"] as const) {
                    const o = document.createElement("option");
                    o.value = name;
                    o.textContent = name;
                    cPick.appendChild(o);
                }
                cPick.value = tileStyle.cutColor;
                cPick.addEventListener("change", () => {
                    tileStyle.cutColor = cPick.value as TileStyle["cutColor"];
                    draw();
                });
                cutLine.appendChild(cPick);

                const fillBox = checkbox(cutLine, "fill", tileStyle.cutFill, (v) => {
                    tileStyle.cutFill = v;
                    draw();
                });
                fillBox.title = "Paint the band. On by itself — the arcs off — is "
                    + "Figure 7's flat look, five colors and no outline.";
                const edgeBox = checkbox(cutLine, "outline", tileStyle.cutOutline, (v) => {
                    tileStyle.cutOutline = v;
                    draw();
                });
                edgeBox.title = "Stroke the two arcs that bound each band. On with "
                    + "the fill is Figure 6's fourth panel; on by itself is the "
                    + "skeleton, the cut lines with nothing between them.";

                eRow.appendChild(cutLine);

                // ── The five friends, one switch each ─────────────
                //
                // Figure 9, and Figure 8's ten pictures are two of these at a
                // time. PLAN §17.7.
                //
                // A ROW of their own since PLAN §27.4 step 6, where
                // `outlines` split along the seam §27.3 found in it. They had
                // ridden in that fold because they REUSE it — the same index
                // switches decide what each friend keeps and the same width
                // shapes every band — but reusing a control is not being one:
                // the filter and the cut hold at every LI class, and a friend
                // is a figure of Reitebuch's that only exists on the Penrose
                // class. Sharing machinery across the two sections is the
                // normal case, not an argument against the line.
                const fRow = dressFold("friends",
                    () => [...FRIEND_NAMES.filter((_, k) => friendOn(k)),
                        ...(tileStyle.friendWeave ? ["weave"] : [])]);
                const fLine = document.createElement("div");
                // Its own class, not `cut-line`: two tests walk for that one to
                // find the circular-cut controls, and a second element wearing
                // it quietly became the one they found.
                fLine.className = "friends-line";
                const fBoxes = friendKeys.map((fk, k) => {
                    // The color is the swatch, so the name and the curve on
                    // screen can be matched without a legend.
                    const b = checkbox(fLine, FRIEND_NAMES[k], tileStyle[fk], (v) => {
                        tileStyle[fk] = v;
                        syncPanel();
                        draw();
                    }, friendInk(k));
                    b.title = `Draw the ${FRIEND_NAMES[k]} — the friend whose index`
                        + ` window is ${k + 1}…${k + 4}, which is γ + c/5 for whichever`
                        + " c currently lands there. Which friend that is slides with"
                        + " Σγ, so the switch names the FIGURE and not the offset, and"
                        + " the color is Figure 7's own for it. Its outlines, reduced"
                        + " by the index switches above. Two of these on is one of"
                        + " Figure 8's ten pairs; all five is Figure 9.";
                    return b;
                });
                // And the weave, at the end of the same line: it is a property
                // of the five together, not of any one of them.
                const weaveBox = checkbox(fLine, "weave", tileStyle.friendWeave, (v) => {
                    tileStyle.friendWeave = v;
                    syncPanel();
                    draw();
                });
                weaveBox.title = "Fill the bands and settle every crossing by height — "
                    + "the paper's rule, linear interpolation of the vertex heights "
                    + "along each edge, so the strand that is higher there passes over. "
                    + "Off is Figure 9, outlines only, where nothing hides anything; on "
                    + "is Figure 10, and two friends at a time are Figure 8's links. "
                    + "Every crossing in the patch involves exactly two friends, which "
                    + "is why one comparison settles it. The height fold's shading "
                    + "slider paints the heights themselves onto the bands — hills "
                    + "and dales, each strand ramping from its 2 end to its 3 end.";
                // And which of the deca's TEN resolutions to draw. Two turns,
                // the way pieces have always been oriented in penrose-mosaic:
                // the half-turn, then the fifth, counterclockwise. §17.7.
                const dName = document.createElement("span");
                dName.className = "friends-name";
                dName.textContent = "deca";
                fLine.appendChild(dName);
                const fifthOf = () =>
                    ((Math.round(tileStyle.decaFifth) % 5) + 5) % 5;
                const endBtn = document.createElement("button");
                endBtn.type = "button";
                endBtn.className = "line-pick";
                endBtn.title = "Which end of the deca is up. The ten resolutions of "
                    + "the five-fold singularity are five turns with two ends each, "
                    + "and this is the half-turn — measured, it is also what one "
                    + "deflation does to the figure, so the two ends are a deflation "
                    + "apart. Click to flip.";
                const fifthBtn = document.createElement("button");
                fifthBtn.type = "button";
                fifthBtn.className = "line-pick";
                fifthBtn.style.width = "28px";
                fifthBtn.title = "Fifths of a turn COUNTERCLOCKWISE, 0 to 4. Up and 0 "
                    + "is the deca preset's own vector unturned; up and 2 is the one "
                    + "that matches Reitebuch's Figure 7. Click to advance.";
                const showDeca = () => {
                    endBtn.textContent = tileStyle.decaDown ? "down" : "up";
                    fifthBtn.textContent = String(fifthOf());
                };
                endBtn.addEventListener("click", () => {
                    tileStyle.decaDown = !tileStyle.decaDown;
                    syncPanel();
                    draw();
                });
                fifthBtn.addEventListener("click", () => {
                    tileStyle.decaFifth = (fifthOf() + 1) % 5;
                    syncPanel();
                    draw();
                });
                showDeca();
                fLine.appendChild(endBtn);
                fLine.appendChild(fifthBtn);

                // And which five inks they wear — §17.15.
                const pPick = document.createElement("select");
                pPick.className = "line-pick cut-pick";
                pPick.title = "Which five colors the friends wear. reitebuch is "
                    + "the paper's own, re-sampled from Figure 7. christmas and "
                    + "patriotic are Jake's; both contain white, which the weave "
                    + "outlines but Figure 9 — outlines alone — cannot show on a "
                    + "white page.";
                for (const name of ["reitebuch", "christmas", "patriotic"] as const) {
                    const o = document.createElement("option");
                    o.value = name;
                    o.textContent = name;
                    pPick.appendChild(o);
                }
                pPick.value = tileStyle.friendPalette;
                pPick.addEventListener("change", () => {
                    tileStyle.friendPalette =
                        pPick.value as TileStyle["friendPalette"];
                    syncPanel();
                    draw();
                });
                fLine.appendChild(pPick);
                fRow.appendChild(fLine);

                panelSyncs.push(() => {
                    fBoxes.forEach((b, k) => { b.checked = tileStyle[friendKeys[k]]; });
                    weaveBox.checked = tileStyle.friendWeave;
                    showDeca();
                    if (pPick.value !== tileStyle.friendPalette) {
                        pPick.value = tileStyle.friendPalette;
                    }
                    fBoxes.forEach((b, k) => {
                        const sw = b.parentElement?.querySelector(".layer-swatch");
                        if (sw) (sw as HTMLElement).style.background = friendInk(k);
                    });
                    cutBox.checked = tileStyle.outlineCut;
                    if (wBox.value !== showW()) wBox.value = showW();
                    if (cPick.value !== tileStyle.cutColor) cPick.value = tileStyle.cutColor;
                    fillBox.checked = tileStyle.cutFill;
                    edgeBox.checked = tileStyle.cutOutline;
                });

                // ── `off Penrose`, at the head of the section ──────
                //
                // PLAN §27.2 gives it a group of its own, before the first:
                // it is the LICENSE for everything below to be drawn off the
                // class, so it reads as a condition on the section rather
                // than as one more dressing. It was in `misc`, which is now
                // a GENERAL row and no place for the one switch whose whole
                // subject is what happens off Penrose.
                //
                // The row has no label of its own — the checkbox says the
                // name, and the heading above it says the rest.
                const offRow = row(panelFor("off Penrose"), "off Penrose", "");
                const offP = checkbox(offRow, "off Penrose", () => tileStyle.offPenrose, (v) => {
                    tileStyle.offPenrose = v;
                    syncPanel();
                    draw();
                });
                offP.title = "Draw the index-placed dressings — arrows, curves, penta, next-gen, "
                    + "kites — off a Penrose patch too: the tiles touching the top or bottom index "
                    + "level get theirs, and the middle ones, which could go either way, get both "
                    + "readings at half strength. That doubled reading is the AMALGAM; `KP` beside "
                    + "this decides it instead.";

                // KP, beside it — PLAN §30.24. Jake, 2026-12-22: *"Off
                // penrose. Put a switch in next to it for KP."* The amalgam
                // is a confession, not a picture; this runs the arrow CSP
                // over the patch and draws what it decides.
                const kpBox = checkbox(offRow, "KP", () => tileStyle.kp, (v) => {
                    tileStyle.kp = v;
                    if (v) setFeatures({ penroseTiles: true }, { merge: true });
                    syncPanel();
                    draw();
                });
                // The subtype pickers are NOT here. §30.28 put one dropdown
                // beside this switch, over every dressing at once; §30.29 gave
                // each dressing its own, in its own fold, because the
                // candidates are a research question and comparing two of them
                // means setting them differently — Jake: *"Add dropdown in
                // pentaplex ... Add same to kites. Add same to curve."*

                kpBox.title = "Resolve the patch with the KP rhombs: run the arrow rule as a "
                    + "constraint problem over every tile in view — the same solver the KP "
                    + "rhombs page uses — and draw what it decides instead of the amalgam. "
                    + "The tiles it reads as Penrose go solid; the ones it reads as T′ or t′ "
                    + "get their own arrow word, which no single reading can express, and their faces "
                    + "the figure the subtype beside this asks for. It needs "
                    + "five index levels to have anything to decide, and off the class a patch "
                    + "too small to show the fifth level cannot be arrowed at all (PLAN "
                    + "§30.23) — there it leaves the amalgam alone.";

                // The two that are placed by the GROUPS rather than by one tile.
                // Only when the system IS rhomb groups: every control in it
                // is about the groups, and with the tiles colored by type or
                // by Kowalewski there are no groups on screen to decorate.
                // Jake: "show for groups only when system rhomb-groups is
                // selected." Folded like the four above it, and flowing with
                // them.
                // Always shown. Jake, 2026-11-15: "Always show for-groups fold.
                // It is independant of system." It was hidden unless the system
                // was rhomb groups — on the reasoning that the dressings are
                // ABOUT groups — but they are not the same question: the system
                // says how a bare tile is colored, and these draw the group
                // figure over it whatever the tiles underneath are doing. Shut
                // it is one word, so showing it always costs nothing.
                const gRow = dressFold("for groups", () => [
                    // The coloring first, named the way `color` names its own
                    // lines — it is the same kind of switch and came from the
                    // same list.
                    ...(tileStyle.groupsFace
                        ? [`rhomb groups ${Math.round(tileStyle.groupsOpacity * 100)}%`]
                        : []),
                    ...onOf(["groupInlayFace", "inlay face"],
                            ["groupInlayEdge", "inlay edge"],
                            ["starsFace", "stars face"],
                            ["starsEdge", "stars edge"],
                            ["groupPentaFace", "penta face"],
                            ["groupPentaEdge", "penta edge"],
                            ["bigRhombsFace", "big face"],
                            ["bigRhombsGrid", "big edge"]),
                ]);

                // The rhomb groups' own coloring — the `groups` member of
                // SYSTEMS, which left `color` at PLAN §27.4 step 5 because
                // `groupOf` runs through `findClusters` and that needs the
                // class. It leads the row rather than sitting in it: every
                // fold below decorates the groups this fill shows you.
                const groupSys = SYSTEMS.find((x) => x.key === "groups")!;
                systemLine(gRow, groupSys);

                /**
                 * Two sub-folds, both about the SAME generation — PLAN §11.17.
                 *
                 * Jake, 2026-11-30: *"Organize the for-groups into two folds:
                 * pentaplex and big-rhombs."* They belong together because they
                 * are two readings of one thing: `big-rhombs` draws the
                 * inflation's tiles and `pentaplex` draws the inlay inside
                 * them. Before this the row held the group P1 — the same figure
                 * two inflations up — which agreed with neither.
                 */
                const subFold = (name: string, title: string) => {
                    const det = document.createElement("details");
                    det.className = "row-fold group-fold";
                    const sum = document.createElement("summary");
                    sum.textContent = name;
                    sum.title = title;
                    det.appendChild(sum);
                    const body = document.createElement("div");
                    body.className = "panel-row";
                    det.appendChild(body);
                    gRow.appendChild(det);
                    return body;
                };

                // ── This generation's figures ─────────────────────
                //
                // Both hung under the `groups` system line until PLAN §27.4
                // step 5, for the reason they still belong beside it: they
                // are the rhomb groups read as shapes instead of as a fill.
                // With the system line here, they come with it.
                //
                // `inlay`, not `pentaplex`: this row already has a fold by
                // that name for the generation ABOVE, and two folds called
                // pentaplex in one row is not a thing a row can have. The
                // names now say which generation each is — PLAN §11.17/§11.18.
                const giRow = subFold("inlay",
                    "The pentaplex figure each rhomb group carries — the "
                    + "star's, the boat's, the diamond's. Clipped to the GROUP, so "
                    + "the pentagons inside one join up and only its own boundary "
                    + "cuts them; the ordinary penta inlay cuts at every tile edge "
                    + "instead. Silent where the groups are undefined.");
                const giF = checkbox(giRow, "face", tileStyle.groupInlayFace, (v) => {
                    tileStyle.groupInlayFace = v;
                    syncPanel();
                    draw();
                });
                giF.title = "Fill each group's figure: yellow Pe3 and orange Pe1, "
                    + "whole across the tile edges inside the group.";
                const giE = checkbox(giRow, "edge", tileStyle.groupInlayEdge, (v) => {
                    tileStyle.groupInlayEdge = v;
                    syncPanel();
                    draw();
                });
                giE.title = "The same figures as outlines and nothing else.";

                // And the STARS, beside it — PLAN §21. Jake, 2026-12-08:
                // "it's own entry in system: Stars."
                const stRow = subFold("stars",
                    "Every P1 star, boat and diamond completed to five "
                    + "points. They are St5, St3 and St1 — one figure with five, "
                    + "three and one point — so each is drawn as the whole star "
                    + "it belongs to, about its own center. No pentagons. The "
                    + "completed points reach into whatever is next door, so the "
                    + "stars overlap. Penrose class 0 only.");
                const stF = checkbox(stRow, "face", tileStyle.starsFace, (v) => {
                    tileStyle.starsFace = v;
                    syncPanel();
                    draw();
                });
                stF.title = "Fill each star in the P1 ground — the color a star, "
                    + "a boat and a diamond are painted in, and it follows the P1 "
                    + "palette. They overlap; the tile opacity is what lets you "
                    + "see through the pile.";
                const stE = checkbox(stRow, "edge", tileStyle.starsEdge, (v) => {
                    tileStyle.starsEdge = v;
                    syncPanel();
                    draw();
                });
                stE.title = "The same stars as outlines, in the pentaplex "
                    + "black rather than the group's color — which is where "
                    + "the overlapping reads.";

                // ── And the generation ABOVE ──────────────────────
                const gpRow = subFold("pentaplex",
                    "The pentaplex of the generation ABOVE, in register — every "
                    + "rhomb group of this tiling holds one of its stars, because a "
                    + "group's center is a vertex up there.");
                const gpF = checkbox(gpRow, "face", tileStyle.groupPentaFace, (v) => {
                    tileStyle.groupPentaFace = v;
                    syncPanel();
                    draw();
                });
                gpF.title = "Fill the group pentaplex: yellow Pe3 and orange Pe1 at the "
                    + "inflated scale, laid over whatever is coloring the tiles.";
                const gpE = checkbox(gpRow, "edge", tileStyle.groupPentaEdge, (v) => {
                    tileStyle.groupPentaEdge = v;
                    syncPanel();
                    draw();
                });
                gpE.title = "The group pentaplex as outlines and nothing else, so it can "
                    + "be read over a colored patch.";
                // ITS OWN PALETTE AND ITS OWN OPACITY — §31.23. The two
                // figures are one inflation apart and are read against each
                // other, which is the whole reason for drawing both; sharing
                // one palette made that comparison a matter of alpha.
                palettePick(gpRow, () => tileStyle.groupPalette,
                    (v) => { tileStyle.groupPalette = v; },
                    "The GROUP pentaplex's own palette, apart from the tile figure's "
                    + "above: classic, afterimage or patriotic. Set them differently and "
                    + "the two generations can be told apart by color rather than by "
                    + "which is fainter.");
                percentBox(gpRow, () => tileStyle.groupPentaOpacity,
                    "How strongly the GROUP pentaplex is painted, 0 to 100 — over "
                    + "whatever is coloring the tiles, and apart from the tile figure's "
                    + "own opacity. Scroll it.",
                    (v) => { tileStyle.groupPentaOpacity = v; syncPanel(); draw(); },
                    "fig-box");

                const bRow = subFold("big-rhombs",
                    "The generation ABOVE as tiles: the inflation "
                    + "gamma' = gamma(j-1) + gamma(j+1) at lambda times phi. Not "
                    + "penrose-mosaic's big rhombs, which are two inflations up.");
                const bigF = checkbox(bRow, "face", tileStyle.bigRhombsFace, (v) => {
                    tileStyle.bigRhombsFace = v;
                    syncPanel();
                    draw();
                });
                bigF.title = "The generation above, washed in: thick and thin at a sixth "
                    + "strength. next-gen read the other way.";
                const bigG = checkbox(bRow, "edge", tileStyle.bigRhombsGrid, (v) => {
                    tileStyle.bigRhombsGrid = v;
                    syncPanel();
                    draw();
                });
                bigG.title = "The same generation above as OUTLINES — the inflated "
                    + "tiling's edges over the patch, and nothing else.";
                panelSyncs.push(() => {
                    giF.checked = tileStyle.groupInlayFace;
                    giE.checked = tileStyle.groupInlayEdge;
                    stF.checked = tileStyle.starsFace;
                    stE.checked = tileStyle.starsEdge;
                    gpF.checked = tileStyle.groupPentaFace;
                    gpE.checked = tileStyle.groupPentaEdge;
                    bigF.checked = tileStyle.bigRhombsFace;
                    bigG.checked = tileStyle.bigRhombsGrid;
                });
            }

            // ── orientation — the MLD half of `edge style` ─────────
            //
            // What is left once `bold` and `arcs` have gone to GENERAL's
            // `edges`: the three readings of the AR-pattern, which are the
            // things that CHOOSE. §27.1: *"the arcs draw both; the arrows
            // choose."* `extremeCorner` picks which of v0 and v2 is at a
            // patch extreme, and on the class every tile has exactly one.
            //
            // §27.5 notes these will move again — to GENERAL, once Jake's
            // arrow tiles for the LI phase flips and the W/X/Y/Z/M vertex
            // types exist, since those generalize by NOT picking. Worth
            // knowing before investing in the placement.
            // LABELED `AR Orientation`, keyed `orientation` — PLAN §31.11. Jake,
            // 2026-12-15: *"I'm looking for the PENROSE edge treatments. The
            // arrows and arcs. Can't find them on the panels."* They were
            // both there; the word was not. A row whose label column reads
            // `orientation` over an unlabeled dropdown reading `none` names
            // neither the arrows nor the curves inside it, and a panel row's
            // label is the only thing a reader can search. Jake named it:
            // *"It should say AR Orientation for the arrow rhomb concept."*
            // The KEY stays `orientation` — every `exposeRows` list, test and
            // PLAN section addresses it by that, and the two are separable by
            // design.
            const edgeRow = row(panelFor("orientation"), "orientation",
                                "AR Orientation");
            if (model.n === 5) {
                // One dropdown, not a checkbox plus a modifier: "none" is the
                // layer off, and the other three are the three ways to draw the
                // same AR-pattern. The feature flag is still what the layer
                // reads, so a page or an attribute can turn arrows on without
                // knowing which drawing it will get.
                const arrows = document.createElement("select");
                arrows.className = "line-pick";
                arrows.style.width = "104px";
                arrows.title = "The AR-pattern's edge markings. arrows: Penrose's chevrons at "
                    + "the midpoints, one for a single and two for a double. colored arrows: "
                    + "de Bruijn's, solid along the edge from dot to dot — green doubles, red "
                    + "singles. dots: his figure 3, a dot beside each vertex a green arrow "
                    + "points into and nothing else — an ambiguous tile gets both pairs.";
                for (const [value, text] of [["none", "none"], ["plain", "arrows"],
                                             ["colored", "colored arrows"],
                                             ["dots", "dots"]] as const) {
                    const o = document.createElement("option");
                    o.value = value;
                    o.textContent = text;
                    arrows.appendChild(o);
                }
                const syncArrows = () => {
                    arrows.value = features.arrows ? tileStyle.arrowStyle : "none";
                };
                syncArrows();
                arrows.addEventListener("change", () => {
                    const v = arrows.value;
                    if (v === "none") {
                        setFeatures({ arrows: false }, { merge: true });
                    } else {
                        tileStyle.arrowStyle = v as TileStyle["arrowStyle"];
                        setFeatures({ arrows: true }, { merge: true });
                    }
                    draw();
                });
                edgeRow.appendChild(arrows);
                panelSyncs.push(syncArrows);

                // And the dots on their own switch, beside the dropdown — the
                // dropdown picks ONE rendering, and the dots answer a
                // different question from the arrows. §17.16.
                const dotsBox = checkbox(edgeRow, "dots", tileStyle.arrowDots, (v) => {
                    tileStyle.arrowDots = v;
                    syncPanel();
                    draw();
                });
                dotsBox.title = "De Bruijn's dots, independently of the arrows: one "
                    + "beside each vertex an arrow points into. ONE dot is a true AR "
                    + "tile — its reading is forced; TWO means the tile is ambiguous "
                    + "and both readings are drawn at half strength. On the Penrose "
                    + "class every tile has one. Off it most have two — 190 of 243 at "
                    + "Σγ = ½ — so the dots say which tiles had a choice while the "
                    + "arrows say what they chose.";
                panelSyncs.push(() => { dotsBox.checked = tileStyle.arrowDots; });

                // The CURVES used to be the fourth control on this row —
                // they came from `misc` at PLAN §27.4 step 4, beside the
                // arrows and the dots, all three being readings of the same
                // AR-pattern. §30.29 gave them a fold of their own, below:
                // they grew a KP picker and a ground switch, and three
                // controls is a fold wherever else they appear in this panel.
            }

            // ── curves, a fold of their own — §30.29 ──────────────
            //
            // Jake, 2026-12-23: *"add option to curve (make it a fold) to make
            // the white transparent, and make it a default."*
            if (model.n === 5) {
                const cRow = dressFold("curves", () => [
                    ...(tileStyle.curves ? ["on"] : []),
                    // Named only when it is NOT the default, the way the other
                    // folds name what is switched away from quiet.
                    ...(tileStyle.curveClear ? [] : ["white"]),
                ]);
                dress(cRow, "curves", "curves", "The matching curves as filled regions, "
                    + "dark at the arrow corner.");
                kpPick(cRow, () => tileStyle.curveKp,
                       (v) => { tileStyle.curveKp = v as TileStyle["curveKp"]; });
                figurePick(cRow, "curves");
                const whiteBox = checkbox(cRow, "clear white",
                    () => tileStyle.curveClear, (v) => {
                        tileStyle.curveClear = v;
                        syncPanel();
                        draw();
                    });
                whiteBox.title = "Leave the curves' near-white ground UNPAINTED, so what is "
                    + "under the figure shows through — the height ramp, the face colors, "
                    + "the group inks, another dressing. On by default: the figure is the "
                    + "two sectors, and the white was the paper they were printed on. Off, "
                    + "every tile is floored in #f2f2f2 first, as it was before §30.29.";
            }

            // The superposed tiles inside a 2k-gon: its own row, since a
            // singularity is its own subject.
            // A FOLD, and inline with the rest — Jake, 2026-12-15:
            // *"singularities, at the same level is also a fold."*
            const singRow = dressFold("singularities",
                () => [
                    ...(features.pseudoEdges ? ["pseudo"] : []),
                    ...(tileStyle.bgTint > 0
                        ? [`tint ${Math.round(tileStyle.bgTint * 100)}%`] : []),
                    // The animation is a fold of its own inside this one
                    // (§31.19), and it names its own state; shut, this says
                    // only that there is one running.
                    ...(tileStyle.flipOn ? ["animated"] : []),
                ]);
            featureToggle(singRow, "pseudoEdges", "pseudo edges");
            // The 2k-gon's own background — §31.3. A scrollable box like
            // the speed beside it, 0 to 100, and 0 is off: *"defaulted to
            // off (0) meaning no tint to max (100%)."*
            const tintBox = document.createElement("input");
            tintBox.type = "number";
            tintBox.className = "pct-box ms-box";
            tintBox.min = "0"; tintBox.max = "100"; tintBox.step = "5";
            tintBox.value = String(Math.round(tileStyle.bgTint * 100));
            tintBox.title = "How strongly the 2k-gon's own background is painted, "
                + "0 to 100. The ink is the shape's — pink for the thick hexagon, "
                + "green for the thin, lavender for the octagon and the decagon — "
                + "and this says how much of it to lay down. 0 leaves the outline "
                + "and whatever is inside it. Scroll it.";
            const setTint = (v: number) => {
                const c = Math.min(100, Math.max(0, Math.round(v / 5) * 5));
                tintBox.value = String(c);
                tileStyle.bgTint = c / 100;
                syncPanel();
                draw();
            };
            tintBox.addEventListener("input", () => setTint(Number(tintBox.value) || 0));
            tintBox.addEventListener("wheel", (e) => {
                const ev = e as WheelEvent;
                ev.preventDefault();
                setTint((Number(tintBox.value) || 0) + (ev.deltaY < 0 ? 5 : -5));
            }, { passive: false });
            const tintName = document.createElement("span");
            tintName.className = "panel-group";
            tintName.textContent = "bg-tint";
            singRow.append(tintName, tintBox);

            // ── animation, a fold of its own ─────────────────────
            //
            // Jake, 2026-12-17: *"In singularity show an animation fold with
            // a checkmark(on/off kill switch default off) and the speeds
            // scrollable 10ms,30ms,100ms, 300ms, 1s, 3s,10s. default 300ms."*
            //
            // §30.3 said the speed was the only control a singularity gets —
            // *"The only control on the GENERAL singularites for is their
            // animation speed"* — and that still holds: the switch is not a
            // second control of the figure, it is whether the figure MOVES.
            const animOuter = document.createElement("div");
            animOuter.className = "panel-row inline-fold";
            const animFold = document.createElement("details");
            animFold.className = "row-fold dress-fold";
            const animHead = document.createElement("summary");
            animFold.appendChild(animHead);
            const animBody = document.createElement("div");
            animBody.className = "dress-line";
            animFold.appendChild(animBody);
            animOuter.appendChild(animFold);

            const animBox = checkbox(animBody, "on", tileStyle.flipOn, (v) => {
                tileStyle.flipOn = v;
                // SWITCHING IT OFF IS THE CANCEL — §31.19. A walk in flight
                // is dropped where it stands and the true γ drawn, so the
                // kill switch kills what is already running and not merely
                // what would run next.
                if (!v) flipCancel();
                syncPanel();
                draw();
            });
            animBox.title = "Play a γ move as a transition: every fault it crosses in "
                + "sequence, with the dials refused until the picture catches up. Off, "
                + "a move lands where it lands and draws once — and turning it off "
                + "while one is playing stops that one too.";

            // THE SEVEN STEPS, not a free number — Jake's own ladder. Each is
            // about three times the last, which is how a duration reads: the
            // difference between 300 ms and 1 s is a difference, where the
            // difference between 300 and 350 is nothing.
            // 0 is a speed: "instant" — the transition happens and the
            // picture never lags γ. It is where the busy chip's first press
            // puts you (§30.16), so it has to be a place the ladder can be.
            const MS_STEPS = [0, 10, 30, 100, 300, 1000, 3000, 10000] as const;
            const msLabel = (v: number) =>
                (v === 0 ? "instant" : v >= 1000 ? `${v / 1000}s` : `${v}ms`);
            const msBox = document.createElement("input");
            // TEXT, not a number box: the ladder's top three read in seconds
            // and `1s` is not a number. Read-only, so the only ways to change
            // it are the two that step the ladder.
            msBox.type = "text";
            msBox.readOnly = true;
            msBox.className = "pct-box ms-box";
            msBox.value = msLabel(tileStyle.flipMs);
            msBox.title = "How long one phase-flip transition takes: 10ms, 30ms, 100ms, "
                + "300ms, 1s, 3s, 10s. Scroll it, or click to step up. A long move "
                + "crosses many faults and pays this for each of them, so the slow end "
                + "is for watching one fault rather than a journey.";
            const stepMs = (by: number) => {
                const at = MS_STEPS.findIndex((v) => v >= tileStyle.flipMs);
                const i = Math.min(MS_STEPS.length - 1,
                                   Math.max(0, (at < 0 ? MS_STEPS.length - 1 : at) + by));
                tileStyle.flipMs = MS_STEPS[i];
                msBox.value = msLabel(tileStyle.flipMs);
                syncPanel();
                draw();
            };
            msBox.addEventListener("wheel", (e) => {
                const ev = e as WheelEvent;
                ev.preventDefault();
                stepMs(ev.deltaY < 0 ? 1 : -1);
            }, { passive: false });
            msBox.addEventListener("click", () => stepMs(1));
            const msName = document.createElement("span");
            msName.className = "panel-group";
            msName.textContent = "speed";
            animBody.append(msName, msBox);

            const animSync = () => {
                animOuter.classList.toggle("fold-open", animFold.open);
                animBox.checked = tileStyle.flipOn;
                const want = msLabel(tileStyle.flipMs);
                if (msBox.value !== want) msBox.value = want;
                const on = animFold.open ? []
                    : [tileStyle.flipOn ? msLabel(tileStyle.flipMs) : "off"];
                animHead.textContent = `animation · ${on.join(" ")}`;
                if (animFold.open) animHead.textContent = "animation";
            };
            animFold.addEventListener("toggle", animSync);
            panelSyncs.push(animSync);
            animSync();
            // Inside `singularities`, which is where a phase flip lives.
            singRow.appendChild(animOuter);
            panelSyncs.push(() => {
                const tw = String(Math.round(tileStyle.bgTint * 100));
                if (tintBox.value !== tw) tintBox.value = tw;
            });
        }

        // ── Tile vertex ───────────────────────────────────────────────
        {
            // A FOLD, like the dressings — Jake, 2026-12-11: *"We need a
            // vertex fold where vertex style is. First dropdown is none, dot
            // numbers, poolball, ve. second. Move the ve balls checkbox in
            // misc to the vertex fold."* Two controls about the same object
            // in two different places was the thing to fix: `VE balls` had
            // gone into `misc` as an LI-class instrument, which is true of it
            // and not the most useful thing about it.
            //
            // `dressFold` is out of scope here — it is a const inside the
            // dressings block — so the same shape is built locally rather
            // than hoisting it, which would widen a closure that several
            // dozen controls already share.
            const vOuter = row(panelFor("vertex"), "vertex", "");
            for (const kid of Array.from(vOuter.children)) {
                if ((kid as HTMLElement).className === "panel-label") {
                    vOuter.removeChild(kid);
                }
            }
            vOuter.classList.add("inline-fold");
            const vFold = document.createElement("details");
            vFold.className = "row-fold dress-fold";
            const vHead = document.createElement("summary");
            vFold.appendChild(vHead);
            const vRow = document.createElement("div");
            vRow.className = "dress-line";
            vFold.appendChild(vRow);
            vOuter.appendChild(vFold);
            const vSync = () => {
                vOuter.classList.toggle("fold-open", vFold.open);
                // Like every other fold: name what is NOT the default. `dot`
                // is the default mark, so a shut fold that says "vertex · dot"
                // is saying nothing — but `none` is a deliberate choice and
                // does show.
                const on = vFold.open ? [] : [
                    ...(tileStyle.vertexMark !== "dot" ? [tileStyle.vertexMark] : []),
                    ...(tileStyle.veBalls ? ["KP VEs"] : []),
                ];
                vHead.textContent = on.length ? `vertex · ${on.join(" ")}` : "vertex";
            };
            vFold.addEventListener("toggle", vSync);
            panelSyncs.push(vSync);
            vSync();
            // The same three roof and grow offer, in the same order: the red
            // dot, the index in a white circle, or the index as the pool ball
            // whose color IS it. The circle is live either way: with the hover
            // on, pointing at one outlines the K-region that made it.
            const idx = document.createElement("select");
            idx.className = "line-pick";
            idx.style.width = "92px";
            for (const [value, text] of [["none", "none"], ["dot", "dot"],
                                         ["numbers", "numbers"],
                                         ["pool", "pool ball"], ["ve", "VE"]] as const) {
                const o = document.createElement("option");
                o.value = value;
                o.textContent = text;
                idx.appendChild(o);
            }
            const syncMark = () => { idx.value = tileStyle.vertexMark; };
            syncMark();
            idx.addEventListener("change", () => {
                tileStyle.vertexMark = idx.value as TileStyle["vertexMark"];
                // The LAYER on, so the marks can be seen — but not the hover.
                // Picking a mark used to switch `hoverVertex` on as a
                // convenience, which made a hover arrive that the reader had
                // not asked for and that no default says should be there.
                // Jake: "some of the hover default are turned on. make sure
                // they're off. and make sure that's the default." The hover
                // has its own switch, in the row above.
                // `none` is the one choice that does not want the layer:
                // picking it is asking for no mark, and switching the layer
                // on would be the opposite.
                if (idx.value !== "dot" && idx.value !== "none") {
                    setFeatures({ penroseVertices: true }, { merge: true });
                }
                draw();
            });
            vRow.appendChild(idx);
            panelSyncs.push(syncMark);

            // Second in the fold, beside the mark it is a variant of — PLAN
            // §22, moved here 2026-12-11. It is not one of the dropdown's
            // choices because it answers a different question: the dropdown
            // marks EVERY vertex one way, and this marks only the ones a
            // Penrose patch cannot produce. Both at once is legible — the
            // balls are larger and sit over the marks.
            const veb = checkbox(vRow, "KP VEs", tileStyle.veBalls, (v) => {
                tileStyle.veBalls = v;
                syncPanel();
                draw();
            });
            veb.title = "A pool ball on every vertex whose environment is NOT one of "
                + "Penrose's seven — the KP VEs: L, M, R, U, W, X, Y, Z and *, lettered "
                + "and colored 1 to 9. The letters are Kléman and Pavlovitch's, whose "
                + "ST is written * here. On a class-0 patch it draws nothing, which is the point: "
                + "anything that appears is off the class. * is the ten-fold vertex, "
                + "the singularity's own environment, and wears the stripe. Rim and "
                + "superposed stars are left bare — a vertex missing arms is evidence "
                + "of the patch edge, not of a rare environment. Independent of the "
                + "mark beside it: this one needs no layer switch and ignores the "
                + "dropdown.";
            panelSyncs.push(() => { veb.checked = tileStyle.veBalls; });
            idx.title = "What marks each dual vertex. none: nothing — the layer can "
                + "still be on for the hover, which wants the pick list and not a mark. "
                + "dot: a small ball in the index's own color — the pool ball with "
                + "no room for its number. numbers: its "
                + "de Bruijn index in a white circle. pool ball: the same number on a "
                + "ball colored by that index — 1 yellow, 2 blue, 3 red, 4 purple, the "
                + "cue ball and the orange only off Penrose. VE: the same ball, with "
                + "the vertex environment's letter on it instead of the number — the "
                + "sixteen of the generalized Penrose literature, ST written *. A blank "
                + "ball is a star running off the edge of the patch, + a singular "
                + "vertex where several readings are superposed, and ? a whole star "
                + "the sixteen do not name. The index runs 1 to 4 on a Penrose "
                + "patch and 1 to 5 otherwise, and the extremes are the rhomb-group "
                + "centers. With the vertex hover on, pointing at one outlines the "
                + "K-region it came from.";

            // The census is RETIRED. Jake, 2026-11-15: "Also VE census should
            // also be retired." It read the patch on screen and reported what it
            // was made of, figure 5b/c off the tiling rather than plotted — but
            // it was the one readout that walked the whole patch on every draw,
            // it was the row that moiré excluded while keeping the mark that
            // turns it on (so the same page could show the letters and no
            // census), and the mark itself says which environment a vertex is.
            // `veCensus` stays in `geometry/vertexenv.ts` with its tests: the
            // measurement is the thing worth keeping, and `tools/vertexenv.mjs`
            // or a test is where it belongs rather than on every pan.
        }

        // The family controls fold away: five dropdowns and five line numbers
        // is the widest row in the panel, and it is a thing you set once.
        {
            const fold = document.createElement("details");
            fold.className = "row-fold";
            const head = document.createElement("summary");
            head.textContent = "families";
            fold.appendChild(head);
            for (const kid of Array.from(tilesRow.children).slice(1)) {
                tilesRow.removeChild(kid);
                fold.appendChild(kid as HTMLElement);
            }
            tilesRow.appendChild(fold);
        }

        // Collapsed settings — set once, then forgotten
        const det = document.createElement("details");
        det.className = "settings";
        const sum = document.createElement("summary");
        sum.textContent = "settings";
        det.appendChild(sum);

        /**
         * Copy this setup as markup — PLAN §9.8, Jake's wants #1 and #2.
         *
         * *"Don't update the URL. Just a copy-to-clipboard button would be
         * fine."* So the address bar is never written: no history entries, no
         * back-button damage, and no question of when to rewrite. This hands
         * over the string instead.
         *
         * In `settings` because that is where the page's own machinery lives
         * rather than the drawing's. It reports in place — the clipboard is
         * asynchronous and can be refused outright, and a button that says
         * nothing leaves you unsure whether it worked.
         */
        const copyRow = row(det, "");
        // The four, built by `view/controls.ts` so the growth pages can have
        // the same ones — see `addSetupButtons`. Thunks rather than the
        // methods themselves: these `const`s are declared below, after the
        // panel, so naming them here would read a temporal dead zone.
        addSetupButtons(copyRow, {
            embed: (o) => embedNow(o),
            reset: () => resetNow(),
            link: () => linkNow(),
            svg: () => svgNow(),
            show: () => showNow(),
            imageLink: () => imageLinkNow(),
        }, config.setupButtons);

        // THE HOVER ROWS LIVE HERE NOW — PLAN §28. Jake, 2026-12-11: *"find a
        // place to hide the hover settings. They havent been used for awhile
        // and it might be useful to resurrect them later."*
        //
        // Hidden rather than retired: the six switches, the layers that read
        // them and the pick lists they drive are all untouched, and a page,
        // an attribute, a link or a session still reaches them. What goes is
        // their two lines on the panel, which was the cost of keeping them.
        //
        // `settings` is where this belongs — "set once, then forgotten" — and
        // it is where "force regular" was retired to before them. Lifted
        // rather than rebuilt: they are correspondence rows and are built
        // with their object rows so the cells line up, long before `det`
        // exists, so this moves the elements the way `sectionPanel` does.
        //
        // To resurrect: put "Hover" back in the grid section's rows and
        // "Penrose hover" back in Penrose's, and delete this block.
        for (const [label, says] of [["Hover", "grid hover"],
                                     ["Penrose hover", "Penrose hover"]] as const) {
            const el = panelRows.get(label);
            if (!el) continue;
            // They were named by the section heading they sat under, and in
            // here there is none — three bare "hover" boxes twice says
            // nothing about which side lights which.
            const tag = (el.children as unknown as HTMLElement[])[0];
            if (tag && tag.className === "panel-label") tag.textContent = says;
            rowParent.get(label)?.removeChild(el);
            det.appendChild(el);
            rowParent.set(label, det);
        }

        /**
         * THE FIGURE LIBRARY, IN AND OUT — PLAN §32 phase 3. Jake, 2026-12-23:
         * *"There are other options such as storing on the file system in case
         * browser memory has to be cleared."*
         *
         * This is that escape hatch, and it is the conventional one (§32.5): the
         * working library lives in `localStorage`, and a file the reader owns is
         * how it survives cleared site data, moves to another browser, or
         * reaches me to be promoted into `figures/`. In `settings` because that
         * is where the page's own machinery lives — beside `copy setup` and
         * `export svg`, which are the same kind of act.
         *
         * Both report in place: a download that silently does not happen is the
         * worst outcome, and so is an import that silently skips everything.
         */
        const figRow = row(det, "");
        const figSaid = document.createElement("span");
        figSaid.className = "copy-said";
        const figSay = (what: string) => {
            figSaid.textContent = what;
            setTimeout(() => { figSaid.textContent = ""; }, 3200);
        };
        const figButton = (text: string, title: string, onClick: () => void) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "ret-bump";
            b.textContent = text;
            b.title = title;
            b.addEventListener("click", onClick);
            figRow.appendChild(b);
            return b;
        };
        figButton("export figures",
            "Save this browser's designed figures as a JSON file. The figures "
            + "that ship are not in it — they are already in the repo; this is "
            + "what you have made here, which lives in browser storage and would "
            + "go with it if site data were cleared.",
            () => {
                const n = customFigures().length;
                if (!n) { figSay("no figures to export"); return; }
                const how = downloadText("pentagrid-figures.json", exportFigures(),
                                         "application/json");
                figSay(how === "unavailable"
                    ? "the browser refused the download"
                    : `${n} figure${n === 1 ? "" : "s"} saved`);
            });
        figButton("import figures",
            "Read figures from a JSON file exported here or elsewhere. A figure "
            + "of the same name is replaced; the names that ship are refused, and "
            + "anything that is not a figure is skipped rather than failing the "
            + "import.",
            () => {
                const input = document.createElement("input");
                input.type = "file";
                input.accept = "application/json,.json";
                input.addEventListener("change", () => {
                    const file = (input as HTMLInputElement).files?.[0];
                    if (!file || typeof file.text !== "function") {
                        figSay("no file");
                        return;
                    }
                    file.text().then((text: string) => {
                        const got = importFigures(text);
                        figSay(got.added
                            ? `${got.added} in`
                              + (got.skipped ? `, ${got.skipped} skipped` : "")
                            : "nothing in that file");
                        // The pickers list what the library holds, so they are
                        // rebuilt — and a figure the page was already asking
                        // for by name may have just arrived.
                        syncPanel();
                        draw();
                    }, () => figSay("could not read it"));
                });
                input.click();
            });
        figRow.appendChild(figSaid);

        const sRow = row(det, "");
        // "force regular" used to be here. Off on every page since the presets
        // made singularities destinations rather than hazards, and the sun
        // default keeps the page off Γ = 0 by itself; the guard stays in the
        // γ set as an API (sunstar, the tests) with no switch. Jake, 2026-09-18.
        // How far past the canvas edge the grid is computed, so a tile at the
        // edge still has its source region. Shown nowhere; the canvas clips it.
        const padWrap = document.createElement("label");
        padWrap.className = "pad-setting";
        padWrap.title = "Compute this many tiling units beyond the canvas edge, so "
            + "every dual vertex on screen has its source region on the grid. "
            + "Not drawn; only the inside is shown.";
        padWrap.appendChild(document.createTextNode("compute beyond edge "));
        const padIn = document.createElement("input");
        padIn.type = "number";
        padIn.min = "0"; padIn.max = "10"; padIn.step = "0.5";
        padIn.value = String(computePad);
        padIn.style.width = "3.5em";
        padIn.addEventListener("input", () => {
            const v = parseFloat(padIn.value);
            if (Number.isFinite(v) && v >= 0) { computePad = v; rhombCache = null; draw(); }
        });
        padWrap.appendChild(padIn);
        sRow.appendChild(padWrap);

        const follow = checkbox(sRow, "readout follows pointer", hoverBox === "pointer", (v) => {
            hoverBox = v ? "pointer" : "corner";
        });
        follow.title = "Off: the hover statistics sit in the canvas corner, out of the "
            + "way of what you are pointing at. On: they ride the pointer.";

        // Vertical-axis symmetry moved to the reticulum's settings popup: it is
        // a fact about the frame, and the reticulum is where the frame is seen.

        layerPanelDiv.appendChild(det);
        // Registered like a row, so sectionPanel lifts it into the view
        // section and exposeRows can hide it with the rest.
        det.dataset.row = "settings";
        panelRows.set("settings", det);
        rowParent.set("settings", layerPanelDiv);

        // Every row exists now, so the panel can be laid out in reading order.
        sectionPanel();
        // And the rows that apply only sometimes can decide, for the first
        // time — `sectionEls` has to exist before this can hide an empty
        // section, which is why it is here and not where the rows are built.
        applyRowVisibility();
        updatePenroseStatus();
    }

    /**
     * The three facts in the `general` heading. Refreshed with every draw.
     *
     * The singular flag is COLORED and carries its count — PLAN §20.7. Jake:
     * *"I would like to see a colored indication in the sum text indicating
     * that we have detected one."* This line is the only place the sum is
     * written as text, so it is where the indication goes; it is already
     * rewritten on every draw, so it needs no plumbing and cannot go stale.
     *
     * The count is shown because it varies and the variation is the useful
     * part: along one drag the configurations carry anywhere from 2 to 19
     * concurrencies, and the rich ones are the ones worth stopping at. A bare
     * tick hides that. The shapes are named in the hover, by the roof's
     * A₆/O₆ names, so the two projects can be read against each other.
     */
    function updatePenroseStatus() {
        // BEFORE the guard. The sum strip colors itself on this count and only
        // the view can see it, so it goes back onto the set for whoever asks —
        // and a page with no dressing section has no `penroseStatus`, which was
        // leaving the number stale on exactly the pages that show a grid and
        // nothing else.
        const found = currentResolutions();
        gammaSet.reportConcurrencies(found.length);
        if (!penroseStatus) return;
        const sum = gammaSet.getSum();
        const ok = penroseCondition(sum, model.n);
        const tick = (on: boolean) => (on ? "\u2713" : "\u2013");
        penroseStatus.textContent = model.n === 5
            ? ` ${tick(ok === true)} Σγ≡0 · LI ${describeSum(sum, false, false, model.n)} · `
            : " ";

        // A span of its own, so the color lands on the verdict and the LI class
        // beside it keeps the panel's own ink.
        const flag = document.createElement("span");
        flag.className = "singular-flag" + (found.length ? " on" : "");
        if (found.length === 0) {
            flag.textContent = `${tick(false)} singular`;
        } else {
            const tally = new Map<string, number>();
            for (const r of found) {
                const name = r.families.length !== 3 ? `K${r.code}`
                    : r.code === "113" ? "A₆" : "O₆";
                tally.set(name, (tally.get(name) ?? 0) + 1);
            }
            const parts = [...tally.entries()].sort((a, b) => b[1] - a[1])
                .map(([name, n]) => `${n}×${name}`);
            flag.textContent = `${tick(true)} singular ${found.length}`;
            flag.title = `${found.length} concurrencies in view: ${parts.join(", ")}.`
                + " A₆ is the thin hexagon (green), O₆ the thick one (pink)"
                + (gammaSet.snapping()
                   ? ", detected at the snap tolerance of 1e-4." : ".");
        }
        penroseStatus.appendChild(flag);
    }

    // ── Loupe ─────────────────────────────────────────────────────────
    //
    // The panel itself is in ui/loupe.ts and knows nothing about pentagrids. What
    // stays here is what only this page can say: what counts as a target worth
    // magnifying, how to paint the magnified content, and what a point under the
    // cursor means.

    const LOUPE_TRIGGER_PX = 20;   // search radius around the cursor
    const LOUPE_TARGET_PX = 40;    // and present the target at about this size
    const LOUPE_MAX_MAG = 1e5;
    // A concurrency has no size to scale from. This is enough to show plainly
    // that the lines really do meet rather than bounding a sliver.
    const CONCURRENCY_MAG = 1000;

    let loupeHoverK: number[] | null = null;

    const loupe = createLoupe({
        container,
        onChange: () => drawFootprint(),
        tooltip,
        onHover: (mx, my) => {
            loupeHoverK = computeKTuple(mx, my);
            return formatKTooltip(loupeHoverK);
        },
        render: (lctx, lview, lsize) => {
            const lcx = lsize / 2, lcy = lsize / 2;
            withView({
                scale: lview.scale, viewX: lview.x, viewY: lview.y,
                w: lsize, h: lsize, margin: 0,
            }, () => {
                if (loupeHoverK) {
                    const poly = regionPoly(loupeHoverK);
                    if (poly.length >= 3) {
                        lctx.beginPath();
                        poly.forEach(([px, py], i) => {
                            const [sx, sy] = mathToScreen(px, py, lcx, lcy);
                            if (i === 0) lctx.moveTo(sx, sy); else lctx.lineTo(sx, sy);
                        });
                        lctx.closePath();
                        lctx.fillStyle = "rgba(255, 255, 100, 0.45)";
                        lctx.fill();
                        lctx.strokeStyle = "rgba(255, 200, 0, 0.9)";
                        lctx.lineWidth = 2;
                        lctx.stroke();
                    }
                }
                for (let j = 0; j < model.n; j++) {
                    drawGridFamily(lctx, j, lsize, lsize, lcx, lcy);
                }
            });
        },
    });

    /**
     * The thing nearest the cursor worth magnifying: an unhittable region, or a
     * concurrency. Concurrencies win — they are the more important find, and
     * unlike a small region no magnification will ever open one up.
     */
    function nearestLoupeTarget(sx: number, sy: number, cx: number, cy: number): LoupeTarget | null {
        let best: LoupeTarget | null = null;
        let bestD = LOUPE_TRIGGER_PX;

        for (const c of concurrencies) {
            const [rx, ry] = gridToScreen(c.x, c.y, cx, cy);
            const d = Math.hypot(rx - sx, ry - sy);
            if (d < bestD) {
                bestD = d;
                best = { x: c.x, y: c.y, mag: CONCURRENCY_MAG, label: `${c.lines} lines concurrent` };
            }
        }
        if (best) return best;

        for (const r of smallRegions) {
            if (r.size >= HOVERABLE_PX) continue;
            const [rx, ry] = gridToScreen(r.x, r.y, cx, cy);
            const d = Math.hypot(rx - sx, ry - sy);
            if (d < bestD) {
                bestD = d;
                const mag = Math.min(LOUPE_MAX_MAG,
                    Math.max(2, LOUPE_TARGET_PX / Math.max(r.size, 1e-9)));
                best = {
                    x: r.x, y: r.y, mag,
                    label: `region ${r.size < 0.01 ? r.size.toExponential(1) : r.size.toFixed(2)} px`,
                };
            }
        }
        return best;
    }

    /** Where the panel is looking, drawn in the main view. */
    function drawFootprint() {
        footprintCtx.clearRect(0, 0, canvas.w, canvas.h);
        const v = loupe.view;
        if (!v) return;
        const cx = canvas.w / 2, cy = canvas.h / 2;
        const half = (220 / 2) / v.scale;
        const [x0, y0] = gridToScreen(v.x - half, v.y + half, cx, cy);
        const [x1, y1] = gridToScreen(v.x + half, v.y - half, cx, cy);
        // At high magnification the footprint is sub-pixel; show a minimum box.
        const w = Math.max(x1 - x0, 7), h = Math.max(y1 - y0, 7);
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        footprintCtx.strokeStyle = "rgba(220, 40, 70, 0.9)";
        footprintCtx.lineWidth = 1.5;
        footprintCtx.strokeRect(mx - w / 2, my - h / 2, w, h);
    }


    // ── Intersection picking ──────────────────────────────────────────

    /** The rhomb whose generating crossing is nearest the cursor, within a radius. */
    function nearestIntersection(sx: number, sy: number, cx: number, cy: number): Rhomb | null {
        let best: Rhomb | null = null;
        let bestD = 14;
        for (const r of currentRhombs()) {
            const [ix, iy] = gridToScreen(r.x0, r.y0, cx, cy);
            const d = Math.hypot(ix - sx, iy - sy);
            if (d < bestD) { bestD = d; best = r; }
        }
        return best;
    }

    /** Fill the tile a crossing produced, and join the two with an arrow. */
    function highlightTile(r: Rhomb, cx: number, cy: number) {
        const pts = r.vertices.map(([x, y]) => mathToScreen(x, y, cx, cy));
        hlP.beginPath();
        hlP.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) hlP.lineTo(pts[i][0], pts[i][1]);
        hlP.closePath();
        hlP.fillStyle = r.thick ? "rgba(232,193,112,0.75)" : "rgba(126,184,218,0.75)";
        hlP.fill();
        hlP.strokeStyle = "rgba(255,180,0,0.95)";
        hlP.lineWidth = 2;
        hlP.stroke();

        // The crossing itself, and — on one canvas — a line to the tile it became
        const [ix, iy] = gridToScreen(r.x0, r.y0, cx, cy);
        let mx = 0, my = 0;
        for (const [px, py] of pts) { mx += px; my += py; }
        mx /= pts.length; my /= pts.length;

        if (hlSame) {
            hlG.strokeStyle = "rgba(255,180,0,0.9)";
            hlG.lineWidth = 1.5;
            hlG.beginPath();
            hlG.moveTo(ix, iy);
            hlG.lineTo(mx, my);
            hlG.stroke();
        }

        hlG.fillStyle = "#e63946";
        hlG.beginPath();
        hlG.arc(ix, iy, 4, 0, 2 * Math.PI);
        hlG.fill();
    }

    /**
     * Draw a gridline segment and the Penrose edge it becomes, joined.
     *
     * The segment lives in grid coordinates and the edge in tiling coordinates,
     * which is the whole point of the picture: one object, read through the dual
     * map, landing in two different places on the same canvas.
     */
    function highlightSegment(seg: GridSegment, cx: number, cy: number) {
        const color = COLORS[seg.j % COLORS.length];
        const [ax, ay] = gridToScreen(seg.a[0], seg.a[1], cx, cy);
        const [bx, by] = gridToScreen(seg.b[0], seg.b[1], cx, cy);

        // The segment itself, laid over its gridline.
        hlG.strokeStyle = color;
        hlG.lineWidth = 4;
        hlG.lineCap = "round";
        hlG.beginPath();
        hlG.moveTo(ax, ay);
        hlG.lineTo(bx, by);
        hlG.stroke();
        hlG.lineCap = "butt";

        // Its ends are crossings, so they are the tiles next door.
        hlG.fillStyle = "#e63946";
        for (const [ex, ey] of [[ax, ay], [bx, by]]) {
            hlG.beginPath();
            hlG.arc(ex, ey, 3, 0, 2 * Math.PI);
            hlG.fill();
        }

        // The edge: f(K1) -> f(K2), which is f(K1) + v_j.
        const [ex1, ey1] = dualVertex(model, seg.K1);
        const [ex2, ey2] = dualVertex(model, seg.K2);
        const [px1, py1] = mathToScreen(ex1, ey1, cx, cy);
        const [px2, py2] = mathToScreen(ex2, ey2, cx, cy);
        hlP.strokeStyle = "rgba(255,180,0,0.95)";
        hlP.lineWidth = 4;
        hlP.lineCap = "round";
        hlP.beginPath();
        hlP.moveTo(px1, py1);
        hlP.lineTo(px2, py2);
        hlP.stroke();
        hlP.lineCap = "butt";

        // Its ends are the vertices the two regions became.
        hlP.fillStyle = "#fc0";
        for (const [vx2, vy2] of [[px1, py1], [px2, py2]]) {
            hlP.beginPath();
            hlP.arc(vx2, vy2, 4, 0, 2 * Math.PI);
            hlP.fill();
        }

        // And the tie between them, so the correspondence is visible as one —
        // when they share a canvas. Split, the two halves ARE the tie.
        if (!hlSame) return;
        const mid = (p: number, q: number) => (p + q) / 2;
        hlG.strokeStyle = "rgba(255,200,0,0.5)";
        hlG.lineWidth = 1.5;
        hlG.setLineDash([4, 4]);
        hlG.beginPath();
        hlG.moveTo(mid(ax, bx), mid(ay, by));
        hlG.lineTo(mid(px1, px2), mid(py1, py2));
        hlG.stroke();
        hlG.setLineDash([]);
    }

    // ── Tooltip / hover highlight ──────────────────────────────────────

    function clearHighlight() {
        for (const h of highlights) h.ctx.clearRect(0, 0, canvas.w, canvas.h);
    }

    function formatKTooltip(K: readonly number[]): string {
        const parts = K.map((v, j) => {
            const color = gammaSet.familyEnabled(j) ? TIP_ON : TIP_OFF;
            return `<span style="color:${color}">${v}</span>`;
        });
        const index = K.reduce((a, b) => a + b, 0);
        return `K[${index}] = {${parts.join(", ")}}`;
    }

    /**
     * The pentagrid region with this K-tuple, as a polygon in math coordinates,
     * clipped to the visible rect. The region is the intersection of half-planes
     * K_j - 1 < x·v_j + γ_j ≤ K_j, found by clipping against each strip in turn.
     */

    function highlightRegion(K: number[], cx: number, cy: number, dotSx: number, dotSy: number) {
        const poly = regionPoly(K);
        if (poly.length < 3) return;

        // Convert to screen and compute centroid + bounding size
        const screenPts = poly.map(([px, py]) => mathToScreen(px, py, cx, cy));
        let centX = 0, centY = 0;
        let sxMin = Infinity, sxMax = -Infinity, syMin = Infinity, syMax = -Infinity;
        for (const [sx, sy] of screenPts) {
            centX += sx; centY += sy;
            if (sx < sxMin) sxMin = sx;
            if (sx > sxMax) sxMax = sx;
            if (sy < syMin) syMin = sy;
            if (sy > syMax) syMax = sy;
        }
        centX /= screenPts.length;
        centY /= screenPts.length;

        // Draw the region
        hlG.fillStyle = "rgba(255, 255, 100, 0.35)";
        hlG.strokeStyle = "rgba(255, 200, 0, 0.8)";
        hlG.lineWidth = 2;
        hlG.beginPath();
        hlG.moveTo(screenPts[0][0], screenPts[0][1]);
        for (let i = 1; i < screenPts.length; i++) {
            hlG.lineTo(screenPts[i][0], screenPts[i][1]);
        }
        hlG.closePath();
        hlG.fill();
        hlG.stroke();

        // If the region is small, draw an arrow from the dot to its centroid
        const regionSize = Math.max(sxMax - sxMin, syMax - syMin);
        if (regionSize < 20 && hlSame) {
            const dx = centX - dotSx;
            const dy = centY - dotSy;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 10) {
                const ux = dx / dist;
                const uy = dy / dist;
                // Arrow line from near the dot to near the centroid
                const startX = dotSx + ux * 8;
                const startY = dotSy + uy * 8;
                const endX = centX - ux * 4;
                const endY = centY - uy * 4;

                hlG.strokeStyle = "rgba(255, 200, 0, 0.8)";
                hlG.lineWidth = 1.5;
                hlG.beginPath();
                hlG.moveTo(startX, startY);
                hlG.lineTo(endX, endY);
                hlG.stroke();

                // Arrowhead
                const headLen = 7;
                const angle = Math.atan2(uy, ux);
                hlG.beginPath();
                hlG.moveTo(endX, endY);
                hlG.lineTo(endX - headLen * Math.cos(angle - 0.4), endY - headLen * Math.sin(angle - 0.4));
                hlG.moveTo(endX, endY);
                hlG.lineTo(endX - headLen * Math.cos(angle + 0.4), endY - headLen * Math.sin(angle + 0.4));
                hlG.stroke();
            }
        }
    }

    /** Clip polygon to the half-plane a*x + b*y + c ≥ 0 (or > 0 if strict, but we use ≥ for robustness) */

    // ── The six hovers, one way each ──────────────────────────────────
    //
    // Each takes the pointer, finds its target on ITS OWN side, and highlights
    // the counterpart on the other. Each returns whether it found anything, so
    // the handler can try the next. The readout is split the same way: what was
    // detected goes on the screen it was detected on, and what it dualizes to
    // on the screen that shows it — one box each when the two sides have their
    // own canvas, one box with both when they share.

    /** A dual vertex under the pointer, and the region that made it. */
    function hoverPenroseVertex(
        e: MouseEvent, sx: number, sy: number, cx: number, cy: number,
    ): boolean {
        let best: DualVertex | null = null;
        let bestDist = 12;
        for (const dv of dualVertices) {
            const d = Math.hypot(dv.sx - sx, dv.sy - sy);
            if (d < bestDist) { bestDist = d; best = dv; }
        }
        if (!best) return false;
        clearHighlight();
        const terms = best.K.map((v, j) => {
            const color = gammaSet.familyEnabled(j) ? TIP_ON : TIP_OFF;
            return `<span style="color:${color}">${v}</span>&middot;v${SUBSCRIPTS[j]}`;
        });
        showReadout(formatKTooltip(best.K),
                    `<span style="color:${TIP_NAME}">f</span> = ${terms.join(" + ")}`, e);
        hlP.fillStyle = "#fc0";
        hlP.beginPath();
        hlP.arc(best.sx, best.sy, 5, 0, 2 * Math.PI);
        hlP.fill();
        withView(gridView(), () => highlightRegion(best!.K, cx, cy, best!.sx, best!.sy));
        return true;
    }

    /** Distance from a screen point to a screen segment. */
    function distToSegment(
        px: number, py: number, ax: number, ay: number, bx: number, by: number,
    ): number {
        const dx = bx - ax, dy = by - ay;
        const len2 = dx * dx + dy * dy;
        const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
        return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    }

    /**
     * A tile edge under the pointer, and the gridline segment it came from.
     *
     * An edge parallel to v_j separates two regions differing in K_j, so it is
     * dual to a segment of family j — and the rhomb already remembers which
     * line of that family made it.
     */
    function hoverPenroseEdge(
        e: MouseEvent, sx: number, sy: number, cx: number, cy: number,
    ): boolean {
        let best: { fam: number; n: number } | null = null;
        let bestD = 10;
        for (const r of currentRhombs()) {
            if (isStacked(r)) continue;
            const pts = r.vertices.map(([x, y]) => mathToScreen(x, y, cx, cy));
            for (let i = 0; i < 4; i++) {
                const a = pts[i], b = pts[(i + 1) % 4];
                const d = distToSegment(sx, sy, a[0], a[1], b[0], b[1]);
                if (d >= bestD) continue;
                // Which family the edge runs along: i even is one, odd the other.
                const fam = i % 2 === 0 ? r.j : r.k;
                bestD = d;
                best = { fam, n: fam === r.j ? r.nj : r.nk };
            }
        }
        if (!best) return false;
        const reach = Math.max(4, 40 / Math.max(scale * gridGain(), 1e-6));
        const [mx, my] = screenToGrid(sx, sy, cx, cy);
        const seg = segmentAt(model, best.fam, best.n, mx, my, reach);
        if (!seg) return false;
        clearHighlight();
        highlightSegment(seg, cx, cy);
        const sub = SUBSCRIPTS[seg.j] ?? `_${seg.j}`;
        showReadout(
            `line <span style="color:${COLORS[seg.j % COLORS.length]}">`
            + `${seg.nj} of family ${seg.j}</span>`
            + `<br>${formatKTooltip(seg.K1)}<br>${formatKTooltip(seg.K2)}`,
            `<span style="color:${TIP_NAME}">edge</span> = v${sub}`, e, 40);
        return true;
    }

    /** A face under the pointer, and the crossing that made it. */
    function hoverPenroseFace(
        e: MouseEvent, sx: number, sy: number, cx: number, cy: number,
    ): boolean {
        for (const r of currentRhombs()) {
            if (isStacked(r)) continue;
            const pts = r.vertices.map(([x, y]) => mathToScreen(x, y, cx, cy));
            let sign = 0, inside = true;
            for (let i = 0; i < 4 && inside; i++) {
                const a = pts[i], b = pts[(i + 1) % 4];
                const c = (b[0] - a[0]) * (sy - a[1]) - (b[1] - a[1]) * (sx - a[0]);
                if (Math.abs(c) < 1e-9) continue;
                if (sign === 0) sign = Math.sign(c);
                else if (Math.sign(c) !== sign) inside = false;
            }
            if (!inside) continue;
            clearHighlight();
            highlightTile(r, cx, cy);
            showReadout(
                `families <span style="color:${COLORS[r.j]}">${r.j}</span>`
                + `&times;<span style="color:${COLORS[r.k]}">${r.k}</span>`
                + ` &nbsp;n = (${r.nj}, ${r.nk})`,
                `<span style="color:${TIP_NAME}">${r.thick ? "thick" : "thin"}</span> rhomb`,
                e, 34);
            return true;
        }
        return false;
    }

    /** An intersection under the pointer, and the tile it becomes. */
    function hoverGridCrossing(
        e: MouseEvent, sx: number, sy: number, cx: number, cy: number,
    ): boolean {
        const hit = nearestIntersection(sx, sy, cx, cy);
        if (!hit) return false;
        clearHighlight();
        highlightTile(hit, cx, cy);
        showReadout(
            `families <span style="color:${COLORS[hit.j]}">${hit.j}</span>`
            + `&times;<span style="color:${COLORS[hit.k]}">${hit.k}</span>`
            + ` &nbsp;n = (${hit.nj}, ${hit.nk})`,
            `<span style="color:${TIP_NAME}">${hit.thick ? "thick" : "thin"}</span> rhomb`,
            e, 34);
        return true;
    }

    /** A gridline segment under the pointer, and the Penrose edge it becomes. */
    function hoverGridSegment(
        e: MouseEvent, sx: number, sy: number, cx: number, cy: number,
    ): boolean {
        const [mx, my] = screenToGrid(sx, sy, cx, cy);
        const active = Array.from({ length: model.n }, (_, j) => gammaSet.familyEnabled(j));
        const near = nearestLine(model, mx, my, active);
        // The tolerance is in pixels, so it holds at every zoom.
        const pxPerUnit = scale * gridGain();
        if (!near || near.dist * pxPerUnit >= 10) return false;
        const reach = Math.max(4, 40 / Math.max(pxPerUnit, 1e-6));
        const seg = segmentAt(model, near.j, near.nj, mx, my, reach);
        if (!seg) return false;
        clearHighlight();
        highlightSegment(seg, cx, cy);
        const sub = SUBSCRIPTS[seg.j] ?? `_${seg.j}`;
        showReadout(
            `line <span style="color:${COLORS[seg.j % COLORS.length]}">`
            + `${seg.nj} of family ${seg.j}</span>`
            + `<br>${formatKTooltip(seg.K1)}<br>${formatKTooltip(seg.K2)}`,
            `<span style="color:${TIP_NAME}">edge</span> = v${sub}`, e, 40);
        return true;
    }

    /** The region under the pointer, and the dual vertex it becomes. */
    function hoverGridRegion(
        e: MouseEvent, sx: number, sy: number, cx: number, cy: number,
    ): boolean {
        // The K-tuple is a fact about the pentagrid, so it is read in grid
        // coordinates; the vertex it points at stays in tiling coordinates.
        const [mx, my] = screenToGrid(sx, sy, cx, cy);
        const K = computeKTuple(mx, my);
        clearHighlight();
        const terms = K.map((v, j) => {
            const color = gammaSet.familyEnabled(j) ? TIP_ON : TIP_OFF;
            return `<span style="color:${color}">${v}</span>&middot;v${SUBSCRIPTS[j]}`;
        });
        showReadout(formatKTooltip(K),
                    `<span style="color:${TIP_NAME}">f</span> = ${terms.join(" + ")}`, e);

        // Derive dark version of the region's color
        let hash = 0;
        for (let j = 0; j < model.n; j++) {
            hash = ((hash << 5) - hash + K[j] + 50) | 0;
        }
        const hue = (((hash * 137) % 360) + 360) % 360;
        const [dr, dg, db] = hslToRgb(hue, 0.7, 0.35);
        const darkColor = `rgb(${dr},${dg},${db})`;

        // Compute dual vertex f = Σ K_j · v_j
        let fx = 0, fy = 0;
        for (let j = 0; j < model.n; j++) {
            fx += K[j] * directions[j][0];
            fy += K[j] * directions[j][1];
        }
        const [dsx, dsy] = mathToScreen(fx, fy, cx, cy);

        // Draw the dual point
        hlP.fillStyle = darkColor;
        hlP.beginPath();
        hlP.arc(dsx, dsy, 3, 0, 2 * Math.PI);
        hlP.fill();

        // Arrow from cursor to dual vertex, when they share a canvas
        const adx = dsx - sx;
        const ady = dsy - sy;
        const dist = Math.sqrt(adx * adx + ady * ady);
        if (dist > 15 && hlSame) {
            const ux = adx / dist;
            const uy = ady / dist;
            const startX = sx + ux * 6;
            const startY = sy + uy * 6;
            const endX = dsx - ux * 6;
            const endY = dsy - uy * 6;

            hlG.strokeStyle = darkColor;
            hlG.lineWidth = 1.5;
            hlG.beginPath();
            hlG.moveTo(startX, startY);
            hlG.lineTo(endX, endY);
            hlG.stroke();

            const headLen = 7;
            const angle = Math.atan2(uy, ux);
            hlG.beginPath();
            hlG.moveTo(endX, endY);
            hlG.lineTo(endX - headLen * Math.cos(angle - 0.4), endY - headLen * Math.sin(angle - 0.4));
            hlG.moveTo(endX, endY);
            hlG.lineTo(endX - headLen * Math.cos(angle + 0.4), endY - headLen * Math.sin(angle + 0.4));
            hlG.stroke();
        }
        return true;
    }

    onEvent("mousemove", (e, surface) => {
        if (isPanning) {
            hideReadout();
            clearHighlight();
            return;
        }

        const rect = surface.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        if (sx < canvas.margin || sx > canvas.w - canvas.margin ||
            sy < canvas.margin || sy > canvas.h - canvas.margin) {
            hideReadout();
            clearHighlight();
            return;
        }

        const cx = canvas.w / 2;
        const cy = canvas.h / 2;

        // Loupe trigger: the meter's quantity, evaluated near the cursor instead of
        // over the whole window. Skipped while frozen, i.e. while the cursor is
        // inside the loupe.
        // Retarget on approach, but never close on "nothing nearby": the cursor has
        // to travel off the target to reach the panel, and closing on distance meant
        // the loupe disappeared en route and could never be entered. Esc dismisses.
        if (loupeEnabled && !loupe.frozen) {
            const target = nearestLoupeTarget(sx, sy, cx, cy);
            if (target) loupe.open(target, scale);
        }

        // ── The hovers ────────────────────────────────────────────────
        //
        // Six of them, each one way. The order is by how definite the target
        // is: a point before a line before an area, or the area would swallow
        // every hover near the others. Sharing one canvas the two sides
        // interleave; split, each only answers on its own.
        const onG = surface === gridSurface;
        const onP = surface === penSurface;
        const probes: { on: boolean; run: () => boolean }[] = [
            // Penrose in, grid out.
            { on: onP && features.hoverVertex && features.penroseVertices,
              run: () => hoverPenroseVertex(e, sx, sy, cx, cy) },
            // Grid in, Penrose out.
            { on: onG && features.hoverCrossing && features.intersectionDots,
              run: () => hoverGridCrossing(e, sx, sy, cx, cy) },
            { on: onP && features.hoverEdge && features.penroseEdges,
              run: () => hoverPenroseEdge(e, sx, sy, cx, cy) },
            { on: onG && features.hoverSegment && features.gridLines,
              run: () => hoverGridSegment(e, sx, sy, cx, cy) },
            { on: onP && features.hoverFace && features.penroseTiles,
              run: () => hoverPenroseFace(e, sx, sy, cx, cy) },
            { on: onG && features.hoverRegion && features.kRegions,
              run: () => hoverGridRegion(e, sx, sy, cx, cy) },
        ];
        for (const probe of probes) {
            if (probe.on && probe.run()) return;
        }

        hideReadout();
        clearHighlight();
    });

    onEvent("mouseleave", () => {
        hideReadout();
        clearHighlight();
    });

    // ── Init ──────────────────────────────────────────────────────────

    // An exploration's own layers go on before the panel is generated, so they
    // get their switches like anything else.
    config.layers?.({
        stack, model, currentRhombs, withView, gridView,
        getView: () => ({ scale, x: viewX, y: viewY }),
        redraw: () => draw(),
        stackSites: () => { scanSmallRegions(); return stackSites(); },
    });

    /**
     * Re-lay the canvas at a new size. The one path, whoever asks.
     *
     * Shared by the `ResizeObserver` below and by `show` — which needs it,
     * since a container with no height of its own has a zero rect and the
     * observer skips those (§5.100).
     */
    const resizeTo = (w: number, h: number): boolean => {
        if (!(w > 0 && h > 0)) return false;        // hidden, or not laid out yet
        if (w === canvas.w && h === canvas.h) return false;
        canvas.w = w;
        canvas.h = h;
        canvas.margin = canvas.fixedMargin ?? Math.round(Math.min(w, h) * 0.05);
        viewW = w; viewH = h; viewMargin = canvas.margin;
        layerPanelDiv.style.maxWidth = `${w}px`;
        if (config.panelP) config.panelP.style.maxWidth = `${w}px`;
        stack.resize(w, h);
        rhombCache = null;                           // the visible rect moved
        draw();
        return true;
    };

    // Follow the container when the page did not name a size. Setting a canvas's
    // width clears it, so every resize is followed by a redraw.
    if (!canvas.explicit && typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => {
            const r = container.getBoundingClientRect();
            resizeTo(Math.round(r.width), Math.round(r.height));
        });
        ro.observe(container);
    }

    /**
     * Full-window this picture — §5.100, Jake's *"show a canvas full screen"*.
     *
     * The size to come back to is the CANVAS's, taken on the way in, not the
     * container's rect: method's container is zero tall by design, so its rect
     * is not a size at all and restoring from it would strand the picture at
     * window size.
     */
    let wasSize: { w: number; h: number } | null = null;
    const stage: Stage = createStage(container, {
        fit: (w, h) => {
            if (!wasSize) wasSize = { w: canvas.w, h: canvas.h };
            resizeTo(w, h);
        },
        restore: () => {
            if (wasSize) resizeTo(wasSize.w, wasSize.h);
            wasSize = null;
        },
    });

    // The default is the sun — uniform 1/5, total 1 — not the singular Gamma = 0
    // the set starts on. Jake: "the default preset is decagon. Not a good one."
    // A page that wants the singular point asks for it (step 7 does).
    if (config.gamma) {
        // LANDING IT INTACT — PLAN §31.21. The set starts with the last index
        // holding the total, so a straight `setValues` rewrites that entry to
        // whatever the stored sum was: measured, moiré asked for the sun and
        // came up with (0.2, 0.2, 0.2, 0.2, **−0.8**). A page's own γ is the
        // five numbers it wrote, so the lock comes off first — the same two
        // lines a preset uses, and for the same reason. It stays off, which
        // is Jake's *"gamma 0 floating"*: the total held by nobody.
        gammaSet.setLocked(-1);
        gammaSet.setValues(config.gamma);
        // And γ₀ takes the slack — Jake, 2026-12-17: *"sun with gamma_0
        // floating."* The index computed from the other four to hold Σγ, which
        // is where every preset in the catalog leaves it, so a page's own γ
        // and a preset behave the same from the first dial onward.
        gammaSet.setLocked(0);
    } else gammaSet.setSum(1, true);

    // One subscription: any change to γ, the lock, the sum, the symmetry, the
    // guard or λ lands here rather than each call site remembering to redraw.
    //
    // λ is applied here and nowhere else: the geometry is in tiling units and a
    // tiling unit is λ world units, so a change of λ is a zoom about the origin
    // that keeps every WORLD point where it was on screen — the invariants are
    // scale/λ and λ·view. Deflate, and the finer tiling lands inside the old
    // one instead of the picture jumping.
    let lambdaShown = gammaSet.model.lambda ?? 1;
    /**
     * The phase-flip animation — PLAN §30.15, §30.17.
     *
     * A tiling is piecewise constant in γ, so a γ move changes nothing until
     * it crosses a singularity and then changes a whole chain at once. Jake:
     * *"An increment of even 1 almost always goes from 1 side of the flip to
     * the other and a whole series of tiles change. (a fault line)."* So the
     * animation is one slide per CROSSING, in order — *"each fault transition
     * should play in sequence."*
     *
     * The queue holds the γ the grid stands at after each crossing. Frame by
     * frame the drawing replays the state before the current crossing, with
     * that crossing's 2k-gons sliding across it; at the end of each the queue
     * advances, and when it empties the grid is drawn as it really is.
     *
     * **The input is locked while it runs** — Jake's own answer to what the
     * lag should cost: *"The reticulum could be locked out until animation
     * catches up."* Model and picture never disagree about where they are
     * going, only about how far along they are.
     */
    /** The γ the picture is of. Not the model's while a flip is playing. */
    let shownGamma: number[] | null = [...gammaSet.model.gamma];
    /**
     * One slide of the walk: whose γ draws it, and the phases it runs between.
     *
     * A crossing in the middle of a move runs 0 → 1. The two ends are halves —
     * PLAN §31.5, Jake 2026-12-15: *"When creating a singularity, animate from
     * normal and animate to the half way point. The same in the other
     * direction."* And: *"Ending or beginning on a singularity in short."* A
     * move that LANDS on a singularity runs its last slide 0 → ½ and stays
     * there, because the midpoint IS the singularity (§30.6); a move that
     * LEAVES one picks the figure up at ½ and finishes it.
     */
    interface FlipLeg { gamma: number[]; from: number; to: number }
    /** The move being walked: where it started, which way, how far, where to. */
    let flipPath:
        { from: number[]; unit: number[]; span: number; dest: number[]; end: boolean }
        | null = null;
    /**
     * Which way the move is going, as a unit vector in γ-space — PLAN §31.8.
     *
     * Read by `drawNecker` to decide which end of the flip each 2k-gon starts
     * at. Null when nothing is moving, which is when the canonical ends are
     * the right ones: a figure standing at a singularity has no direction and
     * no reason to prefer either reading.
     */
    let flipDir: number[] | null = null;
    /**
     * Go home without walking there — PLAN §31.9.
     *
     * `reset page` is a JUMP, not a move: nobody pressing it is asking to
     * watch every fault between where they wandered and the page's own γ, and
     * a wide view makes that dozens of slides and several seconds of a locked
     * reticulum. Worse, it is the button you press when something has gone
     * wrong, so it must not be the button that makes you wait.
     */
    let flipSkip = false;
    /** The slide playing now, and how far along the move the faults are used up. */
    let flipLeg: FlipLeg | null = null;
    let flipDone = 0;
    let flipStart = 0;
    let flipRaf = 0;
    const flipBusy = () => flipPath !== null;
    /**
     * Whether the picture standing on screen is a singularity.
     *
     * Carried forward rather than asked again: this move's start is the last
     * move's destination, and the scan has already answered for it. Null until
     * the first move asks, which is the only time both ends must be measured.
     */
    let shownSingular: boolean | null = null;
    /**
     * How close to an end counts as being AT it, in γ-space.
     *
     * γ is quantized — thousandths on the reticulum, 1/30000 underneath — so a
     * γ that snaps onto a singularity lands a hair to one side of it and the
     * solver puts the root just outside the move, or just inside. Neither is a
     * separate event from the landing itself, and at 1e-4 the two could not be
     * told apart on screen anyway. Measured: a snap landing left the root 2e-5
     * past the end, which the exact test missed entirely — the move drew with
     * no animation at all, which is the bug this replaced.
     */
    const FLIP_END_TOL = 1e-4;

    /**
     * Does the picture stand on a singularity at this γ? — PLAN §31.5.
     *
     * The SCAN decides, not arithmetic: `geometry/hunt.ts` answers whether a γ
     * is exactly singular, and a quantized γ never is. What matters here is
     * whether the drawing would show the 2k-gons, which is the scan's verdict
     * at the drawing's own tolerance — looser under snap, because that is the
     * mode in which γ is deliberately parked next to a concurrency.
     */
    function singularNow(): boolean {
        scanSmallRegions();
        return currentResolutions().length > 0;
    }
    /**
     * The same question at some OTHER γ. Costs a scan of its own, because the
     * swap changes the scan's key — which is why the destination is asked
     * about through `singularNow`, where the key is the one the imminent draw
     * will use and the work is shared with it.
     */
    function singularAt(g: readonly number[]): boolean {
        let yes = false;
        withGamma(g, () => { yes = singularNow(); });
        return yes;
    }

    /**
     * The NEXT fault along a move, or null — PLAN §30.18.
     *
     * One root at a time, asked for when it is wanted. Jake: *"the solver
     * could be delayed until the lookahead shows it's not needed."* The
     * enumerate-everything version had to cap itself at two dozen, because
     * the count rises with the window — the solver only sees triples in
     * view, so the same move over a zoomed-out patch crosses far more — and
     * a cap is a number nobody can choose correctly. A lookahead needs no
     * cap: it stops when there is nothing ahead, and the common case,
     * a move that crosses nothing, costs exactly one solve.
     *
     * `nearestConcurrency` directly, NOT `gammaSet.snapAlong`: that one
     * answers only while the SNAP MODE is on, which is a way of dragging and
     * has nothing to do with whether a move crossed a singularity. Measured
     * the hard way — the animation queued nothing at all until this changed.
     */
    function nextFault(
        at: number, from: readonly number[], unit: readonly number[], span: number,
    ): { at: number; gamma: number[] } | null {
        if (at >= span) return null;
        const here = from.map((v, j) => v + at * unit[j]);
        const hit = nearestConcurrency(model, here, unit, gridVisibleRect(),
                                       { lo: 1e-9, hi: span - at });
        if (!hit) return null;
        const next = at + hit.t;
        return { at: next, gamma: from.map((v, j) => v + next * unit[j]) };
    }

    /**
     * The next slide to play, or null when the move is walked out.
     *
     * The interior faults come from the lookahead; the landing comes last and
     * only once, and a root inside `FLIP_END_TOL` of the landing IS the
     * landing rather than a fault of its own — otherwise the same concurrency
     * would slide twice, once whole and once by half.
     */
    function nextLeg(): FlipLeg | null {
        if (!flipPath) return null;
        const { from, unit, span, dest, end } = flipPath;
        const hit = nextFault(flipDone, from, unit, span);
        if (hit && !(end && hit.at > span - FLIP_END_TOL)) {
            flipDone = hit.at;
            return { gamma: hit.gamma, from: 0, to: 1 };
        }
        if (end) {
            // The destination's own γ, not `from + span·unit`: the picture has
            // to be the one the grid will settle on, and the rebuilt vector
            // drifts off the quantized value the scan found a figure at.
            flipPath = { ...flipPath, end: false };
            flipDone = span;
            return { gamma: [...dest], from: 0, to: 0.5 };
        }
        return null;
    }

    /**
     * Drop the walk and lift the lock, drawing nothing — PLAN §31.9.
     *
     * The lock is the dangerous part of the animation: the reticulum refuses
     * input while a walk is in flight, so a walk that cannot finish leaves the
     * dials dead for good. Everything that ends a walk goes through here, and
     * it asks for no drawing of its own, so a caller mid-reset can put the
     * rest of the page right before anything is painted.
     */
    function flipCancel() {
        if (flipRaf && typeof cancelAnimationFrame === "function") {
            cancelAnimationFrame(flipRaf);
        }
        flipRaf = 0;
        flipPath = null;
        flipLeg = null;
        flipDir = null;
        flipPhase = 0.5;
        gammaSet.reportAnimating(false);     // the lock lifts with it
    }

    /**
     * Put γ somewhere without walking there — PLAN §31.9.
     *
     * Every γ this view is HANDED rather than moved to: the page's own
     * defaults, an embed's attribute, a link's query, the session's memory of
     * the last visit. None of them is a move through γ-space — they are where
     * the picture starts — and animating them means a page that arrives with
     * a γ of its own spends its first seconds sliding to it with the
     * reticulum locked.
     */
    function withoutFlip(fn: () => void) {
        flipSkip = true;
        try { fn(); } finally { flipSkip = false; }
    }

    /**
     * Stop replaying and show the grid as it really is.
     *
     * Phase ½ is also where a HELD figure stands, so ending on a singularity
     * needs nothing special here: the true γ is the singular one, and drawing
     * it at ½ is the transition stuck in time (§30.6).
     */
    function flipSettle() {
        flipCancel();
        syncPanel();
        draw();
    }

    // The cancel button in the reticulum's header asks through the γ set —
    // PLAN §31.10. A walk that is not wanted is dropped where it stands and
    // the true γ drawn, which is what `flipSettle` already means.
    gammaSet.onStopRequest(() => { if (flipBusy()) flipSettle(); });

    // AND THE FIRST PRESS, which is not a cancel — PLAN §30.16. The speed is
    // read fresh on every frame below, so dropping it to 0 lands the walk on
    // its next frame and leaves it there for the moves after this one: the
    // reader has said the animation is costing more than it is worth.
    gammaSet.onInstantRequest(() => {
        if (tileStyle.flipMs === 0) return;
        tileStyle.flipMs = 0;
        syncPanel();
    });

    function flipTick(now: number) {
        flipRaf = 0;
        try {
            if (!flipPath || !flipLeg) { flipSettle(); return; }
            const ms = Math.max(1, tileStyle.flipMs);
            const { gamma, from, to } = flipLeg;
            // Scaled by the span actually travelled, so a half slide takes half
            // the time and the motion reads at one speed throughout.
            const reach = Math.abs(to - from) || 1;
            const t = Math.min(1, (now - flipStart) / (ms * reach));
            flipPhase = from + (to - from) * t;
            withGamma(gamma, () => draw());
            if (t >= 1) {
                // This slide is done. Look ahead ONE, and settle if there is
                // nothing more — so a move pays for exactly the faults it has,
                // plus the one solve that says there are no more.
                const leg = nextLeg();
                if (!leg) { flipSettle(); return; }
                flipLeg = leg;
                flipStart = now;
            }
            flipRaf = requestAnimationFrame(flipTick);
        } catch (err) {
            // A FRAME THAT THROWS MUST NOT WELD THE LOCK ON. Nothing here
            // reschedules after a throw, so without this the walk would stay
            // "in flight" for the life of the page and the reticulum with it.
            // The error is rethrown: it still belongs in the console.
            try { flipCancel(); syncPanel(); } catch { /* the lock comes first */ }
            throw err;
        }
    }

    gammaSet.onChange(() => {
        const lambda = gammaSet.model.lambda ?? 1;
        if (lambda !== lambdaShown) {
            const k = lambda / lambdaShown;
            scale *= k;
            viewX /= k;
            viewY /= k;
            // THE PATCH IS A PIECE OF PLANE, not a number of view units —
            // Jake, 2026-12-19: *"Note that the 'I λ φ' control changes the
            // scaling too."* A view unit is λ world units, so inflating
            // without this leaves a radius-8 patch covering φ times the plane
            // it covered, and a frozen rect covering something other than what
            // was frozen. Divided by k, exactly as the pan is.
            if (frozenRect) frozenRect = {
                xMin: frozenRect.xMin / k, xMax: frozenRect.xMax / k,
                yMin: frozenRect.yMin / k, yMax: frozenRect.yMax / k,
            };
            if (tileStyle.collectRadius > 0) tileStyle.collectRadius /= k;
            if (frozenRadius !== null) frozenRadius /= k;
            lambdaShown = lambda;
            notifyView();
        }
        rhombCache = null;
        const was = shownGamma;
        shownGamma = [...gammaSet.model.gamma];
        const canFlip = tileStyle.flipOn && tileStyle.flipMs > 0
            && was && !flipBusy() && !flipSkip
            && typeof requestAnimationFrame === "function"
            // Whatever would DRAW the figure is reason enough to animate it:
            // faces, edges, or a dressing standing in for both (§31.19).
            && (features.penroseTiles || features.penroseEdges || dressed());
        // Nothing measured this γ, so nothing may be remembered about it.
        if (!canFlip) shownSingular = null;
        if (canFlip && was) {
            const dir = shownGamma.map((v, j) => v - was[j]);
            const span = Math.hypot(...dir);
            if (span > 1e-12) {
                const unit = dir.map((v) => v / span);
                // Did the move LEAVE a singularity, and did it LAND on one?
                // Both ends are the scan's verdict rather than a solver root
                // at a boundary, which quantized γ puts on the wrong side of
                // the end as often as not (§31.5). The start is free: it is
                // the last move's destination, already answered.
                const left = shownSingular ?? singularAt(was);
                const land = singularNow();
                shownSingular = land;
                flipPath = { from: [...was], unit, span,
                             dest: [...shownGamma], end: land };
                // A fault at the very start is the singularity being left, not
                // a crossing of its own — the half slide below plays it.
                flipDone = left ? Math.min(span, FLIP_END_TOL) : 0;
                // ONE solve to find out whether anything happens at all.
                // A move that crosses nothing — the common case — costs this
                // and no more, and draws instantly as it always did.
                const first: FlipLeg | null = left
                    ? { gamma: [...was], from: 0.5, to: 1 }
                    : nextLeg();
                if (first) {
                    flipDir = unit;
                    flipLeg = first;
                    flipStart = typeof performance === "object"
                        ? performance.now() : Date.now();
                    flipPhase = first.from;
                    gammaSet.reportAnimating(true);     // the lock goes on
                    syncPanel();
                    flipRaf = requestAnimationFrame(flipTick);
                    return;                     // the frame loop draws from here
                }
                flipPath = null;
            }
        }
        draw();
    });

    /**
     * This page's home, as a value. Whole objects rather than a walk over the
     * inventory: a copy cannot miss a field, where a walk could.
     */
    interface Baseline {
        tileStyle: TileStyle;
        features: Features;
        grid: GridStyle;
        view: View;
        visibility: Record<string, boolean>;
        gamma: GammaSnapshot;
    }
    const capture = (): Baseline => ({
        tileStyle: { ...tileStyle },
        features: { ...features },
        grid: { ...grid },
        view: { scale, x: viewX, y: viewY },
        visibility: stack.visibility(),
        gamma: captureGamma(gammaSet),
    });
    /**
     * The slices the markup names — γ, the view, the hidden layers.
     *
     * Later than the flat fields because they need things that do not exist
     * until now: the γ set, the view variables, the layer stack. Still before
     * the baseline, so an embed's γ is part of this page's home and `reset()`
     * returns to it.
     */
    {
        const sl = readSlices(config.container);
        if (sl.gamma) {
            withoutFlip(() => restoreGamma(gammaSet, {
                ...captureGamma(gammaSet),
                exact: sl.gamma!.exact, den: sl.gamma!.den,
                locked: sl.gamma!.locked, generation: sl.gamma!.generation,
                symmetry: sl.gamma!.symmetry, guard: sl.gamma!.guard,
            }));
        }
        if (sl.off) {
            for (let i = 0; i < model.n; i++) {
                gammaSet.setFamilyEnabled(i, !sl.off.includes(i));
            }
        }
        if (sl.lines) {
            for (let i = 0; i < model.n; i++) {
                gammaSet.setFamilyLine(i, sl.lines[i] ?? null);
            }
        }
        if (sl.isolated !== undefined) gammaSet.setIsolated(sl.isolated);
        if (sl.view) {
            if (sl.view.scale !== undefined) scale = sl.view.scale;
            if (sl.view.x !== undefined) viewX = sl.view.x;
            if (sl.view.y !== undefined) viewY = sl.view.y;
        }
        if (sl.hide) {
            const v: Record<string, boolean> = {};
            for (const l of stack.all()) v[l.id] = !sl.hide.includes(l.id);
            stack.setVisibility(v);
        }
        if (sl.gamma || sl.view || sl.hide || sl.off || sl.lines) draw();
    }

    let baseline: Baseline = capture();

    /**
     * Session memory — read AFTER the baseline, so `reset()` discards it and
     * returns to the markup rather than to the last visit. §9.4's order with
     * the URL gone: attributes > session > page defaults.
     */
    const sessionId = config.session
        ? (typeof config.session === "string"
            ? config.session : sessionKey(config.container))
        : null;
    /**
     * A query string outranks the session — §9.4, and it must.
     *
     * A link says *show me exactly this*. If the session were applied over it,
     * a link you shared would arrive wearing the recipient's last visit, which
     * is the one thing a link must not do. So a query carrying any setting of
     * ours suppresses the session for this load; the next draw then saves what
     * the link asked for, which is right — you are here now.
     */
    const query = config.query ?? pageQuery();
    const linked = hasQuerySetup(query);
    if (sessionId && !linked) {
        const was = loadSession(sessionId);
        if (was) {
            if (was.features) features = { ...features, ...was.features } as Features;
            if (was.tileStyle) Object.assign(tileStyle, was.tileStyle);
            if (was.grid) Object.assign(grid, was.grid);
            if (was.gamma) {
                const g = was.gamma as GammaSnapshot;
                if (Array.isArray(g.exact) && g.exact.length === model.n) {
                    withoutFlip(() => restoreGamma(gammaSet, g));
                }
            }
            if (was.view) {
                scale = was.view.scale; viewX = was.view.x; viewY = was.view.y;
            }
            if (was.hide) {
                const v: Record<string, boolean> = {};
                for (const l of stack.all()) v[l.id] = !was.hide.includes(l.id);
                stack.setVisibility(v);
            }
            if (was.growth) config.sessionSlice?.write(was.growth);
            syncPanel();
            draw();
        }
    }

    // And the link itself, over everything.
    if (linked) {
        const q = readQuery(query);
        features = { ...features, ...q.features } as Features;
        Object.assign(tileStyle, q.tileStyle);
        Object.assign(grid, q.grid);
        if (config.sessionSlice && Object.keys(q.growth).length) {
            config.sessionSlice.write(q.growth);
        }
        const sl = readSlices({
            getAttribute: (n: string) =>
                new URLSearchParams(query).get(n)
                ?? new URLSearchParams(query).get(n.replace(/^data-/, "")),
        } as unknown as Element);
        if (sl.gamma && sl.gamma.exact.length === model.n) {
            withoutFlip(() =>
                restoreGamma(gammaSet, { ...captureGamma(gammaSet), ...sl.gamma }));
        }
        if (sl.view) {
            if (sl.view.scale !== undefined) scale = sl.view.scale;
            if (sl.view.x !== undefined) viewX = sl.view.x;
            if (sl.view.y !== undefined) viewY = sl.view.y;
        }
        if (sl.hide) {
            const v: Record<string, boolean> = {};
            for (const l of stack.all()) v[l.id] = !sl.hide.includes(l.id);
            stack.setVisibility(v);
        }
        syncPanel();
        draw();
    }

    // A link that opens straight into the full-window picture — §5.100. Last,
    // after the session and the link have both had their say, so what is shown
    // is the setup the URL carries rather than a half-built default.
    if (wantsShow(query, container.id)) stage.enter();

    /** What to remember. The page scope of §9.3, and only the page scope. */
    const saveNow = () => {
        if (!sessionId) return;
        const now = capture();
        const hidden = Object.entries(now.visibility)
            .filter(([, on]) => !on).map(([id]) => id);
        saveSession(sessionId, {
            v: 1,
            features: { ...now.features } as Record<string, boolean>,
            tileStyle: { ...now.tileStyle } as unknown as Record<string, boolean>,
            grid: { ...now.grid } as unknown as Record<string, boolean>,
            gamma: now.gamma,
            view: now.view,
            ...(hidden.length ? { hide: hidden } : {}),
            ...(config.sessionSlice
                ? { growth: config.sessionSlice.read() as Record<string, boolean> }
                : {}),
        });
    };
    /**
     * Saved on a debounce, not on every change: a pan fires continuously and
     * what is worth remembering is where you ended up.
     */
    const saveSoon = debounce(saveNow, SAVE_AFTER_MS);
    if (sessionId) afterDraw.push(saveSoon);

    /**
     * This setup as markup. A named local rather than only a method, because
     * the panel's copy button needs it and the handle object does not exist
     * until the factory returns.
     */
    /** Everything that differs from home, as attributes. Shared by both. */
    const embedAttrs = (): Record<string, string> => {
        const now = capture();
        const flat: Record<string, string> = {};
        for (const f of FIELDS) {
            if (f.owner === "growth") continue;           // the growth view's own
            const here = (now[f.owner] as unknown as Record<string, unknown>)[f.key];
            const home = (baseline[f.owner] as unknown as Record<string, unknown>)[f.key];
            if (here === home) continue;
            flat[f.attr] = format(f, here);
        }
        const slices = writeSlices(
            { gamma: now.gamma, view: now.view, visibility: now.visibility },
            { gamma: baseline.gamma, view: baseline.view,
              visibility: baseline.visibility });
        return { ...flat, ...slices };
    };

    const embedNow = (opts?: { tag?: string; id?: string }): string => {
        return embedString(embedAttrs(), {
            id: config.container.id || "stage",
            width: canvas.explicit ? canvas.w : undefined,
            height: canvas.explicit ? canvas.h : undefined,
            ...opts,
        });
    };


    /**
     * This setup as a LINK — §9.4, and Jake's want #2, *"creating urls of
     * existing pages"*.
     *
     * The same attributes the embed carries, in the short spelling a person
     * reads in an address bar. Nothing writes `location`: the address bar is
     * never touched, which is what *"don't update the URL"* asked for — a link
     * on the clipboard is a different thing from a rewritten history.
     */
    const linkNow = (): string => {
        const here = globalThis.location
            ? globalThis.location.origin + globalThis.location.pathname
            : "";
        return here + queryFor(embedAttrs());
    };

    /** Full-window this picture, and a link that opens it that way — §5.100. */
    const showNow = () => stage.enter();
    const imageLinkNow = (): string => {
        // The same URL plus the one presentation parameter. Named with the
        // container's id, so a page with two canvases says WHICH — a bare
        // `?show` is accepted on the way in but is not what we write.
        const attrs = { ...embedAttrs() };
        const q = queryFor(attrs);
        const here = globalThis.location
            ? globalThis.location.origin + globalThis.location.pathname
            : "";
        const show = `${SHOW_PARAM}=${encodeURIComponent(container.id)}`;
        return here + (q ? `${q}&${show}` : `?${show}`);
    };

    /**
     * This view as SVG — PLAN §5.99, one file per container.
     *
     * The raster is closed here and nowhere else: `exportSvg` has no PNG
     * encoder, but a *page* has the live canvas, and after a recorded draw that
     * canvas still holds the last real one. So `drawKRegions` goes out as an
     * embedded `<image>` from `toDataURL()` — the one place in the program that
     * can do it, which is why the exporter takes a callback rather than
     * guessing.
     */
    const svgNow = (opts: SvgExportOptions = {}): SvgFile[] => exportSvg(
        { stack, redraw: draw },
        {
            raster: (layer) => {
                const c = layer.canvas as { toDataURL?: () => string };
                if (typeof c.toDataURL !== "function") return null;
                let url: string;
                try { url = c.toDataURL(); } catch { return null; }
                if (typeof url !== "string" || !url.startsWith("data:")) return null;
                return `<image x="0" y="0" width="${canvas.w}" height="${canvas.h}"`
                    + ` href="${url}" xlink:href="${url}"/>`;
            },
            ...opts,
        },
    );

    /**
     * Back to this page's home. A named local, like `embedNow`, because the
     * panel's reset button needs it and the handle does not exist yet.
     */
    const resetNow = () => {
        // A walk in flight is dropped rather than finished — PLAN §31.9. The
        // reticulum is locked while one runs, so `reset page` is also the way
        // back from a lock, which it cannot be if it waits its turn behind it.
        flipCancel();
        // γ first: it is the one that fires listeners and redraws of its
        // own, so everything after it lands on the restored grid. Not
        // animated: see `flipSkip`.
        withoutFlip(() => restoreGamma(gammaSet, baseline.gamma));
        // A complete snapshot, so assigning it IS replacing it — the
        // merge cannot leave a field that was switched on since.
        Object.assign(tileStyle, baseline.tileStyle);
        features = { ...baseline.features };
        Object.assign(grid, baseline.grid);
        scale = baseline.view.scale;
        viewX = baseline.view.x;
        viewY = baseline.view.y;
        stack.setVisibility(baseline.visibility);
        syncPanel();
        draw();
    };

    buildLayerPanel();
    restackPenrose();
    // The ground can change under us — §19. CSS repaints itself; a canvas does
    // not, and every ink in here was chosen against one ground or the other.
    if (typeof document !== "undefined") {
        document.addEventListener("pentagrid:theme", () => draw());
    }
    draw();



    /**
     * A change of attributes redraws — §9.8a, which is what makes the widget a
     * function of its attributes rather than a second app.
     *
     * The page's own config is NOT reapplied: the markup is the later word, so
     * a host that writes an attribute gets that attribute, and one that removes
     * it gets the view's default back rather than whatever the page had asked
     * for in code. Anything the attributes do not name is left exactly as it
     * is, so a host rewriting one attribute does not disturb the panel.
     */
    watchAttributes(config.container, () => {
        const next = readAttributes(config.container);
        features = { ...NO_FEATURES, ...next.features };
        Object.assign(tileStyle, TILE_DEFAULTS, next.tileStyle);
        Object.assign(grid, GRID_DEFAULTS, next.grid);
        syncPanel();
        draw();
    });

    return {
        redraw: draw,
        markBaseline: () => { baseline = capture(); },
        /**
         * This setup as markup — PLAN §9.8, and Jake's want #1.
         *
         * Everything that differs from this page's home, and nothing that does
         * not: §9.5's omission rule, which is what lets a newer page meet an
         * older embed and simply default the fields it never knew about.
         */
        embed: (opts) => embedNow(opts),
        link: () => linkNow(),
        attrs: () => embedAttrs(),
        show: (on = true) => (on ? stage.enter() : stage.leave()),
        showing: () => stage.showing(),
        imageLink: () => imageLinkNow(),
        svg: (opts) => svgNow(opts),

        reset: () => resetNow(),

        setFeatures,
        setGridAlpha: (a) => { grid.gridAlpha = a; draw(); },
        recenter: recenterView,
        // syncPanel as well as draw: the panel is a READING of the state, so
        // a style written from outside — an attribute, the session, a reset,
        // a page's own setup — has to move the controls with it. Without it a
        // folded row went on claiming nothing was switched on while the
        // picture showed otherwise.
        setTileStyle: (st) => {
            const wasFrozen = tileStyle.collectFreeze;
            Object.assign(tileStyle, st);
            // FREEZING CAPTURES, thawing lets go — §30.6a. Done here so every
            // route to the switch behaves the same, as §31.19's kill switch is.
            if (tileStyle.collectFreeze && !wasFrozen) {
                // The trim BEFORE the rect: `trimRadius` reads `frozenRect`,
                // and the floor is a trim the reader never set, so asking the
                // style for it would miss it.
                const trim = trimRadius();
                frozenRect = collectRect();
                frozenRadius = trim;
            } else if (tileStyle.collectFreeze && frozenRect
                       && st.collectRadius !== undefined && tileStyle.collectRadius > 0) {
                // RESIZING A FIXED PATCH — §30.12. Fixed, the rect is the whole
                // answer and `collectRadius` is not consulted, so scrolling `r`
                // moved a number and nothing else. It resizes the patch about
                // the center it was fixed on: the same piece of plane, more or
                // less of it, which is what a radius on a held patch means.
                const cx = (frozenRect.xMin + frozenRect.xMax) / 2;
                const cy = (frozenRect.yMin + frozenRect.yMax) / 2;
                const r = tileStyle.collectRadius;
                frozenRect = { xMin: cx - r, xMax: cx + r, yMin: cy - r, yMax: cy + r };
                frozenRadius = r;
            }
            if (!tileStyle.collectFreeze) { frozenRect = null; frozenRadius = null; }
            // THE KILL SWITCH KILLS WHAT IS RUNNING — §31.19, and here rather
            // than on the checkbox so that every way of turning it off works
            // the same: the panel, an attribute, a query, the session, a
            // host's own call.
            if (!tileStyle.flipOn && flipBusy()) flipCancel();
            syncPanel();
            draw();
        },
        // Copies, not the live objects: see the interface. Shallow is enough —
        // every field of both is a primitive, which tools/stateinv.test.mjs
        // counts and so would notice if one stopped being.
        getTileStyle: () => ({ ...tileStyle }),
        getFeatures: () => ({ ...features }),
        getGridAlpha: () => grid.gridAlpha,
        getPatchRadius: patchRadius,
        exposeRows,
        panelRow: (label) => panelRows.get(label),
        onFeatureOn: (cb) => { featureOnListeners.push(cb); },
        onStyleChange: (cb) => { styleWatchers.push(cb); },
        getView: () => ({ scale, x: viewX, y: viewY }),
        setScaleRange: (min, max) => { scaleMin = min; scaleMax = max; },
        setView: (v) => {
            scale = v.scale;
            viewX = v.x;
            viewY = v.y;
            // The relayed path, which deliberately does NOT notify — but a
            // host control that reads the patch back still has to follow, or
            // the side being driven reports the patch it had before.
            syncHosts();
            draw();
        },
        setGamma: (g) => gammaSet.setValues(g),
        gamma: gammaSet,
        stack,
    };
}
