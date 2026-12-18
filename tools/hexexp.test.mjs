// THE HEXAGON EXPERIMENT — PLAN §30.5b. Jake, 2026-12-17: "The test scenario
// is to star at sun. symmetric. Gamma Sum floating. increase gamma and watch
// for transition. If off penrose within hexagon(s), try seeing if any of the
// two new tiles arrow markings fit in. since the hexagon is completely
// surrounded we should either be able to find a working combinations...
// assuming the document is true."
//
// The document is Kléman & Pavlovitch 1986. This asks its question of a real
// patch: off the class, with the index window open to five levels, can the
// four tiles T, t, T′, t′ be laid so every arrow agrees across every shared
// edge? The answer is measured here rather than asserted.
import test from "node:test";
import assert from "node:assert/strict";
import { makeDirections, collectRhombs } from "../dist/geometry/pentagrid.js";
import { nearestConcurrency } from "../dist/geometry/regularity.js";
import { rhombArrows, extremeCorner } from "../dist/geometry/decor.js";
import { vertexIndex } from "../dist/geometry/roof.js";

const dirs = makeDirections(true);
const VIS = { xMin: -6, xMax: 6, yMin: -6, yMax: 6 };
const K = (x, y) => `${x.toFixed(5)},${y.toFixed(5)}`;
const unit = [1, 1, 1, 1, 1].map((v) => v / Math.sqrt(5));

/**
 * The scenario, exactly: from the sun, all five offsets moving together, land
 * ON the third singularity the symmetric ray meets and step a hair past it —
 * which is a hexagon flip, completed.
 */
function pastThirdFlip() {
    let at = 0, g = [0.2, 0.2, 0.2, 0.2, 0.2];
    let where = null;
    for (let i = 0; i < 3; i++) {
        const hit = nearestConcurrency({ n: 5, directions: dirs, gamma: g }, g, unit, VIS,
                                       { lo: 1e-7, hi: 0.35 });
        at += hit.t;
        g = [0.2, 0.2, 0.2, 0.2, 0.2].map((v, j) => v + at * unit[j]);
        where = hit;
    }
    return { gamma: g.map((v) => v + 1e-4), where };
}

/** The four words a tile can wear: two Penrose placements, two defect ones. */
function options(pg, r, lo, levels) {
    const word = (pick) => [0, 1, 2, 3]
        .map((i) => rhombArrows(pg, r, lo, levels, pick(i))[i]);
    return [
        { kind: "Penrose", at: 0, arrows: word(() => 0) },
        { kind: "Penrose", at: 2, arrows: word(() => 2) },
        { kind: "defect", at: 0, arrows: word((i) => (i === 0 || i === 2 ? 0 : 2)) },
        { kind: "defect", at: 2, arrows: word((i) => (i === 0 || i === 2 ? 2 : 0)) },
    ];
}
const agree = (p, q) => p.double === q.double
    && Math.abs(p.dx - q.dx) < 1e-9 && Math.abs(p.dy - q.dy) < 1e-9;

test("off the class the four tiles arrow the whole patch, and the Penrose two cannot", () => {
    const { gamma } = pastThirdFlip();
    const sum = gamma.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - Math.round(sum)) > 1e-6, "the scenario stayed on the class");
    const pg = { n: 5, directions: dirs, gamma };
    const rhombs = collectRhombs(pg, VIS);
    let lo = Infinity, hi = -Infinity;
    for (const r of rhombs) for (const t of r.kTuples) {
        const m = vertexIndex(t);
        if (m < lo) lo = m;
        if (m > hi) hi = m;
    }
    const levels = hi - lo + 1;
    assert.equal(levels, 5, "the index window did not open to five levels");

    // A tile with an extreme keeps its Penrose reading; an ambiguous one —
    // the (2,3,4,3) middle — may be any of the four.
    const vars = rhombs.map((r) => {
        const e = extremeCorner(r, lo, levels);
        const all = options(pg, r, lo, levels);
        return { r, fixed: e !== null,
                 dom: e === null ? all : all.filter((o) => o.kind === "Penrose" && o.at === e) };
    });
    assert.ok(vars.filter((v) => !v.fixed).length > 100,
              "too few ambiguous tiles for this to be the interesting case");

    const owners = new Map();
    vars.forEach((v, idx) => {
        for (let i = 0; i < 4; i++) {
            const a = v.r.vertices[i], b = v.r.vertices[(i + 1) % 4];
            const k = [K(...a), K(...b)].sort().join("|");
            if (!owners.has(k)) owners.set(k, []);
            owners.get(k).push({ idx, i });
        }
    });
    const pairs = [...owners.values()].filter((o) => o.length === 2);

    // Arc-consistency, then backtracking over whatever it leaves open.
    const queue = [...pairs];
    while (queue.length) {
        const [A, B] = queue.shift();
        for (const [X, Y] of [[A, B], [B, A]]) {
            const before = vars[X.idx].dom.length;
            vars[X.idx].dom = vars[X.idx].dom.filter((ox) =>
                vars[Y.idx].dom.some((oy) => agree(ox.arrows[X.i], oy.arrows[Y.i])));
            assert.ok(vars[X.idx].dom.length > 0,
                      "a tile ran out of options: the four tiles do not suffice");
            if (vars[X.idx].dom.length < before) {
                for (const e of pairs) {
                    if (e[0].idx === X.idx || e[1].idx === X.idx) queue.push(e);
                }
            }
        }
    }
    const pick = vars.map((v) => (v.dom.length === 1 ? 0 : -1));
    const nb = vars.map(() => []);
    for (const [A, B] of pairs) {
        nb[A.idx].push([A.i, B.idx, B.i]);
        nb[B.idx].push([B.i, A.idx, A.i]);
    }
    const ok = (idx, c) => nb[idx].every(([mine, other, theirs]) =>
        pick[other] < 0
        || agree(vars[idx].dom[c].arrows[mine], vars[other].dom[pick[other]].arrows[theirs]));
    const open = vars.map((v, i) => i).filter((i) => vars[i].dom.length > 1);
    const solve = (k) => {
        if (k === open.length) return true;
        const i = open[k];
        for (let c = 0; c < vars[i].dom.length; c++) {
            pick[i] = c;
            if (ok(i, c) && solve(k + 1)) return true;
        }
        pick[i] = -1;
        return false;
    };
    assert.ok(solve(0), "no assignment of the four tiles arrows the patch");

    // EVERY shared edge, from the finished assignment.
    for (const [A, B] of pairs) {
        assert.ok(agree(vars[A.idx].dom[pick[A.idx]].arrows[A.i],
                        vars[B.idx].dom[pick[B.idx]].arrows[B.i]),
                  "a shared edge disagrees in the finished tiling");
    }

    // AND THE NEW TILES ARE NECESSARY, which is the other half of the claim:
    // these tiles have no Penrose option left after propagation.
    const mustBeNew = vars.filter((v) => v.dom.every((o) => o.kind === "defect")).length;
    assert.ok(mustBeNew > 0,
              "every tile could stay Penrose, so the new tiles prove nothing here");
    assert.ok(mustBeNew < vars.length,
              "every tile had to be new, which would not be a Penrose tiling at all");
});
