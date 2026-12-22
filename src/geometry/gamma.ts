// The γ cluster: everything that decides *which* pentagrid you are looking at.
//
// Five directions, five offsets, the constraint tying them together, and the
// rule about what counts as a legal configuration. No DOM — this is a model, and
// the slider bank in ui/dials.ts is a view over it.
//
// γ is carried twice. `q` holds exact rationals as integer numerators over
// `den`, and that copy is the source of truth, because regularity is decidable
// exactly and only in exact arithmetic. `model.gamma` holds the floats the
// drawing and geometry want. Both arrays are mutated in place, so a `model`
// handed out once stays current for the life of the set.

import type { Pentagrid, Vec2 } from "./types.js";
import { NUM_GRIDS, makeDirections } from "./pentagrid.js";
import { noIntegerGamma, singularTriples } from "./regularity.js";

export interface GammaSetOptions {
    /** γ is integer numerators over this. 10⁴ matches a 0.01 slider with room. */
    denominator?: number;
    /**
     * Target Σγ. Zero gives the Penrose tilings; other values give the
     * generalised ones — same two rhombs, not locally isomorphic to Penrose.
     * Lutfalla's Gn(x) is every offset equal to x, so his G5(½) is sum 5/2 here.
     */
    sum?: number;
    /** Which index is computed from the others to hold the sum, or -1 for none. */
    locked?: number;
    /** Turn the star a quarter turn: v0 up, family 0's lines horizontal. */
    symmetry?: boolean;
    /** Hold γ off the singular set, so every dual tile stays a rhomb. */
    guard?: boolean;
    /**
     * How many line families. Five is the pentagrid; seven is Lutfalla's P7.
     *
     * Note the denominator: γ is carried as exact rationals over it, and the
     * distinguished uniform offset is 1/n, so `den` must be a multiple of n or
     * the most interesting setting is not representable. 10000 is fine for 5 and
     * useless for 7 — hence the default below scales with n.
     */
    n?: number;
    /**
     * Directions of your own, in place of the evenly spread ones — the
     * discrete-directions experiment (see `discrete-directions/`). Length sets n, and
     * `symmetry` no longer applies: these are used as given. Everything else
     * behaves the same; what breaks off the even spread is stated where it is
     * assumed (the regularity criterion, the index, the registration gain).
     */
    directions?: readonly Vec2[];
    /** What the dual builds tile edges from, if not the directions. See Pentagrid. */
    edges?: readonly Vec2[];
}

export interface GammaSet {
    /** Live: both arrays are mutated in place, never replaced. */
    readonly model: Pentagrid;
    values: () => number[];
    /** Exact numerators, for anyone who needs to decide rather than measure. */
    exact: () => number[];
    readonly denominator: number;

