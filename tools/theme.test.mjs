// Light and dark — PLAN §19.
//
// Two things are easy to get wrong here and both are checked: that `boot.js`
// and the TypeScript agree about what a stored choice means, and that `ink()`
// moves the chrome WITHOUT moving a palette.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ink, themeOf, isDark } from "../dist/view/theme.js";
import { readChoice, resolveTheme, nextChoice, THEME_KEY }
    from "../dist/site/theme-choice.js";

const DARK = { documentElement: { dataset: { theme: "dark" } } };
const LIGHT = { documentElement: { dataset: {} } };

/** Rec. 709 relative luminance, for contrast. */
const parse = (c) => {
    let m = /^#([0-9a-f]{3})$/i.exec(c);
    if (m) return [...m[1]].map((x) => parseInt(x + x, 16));
    m = /^#([0-9a-f]{6})$/i.exec(c);
    if (m) { const v = parseInt(m[1], 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
    m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(c);
    return [+m[1], +m[2], +m[3]];
};
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const rel = (c) => { const [r, g, b] = parse(c); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
const contrast = (a, b) => {
    const x = rel(a), y = rel(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const PAPER = { light: "#fafafa", dark: "#14141c" };

test("the ground is read off <html>, and light is the default", () => {
    assert.equal(themeOf(LIGHT), "light");
    assert.equal(themeOf(DARK), "dark");
    assert.equal(isDark(DARK), true);
    // An embedded canvas on someone else's page finds no attribute — §9.8.
    assert.equal(themeOf({ documentElement: {} }), "light");
    assert.equal(themeOf({}), "light");
});

test("on light nothing moves at all", () => {
    for (const c of ["#111", "#eee", "#fcf084", "rgba(38,28,18,0.85)"]) {
        assert.equal(ink(c, LIGHT), c);
    }
});

test("the six failing inks come back, and keep their ordering", () => {
    // §19.3: these are the roles measured to fail on a dark ground. Each must
    // end up at least as legible as it was, on the other paper.
    const SIX = ["#222", "#141414", "#111", "rgba(38, 28, 18, 0.85)",
                 "rgba(60,60,60,0.45)"];
    for (const c of SIX) {
        const was = contrast(c, PAPER.light);
        const now = contrast(ink(c, DARK), PAPER.dark);
        assert.ok(contrast(c, PAPER.dark) < 2,
                  `${c} was not actually failing on dark`);
        assert.ok(now > 8, `${c} -> ${ink(c, DARK)} is only ${now.toFixed(1)}`);
        assert.ok(now > was * 0.8,
                  `${c} lost too much: ${was.toFixed(1)} -> ${now.toFixed(1)}`);
    }
    // Emphasis is encoded as DARKNESS on light paper, so on dark it has to be
    // lightness — and in the same order. Bold, hairline, dotted.
    const [bold, hair, dot] = ["#222", "#777", "#999"].map((c) => ink(c, DARK));
    assert.ok(rel(bold) > rel(hair) && rel(hair) > rel(dot),
              `the emphasis scale inverted or scrambled: ${bold} ${hair} ${dot}`);
    // And the faintest gridline stays faint rather than becoming a feature.
    assert.ok(contrast(ink("#eee", DARK), PAPER.dark) < 1.5,
              "the faintest gridline came back as something you can see");
});

test("reflection is its own inverse, to within rounding", () => {
    for (const c of ["#111", "#222", "#555", "#777", "#999", "#bbb"]) {
        const back = ink(ink(c, DARK), DARK);
        assert.ok(Math.abs(rel(back) - rel(c)) < 0.01,
                  `${c} -> ${ink(c, DARK)} -> ${back}`);
    }
});

test("a palette color must never be handed to ink(), and here is why", () => {
    // The call site is the classifier — there is no test inside ink(). This
    // records what a heuristic one got wrong, so nobody adds one back: by luma
    // and chroma alone these four look exactly like inks, and all four are
    // friend palette colors that §17.15 says must not move.
    for (const c of ["#ffffff", "#c0c0c0", "#003366", "#fcf084"]) {
        assert.notEqual(ink(c, DARK), c,
                        `${c} happens to survive — the point is not to pass it`);
    }
    // The hues that ARE chrome stay put, because they read on either ground
    // and the call sites leave them alone. Ammann red, the arrow families.
    for (const c of ["#d40000", "#c1440e", "#1b6ca8"]) {
        assert.ok(contrast(c, PAPER.light) > 2 && contrast(c, PAPER.dark) > 2,
                  `${c} needs a theme after all`);
    }
});

test("boot.js implements the same rules as the TypeScript", () => {
    // boot.js is hand-written plain JS, because it must run before first paint
    // and dist/ is ES modules. So it can drift. Run it and compare.
    const src = readFileSync("boot.js", "utf8");
    assert.ok(src.includes(THEME_KEY), "boot.js uses a different storage key");
    const run = (stored, systemDark) => {
        const html = { dataset: {} };
        const sandbox = {
            document: { documentElement: html },
            window: {
                localStorage: { getItem: () => stored },
                matchMedia: () => ({ matches: systemDark }),
            },
        };
        new Function("document", "window", src)(sandbox.document, sandbox.window);
        return html.dataset.theme;
    };
    for (const stored of ["light", "dark", "auto", null, "nonsense"]) {
        for (const sys of [false, true]) {
            assert.equal(run(stored, sys),
                         resolveTheme(readChoice(stored), sys),
                         `boot.js disagrees for ${stored} / system ${sys}`);
        }
    }
});

test("the choice cycles auto, light, dark and comes home", () => {
    let c = "auto";
    const seen = [c];
    for (let i = 0; i < 3; i++) { c = nextChoice(c); seen.push(c); }
    assert.deepEqual(seen, ["auto", "light", "dark", "auto"]);
    assert.equal(readChoice(null), "auto", "no choice means auto");
    assert.equal(readChoice("wat"), "auto", "junk means auto");
});

test("every page boots the theme before it paints", () => {
    // A module script is deferred; this one cannot be, or the page flashes the
    // wrong ground. It has to be a classic script, and in the head.
    const pages = readFileSync("tools/theme.test.mjs", "utf8") && [
        "index.html", "method.html", "split.html", "roof.html", "moire.html",
        "grow.html", "multigrid.html", "grow7.html", "sunstar.html", "wiggle.html",
    ];
    for (const f of pages) {
        const src = readFileSync(f, "utf8");
        const head = src.slice(0, src.indexOf("</head>"));
        assert.ok(head.includes('<script src="./boot.js"></script>'),
                  `${f} does not boot the theme in its head`);
        assert.ok(!/<script[^>]*boot\.js[^>]*type="module"/.test(src),
                  `${f} loads boot.js as a module, which defers it`);
        // And it reaches the tokens, whether through site.css or directly.
        assert.ok(src.includes("site.css") || src.includes("site-tokens.css"),
                  `${f} has no theme tokens`);
    }
});
