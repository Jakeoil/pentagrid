// Theme boot — a classic script, loaded in <head> before anything paints.
//
// One job: stamp data-theme on <html> so the page never flashes the wrong
// ground. It has to be synchronous and before first paint, which is why this
// is hand-written plain JS at the root and not part of the TypeScript build —
// `dist/` is ES modules, and a module script is deferred by definition.
//
// The rules are the same three `src/site/theme-choice.ts` exports, and
// `tools/theme.test.mjs` runs this file against them so the two cannot drift.
//
//     choice   "light" | "dark" | "auto"   what the reader picked, or auto
//     theme    "light" | "dark"            what that resolves to right now
//
// PLAN §19.
(function () {
    "use strict";
    var KEY = "pentagrid.theme";
    var choice = null;
    try { choice = window.localStorage.getItem(KEY); } catch (e) { /* private mode */ }
    if (choice !== "light" && choice !== "dark") choice = "auto";
    var theme = choice;
    if (theme === "auto") {
        var dark = false;
        try {
            dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        } catch (e) { /* no matchMedia */ }
        theme = dark ? "dark" : "light";
    }
    document.documentElement.dataset.theme = theme;
})();
