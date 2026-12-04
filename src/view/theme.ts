// Light and dark, for things drawn on a canvas — PLAN §19.
//
// CSS cannot reach a canvas, so the drawing code needs its own answer. This is
// it, and it is deliberately small: which theme is in force, and one transform
// for the colors that depend on it.
//
// NOT the site chrome. `site/nav.ts` owns the switch and the stamp; this reads
// the result. An embedded canvas on someone else's page (§9.8) finds no
// `data-theme` and gets light, which is the right default for a widget.

/** The two grounds. `auto` is a choice, not a theme — it resolves to one. */
export type Theme = "light" | "dark";

/** What the document is showing. Light unless something says otherwise. */
export function themeOf(doc?: Document): Theme {
    const d = doc ?? (typeof document !== "undefined" ? document : undefined);
    return d?.documentElement?.dataset?.theme === "dark" ? "dark" : "light";
}

export const isDark = (doc?: Document): boolean => themeOf(doc) === "dark";

/** Split a CSS color into [r, g, b, a], or null if it is not one we handle. */
function parse(color: string): [number, number, number, number] | null {
    let m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(color);
    if (m) return [parseInt(m[1] + m[1], 16), parseInt(m[2] + m[2], 16),
                   parseInt(m[3] + m[3], 16), 1];
    m = /^#([0-9a-f]{6})$/i.exec(color);
    if (m) {
        const v = parseInt(m[1], 16);
        return [(v >> 16) & 255, (v >> 8) & 255, v & 255, 1];
    }
    m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)\s*(?:[,/]\s*([\d.]+)\s*)?\)$/i
        .exec(color);
    if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    return null;
}

/** Rec. 601 luma, 0 to 1 — the same weighting the §17 measurements used. */
const luma = (r: number, g: number, b: number) =>
    (0.299 * r + 0.587 * g + 0.114 * b) / 255;

/**
 * The ink for the current ground — PLAN §19.3.
 *
 * On light, every color is itself. On dark, the luma is reflected about the
 * midpoint, keeping the tint: the channels are scaled toward white or black
 * rather than replaced by gray, so PENTA_EDGE's brown survives the trip.
 *
 * Reflecting rather than patching the failures is the whole point. `boldEdges`
 * encodes emphasis as *darkness* — bold `#222`, hairline `#777`, dotted `#999`
 * — so flipping only what fails would leave that scale's spacing nonsense. The
 * reflection carries the meaning across: bold stays the most emphatic, and the
 * faintest gridline stays faint.
 *
 * **THE CALL SITE DECIDES WHAT IS AN INK.** There is no test in here for it,
 * and a first draft that tried one was worse than useless: by luma and chroma
 * alone, `#ffffff`, `#c0c0c0`, `#003366` and `#fcf084` all look like inks, and
 * all four are friend palette colors that must not move (§17.15). A palette is
 * an identity and only the code using it knows that. So this reflects whatever
 * it is handed — wrap the hairlines and the near-blacks, never a palette.
 */
export function ink(color: string, doc?: Document): string {
    if (!isDark(doc)) return color;
    const p = parse(color);
    if (!p) return color;
    const [r, g, b, a] = p;
    const L = luma(r, g, b);
    const want = 1 - L;
    // Scale toward white or black to hit the reflected luma, keeping the tint.
    let nr: number, ng: number, nb: number;
    if (want >= L) {
        const t = L >= 1 ? 0 : (want - L) / (1 - L);       // mix toward white
        nr = r + (255 - r) * t; ng = g + (255 - g) * t; nb = b + (255 - b) * t;
    } else {
        const t = L <= 0 ? 0 : want / L;                   // scale toward black
        nr = r * t; ng = g * t; nb = b * t;
    }
    const q = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
    if (a >= 1) {
        return "#" + [q(nr), q(ng), q(nb)]
            .map((v) => v.toString(16).padStart(2, "0")).join("");
    }
    return `rgba(${q(nr)}, ${q(ng)}, ${q(nb)}, ${a})`;
}
