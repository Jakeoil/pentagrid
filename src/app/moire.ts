// moire.html: two pentagrids side by side, one of them the other deflated.
//
// The question is Jake's: a generalized Penrose tiling is labeled by its LI
// class Σγ mod 1, and deflation is γⱼ ↦ −(γ_{j+2} + γ_{j+3}), whose rows sum
// to −2 — so on the class it is s ↦ −2s mod 1. A tiling off Penrose does not
// fail to deflate; it deflates into a DIFFERENT class, and stops being
// self-similar. Overlay the two levels and you see how far it moved.
//
// Two createPentagrid instances, which is what pair.ts already does on the
// index page: each brings its own GammaSet, so two reticula cost no new
// concept. PLAN §12.
import { createPentagrid } from "../view/pentagrid.js";
import type { PentagridHandle, View } from "../view/pentagrid.js";
import { addSetupButtons, mountFloatingReticulum } from "../view/controls.js";
import { FAMILY_COLORS } from "../view/growth.js";
import { convertView } from "../view/register.js";
import { pageQuery, queryFor } from "../state/query.js";
import { SHOW_PARAM } from "../view/present.js";
import { BUILD_ID } from "../build-id.js";
import { captureGamma, restoreGamma } from "../state/baseline.js";
import { createDesigner } from "../ui/designer.js";

const byId = (id: string) => document.getElementById(id) ?? undefined;

/**
 * The two sides, for `tools/moire.test.mjs`. The page is the only caller that
 * builds them, and the link between them — B is A deflated k times — is the
 * page's whole claim, so it wants driving from a test rather than only
 * clicking.
 */
export let sideA: PentagridHandle | null = null;
export let sideB: PentagridHandle | null = null;
const aHost = byId("moire-a");
const bHost = byId("moire-b");
const bar = byId("moire-bar");
const grid = byId("moire-grid");

/** The rows a side keeps. Everything else is behind the reticulum and settings. */
const ROWS = [
    // `objects` was `Penrose` until PLAN §27.4 step 3 moved it to GENERAL,
    // and `color` was `system` until step 5 dissolved it — which also took
    // `band` in as a line, so it is no longer a row to list.
    // `faces` took in `face shade` and was called `color` — PLAN §31.
    "View", "Pentagrid", "objects", "faces",
    // `edges` and `orientation` are the two halves of what `edge style` was
    // until PLAN §27.4 step 7; `edges` also absorbed the `outlines` row.
    "edges", "orientation", "vertex",
    // `singularities` — the page could not reach it, and moiré is where the
    // phase flip is being built (PLAN §30.8). It carries `pseudo edges` and
    // `necker`, which are the two ways of drawing what a 2k-gon is doing.
    "singularities",
    // The dressing folds. They were left out at first and so never showed:
    // they are one line each while shut and flow together onto one, so they
    // cost the panel a single row and are the quickest way to tell two
    // generations apart. Jake: "I don't see the folded (collapsed?) entries
    // above the canvases." `for groups` still appears only when the system is
    // rhomb groups — that is its own condition, not this list.
    "pentaplex", "next-rhomb", "kites", "misc", "for groups",
    // `curves` and `ammann` became folds of their own — PLAN §30.29. Both were
    // controls on rows this page already carried, so leaving them off the list
    // would have taken them off the page.
    "curves", "ammann",
    // `friends` left `outlines` at PLAN §27.4 step 6.
    "friends",
    // `off Penrose` became a row of its own at PLAN §27.4 step 4, out of
    // `misc` — and the moire page compares generations off the class, so it
    // is exactly the page that wants it.
    "off Penrose",
    // `settings` carries the two buttons that act on ONE side: copy setup and
    // reset page. It was trimmed away here at first, so each side BUILT all
    // four and then hid them — the page had none of them but the bar's own
    // `reset page`, and asking for this page as a link or a file was
    // impossible. Jake, 2026-11-26: "I would like a copy url button on all
    // those pages."
    //
    // The other two are gone from here, 2026-11-27. `copy link` was ambiguous
    // and `export svg` redundant — §12.11. Jake: "A and B settings copy-link
    // is common and should be removed from the settings and moved to a single
    // button 'copy-link' on the status line. A and B settings export-svg are
    // redundant and are currently in the current canvas headers."
    "settings",
];

/** Σγ mod 1 — the LI class, and the only thing about γ this page is about. */
function liClass(h: PentagridHandle): number {
    const s = h.gamma.values().reduce((a, b) => a + b, 0);
    return s - Math.floor(s);
}

/** A class as a fraction when it is one, to five places otherwise. */
function sayClass(s: number): string {
    if (s < 5e-6 || s > 1 - 5e-6) return "0 · Penrose";
    for (const d of [2, 3, 4, 5, 8, 10, 16, 20, 25, 40, 50, 80, 100]) {
        for (let k = 1; k < d; k++) {
            if (Math.abs(s - k / d) < 5e-6) return `${k}/${d}`;
        }
    }
    return s.toFixed(5);
}

/**
 * One URL, two canvases — PLAN §12.11.
 *
 * Every other page mounts one pentagrid, so `?gamma=…` has one possible
 * meaning. Here it has two, and the flat spelling reached BOTH sides: each
 * side defaults its `query` to `location.search`, so a link copied from A
 * described A and then arrived setting B to A's γ as well. Jake: *"There's
 * ambiguity in some of the moire saves."* There was, and this is it.
 *
 * So the page namespaces them. `a-` and `b-` carry one side each; a flat
 * parameter still reaches both, which is how you ask for two sides dressed
 * alike in one word; and a prefixed one wins over a flat one on its own side.
 * No attribute in the inventory begins `a-` or `b-`, which `tools/moire.test
 * .mjs` pins so a future one cannot collide silently.
 */
