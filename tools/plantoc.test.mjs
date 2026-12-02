// The plan's contents are generated, and stay current.
//
// They had drifted to eight of nineteen sections, which is how a 10k-line file
// becomes unnavigable. Jake, 2026-12-02: "there are 100's of pages to scroll
// through on github."
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { render, outline, buildToc, slugger } from "./plantoc.mjs";

const FILE = new URL("../PLAN.md", import.meta.url).pathname;
const md = () => readFileSync(FILE, "utf8");

test("PLAN.md's contents are current", () => {
    assert.equal(render(md()), md(),
                 "the plan's contents are stale: run `node tools/plantoc.mjs --write`");
});

test("the slug is GitHub's", () => {
    // Checked against anchors that were hand-written and known to work.
    const s = slugger();
    assert.equal(s("7. Ammann bars — the plan"), "7-ammann-bars--the-plan");
    assert.equal(s("1. Orientation"), "1-orientation");
    // Unicode letters survive; symbols and punctuation do not.
    assert.equal(s("12. Moiré — what γ does"), "12-moiré--what-γ-does");
    assert.equal(s("`lib/` and §5"), "lib-and-5");
    // Repeats are numbered in document order, as GitHub numbers them.
    assert.equal(s("Open"), "open");
    assert.equal(s("Open"), "open-1");
});

test("every section is reachable, and no two share an anchor", () => {
    const heads = outline(md());
    assert.ok(heads.length > 150, `only ${heads.length} headings`);
    const seen = new Map();
    for (const h of heads) seen.set(h.anchor, (seen.get(h.anchor) ?? 0) + 1);
    const dup = [...seen].filter(([, c]) => c > 1);
    assert.deepEqual(dup, [], `anchors collide: ${dup.map(([a]) => a).join(", ")}`);

    // The contents list every one of them.
    const toc = buildToc(md());
    for (const h of heads) {
        if (h.text === "Contents") continue;
        assert.ok(toc.includes(`#${h.anchor})`) || toc.includes(`"#${h.anchor}"`),
                  `${h.text} is not in the contents`);
    }
});

test("headings inside fenced code are not mistaken for sections", () => {
    const sample = "## Real\n\n```\n## Not a heading\n```\n\n### Also real\n";
    assert.deepEqual(outline(sample).map((h) => h.text), ["Real", "Also real"]);
});

test("only the lists are folded, never the body", () => {
    // GitHub does not auto-expand a <details> to reach an anchor inside it, so
    // folding section CONTENT would make those anchors unreachable. The folds
    // hold navigation only.
    const body = md();
    const i = body.indexOf("<!-- plantoc:end -->");
    assert.ok(i > 0);
    // A real fold opens a line; `<details>` inside backticks is prose.
    assert.ok(!/^<details/m.test(body.slice(i)),
              "something below the contents is folded");
});
