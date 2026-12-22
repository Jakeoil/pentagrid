// Sliders wired to a view's state. Small, but every page was repeating it.

import type { GrowthHandle, GrowthState } from "./growth.js";
import type { GammaSet } from "../geometry/gamma.js";
import { describeSum } from "../geometry/gamma.js";
import { PATCH_MIN } from "../state/defaults.js";
import { downloadText, svgFilename } from "../svg/download.js";

/**
 * The page's own machinery, as buttons: copy setup, reset page, copy link,
 * export svg.
 *
 * Here rather than in `view/pentagrid.ts` because the growth pages want them
 * too — Jake, 2026-11-26: *"Add the export svg and copy setup buttons to roof
 * and grow."* They had neither, while the canvas under them had both, so the
 * two pages that most want a vector file were the two that could not ask for
 * one. A second copy of the clipboard dance is not the way to fix that.
 *
 * The host is structural — whatever has these methods — so a `PentagridHandle`
 * and a `GrowthHandle` both satisfy it, and a page passes only the buttons it
 * wants. **Pass thunks, not the methods**: a panel is built before a handle
 * exists, so `embed: (o) => embedNow(o)` defers the lookup to the click, where
 * `embed: embedNow` would read a `const` still in its temporal dead zone.
 */
export interface SetupHost {
    embed?: (opts?: { tag?: string; id?: string }) => string;
    link?: () => string;
    svg?: () => { id: string; svg: string }[];
    reset?: () => void;
    /** Full-window this picture — PLAN §5.100. */
    show?: () => void;
    /** A URL that opens straight into that. */
    imageLink?: () => string;
}

/**
 * `svg` builds the whole **image** menu, not one button.
 *
 * Jake, 2026-11-27: *"Wherever there is an export-svg, make a button/dropdown
 * called image. pressing image will allow three choices. export-svg, show, and
 * image-link."* So the name stays `svg` — every caller already asks for it by
 * that name, and what they are asking for is still *the picture* — and which
 * of the three items appear depends on which methods the host has.
 */
export type SetupButton = "setup" | "reset" | "link" | "svg";

export function addSetupButtons(
    parent: HTMLElement, host: SetupHost,
    which: readonly SetupButton[] = ["setup", "reset", "link", "svg"],
): HTMLElement {
    const said = document.createElement("span");
    said.className = "copy-said";
    /**
     * Report in place. The clipboard is asynchronous and can be refused
     * outright, and a button that says nothing leaves you unsure whether it
     * worked; so does a download that silently does not happen.
     */
    const say = (what: string) => {
        said.textContent = what;
        setTimeout(() => { said.textContent = ""; }, 2400);
    };
    const copyText = (text: string) => {
        const clip = (navigator as Navigator | undefined)?.clipboard;
        if (clip?.writeText) {
            clip.writeText(text).then(() => say("copied"), () => say("blocked"));
        } else {
            // No clipboard: say so and leave it in the console, which is the
            // one place a user can still get at it.
            console.log(text);
            say("in the console");
        }
    };
    const button = (text: string, title: string, onClick: () => void) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ret-bump";
        b.textContent = text;
        b.title = title;
        b.addEventListener("click", onClick);
        parent.appendChild(b);
        return b;
    };

    for (const kind of which) {
        if (kind === "setup" && host.embed) {
            button("copy setup",
                "This canvas as a line of markup: everything that differs from "
                + "the page's own defaults, as data- attributes. Paste it into a "
                + "page to rebuild exactly this.",
                () => copyText(host.embed!()));
        } else if (kind === "reset" && host.reset) {
            button("reset page",
                "Back to this page's own defaults: the dressings, the layers, "
                + "the view and γ. Not the view's defaults — the page's, "
                + "including anything its markup asked for.",
                () => host.reset!());
        } else if (kind === "link" && host.link) {
            button("copy link",
                "This page as a URL, with the settings as query parameters. "
                + "Opening it shows exactly this, and a link outranks whatever "
                + "the recipient was last looking at.",
                () => copyText(host.link!()));
        } else if (kind === "svg" && (host.svg || host.show || host.imageLink)) {
            // The menu, in the popup shape the reticulum's presets use: a bump
            // button and a panel that opens under it. One `image` where there
            // were two of the three things it holds and no home for the third.
            const menu = document.createElement("div");
            menu.className = "img-menu";
            parent.appendChild(menu);
            const head = document.createElement("button");
            head.type = "button";
            head.className = "ret-bump";
            head.textContent = "image";
            head.title = "This picture: as a vector file, full window, or as a "
                + "link that opens it full window.";
            const pop = document.createElement("div");
            pop.className = "img-pop";
            pop.hidden = true;
            head.addEventListener("click", () => { pop.hidden = !pop.hidden; });
            menu.append(head, pop);
            /** An item of the menu. Choosing one closes it: these are verbs. */
            const item = (text: string, title: string, onClick: () => void) => {
                const b = document.createElement("button");
                b.type = "button";
                b.className = "ret-bump";
                b.textContent = text;
                b.title = title;
                b.addEventListener("click", () => { pop.hidden = true; onClick(); });
                pop.appendChild(b);
            };
            if (host.svg) {
                item("export svg",
                    "This canvas as vector, one file per viewport, with every "
                    + "layer as a group an editor can switch off. It scales to any "
                    + "size without resampling, which is the point of it over a PNG.",
                    () => {
                        const files = host.svg!();
                        const page = (globalThis.location?.pathname ?? "pentagrid")
                            .replace(/^.*\//, "").replace(/\.html?$/, "") || "pentagrid";
                        let saved = 0, blocked = 0;
                        for (const f of files) {
                            const how = downloadText(svgFilename(page, f.id), f.svg);
                            if (how === "unavailable") blocked++; else saved++;
                        }
                        if (blocked && !saved) {
                            // Nowhere to put it: the console is the one place left.
                            for (const f of files) console.log(f.svg);
                            say("in the console");
                        } else {
                            say(saved > 1 ? `saved ${saved} files` : "saved");
                        }
                    });
            }
            if (host.show) {
                item("show",
                    "The picture, filling the window, with the page's furniture "
                    + "covered over. Escape or the exit button comes back.",
                    () => host.show!());
            }
            if (host.imageLink) {
                item("image link",
                    "A URL that opens this setup straight into the full-window "
                    + "picture — the same link as `copy link` with the showing "
                    + "asked for.",
                    () => copyText(host.imageLink!()));
            }
        }
    }
    parent.appendChild(said);
    return said;
}

/** For the φ box's own readout: λ in figures, not just as an exponent. */
const PHI = (1 + Math.sqrt(5)) / 2;
import { createGammaBank } from "../ui/dials.js";
import type { GammaBank } from "../ui/dials.js";
import { createReticulum } from "../ui/reticulum.js";
import { createSumStrip } from "../ui/sumstrip.js";
import { SINGULAR_PRESETS } from "../geometry/hunt.js";
import { slotFor, pushSlot } from "../state/slot.js";
import { captureGamma, restoreGamma } from "../state/baseline.js";
import { createFloatingPanel } from "../ui/floating.js";
import type { FloatingPanel } from "../ui/floating.js";

/**
 * What every gamma control is, whichever one a page picks.
 *
 * The dial bank and the reticulum are interchangeable — neither replaces the
 * other, and a page chooses. `GammaBank` names the dial one specifically, so
 * this is the name to use where either will do.
 */
/**
 * A mounted γ control. `push` writes the reticulum slot (§9.3) and is called
 * on the way out of a page; it is on the handle so a page, or a test, can ask
 * for it outright.
 */
export type GammaControl = GammaBank & {
    /** Write the reticulum slot (§9.3). Called on the way out of a page. */
    push?: () => void;
    /** Pull the slot. False when there is nothing in it for this grid. */
    restore?: () => boolean;
    /**
     * The `restore` button itself, so a host can put it somewhere better than
     * the presets popup. It hides itself when the slot is empty, wherever it
     * is. `mountFloatingReticulum` moves it to the title bar.
     */
    restoreButton?: HTMLElement;
};

/** The state fields a range input can drive. */
type NumericKey = {
    [K in keyof GrowthState]: GrowthState[K] extends number ? K : never
}[keyof GrowthState];

/** The state fields a checkbox can drive. */
type BooleanKey = {
    [K in keyof GrowthState]: GrowthState[K] extends boolean ? K : never
}[keyof GrowthState];
type StringKey = {
    [K in keyof GrowthState]: GrowthState[K] extends string ? K : never
}[keyof GrowthState];

export interface SliderSpec {
    /** Element id of the range input. */
    id: string;
    /** Which piece of state it drives. */
    key: NumericKey;
    /** Rendered next to it, in an element with id `${id}-value` if present. */
    format?: (v: number) => string;
}