    setValue: (index: number, value: number) => void;
    setValues: (values: readonly number[]) => void;
    /**
     * Retarget Σγ. With `spread`, also redistribute evenly — which is usually
     * what you want from a sum control: without it the locked index absorbs the
     * whole change, leaving four tiny offsets and one enormous one. Valid, but
     * not the symmetric family the sum is interesting for.
     */
    setSum: (sum: number, spread?: boolean) => void;
    getSum: () => number;
    /**
     * Which offset is computed from the others to hold Σγ. Pass **-1** to hold
     * nothing: every offset becomes free and the total floats.
     */
    setLocked: (index: number) => void;
    getLocked: () => number;
    setSymmetry: (on: boolean) => void;
    getSymmetry: () => boolean;
    setGuard: (on: boolean) => void;
    getGuard: () => boolean;
    /**
     * Reverse the height convention — hills for dales. PLAN §17.9.
     *
     * The Wieringa roof has two lifts, s and 5 − s, and both are honest: the
     * index itself flips with ⌈·⌉ against ⌊·⌋, or γ against −γ. Reitebuch's
     * paper reads it the other way round from us, so which one is in force is
     * a convention and not a fact, and it belongs beside the other convention
     * about how the construction is read rather than inside any one drawing.
     *
     * It changes no geometry here. It is carried so that the reticulum's
     * settings can state it once and everything downstream of `vertexIndex`
     * can read the same answer.
     */
    setHeightFlip: (on: boolean) => void;
    getHeightFlip: () => boolean;
    /**
     * The generation: λ = n·φ^m is the gridline spacing (model.lambda). 0 is
     * the unit grid; each step down is one deflation's worth of scale.
     */
    setGeneration: (m: number) => void;
    getGeneration: () => number;
    /**
     * The normalization `q`: λ = φ^(m + q), where m is the generation.
     *
     * Also a power of φ — Jake, 2026-10-29: "this scaling factor must also be
     * in terms of phi powers" — which makes it look redundant beside the
     * generation until you notice what each one touches. **The generation
     * moves γ and λ together**, because a deflation is a map on the offsets
     * that happens to rescale the grid. **The normalization moves λ alone.**
     * So this is the tiling held still and resized, which is the one thing
     * `deflate` cannot do.
     *
     * That is what lining a decoration up with rhombs needs. Jake: "I believe
     * I need a scaling factor in addition to an inflation factor in order to
     * line up tiles. [...] It seemed to me that the groupings produced by 18
     * degree pentas should have dovetailed into a rhomb pattern."
     *
     * Everything that reads λ — the view's register, moiré's relay — follows
     * without being told. 0 is the tiling at its own size.
     */
    setNormalization: (q: number) => void;
    getNormalization: () => number;
    /**
     * One deflation: γ ↦ Mγ with γ″ⱼ = −(γⱼ₊₂ + γⱼ₊₃) and λ ↦ λ/φ. The tiling
     * this leaves, drawn at the new λ, is exactly the old tiling with every
     * rhomb cut by Robinson's triangles — de Bruijn's deflation on the grid
     * itself. PLAN.md §5.1. Releases the total, like a preset.
     */
    deflate: () => void;
    /**
     * The inverse, λ ↦ λφ and γ ↦ γ′ with Mγ′ the same tiling as γ. On a
     * Penrose γ that is γ′ⱼ = γⱼ₋₁ + γⱼ₊₁, i.e. (S + S⁴)γ: then Mγ′ = γ − Σγ·𝟙,
     * and an integer added to every offset is the same tiling (K ↦ K + k𝟙,
     * f unchanged). The real inverse (S + S⁴)γ − (Σγ/2)·𝟙 would halve the
     * total and take a Penrose tiling out of Penrose — sun ↦ Σγ = −½, no rhomb
     * groups — which is what the first version did. Off Penrose there is no
     * integer to hide behind and the real inverse is used, rounded by at most
     * one unit of the denominator.
     */
    inflate: () => void;

    /**
     * Whether a family takes part at all. Off removes its lines *and* the tiles
     * they generate, which is the honest reading of turning a γ index off — the
     * dual of a line is a ribbon of tiles, so you cannot drop one and keep the
     * other.
     */
    setFamilyEnabled: (index: number, on: boolean) => void;
    familyEnabled: (index: number) => boolean;
    /** All families, as collectRhombs wants them. */
    enabledFlags: () => boolean[];

    /**
     * Show one line of a family instead of all of them. null restores all.
     *
     * It restricts only the pairs that family takes part in; what the others make
     * between themselves is unaffected. The chosen line's ribbon is therefore the
     * part of the result involving that family, not the whole of it.
     */
    setFamilyLine: (index: number, line: number | null) => void;
    familyLine: (index: number) => number | null;
    /** All families, as collectRhombs wants them. */
    lineFlags: () => (number | null)[];

    /**
     * Keep only the tiles one family takes part in, or null for all of them.
     * Together with a single line that leaves exactly one ribbon, which enable
     * and line cannot do between them: enabling two families admits their pair.
     */
    setIsolated: (index: number | null) => void;
    isolated: () => number | null;

    /** All as equal as possible for the current sum, then guarded. */
    reset: () => void;

    /** How many line families this set has. */
    readonly n: number;

