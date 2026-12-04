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

/** What each page's bar held before the module, captured from the markup. */
const BEFORE = {
    "index.html": ["Home*", "Method", "Split", "Roof", "Moiré", "Grow",
                   "Multigrid", "Grow 7", "Sun & Star", "Wiggle",
                   "Discrete directions~", "Golden zonohedra~"],
    "method.html": ["Home", "Method*", "Split", "Roof", "Moiré", "Grow",
                    "Multigrid", "Grow 7"],
    "split.html": ["Home", "Method", "Split*", "Roof", "Moiré", "Grow",
                   "Multigrid", "Grow 7"],
    "roof.html": ["Home", "Method", "Split", "Roof*", "Moiré", "Grow",
                  "Multigrid", "Grow 7"],
    "moire.html": ["Home", "Method", "Split", "Roof", "Moiré*", "Grow",
                   "Multigrid", "Grow 7"],
    "grow.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow*",
                  "Multigrid", "Grow 7"],
    "multigrid.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow",
                       "Multigrid*", "Grow 7"],
    "grow7.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow",
                   "Multigrid", "Grow 7*"],
    "sunstar.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow",
                     "Multigrid", "Grow 7", "Sun & Star*"],
    "wiggle.html": ["Home", "Method", "Split", "Roof", "Moiré", "Grow",
                    "Multigrid", "Grow 7", "Wiggle*"],
};
const sketch = (e) =>
    e.map((p) => p.label + (p.current ? "*" : "") + (p.aside ? "~" : ""));

test("one table reproduces what the ten copies did, link for link", () => {
    for (const [file, want] of Object.entries(BEFORE)) {
        const path = "/pentagrid/" + (file === "index.html" ? "" : file);
        assert.deepEqual(sketch(navEntries(path)), want, `${file} changed`);
    }
});

test("the rule behind it: Home lists everything, a page adds only itself", () => {
    // Nobody decided the old shape; it is what ten copies do. Stated as a rule
    // it is: the contents page carries the lot, every other page carries the
    // main eight and itself if it is not one of them. Which is exactly why
    // sunstar and wiggle appeared on their own bars and nowhere else.
    const main = SITE_PAGES.filter((p) => p.main).length;
    assert.equal(main, 8, "the main set is no longer eight");
    assert.equal(navEntries("/pentagrid/").length, SITE_PAGES.length,
                 "Home does not list everything");
    assert.equal(navEntries("/pentagrid/method.html").length, main);
    assert.equal(navEntries("/pentagrid/sunstar.html").length, main + 1,
                 "a non-main page does not add itself");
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
              "an aside directory must never claim the mark");
});

test("every page carries an empty bar and the module, and no copy", () => {
    const pages = readdirSync(".").filter((f) => f.endsWith(".html"));
    assert.equal(pages.length, 10, `${pages.length} pages, expected ten`);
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
                    href: "", firstChild: null,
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
    const doc = { createElement: el };
    renderNav(host, "/pentagrid/method.html", doc);
    assert.equal(host.children[0].className, "brand");
    assert.equal(host.children[0].textContent, "Pentagrid");
    const links = host.children.slice(1);
    assert.equal(links.length, 8);
    assert.equal(links[1].textContent, "Method");
    assert.equal(links[1].attrs["aria-current"], "page");
    assert.equal(links[0].attrs["aria-current"], undefined);
    // Re-rendering replaces rather than appends — mountNav is safe to re-call.
    renderNav(host, "/pentagrid/roof.html", doc);
    assert.equal(host.children.length, 9, "a second render stacked up");

    // §13.5's first open item: an embedded canvas travels to someone else's
    // page and the chrome must not follow it.
    const src = readFileSync("src/site/nav.ts", "utf8");
    assert.ok(!/from "\.\.\//.test(src),
              "the site bar imports from the rest of src; it must not");
});