export interface ToggleSpec {
    /** Element id of the checkbox. */
    id: string;
    key: BooleanKey;
}

/**
 * Mount the γ controls — five linked dials and a total — and wire them to a set.
 *
 * This is the seam between a page and the model: `ui/dials.ts` stays a pure view
 * that reports moves and renders what it is told, `geometry/gamma.ts` stays a
 * DOM-free model, and this is the only place that knows about both. A page
 * wanting γ controls calls this rather than building sliders of its own — which
 * is what three separate hand-wired Σγ sliders were about to become.
 */
export function mountGammaControls(
    set: GammaSet,
    container: HTMLElement,
    opts: {
        colors: readonly string[];
        sum?: boolean;
        /** Defaults to 0 … n/2, which is every family the total can name. */
        sumRange?: { min: number; max: number; step: number };
        /**
         * Which control to build. The two are plugin-interchangeable and both
         * stay: dials where space is tight or the control is incidental, the
         * reticulum where the five families are the point.
         */
        control?: "dials" | "reticulum";
    },
): GammaControl {
    if (opts.control === "reticulum") return mountReticulum(set, container, opts);
    const bank = createGammaBank({
        count: set.values().length,
        colors: opts.colors,
        // n/2 is the uniform offset ½ — the largest total worth reaching, since
        // Σγ = n·r and r is an offset mod 1. A page should not have to know that.
        sumRange: opts.sumRange ?? { min: 0, max: set.n / 2, step: 0.001 },
        onChange: (j, v) => set.setValue(j, v),
        onLock: (j) => set.setLocked(j),
        // Spreading is what makes a total control mean anything: without it the
        // locked index absorbs the whole change and you get one huge offset.
        onSum: opts.sum === false ? undefined : (v) => set.setSum(v, true),
    });
    container.appendChild(bank.element);

    const render = () => bank.sync({
        values: set.values(),
        locked: set.getLocked(),
        sum: set.values().reduce((a, b) => a + b, 0),
        // The figures describeSum can offer depend on the offsets being equal,
        // not just on their total — so it has to be told.
        sumNote: describeSum(set.getSum(), set.nudged(), set.isUniform(), set.n),
    });
    set.onChange(render);
    render();
    return bank;
}

/**
 * Scroll over a slider to step it.
 *
 * A range input ignores the wheel by default, which makes the fine ones — a
 * reading out of 62, a flip out of 5 — a matter of aiming at the thumb. One
 * notch is one step, shift is ten, and the value is snapped back onto the step
 * grid each time so a step of 0.005 does not drift.
 */
export function wheelSteps(input: HTMLInputElement, apply: () => void) {
    input.addEventListener("wheel", (ev: WheelEvent) => {
        ev.preventDefault();
        const step = parseFloat(input.step) || 1;
        const min = parseFloat(input.min), max = parseFloat(input.max);
        const base = Number.isFinite(min) ? min : 0;
        const by = (ev.deltaY < 0 ? 1 : -1) * step * (ev.shiftKey ? 10 : 1);
        let v = base + Math.round(((parseFloat(input.value) || 0) + by - base) / step) * step;
        if (Number.isFinite(min)) v = Math.max(min, v);
        if (Number.isFinite(max)) v = Math.min(max, v);
        if (String(v) === String(input.value)) return;
        input.value = String(v);
        apply();
    }, { passive: false });
}

/**
 * Bind one range input to an arbitrary setter. `bindSliders` covers a growth
 * view's own state; this is for controls that drive something else — the γ set,
 * say, which the view holds but does not own.
 */
export function bindRange(
    id: string,
    onChange: (v: number) => void,
    format?: (v: number) => string,
) {
    const input = document.getElementById(id) as HTMLInputElement | null;
    if (!input) return;
    const label = document.getElementById(`${id}-value`);
    const apply = () => {
        const v = parseFloat(input.value);
        if (!Number.isFinite(v)) return;
        onChange(v);
        if (label && format) label.textContent = format(v);
    };
    input.addEventListener("input", apply);
    wheelSteps(input, apply);
    apply();
}

/** Bind range inputs to a growth view, and push their initial values in. */
export function bindSliders(view: GrowthHandle, specs: readonly SliderSpec[]) {
    for (const spec of specs) {
        const input = document.getElementById(spec.id) as HTMLInputElement | null;
        if (!input) continue;
        const label = document.getElementById(`${spec.id}-value`);
        const apply = () => {
            const v = parseFloat(input.value);
            if (!Number.isFinite(v)) return;
            view.set({ [spec.key]: v } as Partial<GrowthState>);
            if (label && spec.format) label.textContent = spec.format(v);
        };
        input.addEventListener("input", apply);
        wheelSteps(input, apply);
        apply();
    }
}

/** Bind checkboxes to a growth view, and push their initial values in. */
export function bindToggles(view: GrowthHandle, specs: readonly ToggleSpec[]) {
    for (const spec of specs) {
        const input = document.getElementById(spec.id) as HTMLInputElement | null;
        if (!input) continue;
        const apply = () => {
            view.set({ [spec.key]: !!input.checked } as Partial<GrowthState>);
        };
        input.addEventListener("change", apply);
        apply();
    }
}

/** A control whose value is one of a few names: an edge style, a coloring. */
export interface SelectSpec {
    id: string;
    key: StringKey;
}

/**
 * Bind a `<select>` to a state key that holds one of a few names.
 *
 * The third kind of control, beside the slider and the toggle. A boolean says
 * on or off and a slider says how much; this says WHICH, and the difference
 * matters wherever the answers are alternatives rather than degrees — edges
 * none/thin/thick, color bands/Kowalewski.
 */
export function bindSelects(view: GrowthHandle, specs: readonly SelectSpec[]) {
    for (const spec of specs) {
        const el = document.getElementById(spec.id) as HTMLSelectElement | null;
        if (!el) continue;
        const apply = () => {
            view.set({ [spec.key]: el.value } as unknown as Partial<GrowthState>);
        };
        el.addEventListener("change", apply);
        apply();
    }
}

/**
 * Mount the reticulum against the same set, and hand back the same handle type.
 *
 * The set is passed `model.directions` live rather than copied: the model mutates
 * its arrays in place and never replaces them, so turning the star with
 * `setSymmetry` is picked up on the next draw with no re-mount.
 */
