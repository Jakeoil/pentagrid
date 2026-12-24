// The site bar, built once — PLAN §13, untabled 2026-12-04.
//
// It was copy-pasted into ten `.html` files, and had drifted three ways: the
// eight main pages everywhere, `sunstar` and `wiggle` adding themselves to
// their own bar only, and `index` listing everything plus two asides. Nobody
// decided that; it is what ten copies do. One table decides it now.
//
// It also carries the theme switch — PLAN §19.5. The switch belongs here for
// the reason §13 was untabled: in ten copies it would be ten switches.
//
// NOT IMPORTED BY `view/`. §13.5's first open item: an embedded canvas travels
// to someone else's page and the chrome must not follow it. The dependency
// runs one way — a page imports the bar, the bar imports nothing of ours.

import { CHOICE_LABEL, nextChoice, readChoice, resolveTheme, THEME_KEY }
    from "./theme-choice.js";

/** One entry. `main` shows on every page; anything else only on its own. */
export interface SitePage {
    href: string;
    label: string;
    /** On every page's bar, not just its own. */
    main?: boolean;
}

/**
 * The pages, in bar order. Adding one is a line here and nothing else.
 *
 * Labels carry the text, not HTML: `Moiré` and `Sun & Star` were `&eacute;`
 * and `&amp;` in the markup, and `textContent` wants the characters.
 *
 * `discrete-directions/` and `golden-zonohedra/` are deliberately NOT here.
 * Jake, 2026-12-04: *"Discrete directions is completely out of scope for this
 * because of it's declared independence. Only home points to it."* They are
 * separate projects living in subdirectories — their own `package.json`,
 * their own build — and home already carries a card for each, which is the
 * better place for a link to somewhere else.
 */
export const SITE_PAGES: readonly SitePage[] = [
    { href: "./", label: "Home", main: true },
    { href: "method.html", label: "Method", main: true },
    { href: "split.html", label: "Split", main: true },
    { href: "roof.html", label: "Roof", main: true },
    { href: "moire.html", label: "Moiré", main: true },
    { href: "grow.html", label: "Grow", main: true },
    { href: "multigrid.html", label: "Multigrid", main: true },
    { href: "grow7.html", label: "Grow 7", main: true },
    { href: "sunstar.html", label: "Sun & Star" },
    { href: "wiggle.html", label: "Wiggle" },
    // The research case, PLAN §30.5. It was NOT in the main eight — a
    // workbench for one question rather than one of the instruments — and it
    // joined them on 2026-12-23, last in the row, when Jake asked for the link
    // moiré kept in its own bar to go *"to end of breadcrumbs with the other
    // links"*. One link in one place beats the same link twice.
    { href: "kp-rhombs.html", label: "KP rhombs", main: true },
];

/** The file a path is showing: "" for a directory index, else the last segment. */
export function pageOf(path: string): string {
    const last = path.replace(/[?#].*$/, "").split("/").pop() ?? "";
    return last === "index.html" ? "" : last;
}

/** True when `href` is the page `path` is showing. */
export function isCurrent(href: string, path: string): boolean {
    const here = pageOf(path);
    if (href === "./") return here === "";
    if (href.endsWith("/")) return false;        // a subdirectory, never us
    return href === here;
}

/**
 * Which entries a page's bar carries, and which is marked.
 *
 * **The main eight, plus the current page if it is not one of them.** One
 * rule, no page special-cased — including home.
 *
 * It listed everything on home for a day, because that is what the ten
 * copies did. Jake looked at it: *"The bar looks good on all pages except
 * home. crowded."* And home never needed it — `index.html` carries a card
 * for every destination in its own body, so its bar was duplicating its
 * content at twelve entries wide. Dropping that took home from twelve to
 * eight and deleted the only branch in here.
 */
export function navEntries(path: string): (SitePage & { current: boolean })[] {
    return SITE_PAGES
        .filter((p) => p.main || isCurrent(p.href, path))
        .map((p) => ({ ...p, current: isCurrent(p.href, path) }));
}

/** Build the bar into `host`, replacing whatever is there. */
export function renderNav(
    host: HTMLElement, path: string, doc: Document, win?: Window,
): void {
    while (host.firstChild) host.removeChild(host.firstChild);
    const brand = doc.createElement("span");
    brand.className = "brand";
    brand.textContent = "Pentagrid";
    host.appendChild(brand);
    for (const p of navEntries(path)) {
        const a = doc.createElement("a");
        a.href = p.href;
        a.textContent = p.label;
        a.setAttribute("draggable", "false");
        if (p.current) a.setAttribute("aria-current", "page");
        host.appendChild(a);
    }
    // A canvas does not repaint when an attribute changes, so ask the page to.
    host.appendChild(themeButton(doc, win, () => {
        doc.dispatchEvent?.(new CustomEvent("pentagrid:theme"));
    }));
}

/** Whether the system is asking for dark, with no matchMedia taken as no. */
function systemDark(win: Window | undefined): boolean {
    try { return !!win?.matchMedia("(prefers-color-scheme: dark)").matches; }
    catch { return false; }
}

const readStored = (win: Window | undefined): string | null => {
    try { return win?.localStorage.getItem(THEME_KEY) ?? null; } catch { return null; }
};
const store = (win: Window | undefined, v: string): void => {
    try { win?.localStorage.setItem(THEME_KEY, v); } catch { /* private mode */ }
};

/**
 * The theme switch: one button cycling auto → light → dark.
 *
 * It only ever writes `data-theme` on `<html>`. The page follows through CSS
 * tokens and the canvases through `view/theme.ts`, which reads the same
 * attribute — so there is one source of truth and no event to miss.
 *
 * A redraw is still needed, because a canvas does not repaint itself when an
 * attribute changes. `onChange` is how the page asks for one.
 */
export function themeButton(
    doc: Document, win: Window | undefined, onChange?: () => void,
): HTMLElement {
    const b = doc.createElement("button");
    b.type = "button";
    b.className = "theme-pick";
    const apply = (persist: boolean) => {
        const choice = readChoice(readStored(win));
        if (persist) store(win, choice);
        const theme = resolveTheme(choice, systemDark(win));
        doc.documentElement.dataset.theme = theme;
        b.textContent = CHOICE_LABEL[choice];
        b.title = `Light or dark. Now: ${CHOICE_LABEL[choice]}`
            + (choice === "auto" ? ` — the system says ${theme}.` : ".")
            + " Click to cycle auto, light, dark. Remembered for the site.";
        b.setAttribute("aria-label", `theme: ${CHOICE_LABEL[choice]}`);
    };
    b.addEventListener("click", () => {
        store(win, nextChoice(readChoice(readStored(win))));
        apply(false);
        onChange?.();
    });
    apply(false);
    return b;
}

/** Mount into every `nav.site` on the page. Called on import; safe to re-call. */
export function mountNav(doc: Document = document, path?: string): number {
    const where = path ?? doc.location?.pathname ?? "";
    const w = typeof window !== "undefined" ? window : undefined;
    const bars = doc.querySelectorAll("nav.site");
    bars.forEach((b) => renderNav(b as HTMLElement, where, doc, w));
    return bars.length;
}

if (typeof document !== "undefined") mountNav();
