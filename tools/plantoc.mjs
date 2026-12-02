// The plan's table of contents, generated.
//
// PLAN.md is 10k lines and 180-odd sections, and its hand-written contents had
// drifted to listing eight of nineteen. Jake, 2026-12-02: "fill out the plan
// toc, there are 100's of pages to scroll through on github."
//
// Two levels: the `##` sections always visible, each one's `###` subsections
// inside a <details> fold so the top of the file stays short. GitHub renders
// <details> fine; what it will NOT do is auto-expand one to reach an anchor
// inside it — which is why only the LISTS are folded here and never the body.
//
// It also maintains a back-link at the end of every `##` section, marked so a
// re-run replaces them rather than stacking them up.
import { readFileSync, writeFileSync } from "node:fs";

const FILE = new URL("../PLAN.md", import.meta.url).pathname;
const BEGIN = "<!-- plantoc:begin -->";
const END = "<!-- plantoc:end -->";
const BACK = "<!-- plantoc:back -->";
const BACK_LINE = `${BACK}\n<sub>[&uarr; contents](#contents)</sub>`;

/**
 * GitHub's heading slug: drop tags, lowercase, drop everything that is not a
 * letter, number, space, hyphen or underscore, then spaces to hyphens.
 * Repeats get -1, -2 … in document order, as GitHub does.
 */
export function slugger() {
    const seen = new Map();
    return (text) => {
        const base = text.replace(/<[^>]*>/g, "").toLowerCase()
            .replace(/[^\p{L}\p{N} \-_]/gu, "")
            .replace(/ /g, "-");
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        return n ? `${base}-${n}` : base;
    };
}

/** Every `##` and `###` heading, in order, with its anchor. */
export function outline(md) {
    const slug = slugger();
    const out = [];
    let fence = false;
    for (const line of md.split("\n")) {
        if (/^\s*```/.test(line)) { fence = !fence; continue; }
        if (fence) continue;
        const m = /^(#{1,6}) +(.*?)\s*$/.exec(line);
        if (!m) continue;
        const level = m[1].length, text = m[2];
        const anchor = slug(text);                 // every heading consumes one
        if (level === 2 || level === 3) out.push({ level, text, anchor });
    }
    return out;
}

export function buildToc(md) {
    const heads = outline(md).filter((h) => h.text !== "Contents");
    const lines = [];
    for (let i = 0; i < heads.length; i++) {
        const h = heads[i];
        if (h.level !== 2) continue;
        const kids = [];
        for (let j = i + 1; j < heads.length && heads[j].level === 3; j++) kids.push(heads[j]);
        if (!kids.length) {
            lines.push(`- [${h.text}](#${h.anchor})`);
            continue;
        }
        lines.push("<details><summary><a href=\"#" + h.anchor + "\">"
            + h.text.replace(/&/g, "&amp;").replace(/</g, "&lt;")
            + `</a> &mdash; ${kids.length} section${kids.length === 1 ? "" : "s"}`
            + "</summary>", "");
        for (const k of kids) lines.push(`- [${k.text}](#${k.anchor})`);
        lines.push("", "</details>", "");
    }
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** The TOC block and the per-section back-links, both idempotent. */
export function render(md) {
    let out = md.split("\n").filter((l, i, a) =>
        l !== BACK && !(i > 0 && a[i - 1] === BACK)).join("\n");
    const toc = buildToc(out);
    const i = out.indexOf(BEGIN), j = out.indexOf(END);
    if (i < 0 || j < 0) throw new Error("PLAN.md has no plantoc markers");
    out = out.slice(0, i + BEGIN.length) + "\n" + toc + "\n" + out.slice(j);
    // A way back, at the end of every top-level section.
    const lines = out.split("\n");
    const put = [];
    for (let k = 0; k < lines.length; k++) {
        if (/^## /.test(lines[k]) && lines[k] !== "## Contents" && put.length) {
            while (put.length && put[put.length - 1] === "") put.pop();
            put.push("", BACK_LINE, "");
        }
        put.push(lines[k]);
    }
    while (put.length && put[put.length - 1] === "") put.pop();
    put.push("", BACK_LINE, "");
    return put.join("\n");
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
    const md = readFileSync(FILE, "utf8");
    const next = render(md);
    if (process.argv.includes("--write")) {
        writeFileSync(FILE, next);
        console.log(`PLAN.md: ${buildToc(next).split("\n")
            .filter((l) => l.startsWith("- ")).length} entries`);
    } else {
        console.log(next === md ? "PLAN.md contents are current"
                                : "PLAN.md contents are STALE — run with --write");
    }
}