export function mountReticulum(
    set: GammaSet,
    container: HTMLElement,
    opts: {
        colors: readonly string[];
        /** Told the name of a preset once it has been applied. */
        onPreset?: (name: string) => void;
    },
): GammaControl {
    /**
     * Symmetric mode: every offset is the same g, so the control is one knob.
     *
     * It releases the sum, and has to. Equal offsets with a held total can only
     * meet at the discrete values g = k/n, so keeping the constraint would fight
     * every move; letting Σγ = n·g float is the honest coupling, and the Penrose
     * flag then lights at exactly those k/n where the condition is met.
     */
    let symmetric = false;
    // Symmetric mode, Jake's spec (2026-09-21): the total is the knob, solid,
    // stepped by tenths like any offset; the five gammas float — ghosted, one
    // number c = Σγ/n — but every axis shows five marks, the all-equal
    // settings for the total's phase, c = (Σγ + k)/n, and a notch on any axis
    // steps among them (c by a fifth, the total by one), every axis lit while
    // it does. Set the total to 000 and the marks sit at 000, 200 … 800; set
    // it to 500 and they slide to 100, 300 … 900.
    /**
     * Mirror mode: two-fold symmetry about γ0's axis, so γ_j = γ_{n−j} and each
     * move carries its partner. The axis is v0 wherever the frame puts it —
     * vertical with vertical-axis symmetry on, horizontal with it off — so the
     * mode follows the setting rather than forcing it (Jake: "symmetry along
     * gamma"). γ0 lies on the axis and is its own mirror; it is the one that
     * floats, holding the total at MIRROR_SUM. This is the mirror-symmetric
     * family the deca lives in (PLAN.md §5.5): (γ0, e, −e, −e, e) and its
     * neighbors.
     */
    let mirror = false;
    /**
     * Symmetric mode's half of the sum/γ choice — PLAN §18.
     *
     * The two states are the same two the normal reticulum has, and Jake wants
     * them to work the same way: *"Two states: gamma float and sum float…"*
     *
     *   sum FIXED (γ floats)  Σγ mod 1 is held, and the uniform γ can only sit
     *                         where that holds — five spots per sum, c moving
     *                         by 1/5 at a time, which changes Σγ by exactly 1
     *                         and so leaves the class alone.
     *   sum FLOAT             *"click on sigma symbol. It will gray out. Now
     *                         gammas move smoothly in all ranges and sum
     *                         reflects their sum mod 1."*
     *
     * Normal mode carries this on the γ set, as `locked` — one offset absorbs
     * the change, or nothing does. Symmetric mode cannot: all n move together,
     * so no offset can be the absorber and `locked` is −1 either way. The
     * class is held by the STEP instead, and so the choice has to live here.
     */
    let sumFloat = false;
    const MIRROR_SUM = 1;     // Jake: "sum as 100"
    const n = set.values().length;
    const partner = (j: number) => (n - j) % n;

    /**
     * Which way a drag on axis j moves the whole γ vector — dγ/dt.
     *
     * The snap solver needs this and cannot work it out: which offsets follow a
     * dragged one is this file's business, decided by the mode and the lock,
     * and `geometry/gamma.ts` only ever sees the vector that comes out.
     *
     * Null means "do not snap this move", and only one case earns it:
     * symmetric mode with the total HELD, where the n offsets step between the
     * discrete settings that keep the class — a jump of 1/n, not a path.
     *
     * Symmetric mode with the total FLOATING is a path like any other, and
     * saying otherwise was a bug — Jake, 2026-12-07: *"Reticulum set up.
     * symmetry, snap, Sum floating. Not showing singularity… gamma moving
     * 40 * 5 to 41 * 5."* All n offsets move together there, so the direction
     * is (1, 1, … 1), and the roots along it are real and dense: between γ =
     * 40 and 41 thousandths there are several, every one of them 30 points of
     * K113. The guard had been written for the held case and applied to both.
     *
     * Note what falls out for free. With the total held the direction sums to
     * zero — one axis up, the absorber down — so Σγ does not move and the snap
     * cannot leave the LI class. Jake: *"If we are staying in LI class 0."*
     * With Σγ floating it does drift, which is what releasing the total means,
     * and the uniform ray is the extreme of that: Σγ moves n times as fast as
     * any one offset, so it crosses classes freely.
     */
    function dragDir(j: number): number[] | null {
        if (symmetric) return sumFloat ? new Array(n).fill(1) : null;
        const dir = new Array(n).fill(0);
        dir[j] = 1;
        if (mirror) {
            if (j === 0) return null;              // the float; inert
            const p = partner(j);
            if (p !== j) dir[p] = 1;
            dir[0] = p !== j ? -2 : -1;            // γ0 holds the total for both
            return dir;
        }
        const locked = set.getLocked();
        if (locked >= 0 && locked !== j) dir[locked] = -1;
        return dir;
    }

    /**
     * The dragged value, pulled onto the nearest singularity when snapping is on.
     *
     * The proposal is formed first and the solve runs from THERE, not from where
     * γ is now: a drag that has just stepped off a crossing is then pulled back
     * onto it, which is what makes it a detent rather than a one-way door.
     */
    function snapped(j: number, v: number): number {
        const dir = dragDir(j);
        if (!dir) return v;
        const cur = set.values();
        const d = v - (cur[j] ?? 0);
        const t = set.snapAlong(cur.map((g, k) => g + d * dir[k]), dir);
        return t === null ? v : v + t * dir[j];
    }

    /**
     * A NOTCH, caught by a singularity on its way — PLAN §20.11.
     *
     * Jake, 2026-12-07: *"I expect the sum to show a warning color indicating
     * that it's stopping and smelling the roses, then, when I go forward, I
     * expect either 41 * 5 in the sum or another (unlikely) singularity."*
     *
     * That is `snapStepWith` applied to singularities, and the shape of it was
     * already written for the thirds in `ui/wheel.ts`: *"a detent is taken only
     * when it falls strictly between where you are and where the plain step
     * would have put you: sitting on one, the next notch leaves it."* Stepping
     * γ by a thousandth with a singularity in between should stop at the
     * singularity and leave it on the next notch.
     *
     * I had excluded notches from the snap outright, on the reasoning that a
     * notch is a deliberate step onto a round offset. That is true and it is
     * not a reason to pass through a singularity — the thirds make exactly the
     * same trade on the sum strip and stop. It also made the mode untestable
     * the way Jake was testing it, which is by wheeling one thousandth at a
     * time and watching the hexes flip.
     *
     * ONE-SIDED, which is what makes it a tour rather than a magnet: the window
     * opens just ahead of here and closes at the plain step, so the root found
     * is the FIRST one in the direction of travel. Nothing in it and the notch
     * lands where it meant to.
     *
     * "Just ahead" is one whole numerator of the denominator, not an epsilon.
     * A γ parked on a singularity is the nearest REPRESENTABLE value to it, up
     * to half a numerator away, so a hairline window would rediscover the root
     * underfoot and the wheel would seize. Real gaps are a thousand numerators
     * wide (§20.8, §20.10), so there is no risk of stepping over one.
     */
    /**
     * THE THREE STOPS A SINGULARITY BECOMES — PLAN §30.17. Jake, 2026-12-22:
     * *"When in snap mode, when you hit the singularity, record the before
     * during and after points and stop and display the before point pattern
     * with the sum indicator green, scrolling forwards will then show the
     * during (red) and after (green). then the scrolling will continue
     * normally. The previous values will be reusable for scrolling back. This
     * is until the next encounter."*
     *
     * A singularity used to be ONE stop: the wheel landed on it and the next
     * notch left. But the interesting thing about a flip is the pair of
     * tilings on either side of it, and those were a notch away in each
     * direction with nothing marking them. Now the wheel stops three times —
     * before, at, after — and the sum strip's own color says which is which,
     * since it reads the concurrency count: none, some, none.
     *
     * The gap is 0.0005, fifteen units of the denominator, and it is bounded
     * on both sides:
     *
     * - **big enough** that the stop reads as REGULAR. Measured: at ±5 units
     *   the scan still reports the concurrency — the snap tolerance is
     *   deliberately loose, so that a quantized landing still reads singular —
     *   and at ±10 it reports none, on a one-dial direction and on the uniform
     *   ray alike.
     * - **small enough** that a notch out of the far stop still lands on the
     *   round offset it was always going to. Jake's §20.11 sequence wants 41×5
     *   on the nose after the roses, and at 0.0008 the far stop sat past 41
     *   and the wheel went to 42.
     *
     * Being under a notch is also what lets a step back from `after` find the
     * root again and re-arm the same three stops in reverse — *"reusable for
     * scrolling back"*, with no stale gate carried around.
     */
    const GATE_GAP = 0.0005;
    let gate: {
        j: number;
        /** In the order the wheel will meet them, traveling `sgn`. */
        stops: [number, number, number];
        at: number;
        sgn: number;
    } | null = null;

    function notched(j: number, v: number): number {
        const dir = dragDir(j);
        if (!dir) return v;
        const cur = set.values();
        const span = v - (cur[j] ?? 0);
        if (span === 0) return v;
        const here = cur[j] ?? 0;
        // AN ARMED GATE TAKES THE STEP, in whichever direction it is turned.
        // Dropped the moment γ is not where the gate left it — a preset, a
        // reset or the other dial moved, and the stops mean nothing.
        if (gate && gate.j === j) {
            // Half a quantum: γ is carried as a rational over the denominator,
            // so a stop is stored as the nearest representable value to it and
            // never as the number that was asked for.
            if (Math.abs(here - gate.stops[gate.at]) < 0.5 / set.denominator) {
                // Traveling the way the gate was armed advances through the
                // stops; turning round retreats through them. Not the sign of
                // the span alone: a gate armed on a backward notch has its
                // stops in backward order, and reading the span as the index
                // step walked straight out of it and re-armed on the same
                // root — the wheel stuck.
                const k = gate.at + (span > 0 ? 1 : -1) * gate.sgn;
                if (k >= 0 && k <= 2) { gate.at = k; return gate.stops[k]; }
            }
            gate = null;                            // off the end, or stale
        }
        const past = 1 / set.denominator;
        if (Math.abs(span) <= past) return v;       // shorter than the dead zone
        const window = span > 0
            ? { lo: past, hi: span }
            : { lo: span, hi: -past };
        const t = set.snapAlong(cur, dir, window);
        if (t === null) return v;
        const root = here + t * dir[j];
        // ARM, and stop at the near side of it. `before` never lands behind
        // where the wheel already is: a root closer than the gap would
        // otherwise send the first notch backwards.
        const sgn = span > 0 ? 1 : -1;
        const back = root - sgn * GATE_GAP;
        const before = sgn > 0 ? Math.max(back, here) : Math.min(back, here);
        // Quantized, because that is what the set will store: comparing a stop
        // against a γ that was rounded to the denominator is how the first
        // version of this dropped its own gate on every notch and seized.
        const q = (x: number) => Math.round(x * set.denominator) / set.denominator;
        gate = { j, stops: [q(before), q(root), q(root + sgn * GATE_GAP)], at: 0, sgn };
        return gate.stops[0];
    }

    const ret = createReticulum({
        count: n,
        directions: set.model.directions as readonly (readonly [number, number])[],
        colors: opts.colors,
        onChange: (j, raw, how) => {
            // LOCKED WHILE THE PICTURE CATCHES UP — PLAN §30.18. Jake,
            // 2026-12-14: *"The reticulum could be locked out until animation
            // catches up."* A phase flip plays the states a γ move passed
            // through, so for its duration the drawing is behind the model.
            // Refusing the next move is his answer to that, and a better one
            // than letting the two drift or cancelling the motion halfway.
            // And the dials SNAP BACK, rather than keeping the position the
            // drag put them in — PLAN §31.9. The reticulum moves its own
            // handle and asks afterwards; refusing without re-rendering left
            // it showing a γ the model never took, with no later event to put
            // it right. Jake, 2026-12-15: *"reticulum not functioning."*
            if (set.animating()) { render(); return; }
            // A drag takes the nearest singularity either way; a notch takes
            // the first one between here and where it was going, and otherwise
            // lands on the round offset it meant to.
            const v = how === "drag" ? snapped(j, raw) : notched(j, raw);
            if (symmetric) {
                const c = set.values()[j] ?? 0;
                // Floating, γ goes wherever it is dragged and Σγ follows it.
                // Held, it steps a fifth at a time between the settings that
                // keep the class — the five spots.
                set.setValues(new Array(n).fill(
                    sumFloat ? v : c + Math.sign(v - c) / n));
                return;
            }
            if (mirror) {
                if (j === 0) return;                      // the float; inert
                const values = set.values();
                values[j] = v; values[partner(j)] = v;
                set.setValues(values);
                return;
            }
            set.setValue(j, v);
        },
        // -1 is Sigma itself: hold nothing, and every offset goes free. Mirror
        // mode's lock is part of the mode and stays put; symmetric mode has no
        // lock to set, so clicking a γ there re-fixes the sum instead.
        onLock: (j) => {
            if (symmetric) { sumFloat = false; render(); return; }
            if (!mirror) set.setLocked(j);
        },
    });

    const wrap = document.createElement("div");
    wrap.className = "reticulum-wrap";
    wrap.appendChild(ret.element);

    // Sigma gets a handle of its own, not a line of text: the offsets each have a
    // whole axis to move along and the total is the same kind of quantity. The
    // span is symmetric so 0 sits in the middle — the old 0..n/2 range clamped at
    // the bottom, which made the wheel dead downwards at the default Σγ = 0.
    const strip = createSumStrip({
        count: n,
        // Read at sync time, not pushed: the view reports the count while it
        // draws, and the view's γ listener is registered before this one, so
        // by the time `render` runs the number is the one just drawn.
        singular: () => set.snapping() && set.concurrencies() > 0,
        onChange: (v) => { if (!set.animating()) set.setSum(v, true); },
        onRelease: () => {
            if (symmetric) { sumFloat = true; render(); return; }
            set.setLocked(-1);
        },
    });
    wrap.appendChild(strip.element);

    const tools = document.createElement("div");
    tools.className = "ret-tools";

    /**
     * The third row — PLAN §20.9. Jake, 2026-12-07: *"On reticulum, add third
     * (new) line at the bottom, move and center `presets` and `settings`
     * button there."*
     *
     * The instrument's rows each say one kind of thing, and the two buttons
     * were the odd pair out: the first row is the modes you set on the γ
     * vector, the second the exponents, and these two open catalogs. On the end
     * of the mode row they also pushed its width around as the checkbox labels
     * changed, so a row of their own is steadier as well as tidier.
     */
    const bumps = document.createElement("div");
    bumps.className = "ret-tools ret-bumps";

    const symBox = document.createElement("label");
    symBox.className = "ret-check";
    const symInput = document.createElement("input");
    symInput.type = "checkbox";
    symInput.addEventListener("change", () => {
        symmetric = symInput.checked;
        sumFloat = false;                      // it starts held, as it always has
        if (symmetric) {
            mirror = false; mirrorInput.checked = false;
            // Nothing can hold the total while all n move together.
            set.setLocked(-1);
            const g = set.values()[Math.max(ret.selected(), 0)] ?? 0;
            set.setValues(new Array(n).fill(g));
        }
        render();
    });
    symBox.appendChild(symInput);
    symBox.appendChild(document.createTextNode(" symmetric"));
    tools.appendChild(symBox);

    const mirrorBox = document.createElement("label");
    mirrorBox.className = "ret-check";
    const mirrorInput = document.createElement("input");
    mirrorInput.type = "checkbox";
    mirrorInput.title = "Two-fold symmetry about γ\u2080's axis: γ\u2081 = γ\u2084, "
        + "γ\u2082 = γ\u2083, each move carrying its mirror partner. γ\u2080 floats "
        + "to hold Σγ = 1. The deca lives here.";
    mirrorInput.addEventListener("change", () => {
        mirror = mirrorInput.checked;
        if (mirror) {
            symmetric = false; symInput.checked = false;
            set.setLocked(0);
            set.setSum(MIRROR_SUM, false);
            // Fold the current vector onto the mirror: each pair to its mean.
            const values = set.values();
            for (let j = 1; j < partner(j); j++) {
                const m = (values[j] + values[partner(j)]) / 2;
                values[j] = m; values[partner(j)] = m;
            }
            set.setValues(values);
        }
        render();
    });
    mirrorBox.appendChild(mirrorInput);
    mirrorBox.appendChild(document.createTextNode(" mirror"));
    tools.appendChild(mirrorBox);

    /**
     * Snap to singularity — PLAN §20. Jake: *"a setting on the reticulum that
     * would jump to that setting while moving, and show the singularities in
     * the current manner (usually just pink hexagons)."*
     *
     * A way of dragging rather than a property of the offsets, so it is not
     * persisted — like which axis is selected, and like symmetric and mirror
     * above. A page comes up with it off.
     */
    const snapBox = document.createElement("label");
    snapBox.className = "ret-check";
    const snapInput = document.createElement("input");
    snapInput.type = "checkbox";
    snapInput.title = "Dragging an offset lands on the nearest concurrency in "
        + "view instead of passing through it — a tour of the singularities, "
        + "shown the usual way. With the total held the class does not move. "
        + "Wheel notches are left alone.";
    snapInput.addEventListener("change", () => set.setSnapping(snapInput.checked));
    snapBox.appendChild(snapInput);
    snapBox.appendChild(document.createTextNode(" snap"));
    tools.appendChild(snapBox);

    /**
     * STEP TO A SINGULARITY, AND OFF ONE — PLAN §30.6b. Jake, 2026-12-17:
     * *"Improvement to snap function. After a singularity, go forward to next
     * non-singularity."* And 2026-12-18: *"I'd like to implement that snap
     * to/from singularity function."*
     *
     * Two actions rather than a mode, along the UNIFORM direction — all five
     * offsets together, which is the sum axis and the ray the research
     * scenario walks.
     *
     * - **to**: the next concurrency ahead.
     * - **off**: the midpoint of the gap the current γ is in, which is the
     *   furthest point from a singularity there is between two of them. From
     *   a singularity that is "forward to the next non-singularity" with a
     *   definite destination rather than an epsilon nobody can choose.
     *
     * Both read the view's own solver through `probeAlong`, so they see the
     * same concurrencies the picture does and work with snap off.
     */
    /** The two steps, built here and parked in the settings popup below. */
    const hops: HTMLElement[] = [];
    {
        const ray = new Array(set.n).fill(1 / Math.sqrt(set.n));
        /**
         * How far ahead the next singularity is, skipping the one we are
         * already standing on.
         *
         * γ is quantized — thousandths on the dials, 1/30000 underneath — so
         * landing on a singularity lands a hair short of it, and asking again
         * finds the same root and goes nowhere. Measured: the residual is
         * about 6e-5 in the class, so a root within 1e-3 is the one under our
         * feet and the question is what comes after it.
         */
        const nextAhead = () => {
            const g = set.values();
            const first = set.probeAlong(g, ray, { lo: 1e-9, hi: 0.5 });
            if (first === null) return null;
            if (first > 1e-3) return first;
            return set.probeAlong(g, ray, { lo: first + 1e-6, hi: 0.5 }) ?? null;
        };
        const hop = (to: "singular" | "regular") => {
            const ahead = nextAhead();
            if (ahead === null) return;
            // FORWARD, always — Jake: "After a singularity, go forward to next
            // non-singularity." Half way to the next one is inside the gap we
            // are in and is the furthest from either end of it.
            const t = to === "singular" ? ahead : ahead / 2;
            const g = set.values();
            // All five move together, which needs the total released — and
            // then the lock goes back, because which index holds the total is
            // the reader's setting and not this button's business.
            const held = set.getLocked();
            set.setLocked(-1);
            set.setValues(g.map((v, j) => v + t * ray[j]));
            set.setLocked(held);
            render();
        };
        const step = (label: string, title: string, to: "singular" | "regular") => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "ret-hop";
            b.textContent = label;
            b.title = title;
            b.addEventListener("click", () => hop(to));
            // IN THE SETTINGS POPUP, not the tools row — PLAN §30.18. Jake,
            // 2026-12-22: *"Move them into the settings popup. […] Too much
            // real estate."* Symmetric, mirror and snap are modes read while
            // working; these two are a journey taken once, and they were
            // costing the width of two labels beside them.
            hops.push(b);
            return b;
        };
        step("\u2192\u2736", "Move every offset together to the NEXT singularity ahead "
            + "— the next γ at which three gridlines meet somewhere in view. The total "
            + "is released first, so the five move as one and the class moves with them.",
            "singular");
        step("\u2192\u25cb", "Move to the middle of the gap between singularities — the "
            + "furthest a γ can be from one, and what \"off a singularity\" should mean "
            + "when the step size is nobody's to choose. From a singularity it is the "
            + "next regular γ in the plain sense.", "regular");
    }

    // The presets, behind a button: a popup of the caps and the singularity
    // catalog. Jake's list and order. A preset is the whole phase vector, so it
    // releases the total first, as the Caps/Hunt rows did; the name goes back to
    // the caller, which puts it on the title bar.
    const PRESET_ORDER = ["sun", "star", "deca", "decagon", "couple",
                          "octagon", "1 thick", "2 thick", "1 thin", "2 thin"];

    /**
     * What the title bar says, which is what the slot carries out.
     *
     * Jake: *"As for the preset, it only sets things, among them the title bar.
     * If things changed, that's what's saved."* So the label is a preset's name
     * and nothing updates it when γ is then edited — the VALUES saved are the
     * edited ones, and the name stays what the title bar is showing. A page
     * that has not touched a preset carries the default.
     */
    let label = "Reticulum · γ";
    const presetBtn = document.createElement("button");
    presetBtn.className = "ret-bump";
    presetBtn.textContent = "presets";
    presetBtn.title = "The caps and the singularity catalog";
    const popup = document.createElement("div");
    popup.className = "ret-presets";
    popup.hidden = true;

    /**
     * `restore` — the reticulum slot, pulled. PLAN §9.3, step 4 of §9.10.
     *
     * A verb among nouns, and first, because it is what you came to the new
     * page to click. Jake: *"Add preset named 'restore' to pull it off the
     * stack on the new page. (In this case the title bar will show what's in
     * the stack, not restore)"* — so the BUTTON says restore and applying it
     * puts the slot's own label on the title bar.
     *
     * Shown only when there is something in the slot that fits this grid:
     * `slotFor` refuses a heptagrid's seven numerators to a pentagrid page.
     * Hidden rather than disabled, since a control for a thing that is not
     * there is noise.
     *
     * And it does NOT reset the generation. `restoreGamma` takes the
     * generation out of the slot: a reticulum carried from a deflated page
     * arrives deflated, which is the whole point of carrying it. A single
     * click on a catalog preset now behaves the same way — see `load` below —
     * so restore is no longer the exception it was between 2026-10-23 and
     * 2026-11-27.
     */
    const restoreBtn = document.createElement("button");
    restoreBtn.type = "button";
    // Not `preset`: it shares the popup but it is a VERB, not an entry in the
    // catalog — it sets no particular γ, it sets the one you carried. The
    // distinct class keeps it out of anything enumerating the catalog, which
    // two tests do, and which is the honest reading rather than a workaround.
    restoreBtn.className = "ret-restore";
    restoreBtn.textContent = "restore";
    const syncRestore = () => {
        const slot = slotFor(set.n);
        restoreBtn.hidden = !slot;
        restoreBtn.title = slot
            ? `The reticulum carried from the last page: ${slot.label}. `
              + "Its own name goes on the title bar, not this one."
            : "";
    };
    const restore = () => {
        const slot = slotFor(set.n);
        if (!slot) return false;
        symmetric = false;
        symInput.checked = false;
        mirror = false;
        mirrorInput.checked = false;
        restoreGamma(set, slot.gamma);
        label = slot.label;
        opts.onPreset?.(slot.label);
        render();
        return true;
    };
    restoreBtn.addEventListener("click", restore);
    // Appended by the settings popup below, not here — §30.18 moved it out of
    // the presets popup and the title bar alike. (A real DOM would move the
    // node on the second append and leave no trace of the first; the test
    // stub keeps both, which is how the double-append showed up at all.)
    syncRestore();

    for (const name of PRESET_ORDER) {
        const p = SINGULAR_PRESETS.find((q) => q.name === name);
        if (!p) continue;
        const b = document.createElement("button");
        b.type = "button";
        b.className = p.penrose ? "preset" : "preset not-penrose";
        b.textContent = p.name;
        b.title = p.note
            + " — click for its γ alone, leaving ℐ, λ and φ where they are; "
            + "double-click to load it as the catalog writes it, at λ = φ⁰.";
        /**
         * Load a preset. `home` is the double click.
         *
         * **A click is γ and nothing else.** Jake, 2026-11-27: *"Setting a new
         * preset currently changes the I-lambda-gamma settings on the
         * reticulums. This is usually not the intension. Make it so those
         * settings do not get reset unless the preset is double clicked."*
         *
         * It used to reset the generation on every click (2026-10-23, *"reloading
         * preset does not set phi back to 0 either"*), and the argument for that
         * still holds for what the catalog IS: every entry is written at λ = φ⁰,
         * so a preset loaded at φ⁻³ and drawn at that spacing is not the picture
         * the catalog describes. What it got wrong is which gesture that belongs
         * to. Running through the catalog while looking at one generation is the
         * common act, and having the exponents snap back under you each time
         * makes the two settings fight: you set the generation, pick the next
         * preset, and the generation is gone.
         *
         * So the two readings get a gesture each. A click changes γ. A double
         * click says *the catalog's own picture*, which means both exponents to
         * zero — ℐ and λ, and so φ with them.
         *
         * A double click arrives as click, click, dblclick, so the γ is applied
         * twice before the homing. That is why `load` is idempotent in γ and
         * takes no history: the only difference the third call makes is the
         * exponents.
         */
        const load = (home: boolean) => {
            symmetric = false;
            symInput.checked = false;
            mirror = false;
            mirrorInput.checked = false;
            // γ₀ floats and the SUM is held, rather than the sum floating.
            // Jake, 2026-10-17: a preset is a point in the singularity
            // catalog and the catalog is indexed by Σγ — the decagon needs
            // every γⱼ integral, a couple needs Σγ ∈ ℤ — so the thing to
            // preserve while exploring around one is the total. Locked at −1
            // the first dial you touch moved the sum and left the class.
            set.setLocked(-1);
            if (home) {
                // Both exponents, not just the generation: the row is one
                // identity in three terms, m + q = t, so leaving the
                // normalization behind would home ℐ and move φ by exactly the q
                // left over — which is not "as the catalog writes it" either.
                //
                // `setGeneration` rather than deflate/inflate, which is right
                // HERE and nowhere else: a step of the generation is a map on γ
                // that happens to rescale, but the γ is about to be overwritten
                // wholesale on the next line, so there is no γ to carry.
                set.setGeneration(0);
                set.setNormalization(0);
            }
            set.setValues(p.gamma.map((q) => q / p.den));
            set.setLocked(0);
            label = p.name;                 // what the slot will carry out
            // The popup stays up, like settings: dismissed by its own button,
            // so a run through the catalog is one click per entry. Jake.
            opts.onPreset?.(p.name);
            render();
        };
        b.addEventListener("click", () => load(false));
        b.addEventListener("dblclick", () => load(true));
        popup.appendChild(b);
    }
    presetBtn.addEventListener("click", () => {
        popup.hidden = !popup.hidden;
        if (!popup.hidden) settings.hidden = true;
    });
    if (n === 5) bumps.appendChild(presetBtn);     // the catalog is the pentagrid's

    // Settings, behind a button of the same kind: things about the instrument
    // itself rather than a phase vector. One so far.
    const settingsBtn = document.createElement("button");
    settingsBtn.className = "ret-bump";
    settingsBtn.textContent = "settings";
    settingsBtn.title = "How the reticulum and the grid are laid out";
    const settings = document.createElement("div");
    settings.className = "ret-presets ret-settings";
    settings.hidden = true;
    {
        // Vertical-axis symmetry: the star turned a quarter turn so v0 points
        // up and the picture is mirror-symmetric about the vertical. A
        // rotation of the frame and nothing else — see makeDirections.
        const lbl = document.createElement("label");
        lbl.className = "ret-check";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = set.getSymmetry();
        cb.title = "Turn the star a quarter turn so v\u2080 points up and the picture "
            + "is mirror-symmetric about the vertical axis. A rotation of the whole "
            + "frame: nothing about the tiling changes but its orientation.";
        cb.addEventListener("change", () => set.setSymmetry(cb.checked));
        lbl.appendChild(cb);
        lbl.appendChild(document.createTextNode(" vertical-axis symmetry"));
        settings.appendChild(lbl);
        set.onChange(() => { cb.checked = set.getSymmetry(); });
    }
    {
        // Hills for dales — PLAN §17.9. Its neighbor above settles where UP is
        // in the plane; this settles which way is up in HEIGHT. Both are
        // conventions: neither moves a tile, and both change every reading
        // taken downstream. Jake asked for it here, beside that one.
        //
        // The Wieringa roof has two lifts, s and 5 − s, and both are honest —
        // the index flips with ceiling against floor, or γ against −γ.
        // Reitebuch's paper reads it the other way round from us, which is how
        // it came up.
        const lbl = document.createElement("label");
        lbl.className = "ret-check";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = set.getHeightFlip();
        cb.title = "Read the lift as 5 \u2212 s instead of s \u2014 hills for dales. "
            + "The weave's over and under reverses and the height shading inverts "
            + "with it; the isoglosses do not move, being contours of the same "
            + "function. Reitebuch's paper uses the other convention from ours, so "
            + "this is what matches his figures. No tile moves.";
        cb.addEventListener("change", () => set.setHeightFlip(cb.checked));
        lbl.appendChild(cb);
        lbl.appendChild(document.createTextNode(" reverse hills and dales"));
        settings.appendChild(lbl);
        set.onChange(() => { cb.checked = set.getHeightFlip(); });
    }
    {
        // THE TRAVEL, and `restore` with it — §30.18. Jake: *"You can put
        // restore in there too. It is almost never used."* A rule above them,
        // since they are verbs and what is above is a pair of conventions.
        const rule = document.createElement("div");
        rule.className = "ret-settings-rule";
        settings.appendChild(rule);
        const row = document.createElement("div");
        row.className = "ret-settings-row";
        for (const b of hops) row.appendChild(b);
        row.appendChild(restoreBtn);
        settings.appendChild(row);
    }
    settingsBtn.addEventListener("click", () => {
        settings.hidden = !settings.hidden;
        if (!settings.hidden) popup.hidden = true;
    });
    bumps.appendChild(settingsBtn);

    wrap.appendChild(tools);

    // The three exponents, as symbol-and-box pairs: ℐ for the inflation, λ for
    // the normalization, φ for the two added — which is the power of φ the
    // spacing actually is. Jake, 2026-11-12: "Cannot read exponents. too
    // small. Separate symbol from exponent, each exponent in it's own _fixed
    // sized_ scrollable box... Like the gamma/sum decagon above, one of the
    // symbols may be floated, unscrollable, but the sum, of course, must
    // always be correct."
    //
    // THE SYMBOLS, since they are easy to mistake for each other: ℐ is U+2110
    // SCRIPT CAPITAL I (an I, not a J — `\mathscr{I}`), λ is U+03BB, and φ is
    // U+03C6 GREEK SMALL LETTER PHI, which is LaTeX's `\varphi`. The same
    // characters are in PLAN.md, because the documentation is Markdown with
    // the literal codepoints rather than LaTeX — so what is written and what
    // is drawn cannot drift apart.
    //
    // ONE IDENTITY, THREE TERMS. m + q = t, and the row shows all three with
    // one of them computed from the other two, exactly as Σγ is computed from
    // the offsets above. φ floats by default, since the total is what the
    // other two decide. Click a symbol and that term floats instead, which is
    // how the row changes meaning rather than just appearance:
    //
    //   φ floats    ℐ inflates (γ and λ), λ rescales alone — the plain case
    //   λ floats    ℐ deflates IN PLACE: the tiling steps down a generation
    //               and is drawn at the same size, because q absorbs it
    //   ℐ floats    hold the normalization, move the total, and let the
    //               generation follow — scrolling either one moves γ
    //
    // The boxes are fixed width and monospaced so a minus sign cannot shift
    // the digits under the pointer: "not jitter when negative numbers."
    const gen = document.createElement("div");
    gen.className = "ret-tools ret-gen";
    gen.hidden = n !== 5;

    type TermKey = "I" | "lambda" | "phi";
    /** Which term is computed from the other two. */
    let floated: TermKey = "phi";

    /** U+2212, so a negative exponent is a minus and not a hyphen. */
    const show = (v: number) => (v < 0 ? "\u2212" : "") + Math.abs(v);

    /**
     * Move one term by d, holding whichever two the float leaves free.
     *
     * The model has two settings, m and q; t is their sum and is never stored.
     * So every case below ends in the same two calls, and the only question is
     * what the pair becomes.
     */
    const bump = (key: TermKey, d: number) => {
        const m = set.getGeneration(), q = set.getNormalization();
        let nm = m, nq = q;
        if (floated === "phi") {
            if (key === "I") nm = m + d;
            else if (key === "lambda") nq = q + d;
        } else if (floated === "I") {
            // Free: q and t, with m = t − q.
            if (key === "lambda") { nq = q + d; nm = m - d; }
            else if (key === "phi") { nm = m + d; }
        } else {
            // λ floats. Free: m and t, with q = t − m.
            if (key === "I") { nm = m + d; nq = q - d; }
            else if (key === "phi") { nq = q + d; }
        }
        if (nq !== q) set.setNormalization(nq);
        // The generation has to move through inflate/deflate, not setGeneration:
        // a step of it is a map on γ that happens to rescale, and the buttons
        // must not let the two drift apart. Symmetry and the mirror go off for
        // the same reason they always did — a deflated γ is neither.
        for (let guard = 0; guard < 8 && set.getGeneration() !== nm; guard++) {
            const before = set.getGeneration();
            symmetric = false; symInput.checked = false;
            mirror = false; mirrorInput.checked = false;
            if (before < nm) set.inflate(); else set.deflate();
            if (set.getGeneration() === before) break;      // refused: stop
        }
        render();
    };

    /** Whichever box the pointer is over, for the keys to find. */
    let hovered: { key: TermKey } | null = null;

    interface Term {
        key: TermKey;
        sym: HTMLElement;
        box: HTMLButtonElement;
        value: () => number;
        /** Kept, because the floated box borrows its title and gives it back. */
        boxTitle: string;
    }
    const terms: Term[] = [];

    const term = (
        key: TermKey, glyph: string, symTitle: string, boxTitle: string,
        value: () => number,
    ) => {
        const wrapEl = document.createElement("span");
        wrapEl.className = "exp-term";

        const sym = document.createElement("button");
        sym.type = "button";
        sym.className = "exp-sym";
        sym.textContent = glyph;
        sym.title = symTitle + " Click to compute this one from the other two.";
        sym.addEventListener("click", () => {
            if (floated === key) return;
            floated = key;
            render();
        });
        wrapEl.appendChild(sym);

        const box = document.createElement("button");
        box.type = "button";
        box.className = "exp-box";
        box.title = boxTitle;
        box.addEventListener("wheel", (e) => {
            const ev = e as WheelEvent;
            ev.preventDefault();            // the panel must not scroll under it
            if (floated === key) return;
            bump(key, ev.deltaY < 0 ? 1 : -1);
        }, { passive: false });
        box.addEventListener("keydown", (e) => {
            const k = (e as KeyboardEvent).key;
            const d = k === "ArrowUp" || k === "w" || k === "W" ? 1
                : k === "ArrowDown" || k === "s" || k === "S" ? -1 : 0;
            if (!d) return;
            e.preventDefault();
            if (floated !== key) bump(key, d);
        });
        box.addEventListener("mouseenter", () => { hovered = { key }; });
        box.addEventListener("mouseleave", () => { hovered = null; });
        box.addEventListener("click", () => { if (floated !== key) bump(key, 1); });
        wrapEl.appendChild(box);

        gen.appendChild(wrapEl);
        terms.push({ key, sym, box, value, boxTitle });
    };

    if (n === 5) {
        term("I", "\u2110",
             "ℐ, the inflation: how many generations up this tiling has been "
             + "taken. Scrolling it inflates — λ × φ and γ′ⱼ = γⱼ₋₁ + γⱼ₊₁ — or "
             + "deflates, γ″ⱼ = −(γⱼ₊₂ + γⱼ₊₃). It moves γ AND λ, because a "
             + "deflation is a map on the offsets that happens to rescale the "
             + "grid.",
             "The generation. Scroll it, or use the arrows or w/s while "
             + "pointing at it.",
             () => set.getGeneration());
        term("lambda", "λ",
             "λ, the normalization: the scale ALONE, with γ left where it is. "
             + "Float this one and ℐ deflates in place — the tiling steps down "
             + "a generation and is drawn at its parent's size, which is the "
             + "one thing deflating cannot otherwise do.",
             "The normalization. Scroll it, or use the arrows or w/s while "
             + "pointing at it.",
             () => set.getNormalization());
        term("phi", "φ",
             "φ, the spacing itself: λ = φ to this power, which is the two "
             + "other exponents added. It floats by default, being what they "
             + "decide.",
             "The power of φ the gridline spacing is.",
             () => set.getGeneration() + set.getNormalization());

        // The keys work while the pointer is over a box, focus or not — "while
        // hovering" was the ask, and a box you have to click first is a box you
        // have already changed.
        document.addEventListener("keydown", (e) => {
            if (!hovered) return;
            // Not while someone is typing: a γ box under the pointer would
            // eat its own w and s.
            const t = e.target as { tagName?: string } | null;
            const tag = String(t?.tagName ?? "").toLowerCase();
            if (tag === "input" || tag === "textarea" || tag === "select") return;
            const k = e.key;
            const d = k === "ArrowUp" || k === "w" || k === "W" ? 1
                : k === "ArrowDown" || k === "s" || k === "S" ? -1 : 0;
            if (!d) return;
            e.preventDefault();
            if (floated !== hovered.key) bump(hovered.key, d);
        });
    }

    wrap.appendChild(gen);
    // Last, so it is the bottom line: "add third (new) line at the bottom."
    wrap.appendChild(bumps);

    wrap.appendChild(popup);
    wrap.appendChild(settings);
    container.appendChild(wrap);

    const render = () => {
        const values = set.values();
        const sum = values.reduce((a, b) => a + b, 0);
        const locked = set.getLocked();
        // Symmetric: the gammas float together and are stepped together; the
        // marks are the five settings for the total's phase; the strip is live
        // though the set holds nothing (setSum on a released set spreads
        // evenly, which IS the symmetric family).
        const phaseMarks = symmetric
            ? [...Array(n).keys()].map((k) => (((sum + k) / n) % 1 + 1) % 1)
            : undefined;
        ret.sync({ values, locked, sum, allDependent: symmetric, coupled: symmetric, ticks: phaseMarks });
        strip.sync({ sum, released: symmetric ? sumFloat : locked < 0 });
        const m = set.getGeneration();
        const sup = (k: number) => (k < 0 ? "\u207b" : "") + String(Math.abs(k)).split("")
            .map((d) => "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079"[+d]).join("");
        // λ is the two exponents added. Shown apart while the normalization
        // is doing something, so the generation does not disappear into the
        // total: m is what γ followed, and m + q is only the scale.
        const q = set.getNormalization();
        // Each box carries its own exponent, and the floated one is marked
        // rather than hidden: the identity m + q = t is only legible if all
        // three are there to be read.
        for (const t of terms) {
            const v = t.value();
            const txt = show(v);
            if (t.box.textContent !== txt) t.box.textContent = txt;
            const isFloat = floated === t.key;
            t.box.classList.toggle("exp-float", isFloat);
            t.sym.classList.toggle("exp-float-sym", isFloat);
            t.box.title = isFloat
                ? `Computed: ${t.key === "phi" ? "the other two added"
                    : "what the other two leave"}. Click another symbol to free it.`
                : t.boxTitle;
        }
        // λ in figures, on the one box that is about the spacing.
        const phi = terms.find((t) => t.key === "phi");
        if (phi) {
            phi.sym.title = `λ = φ${sup(m + q)} = ${Math.pow(PHI, m + q).toFixed(4)}`
                + " — the gridline spacing, and the tiling's edge. The two other"
                + " exponents added. Click to compute this one from the other two.";
        }
    };
    set.onChange(render);
    render();
    /**
     * Put the reticulum in the slot — PLAN §9.3, step 4 of §9.10.
     *
     * On the way OUT, and only then: writing whenever γ moved would overwrite
     * the very thing you arrived to restore. `pagehide` rather than
     * `beforeunload`, which is not fired reliably on mobile, with
     * `visibilitychange` as the belt for a tab closed without unloading.
     *
     * The label is whatever the title bar is showing, and the n goes with it so
     * the far side can refuse a heptagrid's seven numerators to a pentagrid.
     */
    const push = () => pushSlot({ label, n: set.n, gamma: captureGamma(set) });
    // `window`, not `globalThis`: it is the documented target for `pagehide`,
    // and node has no `globalThis.addEventListener` at all — so writing it the
    // other way registered nothing outside a browser and said nothing about it.
    if (typeof window !== "undefined"
        && typeof window.addEventListener === "function") {
        window.addEventListener("pagehide", push);
        window.addEventListener("visibilitychange", () => {
            if (document?.visibilityState === "hidden") push();
        });
    }

    return { element: wrap, sync: () => render(), push, restore, restoreButton: restoreBtn };
}

