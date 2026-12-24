/**
 * The defaults literals, in a module of their own.
 *
 * They lived in `view/pentagrid.ts` until `state/inventory.ts` came to derive
 * its field list from them (PLAN §9.10 step 2) and `view/pentagrid.ts` came to
 * read the container's attributes (step 5). That closed a cycle —
 * pentagrid → attributes → inventory → pentagrid — and a cycle through a
 * `const` is not a warning, it is a `ReferenceError: Cannot access
 * 'NO_FEATURES' before initialization` in six test files at once.
 *
 * So the values sit here, where nothing imports anything at runtime: the two
 * interfaces come in as `import type` and are erased, leaving a module with no
 * edges for a cycle to form along. `view/pentagrid.ts` re-exports them, so
 * every existing importer is unaffected.
 */
import type { Features, TileStyle, GridStyle } from "../view/pentagrid.js";
import type { GrowthState } from "../view/growth.js";

/**
 * THE SMALLEST PATCH — PLAN §30.6e/g. Jake, 2026-12-19: *"Radius 4 is too
 * small to be practical. The radius was partly for efficiency. Make minimum
 * radius something like 10 or more."* And: *"Always a minimum field."*
 *
 * A patch this small has barely an index window and often no singularity in
 * it at all, so what it reports is a fact about the patch and not about the
 * tiling. It is the floor on BOTH the radius a reader can hold and the patch
 * the view collects on its own: zoomed in, the tiling around the window keeps
 * being built out to here.
 *
 * Here rather than in `view/controls.ts`, which is where it started, because
 * the view needs it too and this module has no runtime edges to cycle along.
 */
export const PATCH_MIN = 10;

/**
 * Every feature off — the floor a page builds on.
 *
 * At module scope and exported so `state/inventory.ts` can DERIVE the field
 * list from it rather than keep a second copy (PLAN §9.10 step 2). A
 * hand-written inventory goes stale the first time a switch is added; one
 * read off the defaults cannot.
 */
export const NO_FEATURES: Features = {
    gridLines: true, axes: false,
    kRegions: false, kLabels: false, ammannGrid: false, intersectionDots: false,
    penroseTiles: false, penroseEdges: false, penroseVertices: false,
    penroseDecor: false,
    arrows: false,
    pseudoEdges: false,
    center: false,
    hoverRegion: false, hoverSegment: false, hoverCrossing: false,
    hoverVertex: false, hoverEdge: false, hoverFace: false,
};

/**
 * How the tiles are dressed before a page says otherwise.
 *
 * Lifted out of the factory with `NO_FEATURES` and for the same reason: the
 * inventory derives from it.
 */
