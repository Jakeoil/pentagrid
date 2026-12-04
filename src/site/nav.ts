// The site bar, built once — PLAN §13, untabled 2026-12-04.
//
// It was copy-pasted into ten `.html` files, and had drifted three ways: the
// eight main pages everywhere, `sunstar` and `wiggle` adding themselves to
// their own bar only, and `index` listing everything plus two asides. Nobody
// decided that; it is what ten copies do. One table decides it now.
//
// NOT IMPORTED BY `view/`. §13.5's first open item: an embedded canvas travels
// to someone else's page and the chrome must not follow it. The dependency
// runs one way — a page imports the bar, the bar imports nothing of ours.

/** One entry. `main` shows on every page; `aside` is a corner of the project. */
export interface SitePage {
    href: string;
    label: string;
    /** On every page's bar, not just its own. */
    main?: boolean;
    /** Set off by a rule: a corner of the project rather than a page of it. */
    aside?: boolean;
}

/**
 * The pages, in bar order. Adding one is a line here and nothing else.
 *
 * Labels carry the text, not HTML: `Moiré` and `Sun & Star` were `&eacute;`
 * and `&amp;` in the markup, and `textContent` wants the characters.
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
    { href: "discrete-directions/", label: "Discrete directions", aside: true },
    { href: "golden-zonohedra/", label: "Golden zonohedra", aside: true },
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
    if (href.endsWith("/")) return false;        // an aside directory, never us
    return href === here;
}

/**
 * Which entries a page's bar carries, and which is marked.
 *
 * Reproduces what the ten copies did, as a rule rather than by accident:
 * **Home lists everything**, since it is the contents; every other page shows
 * the main eight plus itself if it is not one of them. That is exactly why
 * `sunstar` and `wiggle` appeared on their own bars and nowhere else.
 */
export function navEntries(path: string): (SitePage & { current: boolean })[] {
    const home = pageOf(path) === "";
    return SITE_PAGES
        .filter((p) => home || p.main || isCurrent(p.href, path))
        .map((p) => ({ ...p, current: isCurrent(p.href, path) }));
}

/** Build the bar into `host`, replacing whatever is there. */
export function renderNav(host: HTMLElement, path: string, doc: Document): void {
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
        if (p.aside) a.className = "aside";
        if (p.current) a.setAttribute("aria-current", "page");
        host.appendChild(a);
    }
}

/** Mount into every `nav.site` on the page. Called on import; safe to re-call. */
export function mountNav(doc: Document = document, path?: string): number {
    const where = path ?? doc.location?.pathname ?? "";
    const bars = doc.querySelectorAll("nav.site");
    bars.forEach((b) => renderNav(b as HTMLElement, where, doc));
    return bars.length;
}

if (typeof document !== "undefined") mountNav();
