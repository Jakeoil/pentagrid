// The site bar, built once — PLAN §13, untabled 2026-12-04.
//
// It lived in ten copies and had drifted three ways. The test that matters is
// that one table reproduces what the ten copies did, link for link, so the
// change is provably invisible.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { SITE_PAGES, navEntries, pageOf, isCurrent, renderNav, mountNav }
    from "../dist/site/nav.js";

/**
 * What each page's bar holds. Captured from the markup the module replaced,
 * so the change is provably invisible — with ONE deliberate exception, home.
 *
 * Home carried twelve: everything, plus `discrete-directions` and
 * `golden-zonohedra` set off by a rule. Jake, 2026-12-04: *"The bar looks
 * good on all pages except home. crowded."* And it was pure duplication —
 * `index.html` has a card in its own body for every one of those ten
 * destinations. So home takes the main eight like everybody else, and the
 * two subdirectories leave the table entirely: *"completely out of scope for
 * this because of it's declared independence. Only home points to it."*
 */
/**
 * KP RHOMBS JOINED THE ROW on 2026-12-23 — Jake: *"Move `KP Rhombs` link in top
 * bar to end of breadcrumbs with the other links."* It had been a non-main page
 * adding itself to its own bar only, and moiré kept a second link to it in its
 * own furniture; one link in one place beats the same link twice. So the main
 * set is NINE, and every page's row ends with it.
 */
const BEFORE = {
    "index.html": ["Home*", "Method", "Split", "Roof", "Moiré", "Grow",
                   "Multigrid", "Grow 7",
                   "KP rhombs"],
    "method.html": ["Home", "Method*", "Split", "Roof", "Moiré", "Grow",
                    "Multigrid", "Grow 7",
                   "KP rhombs"],
    "split.html": ["Home", "Method", "Split*", "Roof", "Moiré", "Grow",
                   "Multigrid", "Grow 7",
                   "KP rhombs"],
    "roof.html": ["Home", "Method", "Split", "Roof*", "Moiré", "Grow",
                  "Multigrid", "Grow 7",
                   "KP rhombs"],
    "moire.html": ["Home", "Method", "Split", "Roof", "Moiré*", "Grow",
                   "Multigrid", "Grow 7",
                   "KP rhombs"],
    "grow.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow*",
                  "Multigrid", "Grow 7",
                   "KP rhombs"],
    "multigrid.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow",
                       "Multigrid*", "Grow 7",
                   "KP rhombs"],
    "grow7.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow",
                   "Multigrid", "Grow 7*",
                   "KP rhombs"],
    "sunstar.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow",
                     "Multigrid", "Grow 7", "Sun & Star*",
                   "KP rhombs"],
    "wiggle.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow",
                    "Multigrid", "Grow 7", "Wiggle*",
                   "KP rhombs"],
    // PLAN §30.5's workbench, added 2026-12-17 as a non-main page that put
    // itself on its own bar; one of the main nine since 2026-12-23.
    "kp-rhombs.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow",
                       "Multigrid", "Grow 7", "KP rhombs*"],
};
const sketch = (e) => e.map((p) => p.label + (p.current ? "*" : ""));

test("one table reproduces what the ten copies did, link for link", () => {
    for (const [file, want] of Object.entries(BEFORE)) {
        const path = "/pentagrid/" + (file === "index.html" ? "" : file);
        assert.deepEqual(sketch(navEntries(path)), want, `${file} changed`);
    }
});