    /**
     * Exactly which triples are singular — PENTAGRID ONLY, and empty there means
     * provably regular. For other n no such characterization is available, so
     * this is always empty and says nothing; ask `provenRegular`.
     */
    singular: () => string[];

    /**
     * Whether the grid is *proved* regular, by whichever result applies.
     *
     * n = 5 has an exact criterion, so this is regularity itself — false means
     * genuinely singular. For other n it rests on Lutfalla's Theorem 2, which is
     * sufficient and not necessary: false means unproved, not singular.
     */
    provenRegular: () => boolean;
    /** Whether the last change had to be nudged off the singular set. */
    nudged: () => boolean;

    /**
     * Whether every offset is the same — Lutfalla's Gn(r), the only case his
     * symmetry results speak about.
     *
     * "Same" as intended, not as measured: an even split is still uniform after
     * the guard has nudged it off the integers, even though that leaves the
     * locked index holding the negated rest. Moving a single dial ends it.
     */
    isUniform: () => boolean;

    /**
     * Snap to singularity — PLAN §20. Jake: *"can we put the snap to
     * singularity in the reticulum?"*
     *
     * Off by default, and not persisted: it is a way of dragging, like which
     * axis is selected, rather than a property of the offsets.
     */
    setSnapping: (on: boolean) => void;
    snapping: () => boolean;
    /**
     * Install the solver. The set owns the grid but not the WINDOW, and the
     * window is not optional — the roots are dense, so without a bound on
     * which lines count there is always one arbitrarily close and a drag would
     * seize. The view has the window, so the view hands this in; nothing here
     * learns about canvases in exchange.
     */
    setSnapProvider: (fn: SnapProvider | null) => void;
    /**
     * How far along `dir` the nearest singularity lies, from the proposed
     * `gamma`. Null when nothing is in reach, when snapping is off, or when no
     * provider has been installed — in all three cases the caller leaves the
     * value where the drag put it.
     */
    snapAlong: (
        gamma: readonly number[], dir: readonly number[],
        window?: number | { lo: number; hi: number },
    ) => number | null;

    /**
     * How many concurrencies the view can see, reported BY the view.
     *
     * Derived from γ and the window, and only the view owns the window — so it
     * is pushed in rather than computed here. It deliberately does NOT notify:
     * the view sets it while drawing, and a listener here would call the draw
     * again. Readers get it on the next γ change, which is after the draw that
     * set it, because the view registers its listener before any control does.
     */
    /**
     * The same question as `snapAlong`, asked whatever the MODE is — PLAN
     * §30.6b. Snapping is a way of dragging; stepping to or off a singularity
     * is an action, and an action should not need a mode switched on first.
     */
    probeAlong: (
        gamma: readonly number[], dir: readonly number[],
        window?: number | { lo: number; hi: number },
    ) => number | null;
    reportConcurrencies: (n: number) => void;
    /**
     * Whether a view is mid-animation, reported BY the view — PLAN §30.18.
     *
     * Jake, 2026-12-14: *"The reticulum could be locked out until animation
     * catches up."* The picture lags the model while a phase flip plays, and
     * his answer to that lag is to refuse input rather than to let the two
     * drift or to cancel the motion. Only a view knows it is animating, so
     * like `reportConcurrencies` this is pushed in, and for the same reason
     * it does NOT notify: a view sets it while drawing.
     */
    reportAnimating: (on: boolean) => void;
    animating: () => boolean;
    /**
     * Told when `animating` CHANGES — PLAN §31.10.
     *
     * A list of its own, not the γ listeners: those are the draw, and waking
     * the draw from inside a draw is the loop `reportAnimating` exists to
     * avoid. This one is for the controls — Jake, 2026-12-15: *"Need a busy
     * indicator on the reticulum header with a cancel button."* Something has
     * to tell the header when to appear, and polling is not it.
     */
    onAnimating: (cb: () => void) => void;
    /**
     * A view's offer to stop animating on request, registered BY the view.
     *
     * The cancel button is in the header and the walk is in the view, so the
     * set carries the ask — the same shape as `setSnapProvider`, except that
     * every view registers, since two can share one γ and both are behind the
     * same lock.
     */
    onStopRequest: (cb: () => void) => void;
    /**
     * Asked to drop the animation to INSTANT — PLAN §30.16. Jake, 2026-12-21:
     * *"During long animations, on Reticulum: Hit flipping once, set animation
     * to 0 (instant). Hit twice: skip to end."*
     *
     * The first press is not a cancel: the transition still happens, it just
     * stops taking a second of the reader's time, and it stays instant for the
     * moves after this one. The second press is `stopAnimating`.
     */
    onInstantRequest: (cb: () => void) => void;
    /** Ask whatever is animating to finish at once, and to stay that way. */
    requestInstant: () => void;
    /** Ask whatever is animating to stop, and settle on the real γ. */
    stopAnimating: () => void;
    concurrencies: () => number;

