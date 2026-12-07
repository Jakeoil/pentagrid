// The reticulum: n grid directions inside a regular decagon.
//
// GEOMETRY. A regular decagon has ten sides in five opposite pairs, and the pair
// normals are exactly {+v_j, -v_j} for the five pentagrid directions — so the
// figure and the families fit each other with nothing left over. For family j its
// own opposite pair of sides ARE its range limits: the side at +v_j is +1/2, the
// side at -v_j is -1/2, and the center is 0. Gamma therefore runs the full width
// through the center, side to side. It is NOT a radial slider from the center
// out, and at the extremes the drawn line coincides with the decagon side itself.
//
// COORDINATES. The model keeps gamma canonical in [0,1); the reticulum shows the
// congruent signed representative in [-1/2, +1/2]. That conversion is a display
// transform and nothing else — 0.8 and -0.2 are the same gamma, shown differently
// by the two instruments, which is what keeps them trivially in sync. Everything
// reported back out is unwrapped, so dragging through either 0 or the mod-1
// boundary is continuous in the state even though the picture wraps.
//
// A pure view, like ui/dials.ts. It reports moves and renders what it is told; it
// never computes the dependent value and knows nothing about pentagrids.

import { wheelNotch, snapStep, makeNotchGate } from "./wheel.js";

const NS = "http://www.w3.org/2000/svg";

/** Center-to-side distance of the decagon. Gamma's full travel is 2A. */
const A = 1;
/** Center-to-vertex. */
/** Circumradius of the 2n-gon with apothem A; the decagon's, until sync says n. */
const circ = (n: number) => A / Math.cos(Math.PI / (2 * n));
const CIRC = circ(5);   // the SPAN is fixed at the decagon's, so every n shares a frame
/** Where the family labels sit — just clear of the corners, not orbiting. */
const LABEL_R = CIRC + 0.1;
/** And the read-out, on the far side of the decagon from its own label. */
const VALUE_R = CIRC + 0.13;
/** Half-width of the active gamma's band, as a fraction of A. */
const BAND = 0.26;

export interface ReticulumState {
    values: readonly number[];
    /** The dependent index, or -1 when nothing holds the total. */
    locked: number;
    /**
     * Every axis dependent at once: the total is the driver and the offsets
     * follow it. Symmetric mode with the gammas floating.
     */
    allDependent?: boolean;
    /**
     * The five move as one and the wheel on any of them is welcome even though
     * they all float: symmetric mode with the total driving still has five
     * all-equal settings for that total, c = (Σγ + k)/n, and a notch steps k.
     * While an axis is live every axis is lit, since every one is moving.
     */
    coupled?: boolean;
    /**
     * Where the marks on a live axis go, as γ values. Default the fifths, 0 …
     * 0.8. Symmetric mode passes the five all-equal settings for the current
     * total, (Σγ + k)/n, which slide with it.
     */
    ticks?: readonly number[];
    sum: number;
    sumNote?: string;
}

export interface ReticulumOptions {
    count: number;
    /** Unit vectors, math convention (y up). Held live: the model mutates in
     *  place, so turning the star is picked up without re-mounting. */
    directions: readonly (readonly [number, number])[];
    colors: readonly string[];
    wheelStep?: number;
    wheelFine?: number;
    /**
     * A move. `how` says whether it arrived by dragging or by a wheel notch:
     * a notch is a deliberate step onto a round value and a drag is
     * continuous, so a host that bends values — the singularity snap — must
     * be able to leave the notch alone. The view does not interpret it.
     */
    onChange: (index: number, value: number, how: "drag" | "notch") => void;
    onSelect?: (index: number) => void;
    /** The user asked for a different dependent offset by clicking its label. */
    onLock?: (index: number) => void;
}

export interface Reticulum {
    element: SVGSVGElement;
    sync: (s: ReticulumState) => void;
    selected: () => number;
}

/**
 * The congruent signed representative, in [-1/2, +1/2).
 *
 * THE one place the conversion happens. +1/2 and -1/2 are the same gamma — they
 * are opposite sides of the decagon and adjacent lines of the same family — and
 * this returns the lower of the two, so the marker leaves one side and re-enters
 * at the other rather than stopping.
 */
export const signedGamma = (g: number): number => (((g + 0.5) % 1) + 1) % 1 - 0.5;

const el = (tag: string): SVGElement => document.createElementNS(NS, tag) as SVGElement;