/**
 * The patch a view collects, for the reticulum to drive — PLAN §30.6a.
 *
 * The reticulum knows about γ and nothing else, so the page wires this: it is
 * the one panel always to hand, and Jake asked for the control there rather
 * than in the layer panel of whichever canvas has focus.
 */
export interface PatchControl {
    /** Tiling units about the view's center; 0 follows the view. */
    radius: () => number;
    setRadius: (v: number) => void;
    /**
     * The radius the patch actually HAS right now, whatever is deciding it —
     * the view, a forced radius, or a frozen rect. What the box reads out, so
     * that "following the view" is a number and not a blank (§30.6a).
     */
    computed: () => number;
    frozen: () => boolean;
    setFrozen: (on: boolean) => void;
    /**
     * Register a read-back: the view calls it whenever its style is written,
     * from wherever. Without it the box is right only while it is the thing
     * doing the writing — a reset, the session or an attribute would leave it
     * reading the radius before last.
     */
    watch?: (fn: () => void) => void;
}

export interface FloatingReticulumOptions {
    colors: readonly string[];
    /** The patch control, if the page has a view to point it at (§30.6a). */
    patch?: PatchControl;
    /** Where the "show reticulum" and "γ sliders" buttons go. */
    buttons: HTMLElement;
    /**
     * Identity for the floating panel: its DOM id, and the key its remembered
     * position is stored under. Defaults to `reticulum`, which is right for
     * every page with one.
     *
     * A page with TWO reticula has to name them — moiré drives two pentagrids
     * — or both panels claim the same id and the same stored position, and
     * dragging one moves where the other will open.
     */
    id?: string;
    /** The panel's title before a preset renames it. */
    title?: string;
    /** The text of the button that brings it back. */
    reopenLabel?: string;
    /**
     * Where it opens when nothing is stored. Left alone, every panel defaults
     * to the same place — the top right — which is fine for the one page with
     * one reticulum and hides the second one exactly behind the first on the
     * page with two.
     */
    /** Passed through to the panel, so a viewport-relative start is allowed. */
    x?: number | (() => number);
    y?: number | (() => number);
    /**
     * Put before a preset's name when it takes over the title. Empty by
     * default, which is Jake's spec — "the selected preset's name replaces the
     * title" — and right for a page with one reticulum. A page with two needs
     * to keep telling them apart, so moiré passes "A · " and "B · ".
     */
    presetPrefix?: string;
    /** The slider bank to fold, if the page has one. */
    sliders?: HTMLElement;
    /** Start with the sliders folded away. Default true: the reticulum is usually
     *  the instrument you want in front of you. */
    foldSliders?: boolean;
}