export const TILE_DEFAULTS: TileStyle = {
    // The color SYSTEMS, each its own face with its own opacity — see
    // `TileStyle`. `type` is on, which is what `color: "type"` used to mean.
    // `vanilla` is the pair this has always had — §31.4.
    typeFace: true, typeOpacity: 1, typeMode: "vanilla", typeEdges: false,
    groupsFace: false, groupsOpacity: 1,
    kowalewskiFace: false, kowalewskiOpacity: 1,
    isogloss: false, ramp: 0, opacity: 1, band: 0, bandOpacity: 1,
    curves: false, pentaFace: false, pentaEdge: false, pentaShape: "penta",
    // Where the pentaplex lies: over the patch, over it with the overlaps
    // shown, or set into each tile — PLAN §32.19, where the boolean was.
    pentaPlacement: "overlay",
    claimGround: false,
    pentaBoundary: "circle",
    nextgenFace: false, nextgenEdge: false,
    kitesFace: false, kitesEdge: false, ammann: false, nextPenta: false,
    groupPentaFace: false, groupPentaEdge: false,
    // And the per-GROUP inlay, under the rhomb-groups system: one figure
    // per group rather than one per tile, so the three kinds read as three
    // shapes. §11.18.
    groupInlayFace: false, groupInlayEdge: false,
    starsFace: false, starsEdge: false,
    // The five friend tilings, one switch each — Figure 9, and Figure 8's ten
    // pairs are two of these at a time. `friend0` is the tiling on screen. §17.7.
    friend0: false, friend1: false, friend2: false,
    friend3: false, friend4: false,
    // and the weave: fill the bands and settle every crossing by height. §17.7.
    friendWeave: false,
    // Which five inks the friends wear — the paper's own by default. §17.15.
    friendPalette: "reitebuch",
    // Which of the deca's ten resolutions to show — §17.7. The half-turn and
    // the fifth, which is how pieces have always been oriented in
    // penrose-mosaic. Up and 0 is the preset's own vector, unturned.
    decaDown: false, decaFifth: 0,
    bigRhombsFace: false, bigRhombsGrid: false,
    faceEdges: false, p1Palette: "classic",
    // The group pentaplex reads against the tile's own figure, so it carries
    // its own palette and its own opacity — PLAN §31.23.
    groupPalette: "classic", pentaOpacity: 1, groupPentaOpacity: 1,
    boldEdges: false, arrowStyle: "plain", arrowDots: false,
    vertexMark: "dot", offPenrose: false,
    // The outlines, one switch per de Bruijn index AS THE MARKS NUMBER IT:
    // 1 to 4 on a Penrose patch, 1 to 5 off it. All off, so the treatment is
    // inert until asked for, and an edge is drawn only when BOTH its endpoints
    // are switched on.
    outline1: false, outline2: false, outline3: false,
    outline4: false, outline5: false,
    // How those edges are drawn: a heavy line, or §11.16's circular cut lines.
    // The width is SIGNED and in tiling units — negative is the concave band,
    // 0 is the pinch at the inscribed circle, positive is the convex lens.
    outlinePairs: false, veBalls: false, kp: false,
    // Which KP figure each dressing wears — PLAN §30.29. The crosscut is the
    // construction, so it is what every one of them starts on; the pentaplex
    // has a third, the figure built from the arrow word itself.
    pentaKp: "crosscut", nextgenKp: "crosscut",
    kitesKp: "crosscut", curveKp: "crosscut",
    // And the curves' near-white ground, off — the figure is the two sectors,
    // and the ground only ever hid what was under them (§30.29).
    curveClear: true,
    // Which figure each dressing wears — PLAN §32 phase 2. Empty is the coded
    // figure, which is what every dressing has always drawn; a name is looked
    // up in the figure library.
    pentaFigure: "", curveFigure: "", nextgenFigure: "",
    kitesFigure: "", ammannFigure: "",
    // The 2k-gon's own background, 0 to 1. Off by default — §31.3.
    bgTint: 0,
    // How long one phase-flip transition takes, in milliseconds — §30.17.
    // 0 is instantaneous, which is what a duration of nothing should mean.
    // The patch follows the view until someone says otherwise — PLAN §30.6a.
    collectRadius: 0, collectFreeze: false,
    // Off by default, and 300 ms when it is on — PLAN §31.19.
    flipOn: false, flipMs: 300,
    outlineCut: false, cutWidth: -0.12,
    // And how the band is painted: one of Figure 7's five friend colors, with
    // the fill and the arcs on their own switches. Fill alone is that figure's
    // look; both is Figure 6's fourth panel.
    cutColor: "green", cutFill: true, cutOutline: true,
};

/**
 * The growth view before a page says otherwise.
 *
 * Exported so `state/inventory.ts` derives its field list from it, as it does
 * from `NO_FEATURES` and `TILE_DEFAULTS` (PLAN §9.10 step 2).
 */
export const DEFAULTS: GrowthState = {
    grow: 0, fold: 0, band: 0.5, azimuth: 0, elevation: Math.PI / 2,
    // Two screen-widths across, and the camera does not change it — §20.16d.
    patchRadius: 2,
    // The phase flip, mid-motion: 0 and 1 are the two readings — §29.
    slide: 0,
    showResolutions: false, p1: false, penta: false, nextgen: false, kites: false,
    offPenrose: false,
    solids: false, axis: 0, direction: 1, paths: "both", pick: 0, pairGhost: false,
    arcs: false, resolve: false, indexStyle: "none",
    height: false, isogloss: false,
    edgeStyle: "normal", kowalewski: false,
};

/**
 * The grid's own look, before a page says otherwise — PLAN §10.4.
 *
 * Here with the others so `state/inventory.ts` derives these two as fields
 * like every other, which is the whole of the fix: a field gets an attribute,
 * a query parameter, a place in the embed and a place in the baseline, and
 * nothing has to remember to add it to four lists.
 */
export const GRID_DEFAULTS: GridStyle = {
    gridAlpha: 0.6,
    gridLineWidth: 1,
};
