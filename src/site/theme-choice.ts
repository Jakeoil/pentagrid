// What the reader picked, and what it resolves to — PLAN §19.
//
// Three values, not two: `auto` is a choice and the default one, deferring to
// the system. Separated from `site/nav.ts` so `boot.js` has something to be
// tested against: the boot script is hand-written plain JS, and these are the
// rules it implements.

export type Theme = "light" | "dark";
export type ThemeChoice = Theme | "auto";

/** Where the reader's choice lives. Site-wide, not per page. */
export const THEME_KEY = "pentagrid.theme";

/** Anything we did not write is `auto`. */
export function readChoice(raw: string | null | undefined): ThemeChoice {
    return raw === "light" || raw === "dark" ? raw : "auto";
}

/** The ground a choice means right now. */
export function resolveTheme(choice: ThemeChoice, systemDark: boolean): Theme {
    if (choice === "light" || choice === "dark") return choice;
    return systemDark ? "dark" : "light";
}

/** The cycle the switch walks: auto → light → dark → auto. */
export function nextChoice(choice: ThemeChoice): ThemeChoice {
    return choice === "auto" ? "light" : choice === "light" ? "dark" : "auto";
}

/** What the button says for each. */
export const CHOICE_LABEL: Record<ThemeChoice, string> = {
    auto: "auto", light: "light", dark: "dark",
};