/**
 * The reticulum as a floating instrument, with its two buttons.
 *
 * It floats because it is something you want beside whichever part of the
 * picture you are looking at, not a thing pinned under the controls. Drag it by
 * the bar; it remembers where you put it. Closing it is not a one-way door: the
 * "show reticulum" button appears the moment it is shut. The slider bank, being a
 * lot of screen for something you set and forget, folds behind "γ sliders".
 *
 * One implementation for method.html and grow.html, so they cannot drift.
 */
export function mountFloatingReticulum(
    set: GammaSet, opts: FloatingReticulumOptions,
): { panel: FloatingPanel; control: GammaControl } {
    const reopen = document.createElement("button");
    reopen.type = "button";
    reopen.className = "reopen-panel";
    reopen.textContent = opts.reopenLabel ?? "show reticulum";
    reopen.title = "Show the reticulum again";
    reopen.hidden = true;

    const panel = createFloatingPanel({
        id: opts.id ?? "reticulum",
        title: opts.title ?? "Reticulum · γ",
        x: opts.x,
        y: opts.y,
        onClose: () => { reopen.hidden = false; },
    });
    document.body.appendChild(panel.element);
    const control = mountReticulum(set, panel.body, {
        colors: opts.colors,
        // The selected preset's name replaces the title. Jake's spec.
        onPreset: (name) => panel.setTitle(`${opts.presetPrefix ?? ""}${name}`),
    });

    // Jake: "Move restore button to right side of heading bar. only show it
    // when there is something to restore." It was at the top of the presets
    // popup, which meant opening the catalog to find out whether there was
    // anything carried over at all. In the bar it answers that by being there
    // or not — it already hides itself when the slot is empty.
    // `restore` lives in the settings popup now (§30.18), so the bar does not
    // claim it: the title bar is for what a reader looks at while working.


    /**
     * BUSY, AND A WAY OUT — PLAN §31.10.
     *
     * Jake, 2026-12-15: *"Need a busy indicator on the reticulum header with
     * a cancel button."* A phase flip plays the states a γ move passed
     * through and the dials are refused for its duration (§30.18), so a long
     * walk is indistinguishable from a broken reticulum — which is exactly
     * what it was taken for. The chip says which of the two it is, and the ✕
     * ends the wait: the walk is dropped and γ is drawn as it already is.
     */
    const busy = document.createElement("span");
    busy.className = "ret-busy";
    busy.hidden = true;
    busy.title = "A phase flip is playing: the picture is behind γ, and the dials "
        + "are refused until it catches up. Press once to drop the animation to "
        + "INSTANT — the transition still happens, it just stops costing you a "
        + "second — and again to skip to the end of this one.";
    const dot = document.createElement("span");
    dot.className = "ret-busy-dot";
    const word = document.createElement("span");
    word.className = "ret-busy-word";
    word.textContent = "flipping";
    const stopBtn = document.createElement("button");
    stopBtn.type = "button";
    stopBtn.className = "ret-busy-stop";
    stopBtn.textContent = "\u2715";
    stopBtn.title = "SKIP TO THE END: stop this transition, draw γ exactly as it "
        + "already is, and let the dials go. The animation stays on for next time — "
        + "this cancels the one that is playing, not the setting. (To turn it off "
        + "for good, the switch is in singularities > animation.)";
    /**
     * TWO PRESSES, TWO ANSWERS — PLAN §30.16. Jake, 2026-12-21: *"During long
     * animations, on Reticulum: Hit flipping once, set animation to 0
     * (instant). Hit twice: skip to end."*
     *
     * They are different wants. The first is "this is too slow", and the right
     * answer is to finish it at once AND to leave the speed at instant, since
     * a reader who says that once means it for the next one too. The second is
     * "never mind this move at all", which is the old skip. Anywhere on the
     * chip, not only the ✕: the word is what you aim at when something is
     * taking too long.
     */
    let asked = false;
    const paintBusy = () => {
        word.textContent = asked ? "instant" : "flipping";
        busy.classList.toggle("hurried", asked);
    };
    const press = () => {
        if (!set.animating()) return;
        if (!asked) { asked = true; paintBusy(); set.requestInstant(); return; }
        set.stopAnimating();
    };
    stopBtn.addEventListener("click", (e) => { e.stopPropagation(); press(); });
    busy.addEventListener("click", press);
    busy.appendChild(dot);
    busy.appendChild(word);
    busy.appendChild(stopBtn);
    panel.barExtras.appendChild(busy);
    // Its own channel, so showing the chip cannot wake the draw that set it.
    set.onAnimating(() => {
        busy.hidden = !set.animating();
        if (!set.animating()) { asked = false; paintBusy(); }
    });

    /**
     * r — THE PATCH, in the bar — PLAN §30.6a, and §30.12 for its shape. Jake,
     * 2026-12-21: *"r can replace the hold button. float (ghosted) or fixed
     * (solid) default float of course."*
     *
     * One control, two states, and the box IS the state:
     *
     * - **float** (ghosted, dashed) — the patch follows the view, as it always
     *   did, with `PATCH_MIN` under it; the number is what that comes to.
     * - **fixed** (solid, and `r` lit like `sync`) — the patch stays where it
     *   was, through any zoom and any pan, which is what the control is for:
     *   *"to allow me to study a tile state while zooming in and out and
     *   translating the screen."*
     *
     * Clicking `r` switches, the way clicking a symbol in the ℐ λ φ row floats
     * that term. The box looks and behaves like the inflation box — 12px
     * tabular monospace, scrolled, a whole number — without being in that row,
     * because a radius is not an exponent.
     */
    if (opts.patch) {
        const patch = opts.patch;
        const wrap = document.createElement("span");
        wrap.className = "ret-patch";
        const name = document.createElement("button");
        name.type = "button";
        name.className = "ret-patch-name";
        name.textContent = "r";
        name.title = "The PATCH: how much plane tiles are built on, as a radius in "
            + "tiling units about the center of the view — a decagon, not the window. "
            + "Click to fix it where it is, so zooming and panning leave the patch "
            + "alone; click again to let it follow the view. Floating, the number is "
            + "dimmed because it is a reading rather than a setting.";
        const box = document.createElement("input");
        box.type = "number";
        box.className = "ret-patch-box";
        box.min = "0"; box.max = "40"; box.step = "1";
        box.title = `A radius in tiling units, ${PATCH_MIN} and up — scroll it or type `
            + `it, and the patch fixes at what you ask for. 0 lets it float again. A `
            + `tiling unit is a rhomb edge, so the number moves when λ does.`;
        /** The number the box shows: whole units, never below the floor. */
        const show = (v: number) => String(Math.round(v));
        const sync = () => {
            const fixed = patch.frozen();
            if (document.activeElement !== box) {
                const v = show(patch.computed());
                if (box.value !== v) box.value = v;
            }
            wrap.classList.toggle("fixed", fixed);
            box.classList.toggle("float", !fixed);
            name.classList.toggle("on", fixed);
            name.setAttribute("aria-pressed", String(fixed));
        };
        /** Fix the patch at a radius, which is what setting a number means. */
        const setR = (v: number) => {
            if (v < 0.5) {                       // 0 — let it go
                patch.setFrozen(false);
                patch.setRadius(0);
            } else {
                patch.setRadius(Math.min(40, Math.max(PATCH_MIN, Math.round(v))));
                patch.setFrozen(true);
            }
            sync();
        };
        name.addEventListener("click", () => {
            const fixed = patch.frozen();
            if (fixed) {
                patch.setFrozen(false);
                patch.setRadius(0);
            } else {
                // Fixed AT WHAT IS THERE: the reading becomes the setting, which
                // is the whole of "hold this patch still".
                patch.setRadius(Math.max(PATCH_MIN, Math.round(patch.computed())));
                patch.setFrozen(true);
            }
            sync();
        });
        box.addEventListener("input", () => setR(Number(box.value) || 0));
        // Typing replaces: the box is never empty, so without this a reader
        // appends to the reading and asks for 128 (§30.6f).
        box.addEventListener("focus", () => box.select());
        box.addEventListener("blur", () => sync());
        box.addEventListener("wheel", (e) => {
            const ev = e as WheelEvent;
            ev.preventDefault();
            const at = patch.radius() > 0 ? patch.radius() : patch.computed();
            const next = Math.round(at) + (ev.deltaY < 0 ? 1 : -1);
            setR(patch.frozen() && next < PATCH_MIN ? 0 : next);
        }, { passive: false });
        wrap.append(name, box);
        panel.barExtras.appendChild(wrap);
        sync();
        set.onChange(sync);
        // And on the view's own channel: γ moving is not what changes a patch.
        patch.watch?.(sync);
    }

    reopen.addEventListener("click", () => {
        panel.show();
        reopen.hidden = true;
    });
    // `resetPlace` opens it, so the button that offers to open it must go.
    const reset = panel.resetPlace;
    panel.resetPlace = () => { reset(); reopen.hidden = true; };
    opts.buttons.appendChild(reopen);

    if (opts.sliders) {
        const sliders = opts.sliders;
        const fold = document.createElement("button");
        fold.type = "button";
        fold.className = "fold-controls";
        let folded = opts.foldSliders ?? true;
        const paint = () => {
            sliders.classList.toggle("folded", folded);
            fold.textContent = folded ? "▸ γ sliders" : "▾ γ sliders";
        };
        fold.addEventListener("click", () => { folded = !folded; paint(); });
        paint();
        opts.buttons.appendChild(fold);
    }

    return { panel, control };
}
