// What a dressing paints with, by the ROLE a piece plays — PLAN §32 phase 4a.
//
// Jake, 2026-12-23, having looked at the designer: *"Just remember to use the
// color scheme that's selected in the editing."* Quite — a figure drawn in one
// scheme and placed in another is two pictures, and the designer was drawing in
// a blue of its own.
//
// So the role table is here, once, where three places can read it: the tiling
// view, the KP rhombs page and the designer. It was in all three already —
// `drawCurves` declared the curve colors, `kp-rhombs.ts` copied them with the
// comment "read from the tiling page's own drawCurves", and §30.29 copied the
// next-gen, kites and ammann ones beside them. Three copies of a palette is how
// two pictures come to disagree about a color.
//
// A figure carries no colors (§32): it names a ROLE, and the dressing answers.
// That is what lets a figure designed in one palette be drawn in another, and
// why the designer can show you what the tiling will show you.
import { P1_FILL, P1_STAR, P1_PATRIOTIC } from "../geometry/clusters.js";
import { afterimage } from "./afterimage.js";
import type { Dressing } from "../state/figurelib.js";

/** The curve marking: a near-white ground, a dark sector, a blue one. */
export const CURVE_FACE = "#f2f2f2", CURVE_DARK = "#1a203b", CURVE_BLUE = "#47589c";
/** The deflation: thick gold, thin gray. */
export const NEXTGEN_THICK = "#f7d058", NEXTGEN_THIN = "#b6b6b6";
/** P2: a light kite, a darker dart. */
export const KITE = "#dfe9f3", DART = "#8fa8c2";
/** The Ammann bars, in Jake's classic red. */
export const AMMANN_RED = "#d40000";
/**
 * The pentaplex / P1 edge, and how wide it is drawn — §19.3. A near-black with
 * a trace of brown: these lines ARE the figure when penta-edge is the only
 * thing on, not a hairline round a fill, so they are heavy and they reflect
 * (`ink()` keeps the tint).
 */
export const PENTA_EDGE_INK = "rgba(38, 28, 18, 0.85)";
export const PENTA_EDGE_W = 2.2;
export const PENTA_EDGE_BOLD = 3.6;

/** What a dressing outlines its pieces with — the ink, before `ink()`. */
export function dressEdgeInk(dressing: Dressing): string {
    switch (dressing) {
        case "pentaplex": return PENTA_EDGE_INK;
        case "curves": return "rgba(0,0,0,0.45)";
        case "nextgen": return "#777";
        case "kites": return "#556";
        case "ammann": return AMMANN_RED;
    }
}

/** Which palette the P1 figures are in — `tileStyle.p1Palette`. */
export type Palette = "classic" | "afterimage" | "patriotic";

/**
 * The P1 palette, or one of its two transforms.
 *
 * `afterimage` is computed (see `view/afterimage.ts`), `patriotic` is a lookup
 * keyed by the CLASSIC color — the two things that go white, the Pe5 and the
 * ground no pentagon covers, are the same blue to begin with, so one table
 * covers both.
 */
export function p1Ink(hex: string, palette: Palette = "classic"): string {
    if (palette === "afterimage") return afterimage(hex);
    if (palette === "patriotic") return P1_PATRIOTIC[hex] ?? hex;
    return hex;
}

/**
 * What one piece of one dressing's figure is painted.
 *
 * Only the pentaplex has a palette to choose; the rest have one scheme each,
 * which is why `palette` is ignored for them rather than absent — a caller
 * should not have to know which dressings answer it.
 */
export function dressInk(
    dressing: Dressing, role: string, palette: Palette = "classic",
): string {
    switch (dressing) {
        case "pentaplex":
            return p1Ink(P1_FILL[role as keyof typeof P1_FILL] ?? P1_FILL.Pe1, palette);
        case "curves":
            return role === "blue" ? CURVE_BLUE : CURVE_DARK;
        case "nextgen":
            return role === "thick" ? NEXTGEN_THICK : NEXTGEN_THIN;
        case "kites":
            return role === "kite" ? KITE : DART;
        case "ammann":
            return AMMANN_RED;
    }
}

/**
 * The ground a dressing's figure stands on — what fills the tile under it.
 *
 * `null` where the dressing lays none: the ammann bars are lines over whatever
 * is there, and the curves' near-white is optional since §30.29 (`curveClear`),
 * so a caller that has that switch passes `clear` and gets nothing.
 */
export function dressGround(
    dressing: Dressing, palette: Palette = "classic", clear = false,
): string | null {
    switch (dressing) {
        case "pentaplex": return p1Ink(P1_STAR, palette);
        case "curves": return clear ? null : CURVE_FACE;
        case "nextgen": return NEXTGEN_THICK;
        case "kites": return KITE;
        case "ammann": return null;
    }
}