test("one rule, no page special-cased: the main nine plus the current page", () => {
    const main = SITE_PAGES.filter((p) => p.main).length;
    assert.equal(main, 9, "the main set is no longer nine");
    assert.equal(navEntries("/pentagrid/").length, main,
                 "home is special-cased again");
    assert.equal(navEntries("/pentagrid/method.html").length, main);
    assert.equal(navEntries("/pentagrid/sunstar.html").length, main + 1,
                 "a non-main page does not add itself");
    // The two subdirectories are not the site bar's business — separate
    // projects, their own build, and home links them as cards.
    for (const p of SITE_PAGES) {
        assert.ok(!p.href.endsWith("/") || p.href === "./",
                  `${p.href} is a subdirectory and does not belong in the bar`);
    }
    // Exactly one mark, and only when the page is ours.
    for (const f of ["", "method.html", "sunstar.html", "wiggle.html"]) {
        assert.equal(navEntries("/pentagrid/" + f).filter((p) => p.current).length, 1,
                     `${f || "index"} has no single current page`);
    }
    assert.equal(navEntries("/somewhere/else.html").filter((p) => p.current).length, 0,
                 "a page we do not own was marked current");
});

test("the path is read by its last segment, so local and Pages agree", () => {
    assert.equal(pageOf("/pentagrid/method.html"), "method.html");
    assert.equal(pageOf("/method.html"), "method.html");
    assert.equal(pageOf("/pentagrid/"), "");
    assert.equal(pageOf("/pentagrid/index.html"), "", "index is the directory");
    assert.equal(pageOf("/method.html?a=1#b"), "method.html", "query and hash");
    assert.ok(isCurrent("./", "/pentagrid/index.html"));
    assert.ok(!isCurrent("discrete-directions/", "/pentagrid/"),
              "a subdirectory must never claim the mark");
});

test("every page carries an empty bar and the module, and no copy", () => {
    const pages = readdirSync(".").filter((f) => f.endsWith(".html"));
    // Eleven since 2026-12-17: the KP rhombs page (`defect.html` until
    // 2026-12-21), PLAN §30.5's workbench.
    assert.equal(pages.length, 11, `${pages.length} pages, expected eleven`);
    for (const f of pages) {
        const src = readFileSync(f, "utf8");
        assert.ok(/<nav class="site"><\/nav>/.test(src),
                  `${f} does not carry an empty bar`);
        assert.ok(src.includes("dist/site/nav.js"), `${f} does not load the bar`);
        // The thing this change exists to prevent coming back.
        assert.ok(!/<nav class="site">\s*<span/.test(src),
                  `${f} has a hand-written bar again`);
    }
});

test("it renders into the element, and the chrome imports nothing of ours", () => {
    const made = [];
    const el = () => {
        const n = { children: [], attrs: {}, className: "", textContent: "",
                    href: "", type: "", title: "", firstChild: null,
                    on: {},
                    addEventListener(k, f) { (this.on[k] ??= []).push(f); },
                    setAttribute(k, v) { this.attrs[k] = v; },
                    appendChild(c) { this.children.push(c); this.firstChild = this.children[0]; return c; },
                    removeChild(c) {
                        this.children = this.children.filter((x) => x !== c);
                        this.firstChild = this.children[0] ?? null;
                    } };
        made.push(n);
        return n;
    };
    const host = el();
    const doc = { createElement: el, documentElement: { dataset: {} } };
    renderNav(host, "/pentagrid/method.html", doc);
    assert.equal(host.children[0].className, "brand");
    assert.equal(host.children[0].textContent, "Pentagrid");
    // brand, the links, then the theme switch at the far end.
    const last = host.children[host.children.length - 1];
    assert.equal(last.className, "theme-pick", "no theme switch on the bar");
    const links = host.children.slice(1, -1);
    assert.equal(links.length, 9, "the main set is nine since 2026-12-23");
    assert.ok(links.every((a) => a.className !== "aside"),
              "the bar still renders asides");
    assert.equal(links[1].textContent, "Method");
    assert.equal(links[1].attrs["aria-current"], "page");
    assert.equal(links[0].attrs["aria-current"], undefined);
    // Re-rendering replaces rather than appends — mountNav is safe to re-call.
    renderNav(host, "/pentagrid/roof.html", doc);
    assert.equal(host.children.length, 11, "a second render stacked up");

    // §13.5's first open item: an embedded canvas travels to someone else's
    // page and the chrome must not follow it.
    const src = readFileSync("src/site/nav.ts", "utf8");
    assert.ok(!/from "\.\.\//.test(src),
              "the site bar imports from the rest of src; it must not");
});
