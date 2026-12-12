/**
 * The color a singularity wears, by the SHAPE it is — PLAN §20.7, §20.16.
 *
 * A 2k-gon is neither thick nor thin — it is a stack of both — so it gets its
 * own color. The octagon and the decagon keep the purple; the two hexagons are
 * the common case and are told apart.
 *
 * Which 2k-gon it is, is named exactly by its ANGLE CODE: the sorted gaps
 * between consecutive generators in units of 180/n, a partition of n (see
 * `geometry/resolve.ts`). So the color follows the code, not the family count
 * — which only says "a hexagon" and cannot tell the two apart. That is the
 * whole of what `view/growth.ts` was missing.
 *
 * THE CONVENTION IS THE ROOF'S, in Jake's own words there
 * (`wieringa-roof/EXCEPTIONAL.md` §"The objects, in Jake's words"):
 *
 *   > O₆ is the thick hex/Long/L. It projects 2 thicks and a thin on each side.
 *   > It is filled with **pink** gas.
 *   > A₆ is the thin hex/Short/S. It projects a thick and two thins on each
 *   > side. It is filled with **green** gas.
 *   > F₂₀ is filled with **Lavender (purple)** gas.
 *
 * And the angle codes line up with it exactly, which is the useful part: `122`
 * is the thick hexagon — 2 thick + 1 thin — so `122` IS O₆, and `113` is the
 * thin one and IS A₆. The roof calls them solids and this calls them regions,
 * but a Wieringa roof's skewb and a pentagrid's 2k-gon are the same object seen
 * from two sides, so one color scheme should serve both. Jake, 2026-12-07:
 * *"Wieringa exceptional added a green shell to the A6 thin hex. and the O6
 * pink like now."*
 *
 * The green is matched to the pink in weight rather than picked for itself —
 * luma 190 against 185 — so neither hexagon reads as the more important one.
 *
 * **Why this is a module.** It was three literals in `view/pentagrid.ts`, and
 * `view/growth.ts` carried its own split — pink for any hexagon, purple for
 * the rest — so the roof could not tell O₆ from A₆ at all. That is the same
 * drift `view/pool.ts` exists to prevent for the index balls, and the same
 * bug as the VE balls' color (2026-12-12): one fact, two tables. One table,
 * so the pages cannot disagree about which shape you are looking at.
 *
 * The hues only. A caller owns its own alpha: the flat page fills a K-region
 * solid, and the roof needs a wash you can see the seated tiles through —
 * Jake: *"The center decagon is opaque and decorations don't show through."*
 */

/** The three solids of the n = 5 ladder — PLAN §8.2's π(C^k), k = 3, 4, 5. */
export const SINGULAR_INK: Readonly<Record<string, string>> = {
    /** O₆, the thick hexagon — pink, as it was. */
    "122": "#e3a0cb",
    /** A₆, the thin hexagon — green. */
    "113": "#9ed3ab",
    /** B₁₂, Bilinski's rhombic dodecahedron — the octagon. */
    "1112": "#b48ec4",
    /** F₂₀, Fedorov's rhombic icosahedron — the decagon. */
    "11111": "#b48ec4",
};

/** Anything bigger, and anything at an n whose partitions we have no ink for. */
export const SINGULAR_OTHER = "#b48ec4";

/**
 * The ink for a shape, by its angle code.
 *
 * Off n = 5 the partitions are different and more numerous — fourteen at
 * n = 7 — so an unnamed code takes the lavender the big ones wear rather
 * than inventing a hue per partition. The two hexagons are what has to be
 * told apart, and they are named.
 */
export function singularInk(code: string): string {
    return SINGULAR_INK[code] ?? SINGULAR_OTHER;
}

/**
 * `rgba(...)` of a shape's ink at the caller's own alpha, optionally darkened.
 *
 * `k` is a plain channel multiplier, which is how the roof already makes an
 * outline out of a fill (`tint`): the wash and the line it is bounded by are
 * the same hue at two weights, so the shape still names itself when only the
 * outline is drawn.
 */
export function singularWash(code: string, alpha: number, k = 1): string {
    const n = parseInt(singularInk(code).slice(1), 16);
    const ch = (sh: number) => Math.round(((n >> sh) & 0xff) * k);
    return `rgba(${ch(16)}, ${ch(8)}, ${ch(0)}, ${alpha})`;
}