/** The page's own parameter: which of the two layouts to arrive in. */
export const MERGE_PARAM = "merge";

export function sideQuery(search: string, who: "a" | "b"): string {
    if (!search) return "";
    const src = new URLSearchParams(search);
    const mine = `${who}-`, theirs = who === "a" ? "b-" : "a-";
    const out = new URLSearchParams();
    // Flat first — shared by both sides — then the prefixed ones over the top,
    // so `?scale=60&a-scale=90` gives A 90 and B 60.
    for (const [k, v] of src) {
        if (k === MERGE_PARAM || k.startsWith(mine) || k.startsWith(theirs)) continue;
        out.set(k, v);
    }
    for (const [k, v] of src) {
        if (k.startsWith(mine)) out.set(k.slice(mine.length), v);
    }
    const q = out.toString();
    return q ? `?${q}` : "";
}

/** HTML's kind of boolean, the same reading `state/attributes` gives one. */
export function mergeFromQuery(search: string): boolean {
    if (!search) return false;
    const v = new URLSearchParams(search).get(MERGE_PARAM);
    return v !== null && v !== "false" && v !== "0";
}

if (aHost && bHost && bar && grid) {
    // THE GROUND STATE — Jake, 2026-12-17: *"their ground state should be:
    // sun with gamma 0 floating. Also reset page does that too."* The sun is
    // the uniform fifth, Σγ = 1, which is class 0; *floating* is the total
    // held by nobody, so every dial moves on its own. The note above it stood
    // for two months and is now overruled by the reader it was for: an evenly
    // spread Σγ = 0 is a poor place to arrive, but the SUN is not that — it is
    // the Penrose class at its most legible, and the one picture everybody
    // knows.
    const START = [0.2, 0.2, 0.2, 0.2, 0.2];
    /**
     * One side's patch, as the reticulum's control wants it — PLAN §30.6a.
     * Thunks for the handle, because the reticula are built after the sides
     * but the bar's helpers are declared before them.
     */
    const patchOf = (side: () => PentagridHandle | null) => ({
        radius: () => side()?.getTileStyle().collectRadius ?? 0,
        computed: () => side()?.getPatchRadius() ?? 0,
        setRadius: (v: number) => { side()?.setTileStyle({ collectRadius: v }); },
        frozen: () => side()?.getTileStyle().collectFreeze ?? false,
        setFrozen: (on: boolean) => { side()?.setTileStyle({ collectFreeze: on }); },
        watch: (fn: () => void) => { side()?.onStyleChange(fn); },
    });

    /**
     * Put a side in the ground state — Jake, 2026-12-17: *"sun with gamma_0
     * floating."*
     *
     * γ₀ is the FLOATER: the index computed from the other four to hold Σγ, so
     * moving any other dial moves γ₀ to compensate and the total stays at the
     * sun's own 1. Measured: with the sun in and γ₀ holding, γ₃ → 0.25 puts
     * γ₀ at 0.15 and the sum at 1. The same convention every preset in the
     * catalog lands on — `setLocked(0)` after the values.
     *
     * The lock comes OFF first: with an index holding, `setValues` rewrites
     * that index to whatever the stored sum was, which is how the sun arrived
     * as (0.2, 0.2, 0.2, 0.2, −0.8) in the first place.
     */
    const ground = (h: PentagridHandle | null) => {
        if (!h) return;
        h.gamma.setLocked(-1);          // nothing holds the total...
        h.gamma.setValues(START);       // ...so all five land as written...
        h.gamma.setLocked(0);           // ...and γ₀ takes the slack from here
    };

    // Declared first so each side's relay can reach the other. Unlike pair.ts,
    // which says "they are only ever called after both exist", here they are
    // NOT: a page with a stored session restores γ during construction, and
    // `setGeneration` notifies the view from inside `createPentagrid`. So A's
    // relay fires while B is still undefined. It threw, which killed the
    // module before the bar and the reticula were built — the page came up
    // with no controls at all, and only for someone who had visited before.
    let a: PentagridHandle | null = null;
    let b: PentagridHandle | null = null;

    const lam = (h: PentagridHandle) => h.gamma.model.lambda ?? 1;

    /**
     * Give B the zoom range that means the same thing as A's.
     *
     * The wheel's limits are in pixels per TILING unit, and B's tiling unit
     * is λB where A's is λA, so B's range is A's scaled by the same factor
     * `convertView` uses. Without it the pair stops zooming at a different
     * place on each side, and crossing between them jumps.
     */
    const SCALE_MIN = 10, SCALE_MAX = 400;
    const pairScales = () => {
        if (!a || !b) return;
        const k = lam(b) / lam(a);
        a.setScaleRange(SCALE_MIN, SCALE_MAX);
        b.setScaleRange(SCALE_MIN * k, SCALE_MAX * k);
    };

    // A view is in TILING units and a tiling unit is λ world units, so two
    // sides at different generations do not share view numbers. What they
    // share is the world: the invariants are scale/λ and λ·view, which the
    // view code already uses when λ changes under it. Convert, or B drifts off
    // by a factor of φ per deflation.
    const relay = (to: () => PentagridHandle | null, from: () => PentagridHandle | null) =>
        (v: View) => {
            const t = to(), f = from();
            if (!t || !f) return;            // mid-construction: nothing to be in register with
            t.setView(convertView(v, lam(f), lam(t)));
        };

    // Kept in a Map rather than found with `querySelector`: the DOM stub hands
    // back a fresh element for every query, so a lookup would never find the
    // span it just made and the header would rebuild itself on each draw —
    // invisible in a browser, and invisible to a test for the opposite reason.
    const heads = new Map<string,
        { el: HTMLElement; text: HTMLElement; view: HTMLElement }>();
    const headerOf = (id: string) => {
        const had = heads.get(id);
        if (had) return had;
        const el = byId(id);
        if (!el) return null;
        el.textContent = "";
        el.className = "moire-head";
        const text = document.createElement("span");
        text.className = "cap-text";
        const view = document.createElement("span");
        view.className = "cap-view";
        el.append(text, view);
        const made = { el, text, view };
        heads.set(id, made);
        return made;
    };
    const headButton = (id: string, cls: string, onClick: () => void) => {
        const h = headerOf(id);
        if (!h) return null;
        const b = document.createElement("button");
        b.type = "button";
        b.className = `head-btn ${cls}`;
        b.addEventListener("click", onClick);
        h.el.appendChild(b);
        return b;
    };

    /**
     * Where each canvas is looking, on its own header — Jake, 2026-11-27:
     * *"Canvas headers should show their current position and zoom."*
     *
     * Its own span, not part of the caption's text: this is rewritten on every
     * frame of a drag, and the caption costs an Σγ and a fraction search.
     *
     * The numbers are a side's OWN — scale in pixels per tiling unit, center
     * in tiling units — and the two sides do not share them, because a tiling
     * unit is λ world units and their λ differ by φ per generation. Two
     * headers reading different numbers for the same rectangle of the plane is
     * therefore right, and is the clearest place on the page to see what
     * `convertView` is for. Merged, A's header is the composite's and A is the
     * view's authority, so A's numbers are the ones shown.
     */
    const VIEW_TITLE = "Zoom in pixels per tiling unit, and the center of the "
        + "viewport in tiling units. The two sides show the same rectangle of the "
        + "plane but not the same numbers: a tiling unit is λ world units, and "
        + "their λ differ by φ per generation.";
    const showView = () => {
        const put = (id: string, h: PentagridHandle | null) => {
            const head = heads.get(id) ?? headerOf(id);
            if (!head || !h) return;
            const v = h.getView();
            head.view.textContent = `${Math.round(v.scale * 10) / 10} px/u`
                + ` · (${v.x.toFixed(2)}, ${v.y.toFixed(2)})`;
            head.view.title = VIEW_TITLE;
        };
        put("moire-a-caption", a);
        put("moire-b-caption", b);
    };

    const make = (host: HTMLElement, panel: HTMLElement | undefined, session: string,
                  other: () => PentagridHandle | null, self: () => PentagridHandle | null,
                  drawn = true) =>
        createPentagrid({
            session,
            container: host,
            panel,
            gamma: START,
            // One recenter for the pair, on the bar — see there.
            recenterButton: false,
            features: {
                gridLines: false, axes: false, center: true,
                // B ARRIVES BARE — Jake, 2026-12-17: *"Make a change to panel
                // B default. No edges of faces. This works because it reminds
                // users to merge panels if they want to use larger screen."*
                // An empty second canvas is a question, and the answer is the
                // merge button on its own header.
                penroseTiles: drawn, penroseEdges: drawn,
            },
            // Its own half of the URL. Without this each side reads
            // `location.search` and a flat parameter lands on both — the
            // ambiguity §12.11 is about.
            query: sideQuery(pageQuery(), host === aHost ? "a" : "b"),
            // `copy link` and `export svg` are the page's and the header's.
            setupButtons: ["setup", "reset"],
            onViewChange: (v) => { relay(other, self)(v); showView(); },
        });

    const A = make(aHost, byId("moire-a-panel"), "moire-a", () => b, () => a);
    a = A;
    const B = make(bHost, byId("moire-b-panel"), "moire-b", () => a, () => b, false);
    b = B;
    A.exposeRows(ROWS);
    B.exposeRows(ROWS);
    sideA = A;
    sideB = B;
    // Whatever the two restored separately, they are in register from here —
    // the same rectangle of the plane, and the same room to zoom.
    pairScales();
    relay(() => b, () => a)(A.getView());

    // ── The bar: merge, and the two ways back ─────────────────────────
    const label = (text: string) => {
        const l = document.createElement("label");
        l.className = "moire-opt";
        l.appendChild(document.createTextNode(text));
        return l;
    };
    /**
     * The merge state. It used to be a checkbox in the bar at the top of the
     * page, which meant scrolling past two panels to reach it — Jake,
     * 2026-11-26: *"All I wanted to do is not have to scroll up to the top for
     * merge split."* Two goes at moving the LINE both broke the layout, which
     * counts grid rows; this is his third answer and the right one:
     *
     * > *"on the split screen, each canvas has a heading... Put the merge
     * > button on each. Now, when they're merged, put a header on that canvas.
     * > Put a split button on that. also, on these headers, also put and
     * > export svg button, which will export it's image."*
     *
     * So the control sits ON the heading of the thing it acts on, which is
     * already in the right place and needs no geometry at all: merge on each
     * of the two, split on the composite's.
     */
    let merged = false;

    // Jake: "I lost the reticulae. Maybe a reset button." Nothing ON a panel
    // can rescue it — the thing you would press is the thing that is lost —
    // so the rescue sits out here, and puts both back open, uncollapsed, and
    // at the places they started.
    const findRet = document.createElement("button");
    findRet.type = "button";
    findRet.className = "moire-find";
    findRet.textContent = "reset γ panels";
    findRet.title = "Put both reticula back where they started, open and in view — "
        + "for when one has been dragged behind the other, off the edge, or into a "
        + "corner of a window that is now a different size.";

    // The whole page back to how it arrives. The per-side `reset page` lives in
    // the settings row, which `exposeRows` trims away here, so without this
    // there is no way back at all — and two sides and two reticula is a lot of
    // state to put right by hand. Jake: "Is there a clear all button to go back
    // to page defaults."
    const resetAll = document.createElement("button");
    resetAll.type = "button";
    resetAll.className = "moire-reset";
    resetAll.textContent = "reset page";
    resetAll.title = "Everything back to the page's own setup: both tilings, both "
        + "views, the switches here, and the two reticula. This also throws away "
        + "what the page remembered of your last visit.";

    /**
     * The whole page as one URL — Jake, 2026-11-27: *"copy-link is common and
     * should be removed from the settings and moved to a single button
     * 'copy-link' on the status line."*
     *
     * It lives here because there is one of it. Each side's `copy link` wrote
     * `?gamma=…` flat, which on this page means *both sides*, so A's link
     * arrived setting B to A's γ and B's did the reverse — two buttons, each
     * describing half the page and lying about the other half. One button,
     * both halves, namespaced: `?merge&a-gamma=…&b-gamma=…`.
     *
     * The view is written ALWAYS, not only when it differs from the baseline,
     * for two reasons. Jake asked for it — *"also restore the position and
     * zoom of the viewports that were currently displayed"* — and it is what
     * makes the link outrank the session on BOTH sides: a side whose query
     * carries nothing of ours falls back to what that browser remembers, and a
     * link that honors one side and the recipient's last visit on the other is
     * the worst of the three possible answers.
     */
    const pageLink = (): string => {
        const here = globalThis.location
            ? globalThis.location.origin + globalThis.location.pathname
            : "";
        const num = (x: number) => String(Math.round(x * 1e6) / 1e6);
        const q: Record<string, string> = {};
        if (merged) q[MERGE_PARAM] = "";          // first, so a person can read it
        const side = (who: "a" | "b", h: PentagridHandle | null) => {
            if (!h) return;
            for (const [name, v] of Object.entries(h.attrs())) {
                q[`${who}-${name.replace(/^data-/, "")}`] = v;
            }
            const v = h.getView();
            q[`${who}-scale`] = num(v.scale);
            q[`${who}-view-x`] = num(v.x);
            q[`${who}-view-y`] = num(v.y);
        };
        side("a", a);
        side("b", b);
        return here + queryFor(q);
    };

    const note = document.createElement("span");
    note.className = "moire-note";

    // One line for everything that acts on BOTH sides: the two ways back, the
    // page's one link, then the note. Merge is not here — it sits on the
    // header of the canvas it acts on, which is where Jake put it.
    //
    // It STICKS to the top of the viewport — `.moire-bar`, like `.bar` on
    // every other page. Jake, 2026-11-26: "All I wanted to do is not have to
    // scroll up to the top for merge split." The line was already in the right
    // place in the reading order; what it was not was reachable, since the two
    // panels and their canvases are taller than a screen. Moving it down the
    // page was the wrong fix and broke the merged layout, which counts grid
    // rows; staying put and not scrolling away is the right one.
    bar.append(findRet, resetAll);
    // And the page's one link, built by the same helper the panels use so it
    // is the same button with the same reporting — it just has the whole page
    // to describe rather than one canvas.
    addSetupButtons(bar, { link: () => pageLink() }, ["link"]);

    // `recenter`, for the PAIR — Jake, 2026-12-11: *"Move the recenter button
    // to the top bar next to the copy-link button."* PLAN §25.
    //
    // One button, not one per canvas: the two are in register and that is the
    // page's whole invariant, so recentring one side and leaving the other is
    // never what is wanted. `handle.recenter()` notifies, which is what makes
    // B follow — `onViewChange` relays it through `convertView`, so the two
    // land on the same world point at their own λ. The per-canvas buttons are
    // off here (`recenterButton: false`) rather than left to offer a second,
    // narrower answer to the same question.
    const home = document.createElement("button");
    home.type = "button";
    home.className = "ret-bump";
    home.textContent = "recenter";
    home.title = "Put the origin back in the middle on BOTH canvases, keeping "
        + "them in register. The pan only — each side's scale stays where you "
        + "have it. (Double-clicking a canvas resets that one's scale too.)";
    home.addEventListener("click", () => { a?.recenter(); });
    bar.append(home);

    // THE KP RHOMBS LINK LEFT THIS BAR — Jake, 2026-12-23: *"Move `KP Rhombs`
    // link in top bar to end of breadcrumbs with the other links."* It is in
    // `SITE_PAGES` with `main: true` now, so every page carries it, last in the
    // row — and the prose above still links it too. It was here from §30.11,
    // when the page was renamed and asked for a link of its own.
    //
    // The DESIGNER's button takes its place (PLAN §32 phase 4): *"Move
    // `designer` from view fold to top bar."* It belongs beside `recenter`
    // rather than inside A's view fold — it is the page's window, not one
    // canvas's setting.

    // `note` is appended AFTER the designer's button, below: `.moire-note` has
    // `margin-left: auto`, so it takes the free space and everything after it
    // in the DOM is pushed to the far right. Jake, 2026-12-23: *"I don't see
    // the designer button next to recenter. It's _way_ on the right."*

    /**
     * One header per canvas, carrying what acts on THAT canvas.
     *
     * The caption was text; it is now text plus two buttons, so the class it
     * names and the things you do to it are in one place. Merged, A's header
     * becomes the composite's — it spans both columns, says what the two are,
     * and its button says `split`.
     */
    const say = () => {
        if (!a || !b) return;
        const sa = liClass(a), sb = liClass(b);
        const cap = (id: string, name: string, h: PentagridHandle, s: number) => {
            const head = headerOf(id);
            if (!head) return;
            const el = head.text;
            // λ is the generation AND the normalization — it used to report the
            // generation alone, so a side scaled by n said nothing about it and
            // the shrink from the inflation looked like n's doing. Shown as
            // both parts when n is pulling, the way the reticulum does it, so
            // it is clear which is which. Jake: "n = phi: 0 actually shrinks
            // them. Shouldn't it be phi^0 = 1 for same size?" — it is; what
            // shrank B was the inflation, which is now its own ℐ box.
            const m = h.gamma.getGeneration(), q = h.gamma.getNormalization();
            const sup = (k: number) => (k < 0 ? "⁻" : "")
                + String(Math.abs(k)).split("")
                    .map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join("");
            const lam = q !== 0 ? `, λ = φ${sup(m)}·φ${sup(q)} = φ${sup(m + q)}`
                      : m !== 0 ? `, λ = φ${sup(m)}` : "";
            el.textContent = `${name} — class ${sayClass(s)}${lam}`;
        };
        if (merged) {
            // One header for one picture: what the composite IS, which is the
            // two classes multiplied together on the page.
            const head = headerOf("moire-a-caption");
            if (head) {
                head.text.textContent =
                    `A × B — class ${sayClass(sa)} over class ${sayClass(sb)}`;
            }
        } else {
            cap("moire-a-caption", "A", a, sa);
        }
        cap("moire-b-caption", "B", b, sb);
        paintSyncs();
        for (const t of toggles) {
            t.textContent = merged ? "split" : "merge";
            t.title = merged
                ? "Unstack them: two canvases side by side again, each with its "
                + "own header."
                : "Stack the two canvases into one of method's size and multiply "
                + "them together. This is where the moiré is.";
        }
        // What deflating A would do to its class, which is the whole
        // arithmetic of the page in one line: on the class, deflation is
        // s ↦ −2s mod 1, since every row of the matrix sums to −2.
        //
        // It said "deflate A AGAIN", which dated from the retired link
        // (§12.9): B was held at "A deflated k times", so "again" meant one
        // step past what B was already showing. The sides have been
        // independent since 2026-11-15 and the word referred to nothing.
        // Jake, 2026-12-11: *"Why does top bar say 'deflate A again'"*.
        const next = (-2 * sa) - Math.floor(-2 * sa);
        note.textContent = `A deflated → class ${sayClass(next)}`;
        // λ moves the view numbers under us — a generation or a normalization
        // rescales a side — so the readout is refreshed here as well as on a
        // gesture.
        showView();
    };

    // Each side owns itself: a change to either one only re-reads the caption.
    // Nothing is put back, because nothing is held — which is the whole of
    // what retiring the link means.
    /**
     * The headers' own buttons.
     *
     * Two per canvas: the merge/split toggle, whose word is whichever state
     * you are not in, and an export that writes THAT picture. Merged, B's
     * header is hidden by the stylesheet and A's is the composite's, so the
     * toggle you can see always belongs to what is on screen.
     */
    const toggles: HTMLButtonElement[] = [];
    for (const id of ["moire-a-caption", "moire-b-caption"]) {
        const t = headButton(id, "head-merge", () => setMerged(!merged));
        if (t) toggles.push(t);
    }


    /**
     * One SVG of the composite: A's document with B's layers laid into it,
     * multiplied.
     *
     * The two canvases are the same size and in register — that is the page's
     * whole invariant — so their documents share a frame and B's groups can be
     * dropped into A's between the same coordinates. `mix-blend-mode` on the
     * group is what the screen is already doing to the pixels.
     */
    const compositeSvg = (): { id: string; svg: string }[] => {
        if (!a || !b) return [];
        const fa = a.svg()[0], fb = b.svg()[0];
        if (!fa || !fb) return [];
        const inner = fb.svg.slice(fb.svg.indexOf(">") + 1, fb.svg.lastIndexOf("</svg>"));
        const at = fa.svg.lastIndexOf("</svg>");
        return [{
            id: "merged",
            svg: `${fa.svg.slice(0, at)}  <g style="mix-blend-mode: multiply">`
                + `${inner}</g>\n${fa.svg.slice(at)}`,
        }];
    };

    /**
     * Full-window the picture this header names — §5.100.
     *
     * Merged, that is BOTH containers: the composite is two viewports in one
     * grid cell, and `show` lifts each to `position: fixed; inset: 0`, which
     * puts them in one place again. The stylesheet's merged rules still match
     * — `.moire.merged figure:last-of-type .viewport` is still B — so B stays
     * transparent and multiplied over A, and the composite survives going full
     * window without a second set of rules. One exit leaves both, because the
     * live stages are a set and the exit button leaves all of them.
     */
    const showPicture = () => {
        if (merged) { A.show(); B.show(); } else return false;
        return true;
    };
    for (const [id, side, host] of [
        ["moire-a-caption", () => a, "moire-a"],
        ["moire-b-caption", () => b, "moire-b"],
    ] as const) {
        const h = headerOf(id);
        if (!h) continue;
        addSetupButtons(h.el, {
            svg: () => (merged ? compositeSvg() : (side()?.svg() ?? [])),
            show: () => { if (!showPicture()) side()?.show(); },
            // The PAGE's link — both sides and the layout, as `copy link`
            // writes it — plus which container to show. A side's own
            // `imageLink` would describe half the page, which is the whole of
            // what §12.11 was about.
            imageLink: () => {
                const base = pageLink();
                const which = merged ? "moire-a" : host;
                return base + (base.includes("?") ? "&" : "?")
                    + `${SHOW_PARAM}=${encodeURIComponent(which)}`;
            },
        }, ["svg"]);
    }

    // ── Sync ──────────────────────────────────────────────────────────
    //
    // Jake, 2026-12-08: *"Add a sync button on the header which will cause
    // both reticulums to behave identically. When it's active, it will be
    // active on both. It will allow viewing of different layers side by side
    // and have them match."*
    //
    // The page's standing arrangement is two free reticula — §12's "the sides
    // are otherwise independent" — and this is the deliberate exception, not a
    // retreat from it: with one γ on both sides the moiré is gone by
    // construction, and what the pair becomes is ONE tiling seen two ways. Put
    // the grid on the left and the tiling on the right, or the friends against
    // the Ammann bars, and they line up because they are the same object.
    //
    // The whole γ state travels, not just the offsets — `captureGamma` is the
    // same snapshot the session and the slot carry, so symmetry, the lock, the
    // generation and the normalization all come along. They have to: two sides
    // at different generations are a tiling and its deflation, which is the
    // one thing "identical" cannot mean. `snapping` goes too, since it is how
    // a reticulum behaves and that is what was asked for.
    //
    // There is no standing authority: the button lives on a reticulum, so the
    // one you press is the side whose settings travel.
    let synced = false;
    let mirroring = false;
    const mirror = (from: PentagridHandle, to: PentagridHandle) => {
        if (!synced || mirroring) return;
        // `restoreGamma` fires `to`'s listeners, and one of them is the mirror
        // pointing back this way. The flag is what stops the two of them
        // handing γ to each other forever.
        mirroring = true;
        try {
            restoreGamma(to.gamma, captureGamma(from.gamma));
            to.gamma.setSnapping(from.gamma.snapping());
        } finally {
            mirroring = false;
        }
    };

    /**
     * Turn it on FROM a side — Jake, 2026-12-08: *"I wanted the sync button to
     * be on the reticulum and its action to be to copy its setting onto the
     * other."*
     *
     * So there is no standing authority. The button you press is the one whose
     * γ survives, which is the only reading of a control that sits on a
     * particular reticulum: pressing B's takes B's settings to A. After that
     * the two move together in both directions, and unsyncing lets them go.
     */
    /**
     * The sync buttons, one in each reticulum's title bar.
     *
     * Beside `restore`, in `barExtras`, which `mountFloatingReticulum` has
     * already put restore into — appended after, so it lands to its right.
     * The panel's bar is a public slot for exactly this, so the generic mount
     * needs to know nothing about a page that has two of them.
     *
     * The word does not change with the state. "merge" and "split" are both
     * things you can do, so naming the other one reads as an instruction;
     * "unsync" is not a word anyone wants. It lights instead, and both copies
     * light together — Jake: *"When it's active, it will be active on both."*
     */
    const syncs: HTMLButtonElement[] = [];
    const paintSyncs = () => {
        for (const t of syncs) {
            t.classList.toggle("on", synced);
            t.setAttribute("aria-pressed", String(synced));
            t.title = synced
                ? "The two reticula are one: γ, the lock, the symmetry and the "
                + "generation are shared, so both canvases show the same tiling "
                + "and differ only in the layers on each. Click to let them work "
                + "independently again."
                : "Copy this reticulum's settings onto the other and keep the two "
                + "together, so both canvases show the same tiling and you can "
                + "put different layers side by side and have them match.";
        }
    };

    const setSynced = (on: boolean, from: PentagridHandle = A) => {
        synced = on;
        if (on) {
            const to = from === A ? B : A;
            mirror(from, to);
            // A generation may have moved, and λ is what the two sides convert
            // their views through — so the scales are re-paired and B is put
            // back in register rather than left where its old λ had it.
            pairScales();
            relay(() => b, () => a)(A.getView());
        }
        say();
    };

    A.gamma.onChange(() => { mirror(A, B); say(); });
    B.gamma.onChange(() => { mirror(B, A); say(); });

    // ── Merge ─────────────────────────────────────────────────────────
    //
    // No rebuild: createPentagrid installs a ResizeObserver whenever the canvas
    // size is not explicit, so moving the viewports into one cell with CSS is
    // enough — both re-measure and redraw on their own.
    const setMerged = (on: boolean) => {
        merged = on;
        grid.classList.toggle("merged", on);
        // The stack only means anything in register.
        if (on) relay(() => b, () => a)(A.getView());
        say();
    };

    // ── The two panels, laid out the same ─────────────────────────────
    //
    // Each side has the same five folded rows, and they open independently —
    // so one panel grows a line while the other does not, every row below it
    // shifts on one side only, and the canvas under it drops. The two stop
    // corresponding, which on a page whose whole point is comparing them is
    // the wrong way round. Jake: "Try to keep the window containers the same
    // height when they uncollapse like in split. [...] Put them in the same
    // relative positions."
    //
    // So a fold opens on both sides or neither. Same rows, same heights, every
    // control in the same place, and the two canvases stay level.
    const foldsOf = (panel: HTMLElement | undefined): Map<string, HTMLDetailsElement> => {
        const out = new Map<string, HTMLDetailsElement>();
        if (!panel) return out;
        const walk = (el: Element, row: string | null) => {
            const name = (el as HTMLElement).dataset?.row || row;
            if (el.tagName?.toLowerCase() === "details" && name && !out.has(name)) {
                out.set(name, el as HTMLDetailsElement);
            }
            for (const kid of Array.from(el.children ?? [])) walk(kid, name);
        };
        walk(panel, null);
        return out;
    };
    const fa = foldsOf(byId("moire-a-panel"));
    const fb = foldsOf(byId("moire-b-panel"));
    for (const [name, da] of fa) {
        const db = fb.get(name);
        if (!db) continue;
        // No re-entry guard needed: each side only writes when the two
        // DISAGREE, so the echo finds them equal and stops. Which matters,
        // because a browser fires `toggle` after the fact rather than during
        // the assignment, and a synchronous flag would already be down.
        const mirror = (from: HTMLDetailsElement, to: HTMLDetailsElement) => () => {
            if (to.open !== from.open) to.open = from.open;
        };
        da.addEventListener("toggle", mirror(da, db));
        db.addEventListener("toggle", mirror(db, da));
    }

    // ── Two reticula, named apart and placed apart ────────────────────
    //
    // The floating panel's id is also the key its position is remembered
    // under, so two unnamed ones would claim the same spot and the same id.
    // And a panel with nothing stored opens at a FIXED default — the top
    // right — so two of them land exactly on top of each other and the one
    // underneath is simply gone. Jake: "I lost the reticulae." They get a
    // side each.
    //
    // CASCADED, not side by side — Jake, 2026-12-07: *"place panel A to hug
    // the right, B slightly underneath A, down the heading height and to the
    // left so you can read the `B γ` on it."* Two panels abreast took the
    // whole width and sat over the two canvases, which are the thing being
    // compared; stacked at the right edge they cover one corner and both bars
    // stay readable — A's because B starts a heading lower, B's because it
    // juts out to the left of A.
    //
    // Expressed as functions so `resetPlace` re-reads them: "hug the right"
    // is a fact about the viewport, and a number captured at mount is wrong
    // the moment the window is resized.
    const PANEL_W = 300;          // lib/css/panel.css — .float-panel width
    const BAR_H = 28;             // one .float-bar: 12px type, 5px padding, border
    const GUTTER = 16;            // clear of the right edge, not against it
    const CASCADE_X = 64;         // enough of B's bar to read "B · γ" on it
    const TOP = 96;
    const rightEdge = () =>
        Math.max(12, (globalThis.innerWidth || 1200) - PANEL_W - GUTTER);
    const aRet = mountFloatingReticulum(a.gamma, {
        // `moire-a-ret`, not `moire-a`: the viewport div already has that id,
        // and `createFloatingPanel` puts its `id` on the panel element — so
        // the page carried two elements with one id. Found while testing the
        // raise above, which could not tell the panel from the canvas.
        colors: FAMILY_COLORS, id: "moire-a-ret", title: "A · γ",
        reopenLabel: "show A's γ", presetPrefix: "A · ",
        x: rightEdge, y: TOP,
        buttons: A.panelRow("View") ?? document.body,
        patch: patchOf(() => a),
    });
    const bRet = mountFloatingReticulum(b.gamma, {
        colors: FAMILY_COLORS, id: "moire-b-ret", title: "B · γ",
        reopenLabel: "show B's γ", presetPrefix: "B · ",
        x: () => Math.max(12, rightEdge() - CASCADE_X), y: TOP + BAR_H,
        buttons: B.panelRow("View") ?? document.body,
        patch: patchOf(() => b),
    });

    /**
     * THE TILE DESIGNER — PLAN §32 phase 4. Jake, 2026-12-23: *"The tile
     * designer will float in a window in moire, similar in style to
     * reticulum."*
     *
     * One window for the page, not one per side: the figure library is the
     * page's, and both canvases read it. What it selects goes on **A only** —
     * B keeps whatever it had, so the two canvases are the comparison, which
     * is what this page is for. Set B's picker to the new figure as well and
     * both show it.
     *
     * Closed on arrival. The panel is wide and the designer is a thing you go
     * to, not a thing you work beside; `show designer` in A's View row brings
     * it up, the way `show A's γ` brings the reticulum back.
     */
    const designer = createDesigner({
        id: "moire-designer", title: "Tile designer",
        x: () => Math.max(12, rightEdge() - CASCADE_X * 2), y: TOP + BAR_H * 2,
        buttons: bar,
        reopenLabel: "designer",
        onSelect: (dressing, name) => {
            const key = { pentaplex: "pentaFigure", curves: "curveFigure",
                          nextgen: "nextgenFigure", kites: "kitesFigure",
                          ammann: "ammannFigure" }[dressing];
            A.setTileStyle({ [key]: name });
        },
        onChange: () => { a.redraw(); b.redraw(); },
        // The canvas draws in the scheme A is in — Jake, 2026-12-23: *"Just
        // remember to use the color scheme that's selected in the editing."*
        // Read at draw time, so changing the palette on the page changes the
        // editor with it.
        palette: () => A.getTileStyle().p1Palette,
        curveClear: () => A.getTileStyle().curveClear,
        // What A is doing with the dressing being edited, so the editor can say
        // why a drag is not visible — Jake, 2026-12-23: *"I move the points on
        // T′ and t′ and I don't see the changes on the output A."* Three
        // silences: the figure has no name, A is drawing another one, or A has
        // no KP rhombs to wear a KP half.
        hostInfo: (dressing) => {
            const st = A.getTileStyle();
            const key = { pentaplex: "pentaFigure", curves: "curveFigure",
                          nextgen: "nextgenFigure", kites: "kitesFigure",
                          ammann: "ammannFigure" }[dressing] as keyof typeof st;
            const cls = liClass(A);
            const pair = {
                pentaplex: ["pentaFace", "pentaEdge"],
                curves: ["curves", ""], nextgen: ["nextgenFace", "nextgenEdge"],
                kites: ["kitesFace", "kitesEdge"], ammann: ["", "ammann"],
            }[dressing] as [string, string];
            return {
                figure: String(st[key] ?? ""),
                // What A is drawing of this dressing — the faces, the edges, or
                // both — so the editor shows the same (§32.20). The curves have
                // no edge switch of their own and the ammann bars are nothing
                // but edges.
                face: !pair[0] ? false : !!st[pair[0] as keyof typeof st],
                edge: !pair[1] ? false : !!st[pair[1] as keyof typeof st],
                // The solver only reads tiles as KP off the class, with both
                // switches up — the same condition `kpSolved` applies.
                kpTiles: !!st.kp && !!st.offPenrose
                    && cls > 5e-6 && cls < 1 - 5e-6,
            };
        },
    });
    // ...and redraws when A's style changes, so switching the pentaplex fold
    // from classic to afterimage moves the editor with it — Jake, 2026-12-23.
    // `onStyleChange` fires on any style write, and the designer's own writes
    // go through the library rather than through A, so there is no loop.
    A.onStyleChange(() => designer.refresh());
    designer.panel.hide();
    // ...and the note last, so the row reads: the ways back, recenter, the
    // designer, then the readout pushed to the right margin.
    bar.append(note);

    // A IN FRONT ON ARRIVAL TOO, not only after a reset — Jake, 2026-12-14:
    // *"I put the A reticulum in front of B and run my test. When I reload
    // the b pops in front. A should be in front by default anyway, especially
    // if I don't change it."* Mounting raises, and B mounts second, so B won
    // by accident of order. `raise` rather than `resetPlace`: it must not
    // throw away a position the reader chose, which is the whole of the
    // complaint.
    aRet.panel.raise();

    // B first, then A — Jake, 2026-12-07: *"Panel A should be in front after
    // reset."* `resetPlace` raises as well as places, so the one reset LAST
    // ends up on top. A is the side you read first and the one B is compared
    // against, so A is the one that should be whole.
    // The buttons themselves, now that both panels exist. In `barExtras`,
    // appended after `restore` so they sit to its right.
    for (const [ret, side] of [[aRet, A], [bRet, B]] as const) {
        const t = document.createElement("button");
        t.type = "button";
        t.className = "ret-sync";
        t.textContent = "sync";
        t.addEventListener("click", () => setSynced(!synced, side));
        ret.panel.barExtras.appendChild(t);
        syncs.push(t);
    }
    paintSyncs();

    findRet.addEventListener("click", () => {
        bRet.panel.resetPlace();
        aRet.panel.resetPlace();
        // And the γ they hold goes home with them — §31.21. A panel put back
        // in its place that still carries a wandered γ is only half found.
        ground(b);
        ground(a);
    });

    resetAll.addEventListener("click", () => {
        setMerged(false);
        A.reset();
        B.reset();
        // The page's own defaults put γ back to what each side was BUILT with,
        // which is `START`; this says so out loud and sets the lock with it,
        // since a lock is not part of `gamma:` (§31.21).
        ground(A);
        ground(B);
        bRet.panel.resetPlace();
        aRet.panel.resetPlace();          // last, so A is in front
        // Both sides reset to the same page defaults, so the pair arrives in
        // register — and `reset` throws the session away, which is the only
        // way back from two sides wandered apart.
        pairScales();
        relay(() => b, () => a)(A.getView());
        say();
    });

    // The layout the URL asked for, applied last: `setMerged` relays A's view
    // onto B, so it wants both sides built and their scales paired.
    if (mergeFromQuery(pageQuery())) setMerged(true);
    // `?merge&show=moire-a` is the composite as a link. A raised its own stage
    // from inside its view, before the merge was applied and so before anyone
    // could know the picture was two containers; this is the other half.
    if (merged && A.showing()) B.show();

    // The stamp, under the canvases. Only roof carried one; method gets its
    // tag from the narrative step bar, which this page has no reason to have.
    // Jake: "I can't see a buildid on the page."
    const stamp = byId("moire-buildid");
    if (stamp) stamp.textContent = `build id ${BUILD_ID}`;

    say();
}
