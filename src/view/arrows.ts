/**
 * The colored arrow, as one routine — PLAN §30.19.
 *
 * The AR-pattern's markings drawn as filled outlines rather than chevrons:
 * green for a double, red for a single, and the two differ in SHAPE as well as
 * color — the double's head is longer, wider and more deeply notched — so the
 * distinction survives a reader who cannot tell the two colors apart. Settled
 * on the bench, `ui-test/arrows.html`.
 *
 * It lives in its own module for the reason `view/pool.ts` does: the tiling
 * view and the KP page draw the same object, and Jake, 2026-12-21, on finding
 * them drawn two ways: *"Why you changed the style on the arrows between
 * diagram and entry is beyond me."* One function, so it cannot drift.
 */

import type { Vec2 } from "../geometry/types.js";

/** Fractions of a unit edge: shaft half-width, head length, head half-width,
 *  and the notch where the head meets the shaft. */
export const ARROW_SHAPE = {
    double: { color: "#3aa655", SW: 0.028, HL: 0.3, HW: 0.1, ND: 0.08 },
    single: { color: "#e0423c", SW: 0.028, HL: 0.215, HW: 0.076, ND: 0.04 },
} as const;

/**
 * One arrow, from `tail` to `tip` in SCREEN coordinates.
 *
 * `scale` is pixels per tiling unit, which is what turns the shape's fractions
 * into lengths; the caller owns the mapping, so a page with its own projection
 * draws the same arrow as the view does. Nothing is drawn when the span is too
 * short to hold a head.
 */
export function drawArrow(
    ctx: CanvasRenderingContext2D,
    tail: Vec2, tip: Vec2, double: boolean, scale: number,
): void {
    const p = double ? ARROW_SHAPE.double : ARROW_SHAPE.single;
    const dx = tip[0] - tail[0], dy = tip[1] - tail[1];
    const len = Math.hypot(dx, dy);
    const sw = p.SW * scale, hl = p.HL * scale;
    const hw = p.HW * scale, nd = p.ND * scale;
    if (len < hl + 2 * sw) return;                 // no room for the head
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const P = (t: number, s: number): [number, number] =>
        [tail[0] + ux * t + nx * s, tail[1] + uy * t + ny * s];
    const ang = Math.atan2(uy, ux);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    // The back cap, from +s round to −s: a half-round tail is what keeps a
    // thin arrow from looking cut off.
    ctx.arc(tail[0], tail[1], sw, ang + Math.PI / 2, ang - Math.PI / 2);
    for (const [t, u] of [[len - hl + nd, -sw], [len - hl, -hw], [len, 0],
                          [len - hl, hw], [len - hl + nd, sw]] as const) {
        const [px, py] = P(t, u);
        ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
}