/**
 * Mix a color towards white. The active band is the family's own color washed
 * out, so the band says *which* gamma is being driven without competing with the
 * line that says *where* it is.
 */
export function lighten(hex: string, t: number): string {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!m) return hex;
    const v = parseInt(m[1], 16);
    const mix = (c: number) => Math.round(c + (255 - c) * t);
    const r = mix((v >> 16) & 255), g = mix((v >> 8) & 255), b = mix(v & 255);
    return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const attrs = (node: SVGElement, a: Record<string, string | number>) => {
    for (const k of Object.keys(a)) node.setAttribute(k, String(a[k]));
    return node;
};

export function createReticulum(opts: ReticulumOptions): Reticulum {
    const { count, colors, directions } = opts;
    // THE UNITS FOLLOW n. A turn is 200n units — 1000 at five, the thousandths
    // the readouts always showed; 1400 at seven — so the nths sit at 200k and
    // the readout is round there. A plain notch is 100 units, half an nth
    // (a tenth at five: 000, 100, 200 …), and any modifier gives one unit.
    // Jake: "mod 1400 (n·200) for the gammas and the division into nths".
    const UNITS = 200 * count;
    const step = opts.wheelStep ?? 1 / (2 * count);
    const fine = opts.wheelFine ?? 1 / UNITS;
    const nths = [...Array(count).keys()].map((k) => k / count);
    const SPAN = 2 * LABEL_R + 0.28;

    const svg = el("svg") as SVGSVGElement;
    attrs(svg, {
        viewBox: `${-SPAN / 2} ${-SPAN / 2} ${SPAN} ${SPAN}`,
        class: "reticulum", role: "group", "aria-label": "grid offsets",
    });

    /** SVG has y down; the model has y up. Flip once, here. */
    const axisVec = (j: number): [number, number] => {
        const [x, y] = directions[j] ?? [1, 0];
        return [x, -y];
    };
    /** The direction family j's LINES run: across its axis. */
    const lineVec = (j: number): [number, number] => {
        const [x, y] = axisVec(j);
        return [-y, x];
    };

    /** The decagon's ten outward normals: every axis and its opposite. */
    function normals(): [number, number][] {
        const out: [number, number][] = [];
        for (let j = 0; j < count; j++) {
            const [x, y] = axisVec(j);
            out.push([x, y], [-x, -y]);
        }
        return out;
    }

    /**
     * How far out the labels must sit to clear the rim.
     *
     * The rim is built from the axes, so it already takes the shape of whatever
     * directions it is given — with the discrete five it is an irregular
     * 2n-gon, which is the point of showing it. What does NOT follow by itself
     * is the label ring: `circ(n)` is the regular circumradius, and an
     * irregular rim can reach further. Every axis pierces its OWN side at
     * exactly A, regular or not, so the ring has to clear the furthest corner
     * rather than track each axis.
     */
    function labelRing(): number {
        let far = circ(count);
        for (const [x, y] of corners()) far = Math.max(far, Math.hypot(x, y));
        return far;
    }

    /** Corners, as the meeting points of neighboring sides. */
    function corners(): [number, number][] {
        const ns = normals().slice().sort(
            (p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]));
        const pts: [number, number][] = [];
        for (let i = 0; i < ns.length; i++) {
            const a = ns[i], b = ns[(i + 1) % ns.length];
            const det = a[0] * b[1] - a[1] * b[0];
            if (Math.abs(det) < 1e-12) continue;
            pts.push([(A * b[1] - A * a[1]) / det, (A * a[0] - A * b[0]) / det]);
        }
        return pts;
    }

    /**
     * How far a line may run inside the decagon: the t-interval of
     * `d * u + t * w` that satisfies every side. Gives the drawn line ends, and
     * at |gamma| = 1/2 it collapses onto a side exactly.
     */
    function span(d: number, u: [number, number], w: [number, number]): [number, number] {
        let lo = -Infinity, hi = Infinity;
        for (const nrm of normals()) {
            const du = u[0] * nrm[0] + u[1] * nrm[1];
            const dw = w[0] * nrm[0] + w[1] * nrm[1];
            const slack = A - d * du;
            if (Math.abs(dw) < 1e-12) { if (slack < 0) return [0, 0]; continue; }
            const t = slack / dw;
            if (dw > 0) hi = Math.min(hi, t); else lo = Math.max(lo, t);
        }
        return lo > hi ? [0, 0] : [lo, hi];
    }

    const poly = (pts: [number, number][]) =>
        pts.map(([x, y]) => `${x.toFixed(5)},${y.toFixed(5)}`).join(" ");

    // ── structure ────────────────────────────────────────────────
    // The target goes in first so the drawing sits over it; the drawing is
    // pointer-transparent in CSS and the labels opt back in.
    const hit = attrs(el("rect"), {
        x: -SPAN / 2, y: -SPAN / 2, width: SPAN, height: SPAN,
        class: "ret-hit", fill: "transparent",
    });
    svg.appendChild(hit);

    const band = attrs(el("polygon"), { class: "ret-band", points: "" });
    svg.appendChild(band);
    // Fifth marks along the live axis — γ = 0, .2, .4, .6, .8, the uniform
    // family's Penrose stops — parallel to the family's lines, thin, the length
    // of the center cross's arm, and only while the band shows. Jake.
    // Presentation as attributes, not CSS: a stale stylesheet leaves a path at
    // the default stroke-width of 1 — a bar the size of the axis. Jake saw it.
    const ticks = attrs(el("path"), { class: "ret-ticks", d: "", fill: "none",
                                      "stroke-width": 0.007, opacity: 0,
                                      "pointer-events": "none" });
    svg.appendChild(ticks);

    const rim = attrs(el("polygon"), { class: "ret-rim", points: poly(corners()) });
    svg.appendChild(rim);

    interface AxisParts {
        group: SVGElement; line: SVGElement; grid: SVGElement;
        label: SVGElement; value: SVGElement;
    }
    const axes: AxisParts[] = [];

    for (let j = 0; j < count; j++) {
        const group = attrs(el("g"), { class: "ret-axis", "data-j": j });
        const line = attrs(el("line"), { class: "ret-line", stroke: colors[j % colors.length] });
        const grid = attrs(el("line"), { class: "ret-grid", stroke: colors[j % colors.length] });
        group.appendChild(line);
        group.appendChild(grid);
        svg.appendChild(group);

        // gamma with a real subscript: a tspan dropped and shrunk, rather than the
        // Unicode subscript characters, which are drawn too small to read at this
        // size and cannot be sized independently.
        const label = attrs(el("text"), {
            class: "ret-label", "data-j": j,
            "text-anchor": "middle", "dominant-baseline": "middle",
        });
        label.textContent = "γ";
        const sub = attrs(el("tspan"), { class: "ret-sub", dx: 0.012, dy: 0.055 });
        sub.textContent = String(j);
        label.appendChild(sub);
        label.addEventListener("pointerdown", (e) => {
            (e as PointerEvent).stopPropagation?.();
            opts.onLock?.(j);
        });
        svg.appendChild(label);

        // The value, opposite its own symbol, in canonical units of the turn —
        // 000..999 at five, the same number the dial bank shows — even though
        // the rim places it by the signed representative.
        const value = attrs(el("text"), {
            class: "ret-value", "text-anchor": "middle", "dominant-baseline": "middle",
        });
        svg.appendChild(value);
        axes.push({ group, line, grid, label, value });
    }

    // A tiny cross at the origin, no more: one arm along the active family's
    // lines, one along the dependent family's. A reference mark, not a cursor.
    const cross = attrs(el("g"), { class: "ret-cross" });
    const crossA = attrs(el("line"), { class: "ret-cross-active" });
    const crossD = attrs(el("line"), { class: "ret-cross-dep" });
    cross.appendChild(crossD);
    cross.appendChild(crossA);
    svg.appendChild(cross);

    let current: readonly number[] = new Array(count).fill(0);
    let lockedNow = count - 1;
    let allDependent = false;
    let coupled = false;
    let tickAt: readonly number[] = nths;
    const isDependent = (j: number) => allDependent || j === lockedNow;
    /** Refuse a push on a dependent axis — unless the whole set moves together. */
    const refuses = (j: number) => isDependent(j) && !coupled;
    let selected = -1;
    let hovered = -1;
    let dragging = -1;
    let dragFrom: [number, number] | null = null;
    let warnTimer: ReturnType<typeof setTimeout> | null = null;

    /** Say no, rather than graying quietly and letting a push look like it worked. */
    function refuse() {
        svg.setAttribute("data-warn", "1");
        if (warnTimer) clearTimeout(warnTimer);
        warnTimer = setTimeout(() => {
            warnTimer = null;
            svg.removeAttribute?.("data-warn");
        }, 420);
    }

    function at(e: { clientX: number; clientY: number }): [number, number] {
        const r = svg.getBoundingClientRect();
        if (!r || !r.width || !r.height) return [0, 0];
        return [
            (e.clientX - r.left) / r.width * SPAN - SPAN / 2,
            (e.clientY - r.top) / r.height * SPAN - SPAN / 2,
        ];
    }

    /** Nearest axis by perpendicular distance to its whole diameter. */
    function nearest(p: [number, number]): number {
        let best = -1, bestD = Infinity;
        for (let j = 0; j < count; j++) {
            const [ux, uy] = axisVec(j);
            const d = Math.abs(p[0] * uy - p[1] * ux);
            if (d < bestD) { bestD = d; best = j; }
        }
        return best;
    }

    const target = (p: [number, number]) => (selected >= 0 ? selected : nearest(p));

    function drive(j: number, delta: number, how: "drag" | "notch") {
        if (j < 0 || refuses(j) || delta === 0) return;
        // Unwrapped: the state runs on, only the picture wraps.
        opts.onChange(j, current[j] + delta, how);
    }

    const gate = makeNotchGate();
    hit.addEventListener("wheel", (ev) => {
        const e = ev as WheelEvent;
        // Swallowed either way. A wheel over the dependent axis does nothing, but
        // scrolling the page out from under the instrument is not "nothing".
        e.preventDefault();
        const j = target(at(e));
        const d = wheelNotch(e, { step, fine });
        if (d === 0) return;
        if (!gate(e)) return;                 // the rest of a trackpad burst
        if (refuses(j)) { refuse(); return; }
        // Land on the next multiple of the unit, not current + unit — for the
        // FINE notch as well as the coarse one.
        //
        // The fine one used to be a plain increment, and that was right while γ
        // was always already on the thousandths grid: adding a thousandth kept
        // it there. Singularity detents broke that assumption. A notch stopped
        // at a root sits at 40.3333, and from there a plain increment gives
        // 41.3333, 42.3333 … off the grid forever. Jake, 2026-12-07: *"when I
        // go forward, I expect either 41 * 5 in the sum or another (unlikely)
        // singularity"* — 41, not 41.33. Snapping to the unit gives exactly
        // that, and on a value already on the grid it is the same + unit it
        // always was.
        const unit = Math.abs(d) === step ? step : fine;
        const cur = current[j] ?? 0;
        drive(j, snapStep(cur, unit, d) - cur, "notch");
    }, { passive: false });

    hit.addEventListener("pointerdown", (ev) => {
        const e = ev as PointerEvent;
        const p = at(e);
        const j = nearest(p);
        selected = j;
        opts.onSelect?.(j);
        if (!refuses(j)) { dragging = j; dragFrom = p; } else { refuse(); }
        render();
    });

    hit.addEventListener("pointermove", (ev) => {
        const e = ev as PointerEvent;
        const p = at(e);
        if (dragging >= 0 && dragFrom) {
            const [ux, uy] = axisVec(dragging);
            // One unit of gamma is the full side-to-side width, 2A, and the line
            // runs against gamma — so dragging it along +v LOWERS gamma. The sign
            // is what keeps the line under the finger.
            const along = (p[0] - dragFrom[0]) * ux + (p[1] - dragFrom[1]) * uy;
            drive(dragging, -along / (2 * A), "drag");
            dragFrom = p;
            return;
        }
        const h = nearest(p);
        if (h !== hovered) { hovered = h; render(); }
    });

    const release = () => { dragging = -1; dragFrom = null; };
    hit.addEventListener("pointerup", release);
    hit.addEventListener("pointercancel", release);
    hit.addEventListener("pointerleave", () => {
        release();
        if (hovered !== -1) { hovered = -1; render(); }
    });

    function render() {
        const live = selected >= 0 ? selected : hovered;

        for (let j = 0; j < count; j++) {
            const { group, line, grid, label, value } = axes[j];
            const u = axisVec(j), w = lineVec(j);
            const isLive = j === live || (coupled && live >= 0);
            const dep = isDependent(j);
            group.setAttribute("class", "ret-axis"
                + (isLive ? " live" : "") + (dep ? " dependent" : ""));

            // the diameter, side to side
            attrs(line, {
                x1: -u[0] * A, y1: -u[1] * A, x2: u[0] * A, y2: u[1] * A,
            });

            // The family's line, at the signed offset. -1/2 and +1/2 land on the
            // two opposite sides; 0 passes through the center.
            //
            // NEGATED, and that is the whole of it: the model puts line n at
            // x . v_j = n - gamma_j, so raising gamma slides the family along
            // MINUS v_j. Drawing it along +v_j made the reticulum move opposite to
            // the grid it is a picture of.
            const d = -signedGamma(current[j] ?? 0) * 2 * A;
            const [lo, hi] = span(d, u, w);
            attrs(grid, {
                x1: u[0] * d + w[0] * lo, y1: u[1] * d + w[1] * lo,
                x2: u[0] * d + w[0] * hi, y2: u[1] * d + w[1] * hi,
            });

            const ring = labelRing();
            const labelR = ring + 0.1, valueR = ring + 0.13;
            attrs(label, { x: u[0] * labelR, y: u[1] * labelR });
            label.setAttribute("class", "ret-label"
                + (dep ? " dependent" : "") + (isLive ? " live" : ""));
            label.setAttribute("fill", dep ? "#aaa" : colors[j % colors.length]);

            const units = Math.round((((current[j] ?? 0) % 1) + 1) % 1 * UNITS) % UNITS;
            value.textContent = String(units).padStart(String(UNITS - 1).length, "0");
            attrs(value, { x: -u[0] * valueR, y: -u[1] * valueR });
            value.setAttribute("class", "ret-value"
                + (dep ? " dependent" : "") + (isLive ? " live" : ""));
            value.setAttribute("fill", dep ? "#bbb" : colors[j % colors.length]);
        }

        // The active gamma's range: a corridor along its axis, side to side.
        // Subordinate to the marker, and it rotates with whichever is live.
        if (live >= 0) {
            const u = axisVec(live), w = lineVec(live), b = BAND * A;
            band.setAttribute("points", poly([
                [-u[0] * A - w[0] * b, -u[1] * A - w[1] * b],
                [u[0] * A - w[0] * b, u[1] * A - w[1] * b],
                [u[0] * A + w[0] * b, u[1] * A + w[1] * b],
                [-u[0] * A + w[0] * b, -u[1] * A + w[1] * b],
            ]));
            band.setAttribute("fill", lighten(colors[live % colors.length], 0.82));
            band.setAttribute("class", "ret-band on");
            // Five ticks at the fifths, placed like the line itself: at
            // d = -signed(γ)·2A along the axis, each lying across it. Coupled,
            // every axis gets them — the five are all moving.
            const t = 0.055 * A;
            let d = "";
            for (const j of coupled ? [...Array(count).keys()] : [live]) {
                const uj = axisVec(j), wj = lineVec(j);
                for (const g of tickAt) {
                    const at = -signedGamma(g) * 2 * A;
                    const cx = uj[0] * at, cy = uj[1] * at;
                    d += `M${(cx - wj[0] * t).toFixed(4)} ${(cy - wj[1] * t).toFixed(4)}`
                       + `L${(cx + wj[0] * t).toFixed(4)} ${(cy + wj[1] * t).toFixed(4)}`;
                }
            }
            ticks.setAttribute("d", d);
            ticks.setAttribute("stroke", colors[live % colors.length]);
            ticks.setAttribute("opacity", "0.75");
        } else {
            band.setAttribute("class", "ret-band");
            ticks.setAttribute("opacity", "0");
        }

        // The cross: active arm and dependent arm, each along that family's lines.
        const arm = 0.055 * A;
        const set = (node: SVGElement, j: number) => {
            const w = j >= 0 ? lineVec(j) : ([1, 0] as [number, number]);
            attrs(node, {
                x1: -w[0] * arm, y1: -w[1] * arm, x2: w[0] * arm, y2: w[1] * arm,
            });
            node.setAttribute("opacity", j >= 0 ? "1" : "0");
        };
        set(crossA, live);
        set(crossD, allDependent ? -1 : lockedNow);

        rim.setAttribute("points", poly(corners()));
    }

    function sync(s: ReticulumState) {
        current = s.values;
        lockedNow = s.locked;
        allDependent = s.allDependent ?? false;
        coupled = s.coupled ?? false;
        tickAt = s.ticks ?? nths;
        if (selected >= 0 && refuses(selected)) selected = -1;
        render();
        const live = selected >= 0 ? selected : hovered;
        svg.setAttribute("aria-label", live >= 0
            ? `grid offsets, axis ${live} at ${signedGamma(s.values[live] ?? 0).toFixed(3)}`
            : "grid offsets");
    }

    render();
    return { element: svg, sync, selected: () => selected };
}