    onChange: (cb: () => void) => void;
}

/**
 * Where the nearest concurrency lies along a straight path through γ-space.
 *
 * The path is γ + t·dir and the answer is t. Signed: a drag that has just
 * passed a crossing is pulled back to it.
 */
export type SnapProvider = (
    gamma: readonly number[], dir: readonly number[],
    window?: number | { lo: number; hi: number },
) => number | null;

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const sub = (k: number) => String(k).split("").map((d) => SUB[+d]).join("");

/**
 * What a value of Σγ means, in words.
 *
 * Two independent facts, and it is worth giving both: the central figure the
 * offsets make, and which family of tilings you are in. The family turns on
 * Σγ **mod 1**, not on Σγ — integer is Penrose, half-integer is the one that
 * grows ten-thin-rhomb flowers, anything else is generalised without them.
 *
 * `nudged` matters only at zero: the even split there is all zeros, which is
 * singular, so with the guard on you get a 10⁻⁴ pentagon rather than a point.
 */
export function describeSum(
    sum: number, nudged = false, uniform = true, n: number = NUM_GRIDS,
): string {
    const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
    const P = `P${sub(n)}`;

    // Every figure below is a claim about the offsets being EQUAL, not about
    // their total. Lutfalla's Theorem 1 is stated for the uniform multigrid
    // Gn(r) — global n-fold at r = 1/n for odd n, global 2n-fold at r = ½ — and
    // his symmetry argument is that dualization commutes with rotation about the
    // origin, so the tiling inherits whatever symmetry the GRID has. Unequal
    // offsets leave the grid with none. Σγ = n·r, so the totals are n/2 and 1.
    // "Penrose" is de Bruijn's n = 5 family and the thin-rhomb flowers are its
    // half-integer signature — the vertex of ten thin rhombs and no fat ones.
    // Neither survives a change of n: a heptagrid's dual is not a Penrose tiling
    // and it has three rhombs, not two. So the names are spent only at five.
    const penrose = n === 5;
    const poly = penrose ? "pentagon" : n === 7 ? "heptagon" : `${n}-gon`;

    if (uniform) {
        // n/2 is a half-integer, so the generic clause below would apply too —
        // and saying "½" twice ran the line to 94 characters. Name it once.
        if (near(sum, n / 2))
            return penrose
                ? `largest pentagon · generalised ${P}(½) — global 10-fold, thin-rhomb flowers`
                : `largest ${poly} · ${P}(½) — global ${2 * n}-fold`;
        if (near(sum, 1))
            return penrose
                ? `global 5-fold · Penrose ${P}(1/5)`
                : `global ${n}-fold · ${P}(1/${n})`;
    }

    const figure =
        uniform && Math.abs(sum) < 1e-9
            ? (nudged ? "just off concurrent (force regular)"
                      : `all ${penrose ? "five" : n} lines meet at a point`)
        : "";
    const frac = ((sum % 1) + 1) % 1;
    const integral = frac < 1e-9 || frac > 1 - 1e-9;
    const half = Math.abs(frac - 0.5) < 1e-9;
    // The thirds, which are the other fixed classes: deflation is s ↦ −2s, so
    // it holds 1/3 and holds 2/3, and inflation s ↦ 2s swaps them. With 0 that
    // is the whole fixed set, and the strip stops at all three.
    const third = Math.abs(frac - 1 / 3) < 1e-9 ? "1/3"
        : Math.abs(frac - 2 / 3) < 1e-9 ? "2/3" : "";
    const cls = penrose
        ? (integral ? "Penrose"
            : half ? "generalised (Σγ ≡ ½) — thin-rhomb flowers"
            : third ? `generalised (Σγ ≡ ${third}) — held by deflation, swapped by inflation`
            : "generalised")
        : (integral ? "Σγ ≡ 0 (mod 1)"
            : half ? "Σγ ≡ ½ (mod 1)"
            : third ? `Σγ ≡ ${third} (mod 1)`
            : "Σγ generic");
    return figure ? `${figure} · ${cls}` : cls;
}

/**
 * Whether Σγ meets de Bruijn's Penrose condition, Σγ ≡ 0 (mod 1).
 *
 * Deliberately conservative, and deliberately n = 5 only. It says the offsets
 * satisfy the condition — NOT that the tiling is any particular representative:
 * Σγ = 0 and Σγ = 2 both pass and give a Star and a Sun respectively. Returns
 * null where the condition is not the one being stated, so a caller has to
 * decide what to show rather than silently getting `false`.
 */
export function penroseCondition(
    sum: number, n: number = NUM_GRIDS, tol = 1e-9,
): boolean | null {
    if (n !== 5) return null;
    const frac = ((sum % 1) + 1) % 1;
    return frac < tol || frac > 1 - tol;
}

export function createGammaSet(options: GammaSetOptions = {}): GammaSet {
    const n = options.directions?.length ?? options.n ?? NUM_GRIDS;
    // 1/n has to land on an integer numerator, and so do 1/2 and — since
    // 2026-10-31 — 1/3: 6000n does all three, where the old 2000n missed the
    // thirds by a third of a unit.
    //
    // The thirds have to be EXACT, not near. Deflation is `s ↦ −2s` on the LI
    // class and inflation `s ↦ 2s`, so besides 0 the only classes either map
    // fixes are 1/3 and 2/3 — deflation holds each, inflation swaps them. At
    // 2000n the nearest representable sum to 1/3 was 3333/10000, which is a
    // different class: inflating it doubles the error every step, so the
    // alternation Jake asked the strip to stop at would drift off the thirds
    // and never come back. Over 30000 a third is 10000 and the alternation is
    // forever.
    //
    // Everything the old denominator could say, this one still says: 10000
    // divides 30000, so every stored γ, preset and session restores to the
    // same number it was saved as.
    const den = options.denominator ?? 6000 * n;
    let sumQ = Math.round((options.sum ?? 0) * den);
    let locked = options.locked ?? n - 1;
    let symmetry = options.symmetry ?? true;
    let guard = options.guard ?? true;
    let didNudge = false;
    let snapping = false;
    let snapProvider: SnapProvider | null = null;
    let concurrent = 0;
    let animating = false;
    /** Told when `animating` changes — the controls, not the draw (§31.10). */
    const animWatchers = new Set<() => void>();
    /** Views that can stop a walk on request. */
    const stoppers = new Set<() => void>();
    const hurriers = new Set<() => void>();
    /** Hills for dales: the lift read as 5 − s. A convention, carried. §17.9. */
    let heightFlip = false;
    // Whether the offsets are all equal — Lutfalla's Gn(r). Tracked rather than
    // measured, because the guard's nudge makes them unequal on purpose and the
    // locked index then absorbs the negated rest: an even split at Σγ = 0 comes
    // out [1,2,3,4,-10], which no honest tolerance calls uniform. What the note
    // wants to know is whether the user spread them, and that is intent.
    let uniformIntent = true;
    const listeners: (() => void)[] = [];

    let isolatedFamily: number | null = null;
    const enabled: boolean[] = new Array(n).fill(true);
    const singleLine: (number | null)[] = new Array(n).fill(null);
    const q: number[] = new Array(n).fill(0);
    const directions: Vec2[] = [];
    const gamma: number[] = new Array(n).fill(0);
    let generation = 0;
    /** The power of φ on λ beside the generation's. See `setNormalization`. */
    let normalization = 0;
    /** λ is the two exponents together, so neither can be set and forgotten. */
    const applyLambda = () => {
        model.lambda = Math.pow(PHI, generation + normalization);
    };
    const PHI = (1 + Math.sqrt(5)) / 2;
    const model: Pentagrid & { lambda: number } = {
        n, directions, gamma, lambda: 1,
        ...(options.edges ? { edges: options.edges.map(([x, y]) => [x, y] as Vec2) } : {}),
    };

    function rebuildDirections() {
        if (options.directions) {
            for (let j = 0; j < n; j++) directions[j] = [...options.directions[j]] as Vec2;
            return;
        }
        const next = makeDirections(symmetry, n);
        for (let j = 0; j < n; j++) directions[j] = next[j];
    }

    /**
     * Re-derive the locked index from the rest, then the floats from the exact.
     *
     * `locked < 0` means **nothing** is holding the total: every offset is free
     * and Σγ is whatever they happen to add up to. That is a real configuration,
     * not a disabled one — the sum constraint is itself a choice, and this is the
     * state where it has been declined.
     */
    function relock() {
        if (locked < 0) {
            sumQ = q.reduce((a, b) => a + b, 0);
        } else {
            let rest = 0;
            for (let i = 0; i < n; i++) if (i !== locked) rest += q[i];
            q[locked] = sumQ - rest;
        }
        for (let j = 0; j < n; j++) gamma[j] = q[j] / den;
    }

    /**
     * Pull every offset back by the same integer, which leaves the tiling
     * exactly where it is.
     *
     * K_j(x) = ⌈x·v_j + γ_j⌉, so γ_j ↦ γ_j − k gives K_j ↦ K_j − k and
     * f = Σ K_j v_j ↦ f − k Σ v_j = f, because the n unit directions sum to
     * zero. The tiling does not move; only the bookkeeping does.
     *
     * Which has to happen after a deflation, because deflation does not
     * preserve the SCALE of γ. M's eigenvalue on the all-ones vector is −2, so
     * Σγ doubles at every step and the offsets double with it. Jake, 2026-10-23,
     * on the reticulum: sun, then deflate and inflate twice each, and
     * *"nothing shows. error."* Measured — γ had run 0.2 → −0.4 → −0.8 → 1.6 →
     * −3.2 → −6.4 → −12.8 per offset and Σγ to −64, which is far outside the
     * band of line indices `collectRhombs` searches: 488 tiles at the start, 2
     * at the end. Every one of those γ is the same tiling as its reduced form,
     * so nothing was wrong with the mathematics and everything was wrong with
     * the numbers.
     *
     * It matters for the indices too, not just the window. `vertexIndex` is
     * Σ K_j, which a uniform shift moves by n·k — so without this the de Bruijn
     * levels drift away from 0..n−1 and anything keyed on them (the height
     * ramp, the pool balls) is reading the wrong number.
     *
     * The reduction is a multiple of the denominator, so it is exact, and Σγ
     * moves by n·k: Σγ mod n is preserved, and with it whether Σγ is an
     * integer — which is Penrose. The class survives; only the representative
     * changes.
     */
    function reduce() {
        let total = 0;
        for (const v of q) total += v;
        const k = Math.round(total / (n * den));
        if (!k) return;
        for (let j = 0; j < n; j++) q[j] -= k * den;
    }

    /**
     * Move γ off the singular set if it is on it.
     *
     * A triple can only be singular when its lone γ is an integer, so taking
     * every γ off the integers makes the whole pentagrid regular. One unit of the
     * denominator does it: correctness here is about rationality class, not
     * magnitude — which is what the old 5e-9 nudge got wrong twice over, being
     * both symmetric and, at this precision, indistinguishable from zero.
     *
     * The offsets differ per family so the pair sums cannot stay integral either.
     */
    /**
     * Whether the guard still has work to do.
     *
     * At n = 5 the exact criterion answers it, so the guard nudges only when the
     * grid really is singular. Elsewhere the target is Lutfalla's hypothesis —
     * every offset a non-integer rational — which is what the nudge below
     * establishes and is sufficient for regularity at any odd n.
     */
    function needsNudge(): boolean {
        return n === 5
            ? singularTriples(q, den).length > 0
            : !noIntegerGamma(q, den);
    }

    function applyGuard() {
        didNudge = false;
        if (!guard) return;
        for (let attempt = 0; attempt < 8; attempt++) {
            if (!needsNudge()) return;
            didNudge = true;
            for (let j = 0; j < n; j++) {
                if (j === locked) continue;
                if (q[j] % den === 0) q[j] += j + 1;
            }
            relock();
            if (locked >= 0 && q[locked] % den === 0) {
                q[(locked + 1) % n] += 1;
                relock();
            }
        }
    }

    function settle() {
        relock();
        applyGuard();
        for (const cb of listeners) cb();
    }

    function reset() {
        uniformIntent = true;
        // As equal as possible: the share each, with the remainder spread over the
        // first few so the exact sum is still hit.
        const share = Math.trunc(sumQ / n);
        let left = sumQ - share * n;
        for (let j = 0; j < n; j++) {
            q[j] = share;
            if (left > 0) { q[j] += 1; left -= 1; }
            else if (left < 0) { q[j] -= 1; left += 1; }
        }
        settle();
    }

    rebuildDirections();
    reset();

    return {
        model,
        denominator: den,
        values: () => gamma.slice(),
        exact: () => q.slice(),

        setValue: (index, value) => {
            if (index === locked) return;
            q[index] = Math.round(value * den);
            uniformIntent = false;
            settle();
        },
        setValues: (values) => {
            for (let j = 0; j < n; j++) q[j] = Math.round((values[j] ?? 0) * den);
            // Handed a whole vector, so believe it rather than the history.
            uniformIntent = q.every((v) => v === q[0]);
            settle();
        },
        setSum: (s, spread) => {
            sumQ = Math.round(s * den);
            // With nothing holding the total there is no index to absorb a change,
            // so the only sensible reading of "set the sum" is an even split.
            if (locked < 0) { reset(); return; }
            // Without spread the locked index takes the whole change, which is
            // exactly the lopsided case the note must not call symmetric.
            if (spread) { reset(); } else { uniformIntent = false; settle(); }
        },
        getSum: () => sumQ / den,
        setLocked: (index) => { locked = index; settle(); },
        getLocked: () => locked,
        setSymmetry: (on) => { symmetry = on; rebuildDirections(); settle(); },
        getSymmetry: () => symmetry,
        setGuard: (on) => { guard = on; settle(); },
        getGuard: () => guard,
        setSnapping: (on) => {
            if (on === snapping) return;
            snapping = on;
            // The view's concurrency tolerance depends on this, so a redraw is
            // owed even though no offset moved: turning it on must light the
            // singularity you are already parked on.
            for (const cb of listeners) cb();
        },
        snapping: () => snapping,
        setSnapProvider: (fn) => { snapProvider = fn; },
        snapAlong: (g, dir, window) =>
            (snapping && snapProvider ? snapProvider(g, dir, window) : null),
        probeAlong: (g, dir, window) => (snapProvider ? snapProvider(g, dir, window) : null),
        reportConcurrencies: (k) => { concurrent = k; },
        reportAnimating: (on) => {
            if (on === animating) return;
            animating = on;
            // The UI watchers, never the γ listeners: see `onAnimating`.
            for (const cb of animWatchers) cb();
        },
        animating: () => animating,
        onAnimating: (cb) => { animWatchers.add(cb); },
        onStopRequest: (cb) => { stoppers.add(cb); },
        stopAnimating: () => { for (const cb of [...stoppers]) cb(); },
        onInstantRequest: (cb) => { hurriers.add(cb); },
        requestInstant: () => { for (const cb of [...hurriers]) cb(); },
        concurrencies: () => concurrent,
        setHeightFlip: (on) => {
            if (on === heightFlip) return;
            heightFlip = on;
            for (const cb of listeners) cb();
        },
        getHeightFlip: () => heightFlip,
        setGeneration: (m) => {
            generation = Math.round(m);
            applyLambda();
            for (const cb of listeners) cb();
        },
        getGeneration: () => generation,
        setNormalization: (q) => {
            // An exponent, so a whole number: the scales this reconciles are
            // φ apart and nothing between them is a rung.
            normalization = Number.isFinite(q) ? Math.round(q) : 0;
            applyLambda();
            for (const cb of listeners) cb();
        },
        getNormalization: () => normalization,
        deflate: () => {
            // The shift map is the pentagrid's (φ = −(ζ² + ζ³) in Z[ζ₅]); at
            // another n only the spacing steps.
            const next = n === 5 ? q.map((_, j) => -(q[(j + 2) % n] + q[(j + 3) % n])) : q.slice();
            locked = -1;
            for (let j = 0; j < n; j++) q[j] = next[j];
            reduce();
            uniformIntent = q.every((v) => v === q[0]);
            generation -= 1;
            applyLambda();
            settle();
        },
        inflate: () => {
            const total = q.reduce((a, b) => a + b, 0);
            const penrose = total % den === 0;
            let shift = penrose ? 0 : Math.round(total / 2);
            // WHICH PREIMAGE. Deflation is 2-to-1 on the LI class — s ↦ −2s —
            // so an inflation that undoes it has two to choose from, and the
            // choice is the uniform `shift`: the two values that keep the
            // inverse exact differ by den/2, which moves the class by half a
            // turn. Both are honest inflations; only the class tells them
            // apart.
            //
            // The round(total/2) branch picks one by the representative rather
            // than the class, and at Σγ = 1/3 that left the fixed set: 1/3
            // inflated to 5/6, while 2/3 happened to hold. 3Σγ ≡ 0 marks the
            // classes deflation holds — 0, 1/3, 2/3, the whole fixed set — and
            // when the class is one of them, the branch that holds it is the
            // one to take. Jake, 2026-10-31: "1/3 is a very special class."
            //
            // So all three fixed classes now stay put in BOTH directions, and
            // the stops on the sum strip mean what they say.
            if (!penrose && (3 * total) % den === 0) {
                const moved = (2 * total - n * shift - total) % den;
                if (((moved % den) + den) % den !== 0) shift += den / 2;
            }
            const next = n === 5 ? q.map((_, j) => q[(j + n - 1) % n] + q[(j + 1) % n] - shift) : q.slice();
            locked = -1;
            for (let j = 0; j < n; j++) q[j] = next[j];
            reduce();
            uniformIntent = q.every((v) => v === q[0]);
            generation += 1;
            applyLambda();
            settle();
        },

        reset,
        n,
        singular: () => (n === 5 ? singularTriples(q, den) : []),
        provenRegular: () => {
            // n = 5: exact, in both directions.
            if (n === 5) return singularTriples(q, den).length === 0;
            // Thm 2.2: any odd n, every offset a non-integer rational.
            if (n % 2 === 1) return noIntegerGamma(q, den);
            // Thm 2.1: any n, but only for the uniform grid Gn(r).
            return uniformIntent && noIntegerGamma(q, den);
        },
        nudged: () => didNudge,
        isUniform: () => uniformIntent,
        setFamilyEnabled: (index, on) => {
            enabled[index] = on;
            for (const cb of listeners) cb();
        },
        familyEnabled: (index) => enabled[index],
        enabledFlags: () => enabled.slice(),

        setIsolated: (index) => {
            isolatedFamily = index;
            for (const cb of listeners) cb();
        },
        isolated: () => isolatedFamily,

        setFamilyLine: (index, line) => {
            singleLine[index] = line;
            for (const cb of listeners) cb();
        },
        familyLine: (index) => singleLine[index],
        lineFlags: () => singleLine.slice(),

        onChange: (cb) => { listeners.push(cb); },
    };
}
