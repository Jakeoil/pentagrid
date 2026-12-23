# Pentagrid — Plan

What this project is, what is open, and the record of what was found while
building it. Research questions with real mathematical content live in
[RESEARCH.md](RESEARCH.md); how to write and use a canvas module is in
[MODULES.md](MODULES.md); the public surface is in [README.md](README.md).

Sections 1–4 are live and are rewritten when they go stale. Section 5 is the
record: dated findings, newest first, kept as written except where a later
result overturned them — those carry a marked correction rather than a silent
edit. Section 6 is what has been thought about and not built.

## Contents

Generated — `node tools/plantoc.mjs --write`, and a test fails when it drifts.
The hand-written one listed eight of nineteen sections for months.

<!-- plantoc:begin -->
- [1. Orientation](#1-orientation)
- [2. Pages](#2-pages)
- [3. Open items](#3-open-items)
<details><summary><a href="#4-standing-rules">4. Standing rules</a> &mdash; 6 sections</summary>

- [4.1 Canvas containers](#41-canvas-containers)
- [4.2 No animation library](#42-no-animation-library)
- [4.3 Nomenclature](#43-nomenclature)
- [4.4 The math is diffusing — a standing concern (Jake, 2026-09-10)](#44-the-math-is-diffusing--a-standing-concern-jake-2026-09-10)
- [4.5 What was planned and is now built](#45-what-was-planned-and-is-now-built)
- [4.6 Multigrid — de Bruijn for any n (2026-09-21)](#46-multigrid--de-bruijn-for-any-n-2026-09-21)

</details>

<details><summary><a href="#5-the-record">5. The record</a> &mdash; 33 sections</summary>

- [5.-1 The spokes, and the musical sequence they carry (Jake, 2026-10-17)](#5-1-the-spokes-and-the-musical-sequence-they-carry-jake-2026-10-17)
- [5.-1a Every reading is wrong at the border, and why (Jake, 2026-10-17)](#5-1a-every-reading-is-wrong-at-the-border-and-why-jake-2026-10-17)
- [5.0 The singularities are golden zonohedra, standing up on the roof (2026-09-24)](#50-the-singularities-are-golden-zonohedra-standing-up-on-the-roof-2026-09-24)
- [5.1 Split: one layer stack across two canvases (planned 2026-09-17, built 09-18)](#51-split-one-layer-stack-across-two-canvases-planned-2026-09-17-built-09-18)
- [5.2 Decorate off Penrose — per tile, the fifth level, and drawing both (2026-09-20)](#52-decorate-off-penrose--per-tile-the-fifth-level-and-drawing-both-2026-09-20)
- [5.3 Deflation on the pentagrid: γ″ⱼ = −(γⱼ₊₂ + γⱼ₊₃) (2026-09-20)](#53-deflation-on-the-pentagrid-γⱼ--γⱼ₂--γⱼ₃-2026-09-20)
- [5.4 Kites and darts — P2 read off P3, per tile (2026-09-20)](#54-kites-and-darts--p2-read-off-p3-per-tile-2026-09-20)
- [5.5 The next-gen tile style — the deflation, drawn per tile (2026-09-18)](#55-the-next-gen-tile-style--the-deflation-drawn-per-tile-2026-09-18)
- [5.6-a Per-prototile coloring: what the pentaplex actually draws, and what a confined scheme would take (Jake, 2026-10-23 — UNDER DISCUSSION, nothing built)](#56-a-per-prototile-coloring-what-the-pentaplex-actually-draws-and-what-a-confined-scheme-would-take-jake-2026-10-23--under-discussion-nothing-built)
- [5.6 The pentagons tile style — P1 at the big-rhomb scale (2026-09-18)](#56-the-pentagons-tile-style--p1-at-the-big-rhomb-scale-2026-09-18)
- [5.7 How P1 worked at all — the small-rhombs overlay, explained (2026-09-18)](#57-how-p1-worked-at-all--the-small-rhombs-overlay-explained-2026-09-18)
- [5.8 The AR-pattern from the indices, with the thick/thin twist (2026-09-17)](#58-the-ar-pattern-from-the-indices-with-the-thickthin-twist-2026-09-17)
- [5.9 λ, the gridline spacing (2026-09-16)](#59-λ-the-gridline-spacing-2026-09-16)
- [5.10 What the ghost lines are, exactly (2026-09-15)](#510-what-the-ghost-lines-are-exactly-2026-09-15)
- [5.11 The deca is the resolution of the 5-fold (2026-09-14)](#511-the-deca-is-the-resolution-of-the-5-fold-2026-09-14)
- [5.12 The Penrose singularity catalog — it has three entries (2026-09-14)](#512-the-penrose-singularity-catalog--it-has-three-entries-2026-09-14)
- [5.13 The superposition, and how it went missing (2026-09-14)](#513-the-superposition-and-how-it-went-missing-2026-09-14)
- [5.14 Naming the resolutions, and what a Penrose setting should be (Jake, 2026-09-13)](#514-naming-the-resolutions-and-what-a-penrose-setting-should-be-jake-2026-09-13)
- [5.15 One deliberate singularity, and the space a resolution takes (Jake, 2026-09-12)](#515-one-deliberate-singularity-and-the-space-a-resolution-takes-jake-2026-09-12)
- [5.16 The reticulum: what changed in the doing (2026-09-11)](#516-the-reticulum-what-changed-in-the-doing-2026-09-11)
- [5.17 Inflation — nothing implemented, and the open question (2026-09-10)](#517-inflation--nothing-implemented-and-the-open-question-2026-09-10)
- [5.18 Caps, the index, and sun versus star (2026-09-09)](#518-caps-the-index-and-sun-versus-star-2026-09-09)
- [5.19 What the literature says — Lutfalla 2021, and n as a parameter (2026-09-09)](#519-what-the-literature-says--lutfalla-2021-and-n-as-a-parameter-2026-09-09)
- [5.20 The sum, and the flowers (2026-09-09)](#520-the-sum-and-the-flowers-2026-09-09)
- [5.21 Which inflation, φ or φ² (Jake, 2026-09-09)](#521-which-inflation-φ-or-φ²-jake-2026-09-09)
- [5.22 A hall of mirrors, and telling the mirrors apart (2026-09-09)](#522-a-hall-of-mirrors-and-telling-the-mirrors-apart-2026-09-09)
- [5.23 Reverse-engineering a patch back to a pentagrid (Jake, 2026-09-09)](#523-reverse-engineering-a-patch-back-to-a-pentagrid-jake-2026-09-09)
- [5.24 E1 — Wiggle room: the ribbon, the growth, and the acceptance region (2026-09-05/06)](#524-e1--wiggle-room-the-ribbon-the-growth-and-the-acceptance-region-2026-09-0506)
- [5.25 E3 — The Wieringa roof (2026-09-06, `roof.html`)](#525-e3--the-wieringa-roof-2026-09-06-roofhtml)
- [5.26 The dual map has gain 5/2 (2026-09-05)](#526-the-dual-map-has-gain-52-2026-09-05)
- [5.27 Regularity: decided, not tested (2026-09-04)](#527-regularity-decided-not-tested-2026-09-04)
- [5.28 The loupe (2026-09-04)](#528-the-loupe-2026-09-04)
- [5.29 A preset is γ; the double click is the catalog's own picture (Jake, 2026-11-27)](#529-a-preset-is-γ-the-double-click-is-the-catalogs-own-picture-jake-2026-11-27)

</details>

<details><summary><a href="#599-an-svg-renderer-alongside-the-canvas-jake-2026-10-24--built-2026-10-26">5.99 An SVG renderer, alongside the canvas (Jake, 2026-10-24 — BUILT 2026-10-26)</a> &mdash; 2 sections</summary>

- [5.99a The buttons reach roof and grow (Jake, 2026-11-26)](#599a-the-buttons-reach-roof-and-grow-jake-2026-11-26)
- [5.99b Where the four buttons actually are (Jake, 2026-11-26)](#599b-where-the-four-buttons-actually-are-jake-2026-11-26)

</details>

<details><summary><a href="#5100-the-image-menu-a-file-a-full-window-and-a-link-to-it-jake-2026-11-27--built">5.100 The `image` menu: a file, a full window, and a link to it (Jake, 2026-11-27) — BUILT</a> &mdash; 6 sections</summary>

- [What "full screen" means here, and what it deliberately does not](#what-full-screen-means-here-and-what-it-deliberately-does-not)
- [Nothing is hidden](#nothing-is-hidden)
- [Why the view has to be TOLD its size](#why-the-view-has-to-be-told-its-size)
- [One exit for however many stages are up](#one-exit-for-however-many-stages-are-up)
- [The link](#the-link)
- [What is still missing](#what-is-still-missing)

</details>

- [6. Not built](#6-not-built)
<details><summary><a href="#7-ammann-bars--the-plan">7. Ammann bars — the plan</a> &mdash; 11 sections</summary>

- [7.1 What was measured first](#71-what-was-measured-first)
- [7.2 The geometry — BUILT 2026-10-08](#72-the-geometry--built-2026-10-08)
- [7.3 The layer, the switch, the red — BUILT 2026-10-08](#73-the-layer-the-switch-the-red--built-2026-10-08)
- [7.3a Where the ribbons row belongs (Jake, 2026-10-08)](#73a-where-the-ribbons-row-belongs-jake-2026-10-08)
- [7.4 The bars as their own object, not a decoration](#74-the-bars-as-their-own-object-not-a-decoration)
- [7.4a Socolar and Steinhardt have it (Jake, 2026-10-08)](#74a-socolar-and-steinhardt-have-it-jake-2026-10-08)
- [7.5b The dual generalized — BUILT 2026-10-08 (step 2)](#75b-the-dual-generalized--built-2026-10-08-step-2)
- [7.5 The reticulum switch — bars → the DEFLATION](#75-the-reticulum-switch--bars--the-deflation)
- [7.5a The quasilattice, drawn — BUILT 2026-10-08](#75a-the-quasilattice-drawn--built-2026-10-08)
- [7.6 First-class, the rest of it](#76-first-class-the-rest-of-it)
- [7.7 Order of work](#77-order-of-work)

</details>

<details><summary><a href="#8-the-3d-section--the-plan">8. The 3D section — the plan</a> &mdash; 8 sections</summary>

- [8.1 Why here and not in wieringa-roof](#81-why-here-and-not-in-wieringa-roof)
- [8.2 The spine: π(C^k)](#82-the-spine-πck)
- [8.3 What Socolar adds, and it is the efficiency Jake was after](#83-what-socolar-adds-and-it-is-the-efficiency-jake-was-after)
- [8.4 What it is FOR: scenery AND anatomy, alternating](#84-what-it-is-for-scenery-and-anatomy-alternating)
- [8.5 three.js is already decided — next door](#85-threejs-is-already-decided--next-door)
- [8.6 The pages](#86-the-pages)
- [8.7 Order of work](#87-order-of-work)
- [8.8 The hexagrid, and Socolar measured — BUILT 2026-11-06](#88-the-hexagrid-and-socolar-measured--built-2026-11-06)

</details>

<details><summary><a href="#9-parameterizing-the-canvases--the-plan-jake-2026-10-24">9. Parameterizing the canvases — the plan (Jake, 2026-10-24)</a> &mdash; 18 sections</summary>

- [9.1 Step 0: the read side — BUILT 2026-10-24](#91-step-0-the-read-side--built-2026-10-24)
- [9.2 The state, inventoried](#92-the-state-inventoried)
- [9.2a The inventory module — BUILT 2026-10-24](#92a-the-inventory-module--built-2026-10-24)
- [9.3 Three scopes, which is what want #3 really asks for](#93-three-scopes-which-is-what-want-3-really-asks-for)
- [9.4 Three sinks, one precedence](#94-three-sinks-one-precedence)
- [9.4a Session memory — BUILT 2026-10-24](#94a-session-memory--built-2026-10-24)
- [9.5 Defaults, omission, and why an old embed must keep working](#95-defaults-omission-and-why-an-old-embed-must-keep-working)
- [9.6 Reset is to the PAGE's defaults, not the view's — BUILT 2026-10-24](#96-reset-is-to-the-pages-defaults-not-the-views--built-2026-10-24)
- [9.7 What makes it safe: the round trip](#97-what-makes-it-safe-the-round-trip)
- [9.8 Embedding: the canvas as a widget, configured by attributes](#98-embedding-the-canvas-as-a-widget-configured-by-attributes)
- [9.8a The widget is a function of its attributes](#98a-the-widget-is-a-function-of-its-attributes)
- [9.8b Writing a setup out — BUILT 2026-10-24](#98b-writing-a-setup-out--built-2026-10-24)
- [9.8c The completeness test — BUILT 2026-10-24](#98c-the-completeness-test--built-2026-10-24)
- [9.8d Where the API is written down — BUILT 2026-10-25](#98d-where-the-api-is-written-down--built-2026-10-25)
- [9.9 Saved setups, in the app](#99-saved-setups-in-the-app)
- [9.9b How this meets §5.99](#99b-how-this-meets-599)
- [9.10 Steps, as decided](#910-steps-as-decided)
- [9.11 Answered — all of it](#911-answered--all-of-it)

</details>

<details><summary><a href="#10-page-defaults-as-data-and-palettes-jake-2026-10-25--a-wish-nothing-built">10. Page defaults as data, and palettes (Jake, 2026-10-25 — A WISH, nothing built)</a> &mdash; 7 sections</summary>

- [10.1 Where a page's defaults live today](#101-where-a-pages-defaults-live-today)
- [10.2 The flat-to-tree worry dissolves — the leaves are already flat](#102-the-flat-to-tree-worry-dissolves--the-leaves-are-already-flat)
- [10.3 The difficulty is somewhere else: two defaults are outside the inventory](#103-the-difficulty-is-somewhere-else-two-defaults-are-outside-the-inventory)
- [10.4 And a consequence: §9.8c's completeness test proved less than it claimed — FIXED](#104-and-a-consequence-98cs-completeness-test-proved-less-than-it-claimed--fixed)
- [10.5 What the plan would be](#105-what-the-plan-would-be)
- [10.7 Palettes — and this is the easy case, not the hard one](#107-palettes--and-this-is-the-easy-case-not-the-hard-one)
- [10.6 Open, for Jake](#106-open-for-jake)

</details>

<details><summary><a href="#11-vertex-environments-jake-2026-10-26">11. Vertex environments (Jake, 2026-10-26)</a> &mdash; 19 sections</summary>

- [11.1 What a Penrose patch actually contains — MEASURED](#111-what-a-penrose-patch-actually-contains--measured)
- [11.2 Seven words, eight de Bruijn types — Jake's resolution](#112-seven-words-eight-de-bruijn-types--jakes-resolution)
- [11.3 Why the 16 are the right vocabulary for this app](#113-why-the-16-are-the-right-vocabulary-for-this-app)
- [11.4 The sixteen, transcribed — BUILT 2026-10-26](#114-the-sixteen-transcribed--built-2026-10-26)
- [11.4a Order of work — done](#114a-order-of-work--done)
- [11.5 Where Jake is going after this](#115-where-jake-is-going-after-this)
- [11.6 Edge style as a dropdown — BUILT 2026-10-26](#116-edge-style-as-a-dropdown--built-2026-10-26)
- [11.7 The index dropdown, ported — BUILT 2026-10-26](#117-the-index-dropdown-ported--built-2026-10-26)
- [11.8 The VE vertex style — BUILT 2026-10-26](#118-the-ve-vertex-style--built-2026-10-26)
- [11.9 The VE census readout — BUILT 2026-10-26](#119-the-ve-census-readout--built-2026-10-26)
- [11.11 Singular vertices are superposed VEs, not missing ones (Jake, 2026-10-27)](#1111-singular-vertices-are-superposed-ves-not-missing-ones-jake-2026-10-27)
- [11.10 The ordering bug — FIXED 2026-10-26](#1110-the-ordering-bug--fixed-2026-10-26)
- [11.14 The flag, as a third P1 palette (Jake, 2026-11-19)](#1114-the-flag-as-a-third-p1-palette-jake-2026-11-19)
- [11.15 The systems stack: a fold of faces, not a dropdown (Jake, 2026-11-21)](#1115-the-systems-stack-a-fold-of-faces-not-a-dropdown-jake-2026-11-21)
- [11.12 The panel's backing data, made single-source (Jake, 2026-11-15)](#1112-the-panels-backing-data-made-single-source-jake-2026-11-15)
- [11.13 The outlines, and `for groups` unconditional (Jake, 2026-11-15)](#1113-the-outlines-and-for-groups-unconditional-jake-2026-11-15)
- [11.16 Circular cut lines (Jake, 2026-11-28)](#1116-circular-cut-lines-jake-2026-11-28)
- [11.17 The pentaplex group fold, and three readings of the origin (Jake, 2026-11-30) — BUILT](#1117-the-pentaplex-group-fold-and-three-readings-of-the-origin-jake-2026-11-30--built)
- [11.18 The group inlay: one figure per rhomb group (Jake, 2026-11-30) — BUILT](#1118-the-group-inlay-one-figure-per-rhomb-group-jake-2026-11-30--built)

</details>

<details><summary><a href="#12-moiré--what-deflation-does-off-the-penrose-class-jake-2026-10-27">12. Moiré — what deflation does off the Penrose class (Jake, 2026-10-27)</a> &mdash; 14 sections</summary>

- [12.1 What deflation does to the LI class — MEASURED](#121-what-deflation-does-to-the-li-class--measured)
- [12.1b-i The 97.4% was mine, not the tiling's — CORRECTED 2026-10-27](#121b-i-the-974-was-mine-not-the-tilings--corrected-2026-10-27)
- [12.1a The numerical floor — LIFTED, 2026-10-31](#121a-the-numerical-floor--lifted-2026-10-31)
- [12.1b What the overlay actually shows — MEASURED](#121b-what-the-overlay-actually-shows--measured)
- [12.2 The page](#122-the-page)
- [12.3 Two pentagrids, which is the simplest thing that works](#123-two-pentagrids-which-is-the-simplest-thing-that-works)
- [12.4 The controls, minimized](#124-the-controls-minimized)
- [12.5 Three things in the existing code that will not survive the move](#125-three-things-in-the-existing-code-that-will-not-survive-the-move)
- [12.6 Nav and index — DONE 2026-10-27](#126-nav-and-index--done-2026-10-27)
- [12.7 Order of work — 1 to 4 BUILT 2026-10-27](#127-order-of-work--1-to-4-built-2026-10-27)
- [12.9 The link is retired (Jake, 2026-11-15)](#129-the-link-is-retired-jake-2026-11-15)
- [12.10 Merge order, and the blend algebra (Jake, 2026-11-27)](#1210-merge-order-and-the-blend-algebra-jake-2026-11-27)
- [12.11 One link for two canvases (Jake, 2026-11-27) — BUILT](#1211-one-link-for-two-canvases-jake-2026-11-27--built)
- [12.8 For Jake](#128-for-jake)

</details>

<details><summary><a href="#13-site-chrome--one-bar-built-not-copied-jake-2026-10-27--untabled-2026-12-04-step-1-built">13. Site chrome — one bar, built not copied (Jake, 2026-10-27) — UNTABLED 2026-12-04, STEP 1 BUILT</a> &mdash; 5 sections</summary>

- [13.1 Why it will have to happen](#131-why-it-will-have-to-happen)
- [13.2 What it is](#132-what-it-is)
- [13.3 Theme is not a color swap, and this is the part to think about first](#133-theme-is-not-a-color-swap-and-this-is-the-part-to-think-about-first)
- [13.4 Order, when it is untabled](#134-order-when-it-is-untabled)
- [13.5 Open](#135-open)

</details>

<details><summary><a href="#14-the-dissection-lab-jake-2026-10-29--planned-nothing-built">14. The dissection lab (Jake, 2026-10-29) — PLANNED, nothing built</a> &mdash; 18 sections</summary>

- [14.1 Why it does not fit — MEASURED](#141-why-it-does-not-fit--measured)
- [14.1a The two shapes, and what they are made of — MEASURED](#141a-the-two-shapes-and-what-they-are-made-of--measured)
- [14.1b It is not a coincidence: the outie IS the singularity decagon](#141b-it-is-not-a-coincidence-the-outie-is-the-singularity-decagon)
- [14.1c A correction to 14.1's reading of the LI class](#141c-a-correction-to-141s-reading-of-the-li-class)
- [14.1d The tile space: six shapes, P1-3 and S1-3 — MEASURED](#141d-the-tile-space-six-shapes-p1-3-and-s1-3--measured)
- [14.1e All six occur in real patches, Penrose included — MEASURED](#141e-all-six-occur-in-real-patches-penrose-included--measured)
- [14.1f Three wrong turns, recorded so they are not retaken](#141f-three-wrong-turns-recorded-so-they-are-not-retaken)
- [14.1g A P1-style tiling for the other LI classes — MEASURED](#141g-a-p1-style-tiling-for-the-other-li-classes--measured)
- [14.1h Full density is not available — MEASURED](#141h-full-density-is-not-available--measured)
- [14.1i The controls, again](#141i-the-controls-again)
- [14.1j Why the six cannot tile anything — MEASURED](#141j-why-the-six-cannot-tile-anything--measured)
- [14.2 What the lab page is for](#142-what-the-lab-page-is-for)
- [14.3 The enumeration, which is the first piece of work](#143-the-enumeration-which-is-the-first-piece-of-work)
- [14.4 Order of work](#144-order-of-work)
- [14.5 Open](#145-open)
- [14.2 The union of innie and outie edges IS the dissection — MEASURED](#142-the-union-of-innie-and-outie-edges-is-the-dissection--measured)
- [14.2a The dissection IS forced — PROVED from the measured angles](#142a-the-dissection-is-forced--proved-from-the-measured-angles)
- [14.2b It is P3\*, and the paper's construction is this one](#142b-it-is-p3-and-the-papers-construction-is-this-one)

</details>

<details><summary><a href="#15-what-big-face-and-big-grid-are-jake-2026-10-30--measured">15. What `big-face` and `big-grid` are (Jake, 2026-10-30) — MEASURED</a> &mdash; 4 sections</summary>

- [15.1 The algorithm: one inflation, φ](#151-the-algorithm-one-inflation-φ)
- [15.2 Why it survives off Penrose: it is a GRID construction, not an INDEX one](#152-why-it-survives-off-penrose-it-is-a-grid-construction-not-an-index-one)
- [15.3 It is not based on the groups — but on Penrose it CONTAINS them](#153-it-is-not-based-on-the-groups--but-on-penrose-it-contains-them)
- [15.4 The inflated grid is in a DIFFERENT LI class](#154-the-inflated-grid-is-in-a-different-li-class)

</details>

- [16. `lib/` — the pentagrid code as a library (Jake, 2026-11-03)](#16-lib--the-pentagrid-code-as-a-library-jake-2026-11-03)
<details><summary><a href="#18-reticulum-the-sum-floats-in-symmetric-mode-too-jake-2026-12-03--built">18. Reticulum: the sum floats in symmetric mode too (Jake, 2026-12-03) — BUILT</a> &mdash; 2 sections</summary>

- [18.1 Two states, and symmetric mode only had one](#181-two-states-and-symmetric-mode-only-had-one)
- [18.2 As built](#182-as-built)

</details>

<details><summary><a href="#19-dark-mode-jake-2026-12-04--built">19. Dark mode (Jake, 2026-12-04) — BUILT</a> &mdash; 6 sections</summary>

- [19.1 Three things that are already true, and one of them is a gift](#191-three-things-that-are-already-true-and-one-of-them-is-a-gift)
- [19.2 What does not follow — measured](#192-what-does-not-follow--measured)
- [19.3 It is the edges, and only five of them](#193-it-is-the-edges-and-only-five-of-them)
- [19.4 The general requirements, which is what Jake actually asked](#194-the-general-requirements-which-is-what-jake-actually-asked)
- [19.5 Where the switch goes, and the one real dependency](#195-where-the-switch-goes-and-the-one-real-dependency)
- [19.6 As built — 2026-12-04](#196-as-built--2026-12-04)

</details>

<details><summary><a href="#17-linked-penrose-tilings--five-friends-jake-2026-11-28--planned">17. Linked Penrose tilings — five friends (Jake, 2026-11-28) — PLANNED</a> &mdash; 24 sections</summary>

- [17.1 The five friends are Σγ = 0, 1, 2, 3, 4 — MEASURED](#171-the-five-friends-are-σγ--0-1-2-3-4--measured)
- [17.2 The five singular representatives, and the cartwheel problem](#172-the-five-singular-representatives-and-the-cartwheel-problem)
- [17.2a The pentagon centers are the vertices the construction throws away — MEASURED](#172a-the-pentagon-centers-are-the-vertices-the-construction-throws-away--measured)
- [17.2c Lord's own rule is the 2–3 filter — MEASURED](#172c-lords-own-rule-is-the-23-filter--measured)
- [17.2b Their algorithm for choosing the five, plainly](#172b-their-algorithm-for-choosing-the-five-plainly)
- [17.2d If one fits, any of them fit — MEASURED](#172d-if-one-fits-any-of-them-fit--measured)
- [17.2e The interlock, measured](#172e-the-interlock-measured)
- [17.2f Deflation permutes the friends by n ↦ −2n (mod 5) — MEASURED](#172f-deflation-permutes-the-friends-by-n--2n-mod-5--measured)
- [17.2g The roads: one grade, and every face a triacontahedron face — MEASURED](#172g-the-roads-one-grade-and-every-face-a-triacontahedron-face--measured)
- [17.3 What a sub-project would build](#173-what-a-sub-project-would-build)
- [17.7 Figures 7 to 10: the weave, and what it takes (Jake, 2026-11-30)](#177-figures-7-to-10-the-weave-and-what-it-takes-jake-2026-11-30)
- [17.8 A friend switch names a FIGURE, not an offset — MEASURED (Jake, 2026-12-01)](#178-a-friend-switch-names-a-figure-not-an-offset--measured-jake-2026-12-01)
- [17.9 Hill and dale: the paper's height runs the other way (Jake, 2026-12-02) — BUILT 2026-12-03](#179-hill-and-dale-the-papers-height-runs-the-other-way-jake-2026-12-02--built-2026-12-03)
- [17.10 WISHLIST — the best friend (Jake, 2026-12-02)](#1710-wishlist--the-best-friend-jake-2026-12-02)
- [17.12 The ten decas: the partial resolutions, and which operations skip them — MEASURED (Jake, 2026-12-04)](#1712-the-ten-decas-the-partial-resolutions-and-which-operations-skip-them--measured-jake-2026-12-04)
- [17.13 The terraces: shading them, and naming them (Jake, 2026-12-04)](#1713-the-terraces-shading-them-and-naming-them-jake-2026-12-04)
- [17.14 FOR DISCUSSION — the 1–2 and 3–4 lines, and a four-level gamut (Jake, 2026-12-04)](#1714-for-discussion--the-12-and-34-lines-and-a-four-level-gamut-jake-2026-12-04)
- [17.15 Three friend palettes, and a derived swing — BUILT 2026-12-04](#1715-three-friend-palettes-and-a-derived-swing--built-2026-12-04)
- [17.16 The dots on their own switch (Jake, 2026-12-06)](#1716-the-dots-on-their-own-switch-jake-2026-12-06)
- [17.17 Coloring off the class: the measurements to build on (Jake, 2026-12-06)](#1717-coloring-off-the-class-the-measurements-to-build-on-jake-2026-12-06)
- [17.4 Open](#174-open)
- [17.6 The three progressions, and what inflation actually does (Jake, 2026-11-30)](#176-the-three-progressions-and-what-inflation-actually-does-jake-2026-11-30)
- [17.5a Two questions about the friends, measured (Jake, 2026-12-03)](#175a-two-questions-about-the-friends-measured-jake-2026-12-03)
- [17.5 The other LI classes: five levels and ambiguous arrows (Jake, 2026-11-29)](#175-the-other-li-classes-five-levels-and-ambiguous-arrows-jake-2026-11-29)

</details>

<details><summary><a href="#20-snap-to-singularity-jake-2026-12-06--built-the-display-is-method-only-2016">20. Snap to singularity (Jake, 2026-12-06) — BUILT; the DISPLAY is method-only, §20.16</a> &mdash; 16 sections</summary>

- [20.1 The solve is exact, and linear](#201-the-solve-is-exact-and-linear)
- [20.2 Why the window is not optional](#202-why-the-window-is-not-optional)
- [20.3 The blocker: the answer cannot be stored](#203-the-blocker-the-answer-cannot-be-stored)
- [20.4 One root lights the patch](#204-one-root-lights-the-patch)
- [20.5 What it is not](#205-what-it-is-not)
- [20.6 The hexagon did not draw — the stacked set was quantized, not clustered](#206-the-hexagon-did-not-draw--the-stacked-set-was-quantized-not-clustered)
- [20.7 Telling the hexagons apart, and saying so in the sum text](#207-telling-the-hexagons-apart-and-saying-so-in-the-sum-text)
- [20.8 The catalog, and why the list has structure](#208-the-catalog-and-why-the-list-has-structure)
- [20.9 Two layout asks (Jake, 2026-12-07)](#209-two-layout-asks-jake-2026-12-07)
- [20.10 Symmetric mode with the sum floating is a path, not a step](#2010-symmetric-mode-with-the-sum-floating-is-a-path-not-a-step)
- [20.11 The notch is where the roses are — and Jake was right twice](#2011-the-notch-is-where-the-roses-are--and-jake-was-right-twice)
- [20.12 Holes in the tiling: the stacked set was derived twice](#2012-holes-in-the-tiling-the-stacked-set-was-derived-twice)
- [20.13 The blank triangle: the probe has to clear the residual](#2013-the-blank-triangle-the-probe-has-to-clear-the-residual)
- [20.14 `sync`: the two reticula as one (Jake, 2026-12-08) — BUILT](#2014-sync-the-two-reticula-as-one-jake-2026-12-08--built)
- [20.15 Concurrency dots (Jake, 2026-12-08) — BUILT](#2015-concurrency-dots-jake-2026-12-08--built)
- [20.16 On roof and grow: the seeking is there, the SHOWING is not (Jake, 2026-12-12) — BUILT](#2016-on-roof-and-grow-the-seeking-is-there-the-showing-is-not-jake-2026-12-12--built)

</details>

<details><summary><a href="#21-stars-the-st-at-each-rhomb-group-completed-jake-2026-12-08--built">21. Stars: the st\* at each rhomb group, completed (Jake, 2026-12-08) — BUILT</a> &mdash; 5 sections</summary>

- [21.1 What it draws](#211-what-it-draws)
- [21.2 The size, taken off the real St5](#212-the-size-taken-off-the-real-st5)
- [21.2a Why it is right, in one sentence](#212a-why-it-is-right-in-one-sentence)
- [21.3 Four wrong anchors, and what they cost](#213-four-wrong-anchors-and-what-they-cost)
- [21.5 What is in the gaps — MEASURED](#215-what-is-in-the-gaps--measured)

</details>

<details><summary><a href="#22-pool-balls-reading-a-non-penrose-class-jake-2026-12-09--built">22. Pool balls: reading a non-Penrose class (Jake, 2026-12-09) — BUILT</a> &mdash; 3 sections</summary>

- [22.1 `outlinePairs` — four colors, and the count is the class](#221-outlinepairs--four-colors-and-the-count-is-the-class)
- [22.2 `veBalls` — a ball on every non-Penrose vertex](#222-veballs--a-ball-on-every-non-penrose-vertex)
- [22.3 The vertex fold (Jake, 2026-12-11)](#223-the-vertex-fold-jake-2026-12-11)

</details>

<details><summary><a href="#23-the-index-window-and-the-one-gauge-freedom-jake-2026-12-11">23. The index window, and the one gauge freedom (Jake, 2026-12-11)</a> &mdash; 3 sections</summary>

- [23.1 The window — MEASURED](#231-the-window--measured)
- [23.2 The gauge freedom is the UNIFORM shift, and only that](#232-the-gauge-freedom-is-the-uniform-shift-and-only-that)
- [23.3 `reduce()` — where the adjustment is, and where it is not](#233-reduce--where-the-adjustment-is-and-where-it-is-not)

</details>

<details><summary><a href="#24-the-index-window-derived-not-measured-jake-2026-12-11--built">24. The index window: derived, not measured (Jake, 2026-12-11) — BUILT</a> &mdash; 3 sections</summary>

- [24.1 It was sampling, not detection](#241-it-was-sampling-not-detection)
- [24.2 Derived from Σγ](#242-derived-from-σγ)
- [24.3 One absolute ramp](#243-one-absolute-ramp)

</details>

<details><summary><a href="#25-the-moiré-bar-recenter-for-the-pair-and-a-stale-word-jake-2026-12-11">25. The moiré bar: recenter for the pair, and a stale word (Jake, 2026-12-11)</a> &mdash; 2 sections</summary>

- [25.1 "deflate A again" was a leftover](#251-deflate-a-again-was-a-leftover)
- [25.2 One recenter, for the pair](#252-one-recenter-for-the-pair)

</details>

- [26. The grid and view sections fold (Jake, 2026-12-11)](#26-the-grid-and-view-sections-fold-jake-2026-12-11)
<details><summary><a href="#27-general-and-penrose-mld-the-panel-split-jake-2026-12-11--done">27. GENERAL and Penrose MLD: the panel split (Jake, 2026-12-11) — DONE</a> &mdash; 13 sections</summary>

- [27.1 The criterion](#271-the-criterion)
- [27.2 What goes where](#272-what-goes-where)
- [27.3 The outlines, which are the awkward part](#273-the-outlines-which-are-the-awkward-part)
- [27.4 Order of execution](#274-order-of-execution)
- [27.5 Not yet decided](#275-not-yet-decided)
- [27.6 Steps 1 and 2, and the two things they cost](#276-steps-1-and-2-and-the-two-things-they-cost)
- [27.7 Step 3, and the side a section is on](#277-step-3-and-the-side-a-section-is-on)
- [27.8 The stub's `<details>` were all open](#278-the-stubs--were-all-open)
- [27.9 Step 5: `system` dissolves into `color` and `for groups`](#279-step-5-system-dissolves-into-color-and-for-groups)
- [27.10 Step 4: `misc` splits four ways](#2710-step-4-misc-splits-four-ways)
- [27.11 Step 6: `outlines` splits along the seam, and the friends get a row](#2711-step-6-outlines-splits-along-the-seam-and-the-friends-get-a-row)
- [27.12 Step 7: `edges` and `orientation`](#2712-step-7-edges-and-orientation)
- [27.13 Step 8, and where the panel ended up](#2713-step-8-and-where-the-panel-ended-up)

</details>

<details><summary><a href="#28-the-hover-rows-are-hidden-not-retired-jake-2026-12-11">28. The hover rows are hidden, not retired (Jake, 2026-12-11)</a> &mdash; 1 section</summary>

- [28.1 Two test helpers were attributing switches by position](#281-two-test-helpers-were-attributing-switches-by-position)

</details>

<details><summary><a href="#29-animating-a-phase-flip-jake-2026-12-13--the-solid-built">29. Animating a phase flip (Jake, 2026-12-13) — the solid BUILT</a> &mdash; 3 sections</summary>

- [29.1 What a phase flip moves, measured](#291-what-a-phase-flip-moves-measured)
- [29.2 The solid, built — and why it needed no new geometry](#292-the-solid-built--and-why-it-needed-no-new-geometry)
- [29.3 Not built](#293-not-built)

</details>

<details><summary><a href="#30-the-phase-flip-as-an-animation-the-brief-jake-2026-12-14--planned">30. The phase flip as an animation: the brief (Jake, 2026-12-14) — PLANNED</a> &mdash; 13 sections</summary>

- [30.1 What it is, and what it is not](#301-what-it-is-and-what-it-is-not)
- [30.2 The two hexagons, named by the vertex at their center](#302-the-two-hexagons-named-by-the-vertex-at-their-center)
- [30.3 Riding the rails](#303-riding-the-rails)
- [30.4 Within Penrose](#304-within-penrose)
- [30.5 Leaving Penrose — the research case](#305-leaving-penrose--the-research-case)
- [30.6 A singularity is the transition stopped at its midpoint](#306-a-singularity-is-the-transition-stopped-at-its-midpoint)
- [30.7 What this means for what is built](#307-what-this-means-for-what-is-built)
- [30.8 The three answers (Jake, 2026-12-14)](#308-the-three-answers-jake-2026-12-14)
- [30.9 The midpoint figure, measured](#309-the-midpoint-figure-measured)
- [30.10 Socolar's four tiles](#3010-socolars-four-tiles)
- [30.11 Open](#3011-open)
- [30.12 The Socolar paper, read — for the LATER project](#3012-the-socolar-paper-read--for-the-later-project)
- [30.13 Kleman & Pavlovitch — reference [31] itself, and what it says](#3013-kleman--pavlovitch--reference-31-itself-and-what-it-says)

</details>

<details><summary><a href="#31-faces-and-the-sliding-rhombs-treatment-jake-2026-12-15--built">31. `faces`, and the sliding rhombs' treatment (Jake, 2026-12-15) — BUILT</a> &mdash; 33 sections</summary>

- [31.1 The regroup — BUILT](#311-the-regroup--built)
- [31.2 Three corrections, and the layout — BUILT](#312-three-corrections-and-the-layout--built)
- [31.3 bg-tint — BUILT](#313-bg-tint--built)
- [31.4 Thick and thin: three palettes, and their own edges — BUILT](#314-thick-and-thin-three-palettes-and-their-own-edges--built)
- [31.5 The sliding rhombs' treatment — BUILT](#315-the-sliding-rhombs-treatment--built)
- [31.6 Ending or beginning on a singularity — BUILT](#316-ending-or-beginning-on-a-singularity--built)
- [31.8 Which way the slide runs — BUILT](#318-which-way-the-slide-runs--built)
- [31.7 `color default false` — WITHDRAWN](#317-color-default-false--withdrawn)
- [31.9 The lock, and the ways out of it — BUILT](#319-the-lock-and-the-ways-out-of-it--built)
- [31.10 The header's busy chip, and per-triangle occlusion — BUILT](#3110-the-headers-busy-chip-and-per-triangle-occlusion--built)
- [31.11 Where the arrows and the arcs are — the label, not the row](#3111-where-the-arrows-and-the-arcs-are--the-label-not-the-row)
- [31.12 A sliding tile is a tile — the whole pipeline](#3112-a-sliding-tile-is-a-tile--the-whole-pipeline)
- [31.13 The tile turns over — what flips is the identity](#3113-the-tile-turns-over--what-flips-is-the-identity)
- [31.14 Four ways to animate the turn — PARKED, for choosing](#3114-four-ways-to-animate-the-turn--parked-for-choosing)
- [31.15 The chosen path: pentagon → star → pentagon, one outline — BUILT](#3115-the-chosen-path-pentagon--star--pentagon-one-outline--built)
- [31.16 The morph, built](#3116-the-morph-built)
- [31.17 The phase-flip fold — BUILT](#3117-the-phase-flip-fold--built)
- [31.18 The box, back](#3118-the-box-back)
- [31.19 The animation's own fold, and three gates that forgot the dressings](#3119-the-animations-own-fold-and-three-gates-that-forgot-the-dressings)
- [31.20 The panel told the truth about four of its controls](#3120-the-panel-told-the-truth-about-four-of-its-controls)
- [31.21 The ground state, and a bare B — BUILT](#3121-the-ground-state-and-a-bare-b--built)
- [31.22a The boundary ladder may inform the morph — NOTE](#3122a-the-boundary-ladder-may-inform-the-morph--note)
- [31.23 The panel, organized — BUILT](#3123-the-panel-organized--built)
- [30.5d The catalog: two Penrose → general transitions — BUILT](#305d-the-catalog-two-penrose--general-transitions--built)
- [30.5e Why the outside changed: the symmetric ray flips everything at once](#305e-why-the-outside-changed-the-symmetric-ray-flips-everything-at-once)
- [30.5f How far out the fifth index lives](#305f-how-far-out-the-fifth-index-lives)
- [30.6a The patch, sized and frozen — BUILT](#306a-the-patch-sized-and-frozen--built)
- [30.6b Step to a singularity, and forward off one — BUILT](#306b-step-to-a-singularity-and-forward-off-one--built)
- [30.6c The patch is a decagon, and the scan stops at it — BUILT](#306c-the-patch-is-a-decagon-and-the-scan-stops-at-it--built)
- [30.6d The pentaplex on the catalog's tiles — BUILT](#306d-the-pentaplex-on-the-catalogs-tiles--built)
- [30.6e A floor on the radius, the dressing's own ground, and the palette — BUILT](#306e-a-floor-on-the-radius-the-dressings-own-ground-and-the-palette--built)
- [30.6f One page, one style — and a number you can read — BUILT](#306f-one-page-one-style--and-a-number-you-can-read--built)
- [30.6g r: a floor under the field, and what hold is for — BUILT](#306g-r-a-floor-under-the-field-and-what-hold-is-for--built)

</details>

<details><summary><a href="#307-six-entries-one-sector-one-patch-size-jake-2026-12-20--built">30.7 Six entries, one sector, one patch size (Jake, 2026-12-20) — BUILT</a> &mdash; 5 sections</summary>

- [30.7a One sector, because the other four are the same picture turned](#307a-one-sector-because-the-other-four-are-the-same-picture-turned)
- [30.7b The standard patch is ten, and the reason is a clash](#307b-the-standard-patch-is-ten-and-the-reason-is-a-clash)
- [30.7c Two resolutions per shape, and the flip swaps them](#307c-two-resolutions-per-shape-and-the-flip-swaps-them)
- [30.7d The six](#307d-the-six)
- [30.7e The solver moved out of the page](#307e-the-solver-moved-out-of-the-page)

</details>

<details><summary><a href="#308-the-off-penrose-pentaplex-built-from-the-arrows-jake-2026-12-20--built">30.8 The off-Penrose pentaplex, built from the arrows (Jake, 2026-12-20) — BUILT</a> &mdash; 4 sections</summary>

- [30.8a The Penrose figure already IS an arrow-local rule](#308a-the-penrose-figure-already-is-an-arrow-local-rule)
- [30.8b So yes, they line up — on 8361 shared edges](#308b-so-yes-they-line-up--on-8361-shared-edges)
- [30.8c What the two defects cost](#308c-what-the-two-defects-cost)
- [30.8d On the page](#308d-on-the-page)

</details>

<details><summary><a href="#309-what-a-flip-changes-and-how-far-out-jake-2026-12-20--built">30.9 What a flip changes, and how far out (Jake, 2026-12-20) — BUILT</a> &mdash; 5 sections</summary>

- [30.9a No tile changes shape. Ever.](#309a-no-tile-changes-shape-ever)
- [30.9b The readings that turn are local — 2.02, every time](#309b-the-readings-that-turn-are-local--202-every-time)
- [30.9c So why does the third panel look otherwise](#309c-so-why-does-the-third-panel-look-otherwise)
- [30.9d And the changes are forced, not the solver's whim](#309d-and-the-changes-are-forced-not-the-solvers-whim)
- [30.9e On the page](#309e-on-the-page)

</details>

- [30.10 r moves into the ℐ λ φ row (Jake, 2026-12-21) — REVERSED BY §30.12](#3010-r-moves-into-the-ℐ-λ-φ-row-jake-2026-12-21--reversed-by-3012)
- [30.11 Goodbye defect.html, hello KP (Jake, 2026-12-21) — BUILT](#3011-goodbye-defecthtml-hello-kp-jake-2026-12-21--built)
- [30.12 r IS the switch: float or fixed (Jake, 2026-12-21) — BUILT](#3012-r-is-the-switch-float-or-fixed-jake-2026-12-21--built)
- [30.13 Which way the KP doubles point (Jake, 2026-12-21) — BUILT](#3013-which-way-the-kp-doubles-point-jake-2026-12-21--built)
- [30.14 The curve marking, cut the same way (Jake, 2026-12-21) — BUILT](#3014-the-curve-marking-cut-the-same-way-jake-2026-12-21--built)
- [30.15 KP VEs, and a dot that says which level (Jake, 2026-12-21) — BUILT](#3015-kp-ves-and-a-dot-that-says-which-level-jake-2026-12-21--built)
- [30.16 The busy chip, twice (Jake, 2026-12-21) — BUILT](#3016-the-busy-chip-twice-jake-2026-12-21--built)
- [30.17 A singularity is three stops (Jake, 2026-12-22) — BUILT](#3017-a-singularity-is-three-stops-jake-2026-12-22--built)
- [30.18 The travel moves into the settings popup (Jake, 2026-12-22) — BUILT](#3018-the-travel-moves-into-the-settings-popup-jake-2026-12-22--built)
<details><summary><a href="#3019-the-kp-page-draws-what-moiré-draws-jake-2026-12-22--built">30.19 The KP page draws what moiré draws (Jake, 2026-12-22) — BUILT</a> &mdash; 2 sections</summary>

- [30.19a Once per edge](#3019a-once-per-edge)
- [30.19b No letter under a decoration](#3019b-no-letter-under-a-decoration)

</details>

<details><summary><a href="#3020-the-ar-dot-jake-2026-12-22--built">30.20 The AR dot (Jake, 2026-12-22) — BUILT</a> &mdash; 1 section</summary>

- [30.20a Into the corner](#3020a-into-the-corner)

</details>

<details><summary><a href="#3021-classes-in-qφ-and-twenty-four-sites-jake-2026-12-22--built">30.21 Classes in Q(φ), and twenty-four sites (Jake, 2026-12-22) — BUILT</a> &mdash; 1 section</summary>

- [30.21a Entries 7 and 8](#3021a-entries-7-and-8)

</details>

<details><summary><a href="#3022-can-the-four-always-tile-it-jake-2026-12-22--measured">30.22 Can the four always tile it? (Jake, 2026-12-22) — MEASURED</a> &mdash; 3 sections</summary>

- [30.22a Yes — whenever the patch can see what class it is in](#3022a-yes--whenever-the-patch-can-see-what-class-it-is-in)
- [30.22b It is a search, but a small one](#3022b-it-is-a-search-but-a-small-one)
- [30.22c Class 0 → 1/2: five singularities, and no need to walk them](#3022c-class-0--12-five-singularities-and-no-need-to-walk-them)

</details>

<details><summary><a href="#3023-how-far-out-the-fifth-level-is-and-whether-five-levels-always-tile-jake-2026-12-22--measured">30.23 How far out the fifth level is, and whether five levels always tile (Jake, 2026-12-22) — MEASURED</a> &mdash; 3 sections</summary>

- [30.23a The distance is a staircase, and the steps are the singular classes](#3023a-the-distance-is-a-staircase-and-the-steps-are-the-singular-classes)
- [30.23b Five levels always tiled. Four is the whole of the trouble](#3023b-five-levels-always-tiled-four-is-the-whole-of-the-trouble)
- [30.23c Class ½ is full of them, and it tiles](#3023c-class-½-is-full-of-them-and-it-tiles)

</details>

- [30.24 KP, beside off Penrose (Jake, 2026-12-22) — BUILT](#3024-kp-beside-off-penrose-jake-2026-12-22--built)
- [30.25 The faces wear the KP cut (Jake, 2026-12-23) — BUILT](#3025-the-faces-wear-the-kp-cut-jake-2026-12-23--built)
<details><summary><a href="#3026-the-window-belongs-to-the-class-not-the-patch-jake-2026-12-23--built-and-it-corrects-3022a">30.26 The window belongs to the class, not the patch (Jake, 2026-12-23) — BUILT, and it corrects §30.22a</a> &mdash; 3 sections</summary>

- [30.26a Two definitions of "how many levels"](#3026a-two-definitions-of-how-many-levels)
- [30.26b What this corrects](#3026b-what-this-corrects)
- [30.26c Does the distinction want refining?](#3026c-does-the-distinction-want-refining)

</details>

- [30.27 There is one correct answer (Jake, 2026-12-23) — MEASURED](#3027-there-is-one-correct-answer-jake-2026-12-23--measured)
- [30.28 KP subtype (Jake, 2026-12-23) — BUILT](#3028-kp-subtype-jake-2026-12-23--built)
<!-- plantoc:end -->

---

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 1. Orientation

State of play, 2026-09-17.

- **Shape.** Plain `tsc` to `dist/`, no bundler, no runtime dependencies. DOM-free
  mathematics in `src/geometry/` (~2000 lines), the canvas modules in `src/view/`
  (`pentagrid.ts` is 3000 of them), the γ instrument and panels in `src/ui/`, one
  entry point per page in `src/app/`. `.github/workflows/deploy.yml` builds and
  publishes the repo root to Pages, so a new top-level `.html` is live on push.
  `npm run build` stamps `src/build-id.ts` first and the narrative shows it beside
  the page indicator; both `dist/` and the stamp are generated and gitignored.
- **One factory.** `createPentagrid(config)` owns a `LayerStack` of canvases —
  front to back: axes 70; Penrose vertices 34, arcs 33, pseudo edges 32, edges 31,
  tiles 30; dots 29, K-labels 28, grid 10, K-regions 5 — plus the growth pages'
  2k-gons 41 and growth 40. The chart in MODULES.md is generated from the code
  and a test fails if it drifts. Features are independent booleans; a narrative
  page imposes a set and exposes the panel rows it cares about.
- **γ is a `GammaSet`** (`geometry/gamma.ts`): exact rationals over `6000n`, a
  total that may be locked or free, a guard that holds off the singular set, the
  per-family enable / single line / isolate / ribbons filters. Every view is a
  view over it; the reticulum and the folded slider bank drive the same set.
- **Regularity is decided, not tested** — the exact criterion for rational γ at
  n = 5, Lutfalla's theorems for other n — and singularities are drawn rather
  than avoided: k concurrent lines dualize to a 2k-gon (`geometry/resolve.ts`),
  named by its angle code, with its C(k,2) superposed rhombs' edges and vertices
  shown and its fills and arcs withheld.
- **The dual is registered**: the grid is drawn at gain n/2 so each rhomb lands
  on the crossing that made it. Rhombs carry their provenance (`j, k, nj, nk,
  x0, y0`) and are cached per (γ, view); the P1 pentagons and rhomb groups are
  cached on top.
- **Tests.** 13 `tools/*.test.mjs` files, 265 tests, `npm test`, against the real
  modules — geometry, γ set, hunt, resolve, clusters, layers, factory, containers,
  floating panel, plus the spelling and layer-chart guards. `npm run check`
  imports every built page against a stub DOM and fires its handlers; the split
  page takes ~4 minutes there because the regularity scan reruns uncached on
  every draw (open item below).

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 2. Pages

| page | what it is | entry |
|---|---|---|
| `index.html` | front door: the construction stated, and two linked viewports — the same γ as lines and as tiles | `app/pair.ts` |
| `method.html` | de Bruijn's construction in seven pages; the full panel and the reticulum | `method.ts` + `app/method-steps.ts` |
| `grow.html` | tiles growing out of their crossings; the 2k-gons grow with them; ribbons routed through the pseudo edges; P1 overlay | `app/grow.ts` |
| `roof.html` | the same growth folded into the Wieringa roof; right-drag orbits; P1 overlay | `app/roof.ts` |
| `grow7.html` | the heptagrid: three rhomb shapes, no Penrose cap, no roof | `app/grow7.ts` |
| `multigrid.html` | de Bruijn for any n, 4–12 and 17, chosen on the page; the reticulum a 2n-gon; even n on the half turn | `app/multigrid.ts` |
| `sunstar.html` | the uniform family: sun, star, 5-fold, deca; rhomb groups colored | `app/sunstar.ts` |
| `split.html` | grid on one canvas, dual on the other, one γ, one panel | `app/split.ts` |
| `wiggle.html` | the acceptance region: drag γ in E⊥ and watch the patch hold or break | `app/wiggle.ts` |
| `discrete-directions/` | penrose-mosaic's integer substitution, its limiting directions, and what a multigrid on them would be (§6, E2). **Its own project since 2026-11-18** — plain JavaScript under `discrete-directions/{lib,src}`, no build, charter in its own `PLAN.md`; it consumes this repo through `lib/pentagrid.js` and `lib/grow.js` and nothing else | `discrete-directions/` |

Every page carries the top nav and the floating reticulum with its presets
popup (sun, star, deca; decagon, couple, octagon, 1 thick, 2 thick, 1 thin,
2 thin). Explorations are pages, not modes: sharing happens in `src/`, never by
overloading one page. There is no explorations index; the nav is it.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 3. Open items

Nothing here blocks anything. Ordered by how likely they are to be wanted.

1. **Ammann bars, as first-class citizens.** Asked for 2026-10-08; the plan and
   the measurements are §7. Steps 1 to 3 are built — `geometry/ammann.ts`, the
   `ammann` switch in classic red, bar objects, the cut and its generator, ten
   tests in `tools/ammann.test.mjs`, and §7.4's open number is closed: the
   window is w_j = C − q_j/S off γ's perp projection, which is Socolar and
   Steinhardt's Eq. (23) once their γₙ is read as our perp projection over φ.
   Next is §7.5 (the reticulum switch: bars dualize to the DEFLATION, not to the
   tiling — their correction, §7.4a) and §7.6 (the hover and the readout).
1a. **The 3D section's pages.** §8.7 steps 1, 2 and 4 are built — `zono3.ts`,
   `golden-zonohedra`, and now `hexagrid.ts` with Socolar's census measured
   (§8.8). What is left is pages: 1 and 3 (the roof intro, why two
   rhombohedra), then 4 and 5, which are the two the hexagrid was for.
2. **Draw the nudged lines.** A reading of a 2k-gon comes from a configuration
   of the concurrent lines pulled apart; `nudgeOf` names it and the readout
   says it, but nothing draws it. That is the one thing left from §5.0 that
   would show rather than assert where a reading comes from. (The route
   stepper that used to be item 1 here is retired — see §5.0's correction of
   2026-10-08: the Penrose decagon has ten readings, one orbit under rotation,
   and no flip joins two of them.)
3. **De-dualization, P → G.** Given a patch of tiles, draw the gridlines that
   made it. Every rhomb carries `(j, nj, k, nk)`, so the lines are known; what
   is missing is a page that starts from the tiling. Estimated as a layer plus
   a hit-test, not a redesign.
4. **Two-tries preset.** Jake saw a preset needing a second click once; never
   reproduced. Presets now `setLocked(-1)` before writing, which removed the one
   mechanism found.
5. **Which level is the fifth?** Off Penrose the index takes five consecutive
   values and the vertex mark draws the top one in the complementary style
   (Jake's idea, 2026-09-19). The top is the normalization's choice — the
   minimum anchored at 1 — and nothing intrinsic marks one level as the extra.
   Whether there is a canonical one (by Σγ − ⌊Σγ⌋ against ½, or by the mirror
   Σγ ↔ −Σγ) is to be looked at. Jake: "we'll research that later."
6. **The timing test is flaky.** "Nothing consumes the scan" asserts on
   wall-clock and can fail on a loaded machine.
7. **An SVG export, one file per container.** **Built 2026-10-26, and usable**
   — `src/svg/record.ts` (the recording context), `src/svg/export.ts` (the
   composite) and `src/svg/download.ts` with an **export svg** button; 41
   tests. method exports one file, split two, the output parses, the raster
   goes out as an embedded PNG from the live canvas, and the page is untouched
   afterwards. What is left is optional: `<defs>`/`<use>` for the repeated
   prototiles (§5.99 measures the saving at about 45% of the tile layer's
   bytes), and `measureText` by something better than 0.55 em.
   §5.99 has the steps. Jake: *"a record of a canvas with all its layers. A single image that
   can be put into a pdf or web page… in split, one for G and one for P."* So
   method exports one file of 12 layers and split two, G with 6 and P with 6
   plus the mirrored `axes`. The composite needs four things a per-layer export
   would not: **sort by z** (draw order is insertion order, the picture is
   stacked by z-index, and on G those differ), carry each layer's `opacity()`
   onto its `<g>`, filter on `visible() && userVisible` since hidden layers are
   `display:none` rather than cleared, and leave out the raw overlays. Jake, 2026-10-24: *"The svg should
   be an export mode only. Only an SVG per canvas for now."* §5.99 has the
   measurements and the decision. A canvas is a LAYER here, so that is 12 files
   from method and no compositing at all — each layer already draws to exactly
   one context, and the one raster layer (`background`, whose whole draw is
   `drawKRegions`) becomes a file that can simply be skipped. What remains is
   deduplicating the height ramp's gradient per face and the inlay's clip per
   pentagon, both now per layer.
8. ~~**Parameterize the canvases.**~~ **BUILT 2026-10-24**, all eight steps of
   §9.10 and all five of Jake's wants: the read side (§9.1), the inventory as
   data (§9.2a), reset to a page's baseline (§9.6), the reticulum slot with its
   `restore` preset (§9.3), attributes read on the container (§9.8), written out
   with a **copy setup** button (§9.8b), session memory with **reset page**
   (§9.4a), and the completeness test over every state method.html can reach
   (§9.8c). What is left is §9.9's named library of setups, which is a feature
   rather than a step. (The `gridAlpha` defect found 2026-10-25 is fixed —
   §10.4.) The state is not a value yet — `PentagridHandle` has
   every setter and no getter but `getView` — so §9.1 is the first commit and
   §9.2's inventory (53 booleans, 8 enums, 10 numbers, γ already exact) is the
   second. The serialized form is **HTML attributes on the container**, not a
   URL: `readCanvasSpec` already reads three of them, the omission rule is what
   HTML already means, and *"method.html built from its own embed"* is the
   completeness test. The reticulum travels as a one-slot stack pulled by a
   `restore` preset.

9. **Page defaults as data.** Jake, 2026-10-25, a wish: *"Perhaps a json file
   with each page's (even 'method' step's)… defaults."* §10 has the plan. The
   flat-to-tree worry dissolves — a step's state is already a flat record, so
   the tree is only an index over flat leaves — but two per-page defaults sit
   outside the inventory: `gridAlpha` (no field, no attribute) and
   `exposeRows` (not readable at all, and a *list* where every field is a
   scalar, which is the difficulty in its true location). And §10.7: what Jake
   is really after is **palettes** — *"thick/thin colors, penta colors"* — which
   is the easy case, since a palette's selection is one enum field and
   everything §9 built then carries it for free. 26 primitives, not 33
   constants: `MIX` is derived from five family colors and Kowalewski's is an
   index into five fills.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 4. Standing rules

### 4.1 Canvas containers

Set 2026-09-06. **Anything with real drawing in it gets a container**, the way
`createPentagrid` does: own your canvases, take a config, hand back a handle. A
page is a container element, a config object and some controls; a second page
wanting the same picture is a config change, not a copy (`grow.html` and
`roof.html` are one container behind a few lines each). DOM-free mathematics
goes in `geometry/`, drawing in `view/`, and the renderer is tested with no page
in sight. Controls and picture share a screen: the bar is sticky, the viewport
is capped so the whole thing fits, and gestures beat sliders for a camera
(right-drag orbits the roof). Written up in MODULES.md.

### 4.2 No animation library

Theatre.js is a tool in search of an application and this is not it. A
continuous parameter is a float and a `render(t)`; the growth pages are exactly
that. The transition worth having is not a mesh morph — each rhomb moves from
`(n/2)·x₀` to `f` by only the bounded wobble, which is the theorem (§5.26).

### 4.3 Nomenclature

| symbol | meaning |
|---|---|
| `ζ_n` | the fundamental n-fold direction / rotation |
| `v_j` | normal vector of family j |
| `γ_j` | **phase** of family j |
| `Γ = (γ_0 … γ_{n−1})` | the **phase vector** |
| `Σγ` | the total; Penrose ⟺ Σγ ∈ ℤ |
| `λ` | gridline spacing, a power of φ: `model.lambda`, the reticulum's generation row (§5.9, built 2026-09-20) |
| `c` | the uniform phase, every γ_j = c |
| `E∥` | "E-parallel": the plane of ℝ⁵ spanned by (cos θⱼ)ⱼ, (sin θⱼ)ⱼ, θⱼ = 2πj/n — where x ↦ (x·vⱼ)ⱼ lands, and where f = ΣKⱼvⱼ projects K back to |
| `E⊥` | "E-perp": the plane spanned by (cos 2θⱼ)ⱼ, (sin 2θⱼ)ⱼ — the same angles doubled, ζ ↦ ζ². With the all-ones line ⟨𝟙⟩ (the index's direction; Σγ is γ's coordinate on it) it makes ℝ⁵ = E∥ ⊕ E⊥ ⊕ ⟨𝟙⟩ |

Replace `ζ_5` with `ζ_7` and nothing in the notation changes — only the
cyclotomic field underneath (at n = 7 there are two perpendicular planes, the
angles doubled and tripled).

γ's three parts do three different things: its E∥ part slides the grid rigidly
and leaves the tiling where it was; its E⊥ part is the only thing that changes
the pattern (wiggle.html's dot, the acceptance region, what deflation acts on);
its 𝟙 part is Σγ, Penrose or not, and the index range.

**The correction that keeps being needed (Jake):** Σγ = 0, 1, 2, 3, 4 are
identical mod 1 — all Penrose, all one LI class. What distinguishes the caps is
`Γ`, the uniform phase `c = k/5`:

    sun    c = 1/5, 4/5      Pe5 at the origin
    star   c = 2/5, 3/5      origin in an St5 gap
    5-fold c = 0             singular; resolves to the deca under a mirror nudge

The mirror `c ↔ 1−c` pairs 1/5 with 4/5 and 2/5 with 3/5 and fixes 0. Never say
"Σγ = 1 is a sun".

**P1 patch names, not P3 vertex figures.** `Pe5` is the sun even though a *star
rhomb group* (5 thick) sits at its center; `St5` is the star even though it holds
five *diamond* groups; the `deca` = the queen = one `Pe3` with two `Pe1`. The
rhomb-group vocabulary (star, boat, diamond) and the patch vocabulary must not be
crossed. **Alan Schoen names the tilings the other way round** — our sun is his
STAR, our star his SUN, our deca his CARTWHEEL (Conway's mirror-symmetric
tiling). Ours stays; his is for reading his pages.

**Vertex keys**: build them from rounded integers with an explicit `r === 0 ? 0
: r`, never `toFixed` — `(-1e-16).toFixed(6)` is `"-0.000000"`. And corner 0 of
a rhomb spans `v_j` to `v_k`, so it is 72° for |Δ| = 1 and **144°** for |Δ| = 2.
Both cost a session each.

### 4.4 The math is diffusing — a standing concern (Jake, 2026-09-10)

Jake: *penrose-mosaic was my source of truth, but it has kind of moved to
wieringa, especially as far as the real is concerned. It's getting diffused, the
math is.* The same mathematics has independent implementations in three
repositories:

| what | where |
|---|---|
| the Wieringa lift | `pentagrid/src/geometry/roof.ts` **and** `wieringa-roof` — derived separately, cross-validated once |
| the cluster definitions | `wieringa-roof`'s `emitRhombs` **and** `pentagrid/src/geometry/clusters.ts` |
| the wheels | `penrose-mosaic/wheels.js` **and** `wieringa-roof/src/geometry.ts` |
| φ and the golden constants | everywhere |

It has already bitten — "one inflation apart" was ambiguous because the projects
count generations differently (§5.21). This file became the hub for
cross-project mathematics, which is either the fix or a fourth place for it to
live. The cheap move, if wanted: an authority **per topic** — the lift to
`wieringa-roof`, the discrete wheels to `penrose-mosaic`, de Bruijn (the
pentagrid, the regularity criterion, γ) to `pentagrid` — so duplicates become
deliberate copies with a named source. Not decided; recorded so the drift is
visible.

### 4.5 What was planned and is now built

The plans themselves are gone from this file; what they left behind:

- **Parameterizing the canvas (2026-09-05).** `geometry/` extracted DOM-free with
  tests importing the real code (which found the scan reading the tiling rect
  instead of the grid rect, and a 5e-9 nudge the 10⁴ denominator could not
  represent); `LayerStack` with declared `visible`/`opacity` predicates and a
  panel generated from the registered layers; `createPentagrid(config)` with a
  `layers` callback; implicit sizing observes the container, `data-width` pins
  it. `index.html`'s linked pair was the exercise that proved it — `setView`
  does not fire `onViewChange`, which is what keeps two instances from looping.
- **The method page reorganized (2026-09-05).** Features stopped being
  step-gated: independent booleans, the pages presets over them. Penrose split
  into tiles / edges / vertices / decor layers, orderable behind the grid;
  registration permanent; settings collapsed (compute beyond the edge, readout
  placement; force regular and vertical-axis symmetry were there until
  2026-09-18 — the first removed as unused once the presets made singularities
  destinations, the second moved to the reticulum).
- **The γ cluster (2026-09-09).** One `GammaSet` owning directions, phases, the
  total, the lock and the guard; the sum generalized and spread evenly on
  change; per-family enable, single line, isolate; the duplicate regularity
  checkbox found and removed. A lesson from the wiring: three of four view edits
  were never written because a patch batch asserted out partway and every test
  called the geometry directly — there are now tests that go through the view.
- **The reticulum (2026-09-11).** Built as a second `GammaControl` over the same
  set, SVG, one chord per family at `frac(γ_j)·SPACING`, labels on the rim,
  wheel-driven; in symmetric mode the total is the knob and the five γ float,
  ghosted, each axis marked at the five all-equal settings for the total's
  phase, (Σγ + k)/5, a notch on any axis stepping among them with every axis
  lit (Jake's spec, third try, 2026-09-21: set Σ to 000 and the marks sit at
  000 … 800, set it to 500 and they slide to 100 … 900). Then floated, resized, given the presets popup and a settings
  popup (vertical-axis symmetry lives there: a fact about the frame, seen on
  the reticulum), a mirror mode beside symmetric (γ_j = γ_{n−j} about γ₀'s
  axis in whichever frame, γ₀ floating to hold Σγ = 1 — the deca's family,
  §5.11), and put on every page; the slider bank kept, folded. §5.16 has what changed in the doing.
- **Singularities (2026-09-12 → 09-15).** Angle-code names, the 2k-gon drawn and
  described, the Penrose catalog decided by arithmetic and offered as presets,
  the superposed rhombs' edges restored, the pseudo-edge toggle, grow routing
  its bands through them.
- **The two caches (2026-09-20).** The regularity scan and the K-region bitmap
  both reran on every draw — and every panel checkbox is a draw — though
  neither depends on anything but γ, the frame, the view and the size. Keyed on
  those, like the rhomb cache; the bitmap's per-pixel loop flattened (no
  arrays, no calls, a 360-entry palette). A draw with nothing changed went from
  84 ms to under 2 (the bitmap was 83 of it; tiles and edges together are 1);
  a pan from ~130 to ~46; split's pagecheck from 27 s to 5.5.
- **Tile styles (2026-09-15 → 09-18).** type, pair, bands (families2), rhomb
  groups, P1 (small rhombs), curves, pentagons (big rhombs), next-gen (the
  deflation), kites & darts (P2); isogloss, Wieringa height shading with ramp, bold edges,
  arcs, AR arrows; opacity; ribbons with OR semantics.

---

### 4.6 Multigrid — de Bruijn for any n (2026-09-21)

Jake: *I'd like to start on n-fold de Bruijn. We have a nice example of 7-fold
started in grow. Let's start with a multigrid page with a multi reticulum.*

`multigrid.html`: the method view with n chosen on the page, 4 to 12, the
instance rebuilt on a change (n is fixed at construction — the γ set, the
directions, the palette come from it). The reticulum was already a 2n-gon
(its rim is the axes and their opposites); its label radii now follow the
rim, and it floats on grow7 too, which closes the old open item.

**Even n takes the half turn.** `makeDirections` spaces odd n at 2π/n round a
full turn as before and even n at π/n round a half, since a full turn would
make family j + n/2 the same lines as family j and no crossings between them.
Checked for 4, 6, 8, 12: no parallel pair, the frame still tight (Σvvᵀ =
n/2·I, so the registration gain is n/2 as ever), floor(n/2) rhomb shapes with
class min(k−j, n−(k−j)) in both spacings. What even n loses is Σvⱼ = 0, so
the index arguments built on it — four levels at an integer total — are
pentagrid facts and are stated as such on the page. The page opens on the
uniform offset: 1/n for odd n (global n-fold, Lutfalla Thm 1.2), ½ for even
(2n-fold, Thm 1.1).

**Gated off the pentagrid**: the Penrose dressings (rhomb groups, P1, curves,
next-gen, kites), the arrows, and the presets catalog are n = 5 facts and are
not offered at any other n; what remains — thick/thin, families, bands, arcs,
isogloss, shading, the index, the hover trio, ribbons — is the geometry.
Tested: n = 8 builds and draws, the dropdown offers the general three, eight
family controls, no arrows.

**The instrument's units follow n** (Jake: *use mod 1400 — n·200 — for the
gammas and the division into nths*). A turn is 200n units — 1000 at five, the
thousandths the readouts always showed, so the pentagrid is untouched; 1400
at seven — the nths sit at 200k and read round, a plain notch is 100 units
(half an nth; the tenth at five), a modifier gives one unit, the live axis's
marks and the Σ strip's graduations are the nths. λ and the generation row
are the pentagrid's only: φ is ℤ[ζ₅]'s unit and the deflation is its; what
the scale is at seven is not known yet.

**Not yet**: what a "Penrose" setting means at other n (Lutfalla's P_n(1/n)
and P_n(½)), the exact singularity criterion (n = 5 only; the meter says
*unproved* where nothing covers the case), deflation at other n (the shift
map is ℤ[ζ₅]'s), and the 2k-gons (`resolve.ts` is written for five).

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 5. The record

Newest first. Each entry is dated to the session that found it. (The
numbering counts down from 5.0 for anything found after it: §5.-1 is newer
than §5.0, not older.)

### 5.-1 The spokes, and the musical sequence they carry (Jake, 2026-10-17)

Jake: *"The spokes are those thin and thick hexagons arranged in a fibinacci
(musical) sequence. Their configurations varies intimately with that of the
decagon. SLLSLLSLSLLSLSL… They actually pass through the decagon."* And then
the claim: *"there are not just valid penrose tilings in the decagon paths (10
of those) but a couple of paths where two skewbs (thin and thick) remain. when
this happens, one of the spokes continues the musical sequence."*

**Both halves hold, and the second is sharper than it sounds.**
`tools/spokes.mjs` prints it, `tools/spokes.test.mjs` asserts it.

**A spoke is a line of hexagons, and there are five of them.** At Γ = 0 a reach
of 26 holds 390 three-folds and one five-fold and no four-fold, which is
§5.12's catalog. The three-folds of a given triple are **exactly collinear**,
to 1e-15 — one line per triple — and the ten lines fall into **five
directions, two triples each**. Every one of those pairs is one K113 and one
K122: a thin skewb and a thick sharing a spoke. Which is §5.12's couples read
geometrically rather than arithmetically. All five lines pass through the
origin, so every spoke passes through the decagon, as Jake says.

**The sequence is in the labels, not the lengths.** Each triple alone is
periodic along its spoke, spacing g, and the two triples on one line have
spacings g and φg. Their union therefore takes **48 distinct gap values** —
two incommensurate progressions interleaved — so the musical sequence is not
in the distances. It is in **which** hexagon comes next, thin or thick. Read
thin as S and thick as L that is SLSSLSSLSLSS…, whose complement is
LSLLSLLSLSLL… — and Jake's SLLSLLSLSLLSLSL is that from its second letter,
character for character.

**The decagon is a defect in it, and the defect is measurable.** Each triple's
own spacing is g everywhere except at the origin, where it is **2g**: the slot
that spoke's hexagon would occupy is taken by the five-fold instead. Exactly
one double gap per spoke, always at the decagon. So the merged word is not
quite Sturmian, and the way it fails says how badly: its factor complexity
runs 2 3 4 5 6 7 8 then **10 12 14 16**, departing from n + 1 at n = 8, which
is the signature of a single missing letter.

**And at a wall it heals — which is Jake's claim, proved.** Take ε = (0, 0, 0,
t, −t): the sum is held so the patch stays Penrose, and §5.12's rule — γ_L
integral and γ_P + γ_Q integral — keeps the triple 012 concurrent and *forces*
its partner 134 along with it. Measured at t = 0.013:

- exactly **two** triples survive, 012 and 134 — one K113 and one K122, a thin
  skewb and a thick, which is what "two skewbs remain" means
- they are the two triples of **one spoke**, the 72° line
- the other eight spokes are gone entirely, and so is the decagon
- each of the two gains **exactly one** hexagon, in the slot the decagon had
- and the word becomes Sturmian: complexity exactly **n + 1** for every n
  tested, and a genuine **factor of the Fibonacci word**
- with the two signs of t giving the two central orderings, SL and LS

So the decagon is the one place the musical sequence is interrupted, and a
wall of the jiggle is where a couple steps in to complete it. The ten
cartwheel readings (§5.0's correction) are the chambers of that same sphere;
the walls between them are these. A chamber resolves everything and has no
spokes at all.

**What this does not yet say** is the thing the Ammann work would: whether the
spoke's musical sequence and the Ammann bars' are the *same* sequence — same
slope, same window, one figure seen two ways — or two Fibonacci chains that
happen to share a ratio. §7.4's closed form makes that testable and it is not
done.

### 5.-1a Every reading is wrong at the border, and why (Jake, 2026-10-17)

Jake, looking at the roof at Γ = 0: *"Every reading is wrong, not legal
penrose — P(0). All reading showing identically oriented tiles at border
between big purple and pink. The bands at the border should not fit on a line
segment."*

Right, at every position of the slider. The invariant is Socolar's: in the
dual of a pentagrid two **adjacent cells can never have both the same shape
and the same orientation**, and a rhomb's (j, k) is exactly shape and
orientation, so the test is that no edge is shared by two rhombs of equal
(j, k). `tools/border.mjs` runs it, `tools/border.test.mjs` holds it.

- **The unresolved patch is clean.** 412 rhombs, 634 shared edges, zero
  same-(j, k) adjacencies. The tiling is not where the trouble is.
- **A reading on its own is clean.** Inside one 2k-gon every face carries its
  own generator pair, so a violation can only happen at a **border** — which
  is exactly where Jake saw it, between the big purple decagon and a pink
  hexagon. They sit 2.5045 apart and their outlines touch.
- **Every slider position leaves exactly two.** Zero of ten are clean.
- **And it is not forced.** For each of the decagon's ten readings, every
  neighboring hexagon has one of its two readings that avoids the clash.
  Zero hexagons stuck, at all ten positions.

So the readings are not wrong — **the choice is missing**. One slider drives
every solid, wrapped against each one's own count: the decagon takes N mod 10
and a hexagon N mod 2, and nothing couples them. The hexagons are never asked
to agree with the decagon, and at two places they do not. The fix is to
**choose rather than wrap**, and since a clean choice always exists, choosing
can always succeed.

**Rewritten 2026-10-19, and the first version was wrong in a way worth
keeping on the record.** It walked the sites largest-first and gave each the
first reading that clashed with nothing already placed. That satisfied
Socolar's adjacency rule — zero clashes, measured, at every position — and
still produced tilings Jake could see were wrong: *"still seeing
mismatch/discontinuity between thick and thin skewbs... it looks upside down.
A wrong superposition. Consistently wrong."*

He was right and the rule was too weak to catch it. **A resolution of a
singular pentagrid is not a free choice per polygon.** It is one perturbation
of the five families, ε, and every concurrency is resolved by the relative
signs of the εⱼ that meet there. Fifty-odd hexagons do not make fifty-odd
independent decisions; they all read the same five numbers. A greedy walk can
satisfy every pairwise constraint and still describe no perturbation at all —
which is precisely a tiling that is locally legal everywhere and globally
impossible.

So `cascade` now enumerates the nudges and keeps the ones that resolve EVERY
site. Measured at Γ = 0 with 39 sites: of the **50** vectors in {−1,0,1}⁵ with
Σε = 0, exactly **10** resolve everything, and they are precisely the
decagon's ten Penrose readings' own nudges. The decagon still drives, as Jake
said — but now because it genuinely parametrizes the whole patch rather than
because it is visited first. `zonohedron.readingOf` was already there and is
what each site reads its own answer from.

And the other **40** are the walls: each leaves some singularity standing,
which is §5.-1's couple of surviving skewbs and the spoke that completes its
musical sequence. The two halves of this section turn out to be the same
enumeration seen twice.

The greedy walk survives as the fallback for a patch no single nudge resolves,
and reports through `clashes` rather than pretending.

#### 5.-1b The census of the 50 (2026-10-19) — `tools/nudges.mjs`

Jake: *"You still count 62 permutation. We know there are only 10 which
express penrose tiles. There are many others, 20 I believe, that leave a
single wall of singularites which passes through the decagon leaving four
penrose tiles and two skewbs."* Both counts hold, and **20 is the sharper
one** — it names a property of the nudge, where 40 only counts vectors.

**Parity splits the 50 in half before anything geometric happens.** A vector
in {−1,0,1}⁵ with Σε = 0 moves an even number of lines: three ±1's cannot sum
to zero. So every nudge moves two lines or four, and there are 20 of the first
kind (one up, one down, over the 5·4 ordered pairs) and 30 of the second.

| lines moved | resolve everything | leave a wall |
|---|---|---|
| 2 | **0** | **20** |
| 4 | **10** | 20 |

**Not one minimal nudge resolves the decagon.** That is Jake's 20, and it is
the phason flip he named: *"this occurs when a grid intersection crosses a
gridline. It is the point of crossing."* The smallest move that holds Σγ is
exactly the move that cannot pull five concurrent lines into general position —
it only separates the pair it moves, and the three it leaves alone stay
concurrent. The ten whole resolutions all move four.

**A wall leaves K113 + K122** — one thin skewb and one thick — and nothing
else: measured, exactly two surviving concurrencies, both 3-fold. Two skewbs
are 3 + 3 of the decagon's C(5,2) = 10 rhombs, so **four are placed as
ordinary Penrose tiles**, which is Jake's *"four penrose tiles and two
skewbs"* exactly.

**There are 5 walls, one per spoke direction** — 012/134, 013/234, 014/023,
024/123, 034/124, the same pairs §5.-1 found along the spokes — each reached
by 8 of the 40 wall nudges, 4 of them minimal. The 8 give 8 distinct tilings,
so the 50 nudges are 50 distinct states: 10 whole and 40 walled. Nothing is
over-counted and nothing coincides.

**And the 50 factor, which is the control's structure (Jake, 2026-10-22).**
*"The exceptional singularity has 5 modes/directions. Entering, it encounters
two neker scubes/skewbs. It can take the thin-thick thick-thin direction. and
of that, the top or the bottom (or unresolved both)... So a stepper with 5
values, a boolean with short long, long short, and finally a three state
stepper for the two paths and singularity."* All three axes are real, and
measured the product is exact — `factor` and `catalog` in `tools/nudges.mjs`:

| axis | sense | branch |
|---|---|---|
| a family j, 0–4 | the ±ε involution | `whole` + four wall positions |
| 5 | 2 | 5 |

**axis** means the same thing in both branches. A whole resolution on j is the
one that moves every line *but* j. A wall on j leaves family j's own gridline
standing: its two surviving triples share exactly j, and their spoke is 90°
off v_j — which is to say the spoke *is* that gridline. Jake's *"single wall of
singularities which passes through the decagon"* is literally a gridline of the
pentagrid that never got pulled apart.

**sense** is one bit, and ε and −ε always differ in it. Each branch reads it
its own way: upper against lower surface for a whole resolution, thin-then-
thick against thick-then-thin along the spoke for a wall. So it must not be
spent twice — Jake's boolean and the `top`/`bottom` of his third stepper are
the same knob, which is the one correction to his sketch.

**branch** is therefore 5-valued, not 3. The two skewbs slide along the spoke
as the nudge grows, and where they stop is a state of the grid rather than a
way of drawing it:

| branch | lines moved | the two skewbs |
|---|---|---|
| `whole` | 4 | neither survives |
| `S at center` | 2 | thin on the decagon's center, thick stepped off |
| `L at center` | 2 | thick on the center, thin stepped off |
| `same side` | 4 | both off, same side |
| `straddling` | 4 | both off, opposite sides |

The two centered branches are exactly the 20 minimal nudges — the phason flips
— so the branch control also *is* the flip control. Every one of the 50 cells
of 5 × 2 × 5 is occupied exactly once.

#### 5.-1c The control, as Jake reads it (2026-10-22) — `geometry/walls.ts`

*"The exceptional singularity has 5 modes/directions. Entering, it encounters
two neker scubes/skewbs. It can take the thin-thick thick-thin direction. and
of that, the top or the bottom (or unresolved both)... 5 anti gridlines. two
configs (call it direction) on each and high/low/both for paths."* And: *"I
don't see that many."*

He was right about that too, and §5.-1b's five-valued branch was the wrong
object for a control. **A wall completes to exactly two readings and both are
Penrose** — measured over every secondary nudge — and which two depends only
on (axis, sense). Where the two skewbs came to rest along the spoke does not
change the tiling, only their placement. So the control is his:

| knob | values | what it is |
|---|---|---|
| `axis` | 5 | the anti-gridline: family j, whose line is the wall |
| `direction` | ±1 | the ±ε involution: thin→thick or thick→thin |
| `paths` | high / low / both | the wall's two completions, or the wall |

**5 × 2 × 2 reaches all ten Penrose readings, each exactly twice** — once from
each of the two walls it sits between. Measured: every reading 12–21 turns up
with multiplicity 2 and nothing else turns up at all. `high` and `low` are
ordered by `surfaceHeight`, the total popcount of the reading's base masks,
which is literally how high the monotone surface stands — so they are the top
and the bottom of Jake's sentence and not an arbitrary labeling.

**And `both` is now the 4 + 2 picture, not the 62-fold stack.** `readingOf` is
all-or-nothing, so a standing site used to fall back to the full superposition
over its pool. `zonohedron.partialOf` settles it cell by cell: at a wall
through the decagon **four of the ten cells settle and six stay stacked, and
the six are exactly the two standing skewbs' own cells** — a cell belongs to a
skewb when both its families do. So the wall draws four ordinary Penrose tiles
and two Necker skewbs, which is what Jake asked for in the first place.

**And `both` is exactly the union of `high` and `low`.** Jake: *"both is
mistaken about the decagon. The rhombs inside the decagon that are unchanged
with high and low should also be unchanged for both."* The four settled cells
were right and were drawn; what contradicted them was the superposition beside
them, which ran each open cell over every reachable reading — including the
eight whose settled cells disagree with this wall. Those are states the grid
cannot be in while standing here. Filtered to the readings that agree with what
the wall settled, what survives is precisely its two completions, so the whole
picture is: everything high and low agree on, held, and the two skewbs showing
both of their states. Measured at Γ = 0 on axis 0 — 250 faces each, 202 in
common, 250 + 250 − 202 = **298** at `both`, and the same identity on all five
axes.

The branch of §5.-1b is still the truth about the state space and still what
`nudgeStates` returns; it is simply not a control. `wallView` picks the minimal
(phason) representative of each cell, so stepping `high` → `low` across a wall
holds everything but the two skewbs — which is what makes it a flip and not a
jump.

**Everything in `walls.ts` is memoized on the direction set**, keyed by the
`directions` array itself rather than by a string built from its coordinates —
the string cost more than the lookup it guarded. 30 cold `wallView`s went from
6044 ms to 115 ms, almost all of it `completions` rebuilding the decagon's
zonogon per call. And `wholeZono` refuses above `ENUMERATE_UPTO`: asking for the
whole zonogon of a heptagrid means walking a 14-gon's flip graph, so the
heptagrid page falls back to the cascade's own search.

(`tools/pagecheck.mjs` on roof takes about 80 seconds, and always did: it clicks
every button six times, **deflate** among them, and each deflation makes the
patch φ² denser. Measured identical before and after this change — 172/319/758/
1856 ms against 164/344/753/1890. Running three pagechecks at once is what makes
it look like a hang.)

**Which is why 62 must leave the readout.** 62 is the zonogon's
combinatorics — every rhombic tiling of a regular decagon, found by flips —
and the grid reaches ten of them. The control's `n/62` was an index into a
list, not a position in a state space, and it came from `cascade` building its
`pools` from `z.readings` instead of `z.penrose`. The state space is the
nudges: **50 positions, 10 whole and 40 walled**, with the wall ones carrying
a name (which wall, how far it moved) that an index never could.

**The original note.** Jake settled it: *"My understanding is that the
decagon combinations drive the reading. As you go through the combinations,
ensure that connected pentagons agree."* (And the wiggling he could see while
scrolling the readings was the absence of exactly that — each solid wrapping
the same number against its own count, so the hexagons flipped with its
parity.)

`geometry/cascade.ts` does it. The sites are visited **biggest first and then
outward** — the decagon takes the control's value, so it drives; every other
site takes the first reading in its own pool that clashes with nothing already
placed, starting from the control's value so the picture still moves when the
slider does. A `(pair, edge)` index makes each check a lookup rather than a
sweep. Greedy, no backtracking, and it reports what it achieved rather than
assuming: `clashes` is in the result.

Measured on the sun's singular patch, 55 sites — one decagon and 54 hexagons —
at all ten positions: **zero clashes**, with only **two** of the 54 hexagons
ever overruled. So the wrap was nearly right and wrong in exactly two places,
which is why the picture looked almost correct.

The view caches the plan on γ and the control's value, since a draw asks for
it once per solid and the answer does not change between them.

**And then the tiles themselves** (Jake, same day): *"While doing reading,
color the penrose legal tiles, but dress them transparently, e.g. if
kowalewski on put transparent color down, put transparent kite down. There
should be no off penrose tiles."*

So a 2k-gon is no longer empty. The C(k,2) rhombs superposed on a concurrency
**are** the faces of its zonogon, one per pair, so a reading does not invent
tiles — it says where the ones already there go. `faceSeats` returns the base
corner of each by family pair, and `world` uses a rhomb's seat in place of its
own base corner. Nothing else about the rhomb changes: same shape, same
families, same K-tuples, so **every dressing works on it unchanged** and the
index it is placed by is still its own. `tileLocal` keeps using the rhomb's
own vertices, so a dressing computed in the old position maps to the right
(a, b) and lands in the new one.

Drawn at 0.42, and the dressings compose with that rather than replacing it —
they set `globalAlpha` themselves for the half-strength readings, so the
seated factor multiplies in. The solid standing over them is the thing being
read and a full-strength tiling underneath competes with it.

Measured: the seated rhombs fill their 2k-gon's outline to a relative error of
**9e-16** — no gap and no overlap, which is what makes them a tiling rather
than a decoration. A stack with no reading to seat it is still drawn as
nothing: there is no honest position for it.

**The seat has to carry the INDEX too**, and the first version did not. Jake:
*"scrolling through reading looks fine from straight on, but at angle rhombs
do not have correct location."* Exactly the symptom of a right (x, y) and a
wrong z: a corner stands at RISE·(index + popcount), and a rhomb seated at a
mask its own K-tuple did not predict is in the right place in the plane and
the wrong place in height — invisible looking straight down and wrong from
every angle. `faceSeats` now returns `{ at, index }` with the index being
anchor + popcount of the mask, and `world` takes the height from the seat.
The index LAYER reads the same seats, so a mark sits on the corner it marks
and says the number that corner really has.

A consequence worth having: **a resolved decagon has no ghost center.** The
0-and-5 vertex of §5.8 exists only while the singularity is unresolved; seat
the tiles and there is a real corner there with a real index, and the whole
patch reads 1..4.

Also from that pass: a `resolve` switch, since there was no way to turn the
reading off and see the unresolved picture again; the 2k-gon wash dropped to
0.12 and 0.10 so the decorations under it read; the seated tiles to 0.22; and
the solid's own face outlines now answer to the edge control like everything
else.

This is also the answer to the earlier *"when going through readings, find
illegal ones"*: all 62 readings of the decagon are legal tilings of the
decagon (measured — every interior edge shared by exactly two faces, every rim
2k, at k = 3, 4 and 5), and the illegality is in how they are combined, not in
the readings themselves.

### 5.0 The singularities are golden zonohedra, standing up on the roof (2026-09-24)

Jake: *I believe the 3 line singularities are a Necker cube type golden
rhombic hexahedra. The 4 line is a golden rhombic tesseract, and the unique 5,
some five dimensional array of rhombs. Plan how to represent them, if this
hypothesis makes sense.*

**It makes sense, and it is sharper than that.** §5.12 already had the flat
half: where k lines meet, the surrounding regions are the 2^k corners of a
k-cube and f projects it into the plane — the 2k-gon is its shadow, the
C(k,2) rhombs its 2-faces, the rhombic tilings its monotone surfaces. What
the roof adds is the missing dimension. Each vertex goes to z = RISE·ΣK, and
ΣK counts the chosen generators, so the k-cube's own main diagonal becomes the
vertical: **K ↦ Σ Kⱼ Eⱼ with Eⱼ = vⱼ + ½ẑ embeds the k-cube in the roof's
3-space as a zonohedron**, with no projection about it. Measured, all three at
once:

| k | regions (2^k) | in the plane | corners of the solid | faces | the solid |
|---|---|---|---|---|---|
| 3 | 8 | 8 | 8 | 6 | a **golden rhombohedron** |
| 4 | 16 | 16 | 14 | 12 | **Bilinski's rhombic dodecahedron** |
| 5 | **32** | **31** | **22** | 20 | the **rhombic icosahedron** |

The two point counts are different things and the difference is the second
surprise. All 2^k regions land on distinct points of the roof, but not all of
them are corners: for k=4 two fall strictly inside, for k=5 ten do. The ten
are exactly the K that pick two *non-adjacent* directions and their
complements — 10100, 10010, 01010, 01001, 00101 and 11010, 10110, 10101,
01101, 01011, five of index 2 and five of index 3. A region can be interior to
its own singularity.

Every edge is √5/2 and every face has diagonal ratio exactly φ — the roof's
own golden rhombus, the one the whole surface is paved with. So a singularity
is not a defect in the roof; it is a piece of the roof's own solid geometry
that the plane had been flattening.

**The two hexagons are the two rhombohedra** — and not the way round one would
guess. |det(Eₐ, E_b, E_c)| over the ten triples gives two volumes, **0.657164**
and **1.063314**, in ratio exactly **φ**, which is the ratio of the oblate to
the prolate golden rhombohedron. The corner angles decide which is which. A
generator may be replaced by its negative, turning an angle θ into 180 − θ, so
normalize the three angles at the three-fold corner to agree:

    012   63.435  63.435  116.565   →  flip E₁  →  116.565 ×3   obtuse, OBLATE
    013   63.435 116.565  116.565   →  flip E₃  →   63.435 ×3   acute,  PROLATE

The split is five and five, and it is the K122/K113 split exactly:

    K122, thick hexagon (2 thick + 1 thin)   012 014 034 123 234   OBLATE  (vol 0.657)
    K113, thin hexagon  (1 thick + 2 thin)   013 023 024 124 134   ACUTE   (vol 1.063)

Jake guessed acute and oblate respectively; it is the other way round, and the
volumes agree with the angles — the oblate is the smaller. So "the hexagons
are not superposable" is the statement that the two golden rhombohedra are
different solids, and each couple is one of each.

**And the roof pulls apart what the plane collapsed.** The decagon's center is
the one point with index both 0 and 5 (§5.8), because Σvⱼ = 0 makes f(∅) =
f(𝟙). On the roof those are the icosahedron's two opposite poles, 5·½ apart in
z: 32 corners in space against 31 in the plane. The ghost vertex that can
never be realised is the solid's far pole, and it looked degenerate only
because we were looking at the shadow.

**Is the surface a triacontahedron?** No — twenty faces, not thirty. But it is
a triacontahedron one zone short, and the missing zone is named. Add a sixth
generator **E₅ = (0, 0, √5/2)**, the pure vertical, and the zonohedron of the
six is exactly the **rhombic triacontahedron**: 30 golden faces, 32 corners,
dissecting into 20 rhombohedra, 10 oblate and 10 acute — twice the icosahedron
in each count. The six are then the six five-fold axes of an icosahedron:
every pair of them meets at |cos| = 1/√5, the icosahedral angle, measured
across all fifteen pairs. Which is to say the roof's five generators already
sit in the icosahedral cone; the vertical is the axis they are cast around.

The pentagrid can never supply that sixth zone, and the reason is exactly why
the roof and not the plane. A zone is a family of parallel grid lines; this
one would need plane normal **0** — a family whose lines have no direction,
which the plane cannot hold. Adding it is the step from Penrose's 5→2 to the
icosahedral 6→3, and it is the same solid the roof project keeps meeting from
the other side, where the face normals of a complete cap meet at a
triacontahedron's center. The singularity is the RT's lower half, missing the
zone that would close it.

**How to represent it — the plan.** On `roof.html`, beside the 2k-gons switch:

1. **Draw the solid, not the outline.** Where `resolve.ts` reports a
   concurrency, build its zonohedron from the k lifted generators and hand its
   faces to the painter the roof already uses — they are golden rhombi of the
   same edge, so they shade and depth-sort with everything else and need no new
   machinery. The 2k-gon outline stays as the flat case.
2. **Grow it like the rest.** The growth parameter already carries a tile from
   its crossing to its place; a zonohedron can open from that same point, which
   is the same animation one dimension up and makes the superposition legible —
   the C(k,2) rhombs separating into the faces of a solid.
3. **Necker is the control.** A monotone surface of the zonohedron is a
   rhombic tiling of the 2k-gon, and the readings are the surfaces. A surface
   is a **down-set of the C(k,3) rhombohedral cells** — which cells lie below
   it — subject to the consistency condition on every four generators; that is
   the higher Bruhat order B(k,2):

   | 2k-gon | cells | rhombs | readings | **on a Penrose grid** |
   |---|---|---|---|---|
   | hexagon | 1 | 3 | 2 | **2** |
   | octagon | 4 | 6 | 8 | — (no octagon is Penrose, §5.12) |
   | decagon | 10 | 10 | 62 | **10** |

   The 62 were found geometrically, not from the algebra: start at the
   zonohedron's true lower surface and walk every legal hexagon flip, where a
   flip is legal only when a cell's whole cap is exposed. Every state is a
   tiling by construction and the walk closes at 62. (An area check is no check
   at all here — the ten rhombs have the same ten areas wherever they sit.)

   **But 62 is not the object, and the right number is ten.** See the
   correction below.

**Correction, 2026-10-08 (Jake).** *"Necker is the control. This is all
nonsense. Yes there are 62 paths, but it's irrelevant. The top and bottom
surfaces of the Necker penteract (G20) have only 10 paths — rotations of the
CARTWHEEL. That is why lim as Σγ → 0 is 10 cartwheels. The 10 lines of Necker
cubes have two states, but the state of the Necker penteract determines them
all."*

Right, and the measurement is sharper than the first draft of this entry. What
was removed from above: a stepper over the 62, a table of one family's (k−1)!
routes through the 2k-gon, and a plan to open the page on an extreme surface
and walk its five Necker pairs. All real counts; none of them the object.

The object is the orbit. `zonohedronOf([0,1,2,3,4]).penrose` is ten readings,
12 through 21 of the enumeration, and measured:

- **They are exactly one orbit under the decagon's symmetry.** Rotating any of
  them by 36° (relabel family j as j+1) gives another of the ten, and the
  closure of the set under rotation is the set. Orbit of ten in a group of
  twenty, so each has a two-fold stabilizer. One configuration in its ten
  placements, which is Jake's cartwheel.
- **They are exactly the ten readings of flip degree 4.** The 62 fall 50 at
  degree 3, 10 at degree 4, 2 at degree 5 — and the ten of degree 4 are the ten
  the Penrose condition admits, the same set arrived at two ways.
- **No flip joins two of them.** Of the 40 flips available from the ten, zero
  land inside the orbit. They are related by rotation and by nothing else, so
  the control is a ROTATION and not a walk of phason flips. That is the whole
  of Jake's correction in one number.
- **The two surfaces of degree 5 are readings 0 and 6 — and neither is
  Penrose-reachable.** All ten of the orbit sit at flip distance exactly 5 from
  the lower surface. So the earlier plan, to open on the extreme surface and
  step its five pairs, was a control over a figure the grid cannot make at
  Σγ ∈ ℤ. (The first draft also called the second degree-5 reading "the last";
  it is reading 6. The enumeration is ordered by least disturbance of the
  lines, not by rank.)

**And the solids are the k-cubes, by their own names.** Jake: *"No, it is a
golden rhombic icosahedron. The outside of a penteract, rather oblate. Just
like the octagon is a rhombic dodecahedron, a tesseract on the inside. Thus the
hexes are cubes."* Which is the table above read as what it is: the hexagon's
solid is a **cube** (skewed to a golden rhombohedron), the octagon's a
**tesseract** seen from outside, the decagon's a **penteract** — and a penteract
has ten square 2-faces per... ten cells, which are the ten Necker cubes. Each
cell has two states; the penteract's state fixes all ten at once, which is why
a completed reading leaves no hexagon ambiguous even though a hexagon on its
own alternates between two.

**The exceptional singularity, and why it is exceptional.** Jake: *"It only
occurs on penrose, LI 0, not LI 1/2. Octagon/Tesseract only occur in
non-penrose."* Both halves hold, and §5.12 proves the second: Σvⱼ = 0 makes the
fifth family pass through any 4-fold exactly when Σγ ∈ ℤ, so Penrose swallows
every octagon into a decagon and the tesseract is a non-Penrose object only.
The first half is the catalog read the same way: a decagon needs every γⱼ
integral, and since only γⱼ mod 1 matters that is γ ≡ 0 — the one phase vector
that is its own class. Σ(γⱼ mod 1) is the class invariant, 0 for that vector
alone and 1 or 2 for every non-singular Penrose patch, so no LI 1 or LI 2
tiling has a decagon anywhere. It is not rare. It is one point.

**The ten rhombs inside the decagon are resolved** (open item, closed):
rotating cartwheels. The ten orientations the item asked about are the ten
placements of the one reading, which is the orbit above.

**The deca preset.** Jake: *"The deca moves a thousandth off. Is the
implementation of the CARTWHEEL/deca limit. Somewhere, a thousand tiles away,
it's wrong. But within our patch, it's a CARTWHEEL with its bow ties."* Which
is what the asterisk on the preset is for.

4. **The fifth case earns its own note**: at Γ = 0 the icosahedron stands at
   the origin with its poles on the vertical axis, and the flat page's ghost
   center is its top. That is the one place the roof explains something the
   plane cannot.

**Built, 2026-09-24.** `geometry/zonohedron.ts` holds the solid and its
readings; roof.html carries **solids**, **reading**, **flip** and **pair**
beside a new **2k-gons** switch. Positions are carried as generator MASKS
rather than points — a corner is the subset of generators summed to reach it —
so its height is RISE·(index + popcount) exactly, with no floating-point
identification of vertices anywhere, and the solid grows out of its crossing by
the same law the tiles use. Reading 0 is always the lower surface, and both
steppers wrap against each singularity's own count, so the one control drives a
hexagon and a decagon at once.

One thing had to be learned the hard way. The solid is anchored to the polygon
`resolve.ts` already draws, and the obvious anchor — the outline corner of
least index — is **wrong at k = 5**: the five directions sum to zero, so mask 0
is not a corner of the decagon at all but its center, sharing its shadow with
mask 31. That is the ghost of §5.8 turning up as a placement bug, and it put
the whole solid half a decagon out of position until the anchor was derived
instead: across one singularity each K_j takes exactly two values, so a
corner's mask is K minus the componentwise minimum, which fixes origin and
index together. A test now checks every corner's height against the K-tuple the
tiling gives it.

**And the readings are counted the way Jake counts them (same day).** He
looked at the built control, said he could not see a real difference, and
proposed the enumeration: "each gridline moved up and down a tiny amount so
there are no singularities and count that as a route." That is the right
enumeration and the control now uses it. Nudge the k lines apart, every pair
crosses at a point of its own, and the rhomb there sits at the corner its
crossing reads off — nothing assumed, the tiling measured off the perturbed
grid.

Then he pushed back on the criterion — "maybe that's not a valid criteria, I
think all the faces of the n-skewb-topes are in play" — and he was right twice
over. Measured:

| | hexagon | octagon | decagon |
|---|---|---|---|
| one equal step each way | 2 | 8 | 32 |
| a line allowed to stay put | 2 | 8 | 42 |
| one line moved twice as far | 2 | 8 | **62** |
| readings in total | 2 | 8 | 62 |

So **every** reading is a real configuration of the lines; none is an
abstraction over the grid. The equal single step was a restriction of mine, not
a fact about the tiling, and it was restrictive in two ways at once — it forced
every line to move, and forced the moves to be the same size. Two steps either
way reaches all 62 at k ≤ 5, which is what `NUDGE_REACH` is set to, and the
readings are now ordered by least disturbance so the readout can name the
configuration that makes each one.

And the faces: a reading is not a half of the solid's boundary but a surface
cutting its interior, so each of the C(k,2) face directions turns up at **all**
2^(k−2) of its positions — 6, 24, 80 distinct rhombs against the 6, 12, 20 on
the hull. Every face of the dissection is in play, exactly as he said.

**The vertex mark is one switch (2026-09-24).** On method, split and the rest
the Tile vertex row was a three-way dropdown — a red dot, ❶ white on black, ①
black on white — plus a separate "index" checkbox that wrote every corner's
index on the tile face, four times per tile. Jake cut both: the black circles
go, and the per-tile function goes. What is left is one **index** switch, white
circles with the number, once per vertex however many tiles meet there. The
digit is the encoding and a second one in the fill only competed with it. The
switch also turns the vertex hover on, so pointing at a circle outlines the
K-region that made it — which was already built and had nothing to point at.

And the 2k-gons split their color: **hexagons pink, octagon and decagon
purple**.

**The ten rhombs inside the decagon (2026-09-24).** Jake: "I am interested in
the decagon and the pattern of rhombi inside the decagon. All nearby non
singularities should not be affected… The secret is jiggle the tiling without
disturbing the actual fixed rhombs in the region." The jiggle is free to be as
small as one likes, because **the pattern depends only on the ratios of the
five displacements, not their size** — scale-invariant, tested. So nothing
outside the decagon ever moves: every other crossing keeps its tile.

That makes the space of jiggles projective, and worth picturing. Displacing all
five lines by eⱼ = t·vⱼ only slides the concurrency sideways, which kills two
dimensions, and scale kills a third — leaving a **sphere**. On it each of the
ten triples draws a great circle where that triple stays concurrent. The
chambers are the patterns, and there are 62 of them; the circles are the
jiggles that leave a **hexagon** standing inside the decagon; the circles'
crossings leave an **octagon**, or two hexagons. All four turn up in the
census, which answers "sometimes an octagon or hexagon within the target
decagon" — they are the walls of the arrangement, not curiosities.

Up to the decagon's own symmetry — D10, order **20**, since a line has no sign
and a turn of 36° carries the five directions to themselves — the 62 patterns
are **six**:

| orbit | size | turn | mirror | flips | Penrose |
|---|---|---|---|---|---|
| A | 2 | 5-fold | yes | 5 | — |
| B | 10 | none | yes | 3 | — |
| C | 10 | none | yes | 4 | **yes** |
| D | 10 | none | yes | 3 | — |
| E | 10 | none | yes | 3 | — |
| F | 20 | none | **no** | 3 | — |

Jake guessed they would all be mirror symmetric. Most are: **42 of 62**, but
twenty are not, and the chiral ones are exactly one orbit — the only orbit of
twenty, the only pattern with no symmetry at all. A is the star and the
anti-star, the only two readings with a turn of their own and the only two with
five flips.

And his last claim is exactly right. **Holding the sum — staying Penrose —
reaches precisely ten readings, and they are exactly orbit C**: one pattern in
its ten placements, mirror-symmetric, four flips. That is the deca seed, and
"always a rotation of the deca seed" is a theorem rather than an impression.
Jake's name for it, 2026-10-08, is the **cartwheel**, and §5.0's correction adds
the fact that finishes the argument: not one of the 40 flips available from the
ten lands inside the orbit, so rotation is the only thing relating them.
Off Penrose all 62 appear, six patterns instead of one — the variety he
remembered. Σγ = 0 is one more great circle on that sphere, and it passes
through ten chambers, all the same shape.

`tools/decagon-stats.mjs` prints the census; `tools/decagon.test.mjs` asserts
it. **Built the same day**: `zonohedron.penrose` carries the readings with a
sum-zero configuration, and roof.html's **stay Penrose** switch (on by default)
holds the reading control to them. It costs a hexagon and an octagon nothing —
every reading of theirs already has one, so the switch bites only where it
should, on the decagon, cutting 62 to 10. Off it the other 52 come back, which
is worth seeing and is honestly labeled: the readout says "Penrose" only while
the control is actually held.

**Jake's jog, and what survives it (2026-09-24).** His test: sit on the sun —
γ = 0 0 0 0 0, Σγ = 0 — hold the sum with γ₀ floating, jog the other four by a
thousandth, and see what is left. He expected the decagon and the octagons to
go and the hexagons to stay. **Nothing stays.** Over thirty trials each way,
with the sum held and with the sum shaken too, the grid comes out completely
regular — no decagon, no octagon, no hexagon. Measured with
`tools/singularity-stats.mjs`; asserted in `tools/singularity.test.mjs`.

The reason is exact, and it is the whole census law. Three lines are concurrent
when their 3×3 system drops rank, and with five-fold directions the determinant
reads sin72·(a + c) = sin144·b with a, b, c the rationals nⱼ − γⱼ. The ratio
sin144/sin72 is **1/φ**, irrational, so both sides must vanish separately:

> a triple meets **iff the odd family's offset is an integer and the other
> two sum to an integer** — the odd family being the one outside the closest
> pair, the middle of a consecutive run and the loner of a spread one.

Two exact conditions per triple, which is why a random jog wipes everything
out, and why the survivors that do turn up are the jogs that happened to leave
an offset where it was. The rule was checked against the scan on every trial
and every structured offset tried, and never disagreed. It also explains the
structured moves at a glance: **move one offset and the decagon becomes an
octagon** — the other four lines still meet — with exactly four hexagon
families left; move two oppositely and two families survive; move two pairs by
*different* amounts and nothing does; move all five together and the grid is
regular.

The census at the sun itself, counted in a DISK (a rectangle biases it badly),
is one decagon and two orbits of five: every consecutive triple 2r − 2 inside
radius r, every spread triple about r. **Linear in r, not square** — so each
triple's hexagons lie along a single line through the origin, which is the
column of singularities Jake reported seeing. The ten triples are two orbits of
five under rotation alone, and adding the reflection merges nothing further:
the mirror through family 0 sends 012 to 034, already in its orbit.

**The panel, rebuilt to Jake's layout (2026-10-03).** His spec, section by
section, for method and split alike.

**VIEW** is one line: the viewport row and the collapsed settings, which now
live in the section rather than trailing off the end of the panel.

**GRID** reads down a column — `regions segments intersections`, then
`hover hover hover`, then `style` with the K-labels and the gridline width. The
correspondence rows lost their labels (the heading names them) but kept the
label column, so the cells still line up with the labeled rows below.

**PENROSE** gets its own hover row. A hover reads both ways already — a grid
element lights its Penrose counterpart and a Penrose element lights the region
that made it — so the two rows are two views of one set of three switches, and
`syncPanel` keeps them together. Jake wanted the pairing legible down a column
in each section rather than across one table. The heading carries the state of
the patch: whether Σγ meets de Bruijn's condition, which LI class that puts it
in, and whether anything in view is singular.

**And the system is no longer an alternative to a dressing.** `tileStyle.color`
held nine values, three colorings and six dressings, so choosing P1 meant giving
up thick/thin. It is now four systems — thick/thin, rhomb groups, **Kowalewski**,
bands — with `curves`, `penta`, `nextgen`, `kites` as switches
over whichever is chosen, and `p1` and `bigRhombs` on a row of their own because
they are placed by the GROUPS rather than by one tile's index. Which is also how
roof.html and grow.html have always had it; the flat page was the odd one.

Two new things in it. **face edges** outlines each face from the tile layer, so
the edges can be seen with the edge layer (and its arrows, arcs and pseudo
edges) off — which is what examining penta or kites wants. **big rhombs** draws
the generation ABOVE this one: next-gen reads downward, the deflation inside
each tile, and this reads upward, the Penrose-preserving pre-image
γ′ⱼ = γⱼ₋₁ + γⱼ₊₁ at λ·φ. It is a grid in its own right, so it is collected as
one and its coordinates multiplied by φ to land in this tiling's units. Measured
at the sun: **every** inflated vertex well inside the patch is a vertex of the
patch, 209 of 209, which is what makes it the generation above rather than a
figure laid on top. A test asserts the same thing in screen coordinates.

The ribbons row folds away — five dropdowns and five line numbers is the widest
row in the panel and it is set once.

**The bisectors, and what the probe found (2026-10-07).** Jake wondered whether
a shallower boundary would read better — "maybe a hyperbolic arc so that the
begin and end tangents line up with the star bisectors. Hyperbolic or parabolic,
I don't know which is better." Then, having thought: "they're all quadratic,
duh." Which is the whole of it — circle, ellipse, parabola and hyperbola are one
rational quadratic with one weight, w = cos θ, w < 1, w = 1, w > 1, and the
circles innie and outie already draw sit on that dial. The question was never
which conic but which weight.

The probe measured the condition before anything was built, and turned up two
things.

**The tangents disagree at the two ends about half the time** — 235 edges
symmetric against 238 asymmetric — so a circle cannot satisfy them: a circular
arc through two points has one free parameter, and prescribing one end's tangent
fixes the other by mirror. That settles the form.

**And the bisectors are mostly DEEPER, not shallower**, which was the point of
the exercise. Half the blue wedge an edge bounds is the tangent-chord angle, and
over a patch: 18° at the 119 ends bounding a 36° star spike — shallower, sagitta
7.9% against today's 16.2% — but 54° at 450 ends bounding a 108° blue corner,
sagitta 25.5%. The vertex figures are why: the blue round a corner is usually
TWO wedges, 36° and 108°, and only the 36° one is a star point. "Line the
tangents up with the bisectors" and "shallower" turn out to be different
requests.

Built anyway, at w = 1, behind a **bisectors** checkbox that is off — "I still
love the circles very much". The quadratic Bézier through both corners with the
two tangents' crossing as its control IS the weight-1 conic, so it is one native
call. Two thirds of the edges take it; the rest fall back to the circle, which
is correct rather than a shortfall: at a lone-Pe1 corner the adjacent blue is a
252° reflex whose bisector points backwards, so the rule does not speak there.
The innie/outie cycle still picks the side, since the inward tangent is the
mirror of the outward one in the chord, exactly as the two circle centers are.

**innie and outie (2026-10-07).** Two colorings derived from penta: the same
pentagons, with every boundary between the colors bowed into a **72° arc of the
pentagon's own radius** instead of a straight edge — partial circumscribed
circles, cut at the two corners.

Jake gave the rule twice, once case by case on the thick and thin rhombs and
once as three global statements: *orange is concave to blue and convex to
yellow; blue is concave to yellow and convex to orange; yellow is convex to
blue and concave to orange.* Those three are one **cycle** — yellow pushes into
blue, blue into orange, orange into yellow, each into the next and nothing left
over — and `outie` runs it backwards. His five case-by-case statements all fall
out of it, which is how the rule was checked before any of it was drawn.

The construction is smaller than it looks. The two arcs of radius R through one
edge differ only in their **center**: the pentagon's own, or that center's
mirror across the edge — and since the chord's midpoint is the foot of the
perpendicular, the mirror is just **a + b − C**. About its own center the arc
bulges out; about the mirror it bulges in. So the whole thing is one choice of
center per edge, and the mirror is also exactly where the neighboring P1
pentagon sits, which is why "centered on the yellow pentagon" and "centered on
the blue pentagon" name the two directions of a single move.

The one thing that could not stay local: an arc's direction depends on what is
ACROSS the edge, and an orange Pe1 straddles two tiles with its yellow neighbor
in either of them. Deciding per tile would give one pentagon two different
curves depending on which tile drew it. So the pentagons are collected once
over the patch, keyed by center, and an edge asks what lies at the mirror of
its own center.

The three are a dropdown — penta the default — sharing the `penta-face` and
`penta-edge` switches, since they are three colorings of one tiling rather than
three dressings.

Not done: next-penta still draws straight, and would want its own center map
one generation down.

**The afterimage palette (2026-10-07).** Jake: an "after image" alternative for
penta and the stars — dark blue to pale yellow, yellow to light purple, orange
to light blue — "not the colors I said", find the formula. They are what he sees
when he stares at the penta faces and turns the faces off.

They are **negative afterimages**, and the physiology names the formula. A
first version reflected the color through the neutral axis of **Oklab** —
negating a and b, which is the opponent statement — then faded the chroma and
set a pale lightness. Two of three were right first time, and Jake said so:
*the light purple and light blue are dead on. It's the blue to pale yellow.
Your result is too orange. My eye sees yellow, paler than the pe3 color, but in
that hue.*

He was right, and the fix was to stop doing geometry and do the **mechanism**.
Staring drives each cone type and costs it gain; look at the page and you see
white through what is left — von Kries adaptation,

> gain_i = 1 / (1 + K · L_i / Lw_i),  afterimage_i = Lw_i · gain_i

in CAT16 cone space, with K how hard you stared. The reflection had blue's
afterimage at hue **84°**, an orange-yellow; the cones put it at **100°**,
against Pe3's own **110°** — and reproduce the light blue to the byte and the
light purple within seven degrees. **The complement of a primary is not 180°
from it in any space.** The cones know where it is and the geometry does not.
(CIELAB is worse still: it has sRGB blue at 306°, nearer purple than blue, so a
reflection there lands on a yellow-GREEN.)

Two stages follow the mechanism, and they are about appearance rather than
physiology: the chroma **fades**, since adaptation is partial and what you see
is a tint; and the lightness is **fixed and pale**, because an afterimage is
seen against whatever you look at next and against a page they all read as pale
— which is what he described, rather than the dark violet a strict lightness
inversion gives for yellow.

Measured: #0000ff → **#f1e07b**, #ffff00 → **#d9dbfe**, #e46c0a → **#b6e6ff**.

Out-of-gamut tints lose **chroma, not hue**: pulled in along the chroma axis
rather than clipped per channel, which would swing the hue, and a complement
that changes hue is not one. A test proves that by asking for a strength that
certainly fits and one that certainly does not and insisting they agree. The
switch covers every dressing that uses the palette — penta, next-penta, P1 —
since they are one palette and swapping half of it would be two tilings in two
schemes.

**method and split share a sheet (2026-10-06).** Jake: commonality in the text
fields, and maybe complete commonality in the controls — two columns — with a
larger canvas on method, almost the width of split's two squares together.
"Assume we are going to combine the two and make it a mode."

So method **loads site.css** and uses `.wrap`. It had been carrying its own copy
of the whole shell — the nav, the reticulum, the dials, the sum strip, the
floating panel, the panel rows, the presets: **63 selectors duplicated** — which
is why "as wide as split" kept not being, and why the loupe was styled on this
page and bare on every other. The duplicates are gone; what is left in the page
is only what the page adds: the narrative's step bar, the explanation, the
legend, and the stage. (`.loupe` briefly moved the other way into site.css and came straight back out:
the loupe already sets its own structural styles inline — pinned bottom-right,
z-index, white — so the rule was decoration for a feature that is off by default
on every page. Jake, succinctly.)

One thing came back the other way, though. site.css dresses `.controls` as a
white panel — right where it holds a bar of sliders, as grow does, and wrong
here, where it holds the gamma bank FOLDED: an empty white rectangle between the
text and the controls. The bank keeps its row; the box is stripped off on this
page.

**The two control columns are one layout, in site.css.** Jake had to say it
twice, and the second time plainly: *the columns on method are split's without
the viewport. What if I asked you to make split write to a single shared canvas,
but keep two columns?* Which is the whole design — one set of controls, a split
view on split and an integrated view on method — and what I kept doing instead
was copying split's declarations into method and getting a different result.

Twice over, because split's columns are not what they look like. `1fr 1fr` made
method's halves of its 940 measure; split's are 580 each, because its viewport
sits in the same grid and pushes each track out, overflowing the wrap — which is
also why it collapses at 1240 rather than somewhere narrower. The width was an
accident of the picture, not a decision.

So `.duo` in site.css owns the tracks, the gap and the collapse, and each page
adds only what is its own: split the FLOW — three rows down each column, so the
two canvases sit level however tall the panels come out — and method nothing at
all. A test asserts both pages use `.duo` and that NEITHER sets
`grid-template-columns` any more.

And the stage sits **outside the wrap**. The text keeps the reading measure; the
picture does not have to, because there is one canvas here and it has the page
to itself rather than sharing a column with another. It is the largest square
the window allows — `min(100%, 92vh)`, since a square you cannot see at once is
not a square — with 40vh under it to scroll that square into the middle of the
view.

A test now reads site.css and method.html together: the measures must match, the
shared selectors must NOT be redefined in the page, both panel columns must be
there, and the stage must be square and capped.

**method.html reads down the page (2026-10-06).** Jake: move the text above
the controls and canvas, centered, right below the step indicator; center the
controls and canvas under it much as split does; make the canvas the width of
the text area and no taller than the golden ratio, without overshooting the
bottom of the window.

The text had been a 340 px column beside the canvas — the narrowest thing on a
page whose subject is the picture. It is one centered column now, read down:
**step, text, controls, panel, canvas**. The block is centered; the prose inside
it is not, since centered body text is harder to read and the equations center
themselves already.

The column is split's `.wrap` **to the pixel**, and getting there took two
goes. Copying the number was not enough: method does not load site.css, so it
had neither `* { box-sizing: border-box }` nor `body { margin: 0 }`, and
max-width means different things with and without the first. The shell is copied
now as well as the number, and a test reads BOTH rules and compares
max-width − 2·padding, so neither page can drift from the other.

The canvas takes its width from that column, which puts the reading measure in
charge of the size of the picture rather than the other way round, and it is
**square** — said as `aspect-ratio: 1 / 1` rather than computed, so the height
follows the width through every resize with nothing to run and the container's
own ResizeObserver picks the new size up. Under it the column carries **50vh of
bottom padding**: a square canvas is taller than most windows, and without room
to scroll into it the picture can only ever sit at the top of the view, never in
the middle of it.

(The first version made the height w/φ capped against the bottom of the window,
which needed the page to measure the room left below the text and refit on every
step. A flat ratio is a line of CSS and no code at all.)

**The deca moves a thousandth off (2026-10-05).** Jake: the deca preset's
dials should read **999** where they read 900 and **001** where they read 100,
with an asterisk on the button, and a note on how close that is to the decagon.

It was a tenth off Γ = 0; it is a thousandth now — γ = (0, 1, −1, −1, 1)/1000
against (0, 10, −10, −10, 10)/100. The structure is untouched: γ₁ = γ₄,
γ₂ = γ₃, total zero, mirror-symmetric about the vertical axis, which is the
nudge the deca IS. Only the size of the nudge changed, and the honest place to
show what Γ = 0 resolves into is as close to Γ = 0 as the dials go.

Which is the point of the asterisk. The dials now read **000 001 999 999 001**
against the `decagon` preset's **000 000 000 000 000** — one unit apart on four
of five — and the two pictures are nothing alike: deca is regular, no three
lines concurrent, one Pe3 flanked by two Pe1; decagon has all five lines through
a point and 5 thick + 5 thin superposed on it. The deca holds exactly what the
singularity holds, which is why it is what the singularity resolves into. A
`mark` field on the preset carries the asterisk so the name stays "deca" for the
code and the tests.

**The order the dressings are READ in (2026-10-05).** Jake: penta-edge should
be drawn over/after next-penta. The outlines exist to see the generation below
through them, so they belong on top of it — and they were underneath, because
the drawing order had been whatever the grounds allowed.

The P1 ground is the caller's now, laid once for whichever pentagon dressings
are on, instead of each one laying its own and so having to run before anything
it would otherwise cover. With that separated the order can be the one that
reads: ground, then curves, then **next-gen**, then **next-penta**, then kites,
and **penta last**. Coarse under fine, and the current generation's outlines
over both of the ones below. A test reads the draw order back and insists on it.

**And a fifth, same family (2026-10-05).** Jake, still: penta-edge is screwing
up next-penta — and the diagnosis with it. *next-penta is a simple rhomb
decoration: all thin rhombs have the same pattern, all thick rhombs have the
same pattern. Is that what you see?*

Measured, and yes — but only once the measurement was right. Taking every tile
in a patch, assigning each pentagon to the one tile its center is inside, and
reading the result in the tile's own frame off its extreme corner: **one pattern
over seventeen thick tiles, one over seven thin**, for tiles well inside the
collected patch. The decoration is per-prototile, exactly as he said, which is
what makes "penta-edge changes it" a contradiction rather than a preference.

The contradiction was the same class of bug as the clip. Each dressing starts by
filling its own ground, and `fill()` takes the **current path** — which the
dressing before it left as the last shape it drew. So with penta-edge on,
next-penta's blue ground came out as one of penta's pentagons instead of the
tile. Every dressing is now handed the tile's path, re-traced before each, so
none of them can be made to depend on which ran first. A test records the path
each ground was filled with and insists on four corners.

**And a fourth, which was the real one (2026-10-05).** Jake: sun preset, grid
off, faces off, set penta-edge — fine. Set next-penta, and most of them are
blank; turn penta-edge off and they all come back.

Each dressing clipped itself to the tile, which worked for whichever ran first
and silently failed for the rest. `clip()` takes the CURRENT PATH, and a
dressing leaves that as the last shape it drew — so next-penta, running after
penta, clipped itself to one of penta's pentagons, and only the fragment of this
generation inside that one pentagon survived. Nothing looked wrong in the code:
every dressing had the same correct-looking line.

The tile is clipped **once** now, in the caller, while the path is still the
tile, and no dressing clips at all. A test counts both the clips and the
pentagons: penta-edge must not cost next-penta a single one.

**Three things wrong with the dressings, and what they had in common
(2026-10-05).** Jake: with `faces` off penta does not work; with it on the
pentagons sit on a thick/thin ground; and turning next-penta on makes them "not
all draw". All three were the same confusion — the layer, the system and the
dressing were one thing.

- A dressing lives in the tiles LAYER, which was `visible: features.penroseTiles`
  — so `faces` off meant the dressing drew nothing at all. It raises the layer
  itself now, the way the `index` switch raises the vertices.
- And what `faces` actually decides is only whether the **system fill** goes down
  underneath. With it off the pentagons go straight onto the page, with no
  thick/thin behind them, which is the thing Jake said he could live without.
- `drawNextPenta` painted its own blue ground over the whole tile before drawing,
  so with penta-face on as well it buried penta's pentagons under this
  generation's. It lays the ground only when penta-face has not: the two use the
  same blue, so one is enough, and both generations' pentagons now show — the
  finer over the coarser, which is the right way round.

**penta splits in two (2026-10-05).** Jake: split penta into **penta-face** and
**penta-edge**, "I want to be able to see the deflation clearly". The face half
is what `penta` was — the blue ground with the orange Pe1 and the yellow Pe3
filled on it. The edge half is new and draws their OUTLINES and nothing else,
no ground, so the pentagons can be laid over `nextgen` and its gold and gray
read straight through them. Both on gives filled pentagons with their outlines,
which is the third thing neither switch could say alone.

The outlines are clipped to the tile like the fills, which is what keeps them
single: an orange pentagon straddling an edge is emitted identically by both
tiles, so each drawing its own share gives one outline rather than two laid over
each other. A test pins the counts together — one outline per pentagon the face
half fills, in all three combinations.

**next-penta (2026-10-05).** Jake: take the deflated rhombs of next-gen and
give them the rhomb-to-penta treatment, "without showing the next-gen rhomb
edges". So a third scale of one decoration: `penta` places P1 pentagons of
circumradius 1/φ² on the tiles, `nextPenta` places them on the tiles one
generation down, radius 1/φ³.

It is NOT cut out of next-gen's pieces. Those arrive as triangles — half-rhombs,
some of whose other halves are in the neighbor — with no orientation of their
own, and the pentagon rule needs each sub-rhomb's extreme corner. So the
deflation is taken as what it is, a grid: γ″ⱼ = −(γⱼ₊₂ + γⱼ₊₃), collected with
the same `collectRhombs`, and `rhombPentagons` run on it unchanged. Every
sub-rhomb's extreme corner then comes from the thing that defines it rather than
a rule guessed per tile. Measured first: every vertex of this tiling is a vertex
of that one, 289 of 289 well inside a sun patch. The result is scaled by 1/φ
into these units and clipped to the tile it falls in, so it is a face decoration
like the others.

Three things the work turned up, all caught rather than reasoned.

- The index range must be read off the **laid** sub-tiles only. A deflated
  singularity stacks rhombs whose corners carry the 2k-gon's ghost levels, which
  widens the range past four and silences the whole decoration — the trap
  `indexRange()` already avoids here, and it bites at Σγ = 0, the preset the
  page opens on.
- The cache needed **off Penrose** in its key. It is cleared with the rhombs,
  but `setTileStyle` clears nothing, so turning the switch on left the empty
  list in place.
- And it has to be **bucketed**. Asking every tile about every pentagon is what
  `drawP1` does and gets away with, there being few P1 pentagons; this
  generation has φ² times the rhombs and three pentagons each, so zoomed out it
  was tiles × pentagons and split's pagecheck went from seconds to over five
  minutes. A 1.5-unit cell and the nine around a tile brought it to 17 ms a pan.

And an asymmetry worth keeping. **Σγ″ = −2Σγ**, so a half-integer sum — the
generalised tilings, Σγ ≡ ½, the thin-rhomb flowers — deflates to an integer
one. next-penta draws there and `penta` does not: the generation below a
non-Penrose tiling can be Penrose. Asserted.

Not built: roof and grow keep their own per-tile dressing pipeline and do not
get this one, since it is placed from a grid rather than from a tile's own
halves and so cannot ride the fold.

**Is `arcs` an edge decoration? (2026-10-05).** Jake asked, looking at the
panel, where `arcs` sits in **edge style** and `curves` — the same decoration
drawn as filled regions — sits in **penrose face**. The answer is that the MARK
is on the edge and the INK is not.

Each edge carries one crossing point, at **ARC_T = 1/φ² ≈ 0.382** along it from
its TAIL, the end it runs +vⱼ from. That orientation is global, so the two tiles
either side of an edge compute the same point without consulting each other —
which is the whole trick, and why there is no matching rule to enforce. What is
drawn is two circles, centered at opposite corners of the tile with radii 1/φ²
and 1/φ; they sum to 1, which is exactly what lets the far corner's arc land at
ARC_T from the far edges' tails as well.

Then the reason the curves join: wherever an arc meets an edge, its center is
one END of that edge, so the radius there lies along the edge and the arc
crosses it **square on**. Both tiles do that, so the two curves share a tangent.
Measured over a sun patch: all 704 edges cut by an arc centered on one of their
own ends, and all **319 interior crossings tangent** — including the **124**
where the radius changes from 1/φ² to 1/φ across the edge, which is smooth
anyway because both sides meet it perpendicularly. Kept as a test in
geometry.test.mjs.

So it is an edge decoration in the sense that decides everything and a face
decoration in the sense of where the ink lands. Not moved: `arcs` next to
`curves` on the face row is the tidier reading, and is a one-line change
whenever Jake wants it.

**A bench for the arrows (2026-10-05).** `ui-test/arrows.html`, linked from
method.html as a temporary line above the title. Ported from coylean-map's
arrow tester, whose useful part is its parameterization — **SW** the shaft
half-width, **HL** the head length, **HW** the head half-width, **ND** the
notch where the head meets the shaft — plus a **MARGIN** pulling both ends in.
Here the host is a rhomb rather than a diamond and the arrow lies along an
EDGE, between two vertex dots, so the numbers are fractions of the edge: the
canvas works in tiling units and scales, and pixels would not transplant.

Two shapes are drawn side by side on purpose. `outline` is one filled path —
arrow.svg's shape, a round-capped shaft with a notched triangular head — and
`stroke + head` is what `drawColoredArrows` draws today, a stroked line with a
separate filled triangle, which is exactly why its shaft and head do not agree
at the neck. The AR pattern is not invented for the bench: `rhombArrows` is
imported, so the doubles and singles fall where the tiling puts them, with
`extAt` passed explicitly since a synthetic tile cannot derive it.

Built as plain ES modules with no build step, like discrete-directions, and
fenced in its own directory. The geometry is tested (`tools/arrowbench.test.mjs`):
the outline stays inside the edge's strip and between the margins at every
angle, a double is symmetric about the midpoint, and a head that will not fit
returns null rather than a crossed-over path. The bench itself is driven
headless too — every button, every field, reset — which caught the one real
bug in it, a preset card built out of an innerHTML string that no test could
reach into.

Jake came back with the figure and three corrections, all in now. **The arrows
are unidirectional** — "double" and "single" name de Bruijn's two markings, not
a count of heads, so the outline has one head and the color is the whole
distinction; the double-headed branch is gone and today's shape is drawn
one-headed too, or the comparison would not be fair. **Both ends keep the
treatment they have**, pulled in by the margin: the tail's round cap and the
head's tip alike. And **the point ends on the circle round the index**, which
makes the margin exactly the vertex mark's radius — so the bench draws the
mark, dot or circled index with its real 1 2 3 2 corner levels, and you can see
whether the tip lands on it. The colors stay as they were.

The stage shows **before and after together**, the stroked shaft with its
separate triangle over the single outline that would replace it.

**Tightened, and the old one kept (2026-10-05).** The gap between an arrow's
point and the mark at the vertex was **3 px** — which with the 3 px dot is the
6 px inset this drawing had always used, read as the dot plus air. Jake wanted
the tips closer to the circled index, so it is **1.5 px** now, in one named
constant, `ARROW_GAP`. Both ends move together: the tail keeps the same
treatment as the point, which was his earlier instruction, so if they ever want
to differ that is a second number rather than a change of shape.

And the drawing that was replaced is kept on purpose rather than left in the
history: the bench holds it as the **Legacy** preset with its numbers converted
into edge fractions, beside the **before only** shape that draws it the old way
— a stroked shaft and a separate triangle, and no notch at all, which is the one
thing the new shape adds.

**And it shipped (2026-10-05).** Jake's numbers off the bench, with the two
markings given DIFFERENT geometry — the double's head longer, wider and more
deeply notched than the single's — so the distinction survives a reader who
cannot tell green from red:

| | SW | HL | HW | ND |
|---|---|---|---|---|
| double, green | 0.028 | 0.30 | 0.100 | 0.08 |
| single, red | 0.028 | 0.215 | 0.076 | 0.04 |

Fractions of a unit edge, which is what the canvas works in. One amendment:
**the margin is not a fraction**. Jake gave 0.08, but what the margin has to do
is clear the mark at the vertex, and a mark is a fixed number of PIXELS however
far the view is zoomed — so it is `(markRadius + 3) / scale`, three pixels clear
of whichever mark is up. At the 3 px dot that is the 6 px inset this drawing has
always used, so nothing changes there; with the circled index up the arrows pull
in to clear the circle, which is what Jake asked for and what a constant
fraction could not do. His 0.08 is exactly right at one zoom and wrong either
side of it.

`drawColoredArrows` draws one filled outline per arrow now — a round-capped
shaft running into a notched head — in place of a stroked line and a separate
triangle that never agreed at the neck. Same code on method and split, since
both are the same view.

**The hovers are six, one way each (2026-10-03).** I had built the Penrose
hover row as a second view of the same three switches, on the ground that each
hover already reads both ways. Jake: it does not — "one screen is input, the
other output", they do not synchronize, and an element lives on its own canvas.
So:

| direction | takes | lights |
|---|---|---|
| `hoverRegion` | a region, on the grid | its dual vertex |
| `hoverSegment` | a gridline segment | the Penrose edge |
| `hoverCrossing` | an intersection | the tile it becomes |
| `hoverVertex` | a dual vertex, on the tiling | the region that made it |
| `hoverEdge` | a tile edge | the gridline segment it came from |
| `hoverFace` | a face | the crossing that made it |

Three of the six existed. `hoverEdge` and `hoverFace` had to be written — the
reverse direction was only ever built for vertices — and the old two-way
`hoverVertex` split in two, its region half becoming `hoverRegion`.

Two rules fall out of "one way", and both are now enforced. **A hover only
detects what is drawn**: no regions on screen, no region to point at, so each
switch is gated on its own object's layer and does nothing without it. And **an
element lives on its own canvas**: with `containerP` the grid hovers answer
only on the grid surface and the Penrose hovers only on the Penrose one, which
the handler can tell because `onEvent` already passes the surface it fired on.
Sharing one canvas, both sides answer on it — and the probe order is by how
definite the target is, a point before a line before an area, or the area would
swallow every hover near the others.

**The readout split too.** Two boxes: what was detected goes on the screen it
came from and what it dualizes to on the screen that draws it, so in split the
K-tuple sits on the grid and f = Σ Kⱼvⱼ on the tiling. Sharing a canvas, both
halves go in one box. And the background is **translucent** now — Jake: the
data must not be practically opaque, the picture has to show through — kept
legible by staying light with dark text, which is the opposite mistake from the
old translucent black.

**Kowalewski's coloring (2026-10-03).** Not what I first took it for. I had
mapped Jake's "Kowalewski" onto the existing `pair` — the two families blended —
and he wrote the real rule out. A rhomb is an unordered pair of families and the
ten pairs fall into two classes of five, {i, i+1} thick and {i, i+2} thin. A
Kowalewski color identifies one thin orientation with one thick one, and the
floret fixes which: for color c,

> (c+1) + (c−1) ≡ (c+2) + (c−2)  (mod 5)

so the thin {c−1, c+1} and the thick {c−2, c+2} share c. Taking the sums,
**a + b ≡ 2c (mod 5)**, and since 2·3 ≡ 1 the color is just **c = 3(a+b) mod 5**
— ten band-pair types collapsing to five, each color on exactly one thin
orientation and the thick orientation opposite it.

And the systems are **classifications, not palettes** (Jake, same day): thick
and thin are Penrose-agnostic shape *types* that happen to be drawn in two
colors and could be drawn in others; the counts are what distinguish the four —
**2** types, **3** groups, **5** Kowalewski axes, **10** band composites. Which
settled the palette question too: Kowalewski gets five colors of its own rather
than the family five, because the family colors belong to the ribbons and
`bands` is already their ten composites. Painting a rhomb in family c's color
for being symmetric about family c would read as "this rhomb is family c", and
c is the one family it does not touch.

Two things make it more than a lookup table. The two pairs of a color partition
the four families other than c, so **c is the one family neither rhomb touches**;
and both pairs are symmetric about the direction of family c — measured, the thin's SHORT diagonal (1/φ) and
the thick's LONG one (φ) both lie exactly along the line of vc, in ratio φ² — so
**a Kowalewski color is an axis**, Jake's "angle / perpendicular", which is what
"a thick rhomb and its opposite thin rhomb" means. Asserted both ways in the
combinatorics of the ten pairs, and that the view paints exactly the five family
colors and no others.

**The panel reads in three sections (2026-10-03).** Jake: method's controls in
split's order — view/reticulum, grid lines, Penrose lines — three sections
rather than two columns, and on split the first two on the left with Penrose on
the right. Rows are built where their code lives, which is not the order anyone
reads them in, so `SECTIONS` declares the order and `sectionPanel()` applies it
once at the end of the build. Method's "Penrose" row had been sitting ahead of
"Grid style", which was the actual complaint. With `panelP` the third section is
the whole right panel and the first two are the left, so the two pages share one
order and cannot drift. `exposeRows` hides a section whose rows have all gone —
a heading over a gap is worse than no heading.

One stub bug fell out of it. `makeStub`'s `appendChild` and `replaceChildren`
had been rewritten by every test host to work on the array handed in through
`extra`, but `removeChild` still closed over the stub's own array, so removing a
node from a host did nothing. A factory that lifts a row out of one parent and
into another therefore looked like it had left a copy behind — only in the stub,
and the first version of this change "failed" two tests that were right. All
three now read `base.children` at call time. Same family as the missing
`replaceChildren` that hid the duplicate-panel bug on dual.html.

**The roof's controls, reworked (2026-09-24).** Jake's list, in one pass.

- **P1 is gone from roof.** The pentagon tiling at the small-rhomb scale had a
  switch there and nothing to say that `penta` does not say better.
- **penta, next-gen and kites now work at a singular preset.** They are placed
  by the index, and the index range was counting the 2k-gons' corners — the
  decagon's ghost runs 0..5 — which took a Penrose patch out of its 1..4 and
  silenced every one of them. `patchLevels` leaves the stacks out, which is the
  fix the flat page already had in `indexRange()`.
- **arcs**, new, and the only decoration that works off Penrose: the matching
  curves need no index at all, since every edge is +vⱼ from one of its ends and
  that orientation is global, so they join by construction. Carried in each
  tile's own (a, b) frame and sampled, so a circular arc folds correctly into
  the ellipse arc it becomes on the roof. Not drawn on a superposition, which
  has no matching to assert.
- **index**, new: every dual vertex in a white circle with its de Bruijn index,
  1..4 on a Penrose patch. The one 0 is the decagon's ghost center (§5.8).
- **2k-gons** is on by default and shaded **pink for a hexagon, purple for the
  octagon and the decagon** — the common case and the column separated from the
  two rare ones. The flat page took the same split.
- **2kgon-legacy**, renamed from "2k-gon bands" and moved between 2k-gons and
  solids, now suppresses the whole superposed tile rather than only its bands:
  no fill, no edge, no strip. What is inside the outline with it off is the
  2k-gon's color and the solid, and nothing else.

The same for grow is planned and not built: it shares the container, so `arcs`,
`index` and the 2k-gon colors are already in the state — only the checkboxes and
the page's prose are missing.

**The solid is its edges and its crossings (2026-09-24).** A family's ribbon
enters a face through the edge parallel to that family and leaves through the
opposite one, so on a face it is the strip s ∈ [lo, hi] along its own
generator, the full width across. Consecutive faces of a ribbon share that
edge, so the strips join with nothing between them and the band is continuous
over the solid by construction. Which faces it takes is the reading's own route
(above), so changing the reading re-routes every band.

Jake then asked for the surfaces to go: **the face is drawn as its edges, the
two bands crossing on it, and the patch where they overlap**, that patch taking
the mixed color the whole face used to carry — because the overlap *is* the
crossing of those two families, so the rhomb still reads as a rhomb and nothing
is asserted twice. At band 0 the solid is a net of edges. Counted: C(k,2)
outlines and three fills apiece.

And **2k-gon bands** keeps or drops the older crossing. Before the solid knew
what was inside a 2k-gon, a band was run straight across it on the family's
zone — in by the side parallel to the family, out by the opposite one — which
asserted nothing about the tiling in between, because there was no tiling to
assert. Now there is. Switched off, **nothing of a band is drawn INSIDE a
2k-gon**: not the run across it, and not the strips painted in the superposed
tiles either, which was leaving a rhomb sitting inside a hexagon and a mess in
the middle of the decagon. The tile loop skips its own strips on any tile
sitting on a concurrency, and only the run through the stack is dropped from
the ribbon.

The band still runs **up to** the polygon, which Jake had to point out: a
family's zone enters by the side parallel to that family and leaves by the
opposite one, and that is fixed by the outline — a constant, owing nothing to
the tiling inside. So the gap quads into and out of a stack are kept whatever
the switch says, and at grow = 1 the neighboring tile's own edge already lies on
the polygon. The first version dropped the stack from the ribbon altogether and
left the band ending a tile short.

The Penrose restriction lost its switch the same day: **Σγ being an integer is
the criterion**, so the grid already says which readings exist and there is
nothing for a control to decide. The readout still says *Penrose* while the
control is held.

And `wheelSteps` puts every growth slider under the wheel: one notch a step,
shift for ten, snapped back onto the step grid each time so a step of 0.005 does
not drift over a hundred notches.

Not built, and now not wanted: a route stepper over one family's 24 orders
through the decagon. The correction in §5.0 retires it — on a Penrose grid the
decagon has ten readings, one orbit under rotation, and no flip joins two of
them, so there is nothing for a route to step through that the rotation does
not already say. What IS still unbuilt and still wanted is drawing the nudged
LINES, which would show rather than assert where a reading comes from: the
readout names the configuration, the picture does not.

Not built. To check before starting: `Resolution` carries `families`, so the
generator set is already there in the right order.

### 5.1 Split: one layer stack across two canvases (planned 2026-09-17, built 09-18)

Jake: *have one canvas use the pentagrid layer group (G) and the other the
Penrose layer group (P). Same reticulum, controls split according to
usefulness.*

**What split is now.** Two complete `createPentagrid` instances: two
`GammaSet`s (the right one a slave, `grid.gamma.onChange` pushing values
across), two models, two rhomb caches, two regularity scans, two K-region
bitmaps, two panels, and a view relay in each direction. Everything is computed
twice, the halves know each other only through the relays, and hover cannot
cross from one canvas to the other without a third relay.

**The plan.** One `createPentagrid`, one model, one `GammaSet`, one
`LayerStack` — whose canvases live in two containers. Layers with
`group: "Pentagrid"` go in the left container, `group: "Penrose"` in the right.
One view state, so no relay; one rhomb cache and one scan; and the hover trio
crosses canvases for free, because hovering a region on the left is the same
handler drawing the same highlight, onto the right container's highlight
canvas.

**Why it is efficient.** Compute halves — one scan, one collect, one K-region
fill (the four-minute pagecheck is mostly this). The γ sync and both view
relays disappear, and with them the "right side never drives" special case.
Cross-canvas hover stops being a feature. And the panel already sorts its rows
into G and P; `exposeRows` and the row map exist, they only need a host per
group.

**What changes**, mostly in `layers.ts`, which is page-agnostic and tested:

1. `LayerStack` takes a home per group —
   `new LayerStack({ default: left, groups: { Penrose: right } }, w, h)`.
   `add(spec)` appends to its group's container; `resize` covers both; z-order
   is per container, which is fine because the groups are already z-contiguous
   (P 30–34, G 5–29).
2. The raw canvases — highlight 55, footprint 60, event 100 — become one per
   container. The pointer handlers bind to both event canvases with the same
   `screenToMath`, since both containers are the same size and view. Highlight
   draws pick the canvas by what they draw: region → left; vertex, edge, tile →
   right.
3. Axes (z 70, its own group) are drawn on **both** — the shared frame on one
   side only reads as an error. A layer can name more than one home.
4. Config: `containerP?` (or `containers: { G, P }`). Absent, nothing changes —
   index, method, grow, roof are untouched. `panel` gains a second host the same
   way; rows route by their group.
5. `split.ts` becomes one create and one reticulum mount.

**Controls, split by usefulness.** Left (G): K-labels, gridline width, family
enable / single line, compute beyond the edge, the meter and loupe, readout
placement. Right (P): tile style, shade, edges,
ribbons, the hover trio. The correspondence table goes between the canvases or
is dropped on this page — the hover *is* the correspondence there.

**Decided up front.** The two containers must be the same pixel size. One view
on two sizes means two visible rects and breaks the single `computeRect`; the
page's CSS already makes them equal, and the stack asserts it.

**Cost.** One session. The `LayerStack` change is the real work and the tests
catch it; the per-container raw canvases are the fiddly part; the panel is
plumbing.

**Built 2026-09-18, as planned.** `LayerStack` takes `StackHomes` — a default
container, a container per group, the groups to mirror — and `homeOf`,
`containers`, per-layer `mirrors`; `addRaw` takes a host. `createPentagrid`
takes `containerP` and `panelP`; the highlight canvas is per container and a
hover draws its grid half on `hlG` and its Penrose half on `hlP` (the same
context on one container), with the tie lines drawn only when they share a
canvas; every input surface gets every handler, the surface passed explicitly
because a synthetic event carries no `currentTarget`. `P_ROWS` routes Penrose,
Tile style, Tile shade, Tile edges and ribbons to `panelP`. `split.ts` is one
create and one reticulum mount. Split's pagecheck went from ~220 s to 27 s —
the scan runs once per draw instead of twice, and there is no relay redraw.

### 5.2 Decorate off Penrose — per tile, the fifth level, and drawing both (2026-09-20)

Jake: *I know that style P1 was successful because the rendering was done on
multiple tiles based on their groups. I now believe you are using that same
technique for pentagons, next-gen and kites. My original assumption was that
you used the properties thick and thin and in addition implied the orientation
based on the symmetries of the indexes… the A point could be determined by
examining the 1-2-3 / 2-3-4 index symmetries.*

**Which is which.** P1 is the only group-based style: `p1Pentagons` runs the
recognizer and each tile draws the clip of any pentagon that reaches it.
Arrows, curves, pentagons, next-gen and kites are per tile and are exactly
Jake's assumption: the four corner indices, normalized so the patch minimum is
1, are (m, m+1, m+2, m+1) with the candidates at v₀ and v₂; on Penrose that is
(1,2,3,2) → A is v₀ or (2,3,4,3) → A is v₂; `thick` says the prototile and
the construction follows. The one global ingredient is the normalization —
`lo`, the patch minimum — without which a tile cannot tell which of its two
candidate corners is the extreme. (P1 could be done the same way: its pentagon
sits on the tile's extreme corner; only the color needs the group.)

**What the gate was.** Every one of these checked `hi − lo === 3` and drew
nothing on the whole patch otherwise. Off Penrose the index spans five levels
and tiles read (1,2,3,2), (2,3,4,3), (3,4,5,4): the first has its A at 1, the
last at 5, and the *middle* ones have no extreme corner.

**Built: the `off Penrose` switch** (Tile style row; a checkbox on roof and
grow), off by default. On, the geometry takes `levels` (4 or 5) and treats 1
and `levels` as the extremes; tiles with one get their dressing, the middle
ones stay bare. Measured on Σγ = ½: about a **quarter** of the tiles are
dressed, not two thirds — the two end levels are the thin slices of the
window — and **where two dressed tiles share an edge their arrows agree, 100%**.
The two ends never touch (a (1,2,3,2) tile meets only levels 1–3, a (3,4,5,4)
only 3–5), so the failure of the matching rule off Penrose shows as
*bareness*, islands of decoration at the two extremes with nothing between,
never as two arrows contradicting each other. Tested, geometry and view.

**Then: draw both.** Jake: *all the 2-3-4 tiles are not colored because
they're ambiguous. In those spots draw both!* `extremeCorner(r, lo, levels,
extAt?)` returns null on an ambiguous tile and the caller may force either
candidate. The two readings are the tile's decoration turned end for end: on
a thick every arrow reverses (doubles in, singles out), on a thin the arrows
keep their direction (both kinds point in) and doubles and singles trade
edges — tested. The view draws a decided tile once at full strength and an
ambiguous one twice at half, so what shows is the union of the alternatives
with the overlap as the blend: curves close into full rings around the middle
vertices, a thick shows two darts nose to nose, the thin's dark and blue
sectors land on each other and go slate. `jake/off-penrose-both.png` has
kites and curves side by side. The arrows are now written by corner rather
than by index level — doubles at the extreme corner pointing into it, singles
at the red corner out of it on a thick and into it on a thin — and the
773-edge test is unchanged.

### 5.3 Deflation on the pentagrid: γ″ⱼ = −(γⱼ₊₂ + γⱼ₊₃) (2026-09-20)

Jake: *what does the literature say about doing inflation (next gen) on a
given pentagrid? I assume one step would be reducing the grid by linear tile
size (1/φ). What about the rest of the grid.*

**The literature.** De Bruijn 1981 (part II) treats deflation at the level of
the pentagrid: the deflation of a pentagrid's AR-pattern is again the
AR-pattern of a pentagrid. The modern framing (Gähler–Rhyner 1986; Senechal;
Baake–Grimm, *Aperiodic Order*) is cut-and-project: the Penrose vertices are
the points K ∈ ℤ⁵ whose projection off E∥ lands in the window — the
projected unit cube, shifted by γ — and inflation is the lattice map that
multiplies by the unit φ in ℤ[ζ₅]. Since φ = −(ζ² + ζ³) there, that map is
M = −(S² + S³), S the cyclic shift of the five coordinates: φ on E∥, and on
E⊥ its Galois conjugate −(ζ⁴ + ζ) = −1/φ. Which is why deflation (edge → edge/φ)
and the window (which shrinks by 1/φ and flips) are the same operation seen
from the two subspaces.

**On the pentagrid, derived and verified.** A pentagrid's tiling depends on γ
only through its E⊥ part and its total (§5.24: the E∥ part slides the grid
under a stationary tiling), so the deflated tiling, rescaled by φ, is T(γ″)
with γ″⊥ = −γ⊥/φ — i.e. γ″ = Mγ:

    γ″ⱼ = −(γⱼ₊₂ + γⱼ₊₃)          Σγ″ = −2 Σγ

Tested as vertex sets: deflate T(γ) with `rhombDeflation`, rescale by φ, and
compare with `collectRhombs` on γ″ — 311 of 311, 304 of 304, 301 of 301 on
the sun, the regular preset and a generic vector, **exactly, no translation**;
and the wrong pairing (j+1, j+4: that is multiplication by −1/φ on E∥, φ on
E⊥) fails off the uniform family. `geometry.test.mjs` pins it.

**So, to Jake's question.** Yes: the spacing goes to λ/φ (§5.9's λ, at last
with a use). The five directions stay. The rest is the shifts, and they do
not stay: family j's new shift is minus the sum of families j+2 and j+3 — the
ζ ↦ ζ² conjugation showing through, since E⊥ reads the families in the order
0, 2, 4, 1, 3. The new grid is a whole new pentagrid, not a subset of the old
lines: no old line survives, and both routes — dualize the new grid, or cut
the old tiles by Robinson's triangles — give the same vertices.

**Consequences.** The uniform family maps c ↦ −2c: sun (1/5) ↦ −2/5 ≡ 3/5,
the star; star (2/5) ↦ −4/5 ≡ 1/5, the sun — §5.17's prediction that
inflating a sun gives a star, now a computation. Penrose stays Penrose (an
integer total stays integer). Iterating is one line, so the "no way to
iterate" of §5.5 is gone: a next-gen *page* is `gamma ↦ Mγ`, `λ ↦ λ/φ`, and
the same drawing. To be checked against de Bruijn's own statement of the
formula before it is cited as his.

**Built the same day: λ, and the generation row.** `GammaSet` carries the
generation m with `model.lambda = φᵐ`, `deflate()` (γ ↦ Mγ, m − 1) and
`inflate()` (γ ↦ M⁻¹γ = (S + S⁴)γ − (Σγ/2)·𝟙, m + 1; exact when the numerators'
total is even). The geometry stays in tiling units — a grid at spacing λ with
shifts γ *is* the unit grid scaled by λ, tiling included — so λ is applied at
one place, the view: a change of λ is a zoom about the origin keeping every
world point where it was on screen (invariants scale/λ and λ·view). The
reticulum's second tools row shows `λ = φᵐ` with deflate / inflate (the
spacing with the shifts; a spacing-only button was there for an hour and went —
it is a zoom, and beside deflate it invited the wrong press: Jake, "yours
doesn't flip"). Tested at the view: deflate, and
every point of the old tiling's Robinson subdivision is a vertex of the new
tiling at the same screen pixel — the deflation happens in place. The sun
deflates to the star and inflates back.

**The third eigenvalue, and the gauge (2026-10-23).** Jake, after the blank
screen: *"I get the change in wavelength, but the change in gammas, what's the
theory on that."* The paragraphs above are the theory; what they leave out is
the direction the bug lived in. M = −(S² + S³) is a polynomial in the cyclic
shift, so its eigenvalues are p(ω^k) at the five fifth roots of unity, and
they are (computed):

| eigenvector | M = −(S²+S³) | N = S + S⁴ | product |
|---|---|---|---|
| 𝟙 (all ones) | **−2** | 2 | −4 |
| E∥ plane | φ | 1/φ | 1 |
| E⊥ plane | −1/φ | −φ | 1 |

So **N is the exact inverse of M on both ζ-planes** — φ·(1/φ) = 1 and
(−1/φ)(−φ) = 1 — and disagrees with it only along 𝟙. Precisely, N·M = I − J
with J the all-ones matrix (verified entry by entry), so

    inflate(deflate(γ)) = γ − Σγ·𝟙

which is a move purely along 𝟙, and 𝟙 is **gauge**: γⱼ ↦ γⱼ − k for one
integer k gives Kⱼ ↦ Kⱼ − k and f = Σ Kⱼvⱼ ↦ f − k Σvⱼ = f, because the five
unit directions sum to zero. The tiling does not move at all.

That is the whole shape of it. The two eigenvalues that carry the geometry are
a φ and a 1/φ and they are inverse, so deflate and inflate compose to the
identity *on the tiling*. The −2 carries nothing — along 𝟙 the state is γ mod
ℤ𝟙, where c ↦ −2c is read mod 1 (the sun's 1/5 ↦ −2/5 ≡ 3/5, as above). But
the stored **representative** is a real vector, and −2 iterated is 2^m: the
class is right at every step and the numbers run away. γ went 0.2 → −0.4 →
−0.8 → 1.6 → −3.2 → −6.4 → −12.8 with Σγ reaching −64, left the band of line
indices `collectRhombs` searches, and the patch came back empty — 488 tiles at
the sun, 2 after four steps. The first round trip even looked right, because
0.2 → −0.8 is exactly a unit shift.

So deflation needs a **gauge fixing**, and `GammaSet.reduce` is it: after every
deflate or inflate, subtract the same integer from all five offsets, k =
round(Σγ/5). Exact (a multiple of the denominator), invisible to the tiling,
and it moves Σγ by 5k — preserving Σγ mod 5 and with it whether Σγ ∈ ℤ, which
is Penrose. Jake's sequence then returns to the sun *exactly* rather than to a
translate of it, and forty mixed steps leave no offset outside (−1, 1).

### 5.4 Kites and darts — P2 read off P3, per tile (2026-09-20)

Jake's three references: Wikipedia's *Penrose tilings P2 and P3* pair (the thin
rhomb split by its short diagonal into two half-kites; the thick with a dart
on top, four edges, and two kite halves below, two edges each) and de Bruijn's
Fig. 4, *from rhombuses to kites and darts*, with A marking where the double
arrows converge. Same vein as pentagons and next-gen: a per-tile decoration
whose halves meet across the edges, so with the edges layer off the picture
is P2.

**The pieces are the Robinson triangles at scale 1.** A half-kite is the
acute triangle (legs 1, base 1/φ), a half-dart the obtuse (legs 1/φ, base 1)
— the same two shapes next-gen uses at 1/φ. Thick, A the extreme corner, P
the red corner, D and B the obtuse, X on the long diagonal at |PX| = 1: the
dart D‑A‑B‑X (tip A, notch X) is whole inside the tile; the half-kites P‑D‑X
and P‑X‑B have their axes on P–D and P–B and their long edge P–X. Thin, E the
extreme, T the red, L and R the acute: half-kites L‑E‑T and R‑E‑T split by the
short diagonal E–T (their short edge), axes L–T and R–T, long edges L–E and
R–E. Area: thick = kite + dart, thin = kite; #kites = #thick + #thin, #darts =
#thick — φ : 1 from φ : 1.

**What makes it assemble** is the same thing that made next-gen assemble: the
arrows classify the rhomb edges the same way on both prototiles. A
single-arrow edge is a kite *axis* on a thick (P–D, P–B, out of the red
corner) and on a thin (L–T, R–T, into the red corner), so the half-kite on
either side is the other's mirror; a double-arrow edge is a P2 edge on both
(the dart's long edges D–A, A–B; the kites' long edges L–E, R–E). Tested on
three gammas: every side of every piece inside the patch is shared by exactly
two pieces, every unlisted side is shared by two half-kites that are mirror
images across it, and the pieces cover each tile. So Fig. 4's bold lines are
exactly the P2 edges and its thin ones the kite axes — which is why P–X is
bold (a kite edge) though it lies inside the rhomb, and P–D is not.

**On the sun** the five thick around the origin each put their dart's tip at
the center, so the P1 sun is the P2 *star* — the vocabulary swap of §4.3 seen
in the tiles. `rhombKitesDarts` in `geometry/decor.ts`; `kites` in the tile
style dropdown ("kites & darts"), and a `kites` checkbox on roof and grow.
Kite `#dfe9f3`, dart `#8fa8c2`.

### 5.5 The next-gen tile style — the deflation, drawn per tile (2026-09-18)

Jake's `jake/Inflation_1.png`: each prototile cut into the next generation's
pieces, thick gold and thin gray, with de Bruijn's arrows on the edges. Like
`pentagons` it is a per-tile decoration whose pieces meet across the edges, so
with the edges layer off the picture is the deflated tiling at scale 1/φ.

**The geometry is the Robinson-triangle substitution.** A thick is two obtuse
triangles (apex 108°, base the long diagonal φ), a thin two acute (apex 36°,
base the short diagonal 1/φ). With M on the obtuse base at |PM| = 1 and N on
the leg P–O at |PN| = 1/φ:

    obtuse(O; P, Q) → obtuse'(M; O, Q) + obtuse'(N; P, M) + acute'(M; N, O)
    acute(P; O, M)  → obtuse'(N; P, M) + acute'(M; N, O)

so a thick makes 2 thick' + 1 thin' and a thin 1 + 1 — the substitution
matrix, and the test counts it. The picture fixes which corner is P: on the
thick, X sits on the long diagonal at distance 1 from the **red** corner A
(singles out of it) and 1/φ from the extreme C; the two edges out of A split at
1/φ; the gray halves lean on the obtuse corners. On the thin, the red corner T
(singles into it) is O, the extreme B is M, and the two edges into T split at
1/φ from the acute corners; the gray halves lean on T either side of the short
diagonal T–B — which is itself a thin' *edge*: the two halves belong to two
different thin', each completed across a different neighbor, so their union is
a kite and not a rhomb. The next generation's edges are drawn as hairlines: the
figure's thin arrows inside a tile (five on a thick, three on a thin) plus the
ones hiding under the tile's own edges — Jake spotted the green heads peeking
out at the red corner — the 1/φ of each edge out of the thick's red corner and
into the thin's acute corners. The rest of those edges are thin' short
diagonals, the double edges are thick' long diagonals, and neither is a
next-gen edge; the black long diagonal is not drawn. Seven and five, and over
a patch they are exactly the deflated tiling's edge set (tested), so with the
edges layer off the picture is the next generation complete.

**Assembly** holds because an edge's split point is 1/φ from the tail of its
single arrow on either tile — a thick's singles leave its red corner, a thin's
enter it, so both put the point 1/φ from the same end; and the double edges
are whole thick' diagonals on both sides. The test: every next-gen edge
(length 1/φ) inside the patch is shared by exactly two pieces, every half-rhomb
base (1 or 1/φ²) by two halves of the same color, on three gammas, 0 misses.

`rhombDeflation` in `geometry/decor.ts`; `nextgen` in the tile style dropdown.
Gold `#f7d058`, gray `#b6b6b6`, from the picture. This is the first inflation
machinery in the project (§5.17 said "nothing implemented"); it is one step
down, per tile, with no way yet to iterate or to go up.

### 5.6-a Per-prototile coloring: what the pentaplex actually draws, and what a confined scheme would take (Jake, 2026-10-23 — UNDER DISCUSSION, nothing built)

Jake: *"In method et al, I notice the pentaplex decorations extend beyond the
tile (which has a blue base). The thick tile obviously draws one yellow
pentagon and its edges. How about the orange pentagon? is it drawn two times
on thin rhombs? Does the thick tile also draw and orange tile? Are orange tiles
drawn twice?"* Then the design question, which is the point of the section:

> *If I wanted to add another decorating method (similar to curves) which
> confined separate coloring schemes internal to the thin and thick rhomb
> respectively, with blue one of those colors — what would be good names to
> distinguish these styles (would want to keep both independently)? Would the
> innie/outie round/angle logic work correctly in the new decorating method?*

#### What `rhombPentagons` emits, measured

Read off the code and counted over the sun at reach 8 — 498 tiles, 305 thick
and 193 thin:

| | yellow (Pe3) | orange (Pe1) |
|---|---|---|
| per **thick** tile | **1** | **2** |
| per **thin** tile | 0 | **2** |
| draws over the patch | 305 | 996 |
| distinct pentagons | **305** | **533** |

So, to Jake's four questions, in order:

- **The pentaplex overhangs its tile, and that is not incidental.** Only the
  305 yellows lie wholly inside the tile that drew them; **every orange
  overhangs**, and over all 1301 draws just **61.7%** of the pentagon area
  falls inside its own tile. A thick tile's yellow is the one containable
  figure in the whole decoration.
- **Yes, the thick tile also draws orange** — two of them, either side of its
  yellow at distance 2·PENTA_R·cos 36°. The thin draws two and no yellow.
- **The thin's two oranges are different pentagons**, not one drawn twice:
  they sit at C + PENTA_R·e₁ and C + PENTA_R·e₂, on the two edges at that
  corner, PENTA_R = 1/φ².
- **But orange pentagons ARE drawn twice, 463 of the 533.** 996 draws for 533
  distinct. By the tiles that emit one (K thick, N thin): **KN 355, KK 108**
  drawn twice, **K 39, N 31** drawn once. The duplicate is a neighbor reaching
  over the shared edge, and the two copies are the same polygon to **3.7e-15**
  — which is why §(the outie-bleed fix) can deduplicate on the center alone and
  why it must. Yellow never duplicates: 305 draws, 305 distinct, one per thick
  tile.
- **No pentagon is ever claimed as both colors**: 0 centers of 838 carry
  conflicting kinds, so the yellow/orange assignment is globally consistent
  even though it is computed tile by tile.

The 70 singleton oranges are *not* only the patch rim — the nearest sits 1.18
from the origin in a patch reaching 13.2 — so a single-emitter orange is a real
local configuration and not an artifact of collection. Why remains open.

#### Would the innie/outie logic carry over? Partly, and the split is sharp

Three things are tangled under one control, and they separate cleanly:

**The bend transfers as-is.** `bendEdge` needs a chord, an `outward` flag, and
a center to measure "away" from — nothing else. `bend18` and `bend36` are pure
local geometry (at 36° the legs are the 72° arc's own tangents, the
tangent-chord angle being half the arc). `circle` likewise: the arc is the
pentagon's circumcircle cut at two corners, taken about its own center or the
mirror of it across the edge. Both would work on any polygon's boundary on day
one.

**The bisector does not, without new bookkeeping.** `bisectEdge` leans each
tangent half the adjacent *blue wedge* off the chord, and that wedge comes from
`freeWedge`, which reads the occupied directions at a corner out of the
whole-patch arrangement of pentagon centers. A confined scheme has a different
cell set, so it needs its own occupancy index before `bisector` means anything.
It already fails soft — falling back to the circle at the rim and at lone-Pe1
corners — so the fallback path exists.

**The decision of which way to bow does NOT transfer, and this is the real
answer.** `pentaSides` computes, for each edge, M = a + b − C — the mirror of
the center across that edge, which is exactly where the neighboring P1 pentagon
sits — looks up what kind of cell is there, and sets

    outward = (across === pushesInto) === innie

with the cycle yellow → blue → orange → yellow. **So innie/outie is a property
of the P1 adjacency graph over the whole patch, not of the tile.** It is what
makes the two sides of every shared edge disagree, one bowing out where the
other bows in, so the figures interlock with nothing left over.

A scheme confined inside one rhomb has no such graph to consult. Its interior
segments border the next region in the same tile — a local cycle could decide
those — but its boundary segments lie *on the tile edge*, where the cell across
belongs to the neighbor tile's scheme. Two consequences:

- **Outie breaks confinement.** A boundary segment bowed outward leaves the
  tile by construction. Either outie is refused on boundary segments, or the
  confinement is nominal and the figure is clipped, or the scheme accepts that
  its outies overhang — in which case it is not confined and the premise is
  gone.
- **Interlocking across a tile edge is not automatic.** The same prototile
  appears in many orientations and its neighbor may be either prototile, so a
  per-prototile rule cannot by itself guarantee that the two sides of a tile
  edge disagree. Making it do so means a rule indexed by the *pair* — which is
  Socolar's adjacency condition again, and §(the border work) already has the
  machinery for reading those.

#### Naming

The register in use is plain nouns: pentaplex, next-rhomb, kites, curves,
bands, ribbons, isogloss, Kowalewski, afterimage, big rhombs, rhomb groups. The
distinguishing property of the new one is that it stays inside the tile, and
`pentaplex` is exactly the one that does not. Proposal:

| name | why |
|---|---|
| **inlay** (recommended) | marquetry set into a surface — says "inside the tile", which is the whole difference from the pentaplex, and it is short enough for the control |
| **livery** | a paint scheme belonging to a *kind* of thing; stresses per-prototile rather than confinement |
| **facings**, **panels** | accurate, flatter |
| **blazon**, **device** | heraldic, per-shape, but obscure next to the rest of the panel |

`pentaplex` keeps its name and its switch; `inlay` gets its own, so both live
independently as Jake asks. Note that **Kowalewski is already the degenerate
case** — it colors the whole face by its axis — so `inlay` is the finer version
of a thing the panel already has, and the two should probably be neighbors in
the layout, or `inlay` should subsume `kowalewski` as one of its schemes.

#### The taxonomy, measured (Jake, 2026-10-23)

Jake: *"Yes, inlay and what else? context? The kites and next-gen types can be
generated with two styles also. And arcs is also of this non-inlay type
(classified as edge decoration, but I'm not sure). Some decorations only work
with penrose arrow rhombuses, but some, like kowalewski, bands, and any
wieringa work with any LI (barring singular exceptions)."*

He is right on every count, and the three things he names are **three
independent axes**. Counted over the sun at reach 8, 498 tiles:

**A — where the figure lies.** `inlay` wants an opposite, and `context` is the
wrong one for this axis (see C). The pair that says it is **inlay / overlay** —
same suffix, opposite preposition: set *into* one tile against laid *over* the
patch. A third value is needed for the arcs.

| | pieces | wholly inside their tile | area inside |
|---|---|---|---|
| **next-gen** | 2602 | **2602** | **100.0%** |
| **kites** | 1301 | **1301** | **100.0%** |
| **pentaplex** | 1301 | 305 | 61.7% |

So Jake's reading is exactly right: **next-gen and kites are already pure
inlay** and the pentaplex is the only one that is not. "Can be generated with
two styles also" is therefore a real and symmetric offer — next-gen and kites
could gain an **overlay** form (whole deflated rhombs, whole kites, crossing
tile edges and deduplicated the way `drawPentaPass` deduplicates pentagons),
and the pentaplex could gain an **inlay** form (clipped, which `view/growth.ts`
already does, together with `strokeOwnEdges` so the clip is not drawn).

**Arcs are a third thing, and the measurement settles Jake's doubt.** Every one
of the **1992 arc endpoints lies exactly on a tile edge** — at ARC_T = 1/φ²
from the tail, which `edgeCrossing` computes from the edge alone, so both tiles
agree and the curves join. That is the sense in which Jake's "edge decoration"
is right. But they are *not* confined: of 20916 sampled arc points, 1544 fall
outside their own tile, and they split entirely by prototile —

| | arc points outside their tile |
|---|---|
| thick | **0 of 12810 (0.0%)** |
| thin | **1544 of 8106 (19.0%)** |

— because the thin's 36° corner is too narrow for the radius 1 − ARC_T = 0.618
arc at v₂. So arcs are **edge-pinned**: fixed where they meet the edge, free to
bow past it. Proposed third value: `pinned`.

**B — what the decoration reads.** This is Jake's "only work with penrose arrow
rhombuses", and it has a sharp mechanism.

| reads | decorations | needs |
|---|---|---|
| **shape** — r.j, r.k (and v₀/v₂) | bands, Kowalewski, **arcs** | nothing else: any n, any γ |
| **index** — ΣK via `vertexIndex` | height, isoglosses — Jake's "any wieringa" | nothing else: any n, any γ |
| **arrow** — `extremeCorner(r, lo, levels)` | pentaplex, next-gen, kites, arrows | the tile's levels at an **end** of the patch's index range |

`rhombArcs` takes no `lo` and no `levels` — it is built from the two direction
vectors and v₀, v₂ — so **arcs are in the shape class, not the arrow class**.
They are the one Penrose-looking decoration that needs no Penrose.

And the arrow class is Penrose-only for a reason that can be stated exactly:
**the arrow IS the extreme corner, which exists only when the tile's four
levels touch an end of the range.** On a Penrose patch the range is exactly
four levels, so every tile has one:

| | Σγ | levels | tiles | arrowed | ambiguous |
|---|---|---|---|---|---|
| sun | 1 | 4 | 498 | **498** | 0 |
| star | 2 | 4 | 509 | **509** | 0 |
| generic Penrose | 1 | 4 | 498 | **498** | 0 |
| off Penrose | 1.22 | 5 | 512 | 170 | 342 |
| off Penrose | 0.5 | 5 | 500 | 127 | 373 |
| heptagrid | 1.69 | 6 | 509 | 56 | 453 |

Σγ ∈ ℤ gives four levels and a complete arrow marking; anything else gives five
or six and most tiles have no end to point at. `dressingReadings` is the policy
for those — both candidates at half strength, the union of the alternatives —
which is Jake's *"barring singular exceptions"* seen from the other side, and
the second exception is the genuinely singular γ, where tiles stack and there
is no single position to dress at all (§5.-1's seats).

**C — whether it must consult its neighbors.** Here `context` is the right
word, and it is **not** the same question as A. Everything in the panel is
**autonomous** — determined by its own tile — except one thing: the pentaplex's
innie/outie, where `pentaSides` looks up the cell across each edge (M = a + b −
C) in a patch-wide index and bows the boundary accordingly. So:

| axis | values |
|---|---|
| A where it lies | `inlay` · `overlay` · `pinned` |
| B what it reads | `shape` · `index` · `arrow` |
| C what it consults | `autonomous` · `contextual` |

Placing every decoration the panel has:

| decoration | A | B | C |
|---|---|---|---|
| bands | inlay | shape | autonomous |
| Kowalewski | inlay | shape | autonomous |
| arcs | **pinned** | **shape** | autonomous |
| height, isoglosses | inlay | index | autonomous |
| next-gen | inlay | arrow | autonomous |
| kites | inlay | arrow | autonomous |
| pentaplex (straight) | **overlay** | arrow | autonomous |
| pentaplex (innie/outie) | overlay | arrow | **contextual** |

The new confined scheme would be `inlay` · `shape` · `autonomous` — the same
cell as Kowalewski, which is why §5.6-a already notes Kowalewski is its
degenerate case. Being in the `shape` class is the valuable part: it would work
at any n and any γ, like bands and the wieringa treatments, where everything in
the `arrow` class needs Σγ ∈ ℤ.

**Open, for Jake:** which regions, inside each prototile, and which gets blue.
The pentaplex's own answer (PENTA_R = 1/φ², pentagons at the extreme corner)
is what makes it overhang; a confined scheme needs a dissection of the rhomb
itself, and the obvious candidates are already in the project — Robinson's
triangles (§5.5's deflation), the kite/dart cut (§5.4), or the band quads the
tile style already draws.

### 5.6 The pentagons tile style — P1 at the big-rhomb scale (2026-09-18)

Jake: *The P1 tile style does not match my expectations.* Right — the `p1`
style is the **small-rhombs** overlay (a pentagon of circumradius one rhomb
edge on every rhomb-group center), which is one P1 generation off from what
the reference shows. `jake/pentas-bigrhombs.png` is penrose-mosaic's sun, gen
3, *pentas and stars* over *big rhombs*, and its requirement is the one that
matters: **every thick rhomb contains a whole yellow pentagon**, all thick
alike, all thin alike. That is a per-tile decoration, so it went in beside
`curves`, as `pentagons`.

**Read off the picture**, in units of the rhomb edge with R = 1/φ² the
pentagon's circumradius. Thick, C the 72° corner where the double arrows meet
(the index extreme), e1, e2 its edges, d their bisector: the yellow Pe3 is
centered at C + (e1+e2)/φ² with a corner along +d, so its rear corners sit
exactly on the edges at e1/φ² and e2/φ²; the two orange Pe1 are the pentagons
across the yellow's front edges, centers Yc + (2R cos 36°)·(d ± 36°), corners
along −d; everything else is blue — the triangle at C is a fifth of whatever
sits there, Pe5 or star. Thin, V the 144° corner at the *other* end from the
extreme: two orange Pe1 centered on its edges at V + e1/φ² and V + e2/φ²,
corners along the short diagonal, touching at a point; blue elsewhere. Pixel
agreement 99.9% on the thick, 99% on the thin, the rest being stroke.

**Which corner, decided by assembly.** The picture cannot say which corner is
C, so the four corner rules were tried on three gammas and the pieces asked to
meet: an orange pentagon emitted by one tile must be emitted, identically, by
every tile it overlaps. Thick-at-extreme with thin-at-the-other-end assembles
with **0** misses; the other three fail on 350–490 overlaps. The thin's two 144°
corners are its m and m+2 corners — the short diagonal is e1 + e2 — so the
index does tell them apart, which the arrows and curves never needed.

**Consistent with §5.18's recognizer**, seen from the big side: at the extreme
corner the thick shows only blue, and the 5-fold vertex of the sun is a Pe5
center at the big scale exactly as it is a star-group center at the small.
The two overlays differ by φ² in linear scale, as the plan already said of big
and little rhombs.

Colors are penrose-mosaic's: Pe3 yellow, Pe1 orange, Pe5 and the star family
blue. `rhombPentagons` in `geometry/decor.ts`; the test pins the assembly and
the rear corners on the edges. One gotcha, again: a pentagon at the origin
keyed by `toFixed` split into `0.000` and `-0.000` (§4.3).

### 5.7 How P1 worked at all — the small-rhombs overlay, explained (2026-09-18)

Jake: *next-gen and pentagons had relatively simple implementations. I am a
bit amazed that the implementation of P1 succeeded. This was not just two
simple tile shapes. How did you figure it out?*

It was not figured out from the tile shapes, and it was not derived. It stood
on a fact recorded a week earlier and was then measured into place, in three
steps.

**1. The rhomb-group partition was already there (§5.18, 2026-09-09).** Jake's
index observation: lift every vertex to its Wieringa index ΣK. A rhomb's
corners carry m, m+1, m+2, m+1, and a Penrose tiling uses exactly four levels,
so every rhomb spans either the bottom three or the top three — it touches
**exactly one** extreme vertex, never both, never neither. Group the rhombs by
that vertex and the patch partitions with nothing left over, into 5 thick /
3 thick + 1 thin / 1 thick + 2 thin — the star, boat and diamond groups, i.e.
the centers of Pe5, Pe3, Pe1. Measured on 1958 rhombs (none with zero
extremes, none with two) before anything was drawn. So "which pentagon does
this rhomb belong to" was a solved question; P1 only had to draw one pentagon
per group.

**2. The pentagon's placement was read off the picture, not reasoned.**
penrose-mosaic's sun on sun, gen 3, pentas with small rhombs — after Jake
corrected the comparison (it had been star on sun). Measured: every pentagon
is centered on a group center, has circumradius exactly one rhomb edge, and is
turned 36° from the group's spokes — the corners point *opposite* the rhomb
edges leaving the center. At a minimum-index center the spokes go +v_j, so the
corners are at c − v_j; at a maximum, c + v_j. That sign is the whole
orientation rule, one line in `p1Pentagons`.

**3. The assembly check decided**, as it did for pentagons (§5.6) and next-gen
(§5.5). On our own tiling the pentagons from all groups had zero overlaps, and
neighbors sat at exactly distance φ — two inradii, sharing an edge. That is
the test of whether it is a P1 tiling; a wrong placement overlaps somewhere in
a patch of 500.

Two things to be clear about. It works because a pentagon per *group* is
well-defined — the partition guarantees each rhomb exactly one — and the
per-tile drawing just clips that pentagon to each rhomb it reaches. And it is
only half of P1: the Pe family. The St5/St3/St1 tiles are never placed; they
are the gaps, filled blue, which is exactly §5.17's "the St family are
second-class citizens — they own no rhombs". It *looks* complete because the
gaps between the pentagons are precisely the star shapes.

The amazement is better aimed at the index rule than at the implementation:
that is what made a six-shape tiling reduce to "one pentagon per extreme
vertex."

### 5.8 The AR-pattern from the indices, with the thick/thin twist (2026-09-17)

AR is de Bruijn's *arrowed rhombus*. His Fig. 1 (1981, p. 41) is the ground
truth, read at 400 dpi from `jake/597566.pdf`, and it settles a question three
searches could not: the direction of the single arrows is **not** a function of
the endpoint indices — it depends on which tile the edge is on.

**Fig. 1.** Green (double) arrows meet at one corner — a 72° corner of the thick
rhomb, a 144° corner of the thin — and point INTO it. Red (single) arrows sit on
the two edges at the opposite corner, and here the tiles differ:

    thick   singles point OUT of that corner
    thin    singles point INTO it

**In index terms.** The green corner is the extreme, 1 or 4, so the doubles are
the 1–2 and 3–4 edges pointing *into the 1* and *into the 4* — the rhomb-group
centers, which is what Jake said: "the center of the rhomb groups determine the
AR pattern." The red corner is the other end of that diagonal, index 3 on a
(1,2,3,2) tile and 2 on a (2,3,4,3) tile; the singles leave it on a thick and
enter it on a thin.

**Why the twist is forced.** 291 of 387 shared 2–3 edges in a patch are shared by
a thick of one m and a thin of the other, so any rule with one sense for both
shapes conflicts on three quarters of them. Every index-only rule tried —
toward higher, toward lower, doubles in/out with singles fixed either way, and
eight line- and coordinate-parity variants — produced **four** marked
prototiles. Fig. 1's rule produces **two**, thick in/out and thin in/in, with
zero disagreements on 773 shared edges across three gammas. The test pins both.

**What misled the reading of Fig. 2 and the Treisberg slide.** Every clean tile I
read with "singles into the 3" — tile1 in Fig. 2, the blue tile in the slide —
has a 144° angle at its 1. They are thin. The rule was right for them and I had
taken them for thick. The Treisberg slide colors by the same scheme, green on
1–2 and 3–4, red on 2–3; its arrowhead counts are decorative except where they
are not, and are not to be trusted at that resolution.

The `arrows` toggle on the Tile edges row draws this. Off a Penrose patch the
index spans five values and nothing is drawn.

### 5.9 λ, the gridline spacing (2026-09-16)

Recorded, not a task. Every page runs with the lines one unit apart, and that 1 is not named anywhere.
It should be **λ** (§4.3), and it is the one knob inflation needs:

    line n of family j:   x · v_j = λ (n − γ_j)
    K_j(x)              = ceil( x · v_j / λ + γ_j )
    registration gain   = n / (2λ)         (the dual's edge stays 1)

Inflation with de Bruijn is then λ → φλ and nothing else — or φ² for a P1
generation, per the note on inflation. When the time comes the threading is
mechanical and was dry-run today: fourteen sites in `geometry/`, every one of
the form `x·v + γ` or `n − γ`, plus the gain in `view/growth.ts` and
`view/pentagrid.ts`; `computeRhomb`, `solveIntersection`, `computeKTuple`,
`lineRange`, `segmentAt`, `nearestLine`, `regionPoly` and the two scans in
`regularity.ts`. `lambda` would sit on `Pentagrid`, optional, read through a
`spacing(pg)` helper so nothing existing changes. Reverted rather than kept:
Jake, *"Nothing should be done. Just want to make sure it's recorded when we
need it."*

### 5.10 What the ghost lines are, exactly (2026-09-15)

Jake: *"The ghost lines of the 2K-gons are not exactly a dualization of something
on the Pentagrid. Some of the vertex dots within the 2K-gon apparently are."*
Right, and here is the precise version, measured at `Gamma = 0`:

| | tiles | fan corners | real sectors | ghost | edges | real (outline) | ghost |
|---|---|---|---|---|---|---|---|
| thin hexagon | 3 | 7 | 6 | 1 | 9 | 6 | 3 |
| thick hexagon | 3 | 7 | 5 | 2 | 9 | 4 | 5 |
| decagon | 10 | 16 | 5 | 11 | 25 | **0** | **25** |

**The method — there isn't a special one.** The ghost lines are the four edges of
each rhomb `computeRhomb` emits for each pair of the k concurrent lines. It takes
the crossing point and gets the base K-tuple by `ceil` there. At a concurrency
every participating family sits *exactly* on its line, so `ceil` returns the low
index for all of them at once: every rhomb in the stack has the **same** base
tuple `K0`, and they all **fan** from `f(K0)`. Corners are `f(K0)`, `f(K0+e_j)`,
`f(K0+e_k)`, `f(K0+e_j+e_k)`.

**Which dots are real.** A corner is the dual of an actual region iff its tuple
is a *sector* — one of the 2k regions around the point, i.e. an outline corner.
The other tuples in the fan name regions of zero area. `f(K0)`, the all-low
tuple, is a sector only when the k normals fit in a half-plane: true for three
lines, false for four or five. So the decagon's fan point is its center,
`f(empty) = f(all) = 0`, dual to nothing; its five `v_i` corners are ghosts too;
the only real dots the fan touches are the five adjacent-pair sums.

**Which lines are real.** An edge joins two tuples differing by one `e_j`. It is
a genuine Penrose edge iff *both* ends are sectors — and then it is an outline
side. Any edge touching a ghost vertex is a ghost edge: its source segment has
zero length and one end-region has zero area. For the decagon **all 25 are
ghosts**; its outline is drawn by `drawResolutions`, not by the fan.

**The fan is not "the superposition of the tilings."** That phrase had been used
loosely. For the thin hexagon the fan happens to be one genuine tiling — three
rhombs around an interior vertex, all six outline sides present. For the thick
hexagon it is not a tiling at all: it fans from an outline corner, overlaps near
it, and misses the opposite corner. For the decagon it overlaps three-fold at
the center (the ten corner angles sum to three turns).

**The ghost center and the index (2026-09-21).** Jake, marking vertices at
Γ = 0: *index 5 vertices scattered all over the map; nudge the gammas and
there are no 5's.* The decagon's ten rhombs fan from K₀ = (0,0,0,0,0), whose
dual point is the center — a ghost — with index 0, one below the tiling's
1..4; the index range was taken over every rhomb, ghosts included, so the
whole patch read 2..5 until a nudge dissolved the decagon. `indexRange()` now
reads the laid tiling only (the arrows and the rest now draw at Γ = 0). And
the center is the one point with index 0 in the Penrose universe: a 4- or
5-fold concurrency is the only way to make a ghost, no octagon is Penrose
(§5.10), and the decagon is unique. It carries index 5 as well — f(K₀ + 𝟙) is
the same point, Σvⱼ = 0, the 31-not-32 collapse of §5.11 — so the singular
center is where 0 and 5 meet.

**Why the fifth level off Penrose is not the same thing** (Jake: *what's the
difference if we consider the 5's on the non-Penrose to be zeros? Is it
because it disagrees with the neighboring indexes?*). Exactly that. The index
is a height, not a label: along every edge it changes by exactly ±1 (an edge
is one vⱼ, one unit of one Kⱼ), which is what makes ΣK the height the
Wieringa roof stands on, and why the labels cannot be renamed freely — a
vertex at 5 has edges to vertices at 4, and calling it 0 would put edges
climbing four levels at once. Off Penrose the fifth level is a real terrace
of the roof (§5.16's correction: the roof stands on five levels there); every
5 is a genuine vertex one step above a genuine 4, and the tiling is entirely
consistent with it. The decagon's center is the opposite case: the fan's
ghost edges reach it one step *down* from the 1s (so 0) and one step *up*
from the 4s (so 5), and the edge rule assigns it two heights at once. A real
vertex cannot be at two heights; that contradiction is the precise reason
the decagon can be neither tiled by rhombs nor lifted — the roof has a hole
there, and the "vertex" at its center does not exist. It is not that the
index *is* 0 rather than 5; it is that it is *both*, and only a non-vertex
can be. What survives at the center is the index mod 5, where 0 and 5 agree
— adding 𝟙 to K moves the dual point by Σvⱼ = 0, so ΣK mod 5 is a genuine
invariant of position, the 𝟙-coordinate of the 5-cube read modulo the
collapse; the ghost is the one point where the integer lift of that residue
is ambiguous.

**What the ghost lines are good for.** They are a record of the fan, and every
ghost edge parallel to `v_fam` is where that family's zone would cross if the fan
were pulled apart — which is exactly why routing the grow band through them
(`stackChain` in `view/growth.ts`) seals against the neighboring tiles with zero
failures. The ghost vertices are the cube corners from the earlier note: the
regions that *open up* under perturbation.

### 5.11 The deca is the resolution of the 5-fold (2026-09-14)

Jake: *"No the deca is not the 2K-gon decagon, in wieringa it is the queen
(misnamed) patch. It has 2 fold symmetry."* The first Caps row had `deca` as
`Gamma = 0`, the singular point, which is not a tiling at all. Corrected.

**What it is.** One `Pe3` flanked by two `Pe1`: 3 thick + 1 thin, plus twice
(1 thick + 2 thin), so **5 thick + 5 thin, ten rhombs** — which is exactly what
the 5-fold singularity holds, C(5,2) = 10 with 5 of each. That is the clue.

**Where it is.** Nudge `Gamma = 0` in any mirror-symmetric direction with the
total held at zero — `gamma1 = gamma4`, `gamma2 = gamma3` — and the decagon at the
origin resolves into the queen, every time, with the `Pe3` on the mirror axis and
the two `Pe1` straddling it. Measured for five different mirror directions at
e = 0.01, and along the line `(0, e, -e, -e, e)` it persists out to **e = 0.3**;
the line hits a singular couple at e = 1/2 (`gamma0` integral, `gamma1 + gamma4 =
1`). The preset is e = 0.1, comfortably inside — `+1/10` on families 1 and 4, `-1/10`
on 2 and 3, `gamma0 = 0` on the axis. On the Caps row it is **deca**; *queen* is
the wieringa-roof name for the same patch. "Decagon" stays for the k = 5 2k-gon
on the Hunt row, which is a different thing.

**The involution.** Negating the phases flips the queen end for end: `(0,e,-e,-e,e)`
puts the `Pe3` below the origin, `(0,-e,e,e,-e)` above. That is the "magic
mirroring of the sides" Jake remembers from inflation, seen here as `Gamma -> -Gamma`.

**A generic nudge gives the queen too**, just turned. `(e, 2e, 3e, 4e, -10e)` gave
a `Pe3` and two `Pe1` at the same three radii and the same angular gaps —
144/108/108 — rotated. So the decagon's *de Bruijn* resolutions look to be queens
in one of ten orientations, not the 62 rhombic tilings the zonogon admits.

**Counted, and resolved** (2026-10-08): ten it is. The Penrose-reachable
readings of the decagon are orbit C, one pattern in its ten placements, and no
flip joins two of them — §5.0's correction. Jake: *"The 10 rhombs inside the
decagon is resolved. It's rotating cartwheels."*

**On uniqueness.** Jake surmises the queen is the only Penrose tiling with exactly
2-fold symmetry. The mirror-symmetric subspace at `Sum = 0` is two-dimensional;
one direction is translation along the axis, which changes nothing, leaving a
**one-parameter family** in `E-perp` of genuinely different mirror-symmetric
tilings, of which the queen-at-origin segment is `0 < e <= 0.3`. Whether that
whole family is "the queen" moved along its axis, or several tilings, is the open
question — `perpOfGamma` in `acceptance.ts` is the tool to settle it.

The `sunstar.html` button for `c = 0` is relabeled **5-fold**; it never was the
deca.

### 5.12 The Penrose singularity catalog — it has three entries (2026-09-14)

Jake: *"I'm looking for penrose singularities. Gamma must equal 0."* Under that
constraint the hunt closes completely. `geometry/hunt.ts` decides it by arithmetic
rather than by looking, so the answer holds for the whole plane and not a window.

**No octagon is Penrose.**

Not rare — impossible. Since `Sum(v_j) = 0`, at a point where families a,b,c,d meet:

```
x·v_e + gamma_e  =  −Sum(n_j) + Sum(gamma)
```

so the fifth family passes through **that same point** exactly when `Sum(gamma)` is
an integer. Penrose *is* `Sum(gamma) in Z`, so every 4-fold is swallowed by a
5-fold. This is why the map never offered one. Step 7 previously said "the octagon
is real but rare"; it is real and *outside the condition*, which is a different
claim. Release the total and four integral phases give one immediately — that is
the proof, and the classifier still handles it, it is just not a destination.

**The hexagons come in couples.**

The ten triples pair by **shared lone family and complementary pair**:

    012 <-> 134    013 <-> 234    014 <-> 023    024 <-> 123    034 <-> 124

A triple is `{L,P,Q}` with `gamma_L` integral and `gamma_P + gamma_Q` integral. Its
partner is `{L} + complement`, same lone, complementary pair — and `Sum(gamma)` in
Z forces that pair sum too. So the two stand or fall together. **Every couple is
one K122 and one K113**, so at `Sum(gamma) = 0` the thick and thin hexagons only
ever appear together, never one alone. (That invalidated two presets from the
first draft of this work, "Thick hexagon" and "Thin hexagon" alone — both were
non-Penrose without my noticing, and the test caught it.)

**And nothing in the middle.**

Two couples mean two integral phases; their pair conditions drag in two more, and
an integral total supplies the fifth. So the hexagon count is **0, 2 or 10** —
never 4, 6 or 8. The whole catalog, searched exhaustively over every rational
phase vector at denominators 12, 15, 20, 24 and 25:

| state | shows |
|---|---|
| regular | nothing concurrent anywhere |
| one couple | one K122 + one K113, and nothing else |
| `Gamma = 0` | five of each, plus the unique decagon |

Those are the Penrose entries of the reticulum's presets popup (decagon, couple;
regular is the sun). The popup also carries every unique non-Penrose signature —
octagon, 1 thick, 2 thick, 1 thin, 2 thin — seven signatures in all, each checked
against the rule AND against the scan, so a label cannot lie about what the map
shows. `classifySingularities` in `geometry/hunt.ts` is the decider.

**Two things the tests caught.**

- **Preset denominators must divide the gamma set's.** It carries rationals over
  `6000n` — 30000 at n = 5 — so presets over 60 were silently rounded on the way
  in and `7/60` arrived as `0.1167`. The vector on screen was then not the vector
  the rule had been checked against. Presets are over 100, and the round trip is
  pinned.
- **The rationality assumption is load-bearing.** The triple condition is one
  equation `u + phi*v = 0`; it splits into `u = 0` and `v = 0` only because u and v
  are rational, which holds only for rational phases. The dials and wheel produce
  hundredths and thousandths so every reachable phase is rational — but this is
  stated in `hunt.ts` rather than assumed.

**The row stands up straight — Jake, 2026-11-12.** *"I would like to arrange
the presets better. Make them more symmetric... if the gamma's were rotated 72
degrees clockwise, the gridlines would have horizontal symmetry... Am I
correct?"* He was, on every preset, and the catalog now carries his rotations.

Each γ in the catalog gives a grid with a mirror, but the axes sat at 18°, 72°,
126° and 162°, so every button came up tilted a different way. Measured two
ways — the arithmetic condition on γ, and brute force over the reflected line
arrangement, every degree:

| preset | axis was | rotation | axis now |
|---|---|---|---|
| couple | 72° | **restated**, see below | 0° and 90° |
| octagon | 18°, 108° | 72° counter-clockwise | 0° and 90° |
| 1 thick, 2 thick | 162° | 72° clockwise | 90° |
| 1 thin, 2 thin | 126° | 144° counter-clockwise | 90° |
| sun, star | all five | — | 18, 54, 90, 126, 162 |
| deca, decagon | 90°, all ten | — | unchanged |
| regular | **none** | — | none, by design |

**The axes come in two families and a 72° turn cannot cross between them.** In
the frame the page draws, v₀ north: an axis at a multiple of 36° reflects
vⱼ ↦ −v_k, so its condition is γ_{m−j} ≡ −γⱼ; an axis at an odd multiple of
18° reflects vⱼ ↦ v_k, so its condition is γ_{m−j} ≡ γⱼ, a palindrome. A 72°
rotation moves an axis by two steps of 36° and so stays in its family: a
palindromic γ can be stood vertical and never horizontal, an anti-palindromic
one the other way about. The `symmetry` flag — v₀ north or east — is exactly
the switch between the two families, measured: it sends couple's old axis
72° → 162° and 1 thick's 162° → 72°.

That is why **couple could not be turned**: its old `[0,0,0,10,-10]` has only
the reversing kind of axis, and 72° clockwise puts that one horizontal, which
is as close as turning gets. So it was restated instead. Searching the whole
palindromic family γ = [a, b, c, c, b] over twentieths showed that **every
signature in the catalog is attainable with a vertical mirror**, couple
included, and `[0, 0, ½, ½, 0]` is the one it found: a genuine couple — K113 on
families 023, K122 on 014 — with a vertical mirror and a horizontal one. Σγ
went 0 → 1, both Penrose.

A rotation is a relabeling of which family points where, so it does not touch
the tiling, only turns it: the code multiset is identical before and after,
asserted, and every note in the catalog stayed true because none of them names
a family. The existing preset tests pin the TYPE rather than the vector, which
is why none of them had to change — and two new ones pin the arrangement: that
every preset but `regular` is palindromic, and that the lines really are
symmetric about the vertical, by reflecting the arrangement and comparing.

**Is it complete, and what is the octagon? — MEASURED 2026-11-12.** Jake:
*"Do you think it is complete? Is the octagon an exceptional singularity? Is
there an LI class that could possibly have two octagons? Or does every class
have its own octagon with its own family of spokes."*

**Complete.** Exhaustive over every rational phase vector at denominators 4, 6,
8, 12, 20 and 24 — up to 7,962,624 vectors — and the answer is the same set
every time: **eight signatures**, the seven singular ones and `regular`.
Denominator 12 is now pinned in `tools/hunt.test.mjs`, which also leaves no
room for a ninth to appear later.

**No phase vector has two octagons.** Not rare — impossible, and the reason is
in the triple table rather than in the search. For a 4-subset S, the four
triples inside it have **the four members of S as their lone families, one
each**:

    S = 0123   lone families 0,1,2,3   pair sums 1+3, 2+3, 0+1, 0+2
    S = 0124   lone families 0,1,2,4   ...

So an octagon on S needs every γⱼ integral for j ∈ S — and then the pair
conditions are free, being 0 + 0. Two different 4-subsets of five families
cover all five between them, so both would force all five integral, which is
the **decagon**, where `classifySingularities` absorbs the 4-folds into the
5-fold. At most one octagon per γ, and which one is settled by which family is
left out: five choices, one orbit under rotation.

**And every class but Penrose has one.** The excluded family's phase IS the
class: with the other four integral, Σγ ≡ γ_e. So the classes carrying an
octagon are exactly the non-integral ones — measured as 11 of 12, 19 of 20, 23
of 24, every value but 0.

**The octagon is the decagon with one family slid off, and the slide is the
class.** §5.12's identity x·v_e + γ_e = −Σnⱼ + Σγ says how far: with the other
four integral it reduces to a miss of exactly **Σγ**, in gridline units along
v_e. Measured at Σγ = 1/2, 1/4, 1/10 and 1/3 — four families through the point
at distance 0 to the last digit, the fifth at 0.5000, 0.2500, 0.1000, 0.3333.
Slide it back to zero and the octagon closes into the 5-fold.

So yes, the octagon is the exceptional one, and now in a sharper sense than
"not Penrose": it is the **only** signature that no Penrose γ can have, the
only one that cannot occur twice, and the only one whose shape is a continuous
function of the class it lives in. Σγ = 1/2 is its most spread-out case — the
fifth family exactly halfway between two of its own lines — which is why the
preset sits there, and that class is also the one that deflates into Penrose
(§12.1).

### 5.13 The superposition, and how it went missing (2026-09-14)

**The regression.**

The lines inside every 2k-gon are the **C(k,2) superposed rhombs**, drawn where the
construction puts them. Nothing synthesizes them; they are ordinary rhombs that
happen to share a crossing, and they join vertex dots that were being drawn all
along. `f7a4a7e` had them. `469dbcb` took them away, and its own commit message
states the rule it broke:

> those now take no fill and no arc, while **edges and vertices are untouched**

The filter went onto three layers when it belonged on two. Tiles filtered
correctly, arcs filtered correctly, vertices correctly did not — and edges wrongly
did, which hollowed out every 2k-gon. One line. The rule was already written down
in this file, under *"Vertices, then edges — these are wanted"*, which is worth
noticing: it was recorded, agreed, and then violated by a filter added for a
different purpose.

**The rule, stated once more so it is testable:** at a concurrency a fill asserts
which of the many rhombic tilings of the 2k-gon is real, and an arc asserts a
shared edge to join across when inside a stack there is none. Edges and vertices
assert neither. `containers.test.mjs` now pins it by comparing the edge count
against the fill count at Gamma = 0, and the arcs/edges *ratio* against a regular
configuration — the raw arc count says nothing, since the decor layer strokes two
arcs per rhomb where the edge layer strokes one.

**Two measurements.**

**The five octagons are the 4-faces of the 5-cube.** Where k lines meet, each
`K_j` is free either way, so the surrounding regions are the 2^k corners of a
k-cube and `f` projects it into the plane: the shadow is the 2k-gon, the 2-faces
are the C(k,2) rhombs, the monotone surfaces are the rhombic tilings. Drop one
generator and the rest is a 4-cube, which projects to an octagon — five of them,
unit sides, centers at radius 1/2 and **72 degrees apart** (54, 126, 198, 270,
342). This confirms "the decagon is five octagons turned" above, and explains why:
they are sub-cubes, not an accident of the drawing.

The decagon's cube has **31 corners, not 32** — `Sum v_j = 0` collapses `f(empty)`
onto `f(all)` — 80 edges, and 21 corners strictly inside the outline. That count
is why drawing the cube itself is unreadable: tried, and Jake's verdict was "the
decagon is too busy". The superposed rhombs are the right object; the cube is the
explanation for their structure, not a thing to draw.

**Correction — the thin hexagon has two tilings, not one.** The note above that
K122 and K113 are "not superposable" is right and stands: they are not congruent,
144/108/108 against 144/144/72. But the stronger claim, that K113 "has only one
vertex mapped to its center and thus has only one tiling combination by rhombs",
does not survive measurement. Both hexagons have exactly **two** interior cube
corners, and perturbing Gamma 400 ways reaches both in each case — thick 64/66,
thin 74/90. Every 3-cube has two monotone surfaces and neither hexagon is an
exception. The one interior point that is genuinely unreachable is the **decagon's
center**, realised 0 times in 400, which is the `f(empty) = f(all)` collapse.

**Also landed.**

- **`hoverEdge` is wired.** It had sat in the feature list, the panel and the
  correspondence table with nothing reading it. A gridline segment separates two
  regions, so it is dual to the **edge joining the vertices those regions become** —
  the same map as region → vertex and crossing → tile, one dimension down.
  `segmentAt` finds the bracketing crossings and the regions either side;
  `nearestLine` picks the line. Hit-test order is crossing, then segment, then
  region: a point, a line, an area, or the line swallows every hover near a
  gridline. Verified against a collected patch — for every dual edge comfortably
  inside it, 1175 of 1175 were genuine tile edges.
- **The scan ran only when the meter or loupe wanted it**, but the tile and edge
  layers draw the 2k-gons from that same scan. On any page without `controls` the
  resolutions were never drawn at all. `scanSmallRegions` now also runs when the
  tiling needs it, and the factory test that asserted the old behavior was
  measuring a viewport with tiles on — it now measures a grid-only one, which is
  the saving it was always about.

### 5.14 Naming the resolutions, and what a Penrose setting should be (Jake, 2026-09-13)

**The angle code — Jake's scheme, and it is complete.**

A 2k-gon is named by the **supplements of its angle sequence**, in units of
`180/n`: a digit `d` is a vertex whose interior angle is `180 - d*(180/n)`, which
is the gap between two consecutive generator directions. Sorted, those digits are

> **a partition of n into k parts, always** — the gaps span a half turn, so they
> must add to n.

Which makes the available shapes exactly the **partitions of n into two or more
parts**. Verified both ways: n = 5 gives six codes and six partitions, n = 7 gives
fourteen and fourteen, identical sets.

    14     thin rhomb          113    thin hexagon
    23     thick rhomb         1112   octagon
    122    thick hexagon       11111  decagon

The code is the real name — it needs no lookup table, it says the shape's angles
outright, and **nothing about it changes when n does**, which is the whole point
of the `zeta_n` nomenclature. Friendly names ride along where one has been earned.
`describeResolution` now reads "K122 thick hexagon · 2 thick + 1 thin".

**Jake had not noticed there are two hexagons**, and they are not congruent —
"not superposable". K122 is 144/108/108 and holds 2 thick + 1 thin; K113 is
144/144/72 and holds 1 thick + 2 thin. Worth saying that the thick/thin content
follows from the code, so the code alone distinguishes them.

**And the decagon is five octagons turned.** Dropping any one of the five
generators from K11111 leaves K1112, and the five choices are rotations of each
other — a superposition in the same sense the rhombs are.

**Singularities stay on, and want hunting.**

Jake: *"Singularities happen, this one just happens to be in your face because our
initialization happens to be quote illegal unquote."* So the layer stays on by
default and the rest follows from assuming they occur.

The next thing was **finding** them — now the presets popup on the reticulum,
decided by `geometry/hunt.ts` (§5.12). The rules:

    3-fold   gamma_L in Z  AND  gamma_P + gamma_Q in Z   — no other integral phase
    4-fold   four integral phases                        — rare, and real
    5-fold   all five                                    — unique, Gamma = 0

**What a Penrose setting is, and what it does on a 2k-gon.** Built as stated,
and pinned by `containers.test.mjs` (§5.13). The layers behave differently over a
singularity, deliberately:

- **Vertices, then edges** — these are wanted. They give a singularity structure
  and make it legible rather than decorating it.
- **Tiles, especially opaque ones** — NOT over a 2k-gon. An opaque fill asserts a
  layout that the superposition does not have, which is the same objection that
  stopped the rhomb tiling being drawn.
- **Arcs and the other decorations** — curtail them on a 2k-gon unless a sensible
  reading is found. An arc joins across a shared edge by construction, and inside
  a superposition there is no shared edge to join across.

The longer list that went with it — the two-color composites of the bands, the
five-color tiling at full width, isoglosses, index shading, transparency — is the
Tile style / Tile shade / Tile edges rows of the panel.

### 5.15 One deliberate singularity, and the space a resolution takes (Jake, 2026-09-12)

**Only one deliberate singularity, and that is provable.**

Jake's intuition: with exact arithmetic there should be essentially **one**
singularity available on purpose. It falls straight out of the exact criterion.

A triple is singular iff `gamma_L` is an integer AND `gamma_P + gamma_Q` is an
integer. On the **uniform** family every offset is `c`, so the two conditions
become `c` in Z and `2c` in Z — and the first implies the second. Hence:

> Within the symmetric family, `Gamma` is singular **iff c = 0 (mod 1)**, and then
> all ten triples go at once.

One configuration, the five-fold one, and nothing else. Everything else singular
requires leaving the symmetric family. That is why the reticulum's symmetric mode
can be swept without ever tripping over a singularity except at the origin.

**Reserve the space for the resolution — verified.**

k concurrent lines dualise to a 2k-gon, which decomposes into C(k,2) rhombs. For
n = 5, enumerated over every subset:

    3 lines -> hexagon,   3 rhombs    2 thick + 1 thin   x5   {012}{014}{034}{123}{234}
                                      1 thick + 2 thin   x5   {013}{023}{024}{124}{134}
    4 lines -> octagon,   6 rhombs    3 thick + 3 thin   x5
    5 lines -> decagon,  10 rhombs    5 thick + 5 thin   x1   {01234}

Jake's counts confirmed: the hexagon really does have exactly **two** combos, and
the octagon is "a boat and two thins" — a boat being 3 thick + 1 thin, so
3 + 1 + 2 = the 3 thick + 3 thin measured. The decagon's 5 + 5 is the
configuration already measured at `c = 0`.

The ten hexagon subsets are the same ten triples as `TRIPLES` in
`geometry/regularity.ts`, split five and five by combo — a second reading of the
same table.

**Lutfalla states the rule and draws it** (`multigrids.pdf`, gitignored; DOI
10.4230/OASIcs.AUTOMATA.2021.9):

> "In this dualization process each cell or mesh of the multigrid is sent to a
> vertex of the dual tiling [...] and each intersection point of the multigrid is
> sent to a tile of the dual tiling. **The dual of an intersection point where k
> lines intersect is a 2k-gon with unit sides** as shown in Figure 3 for the case
> of 5-fold multigrids."

Figure 3 draws the cases left to right: two lines to a rhomb, then three lines to
a **hexagon**, then four lines to an **octagon**. The decagon is not drawn but is
the same rule at k = 5. His definition of singular is ours: "at least one
intersection point where at least 3 lines intersect".

**And his Proposition 3 is the determinant condition in `regularity.ts`.** For
odd n, with `r_j` in `Z - gamma_j`, a grid is regular when

    r_0 sin(2(p-q)pi/n) + r_p sin(2q pi/n) - r_q sin(2p pi/n) != 0

for every triple. That is exactly the expansion this repo's `regularity.ts`
header derives from the 3x3 determinant, relabeled to families 0, q, p — so the
exact n = 5 criterion here is **Proposition 3 specialized to five and then split
over Q(phi)**, which is the step Lutfalla does not take and says does not
generalise. Good to know the derivation agrees with the published one rather than
merely not contradicting it.

**Built** as `geometry/resolve.ts`: a concurrency is drawn as the 2k-gon it
dualizes to, the space the rhombs would occupy if the lines were pulled apart,
and `describeResolution` names it from the combo — "K122 thick hexagon · 2 thick
+ 1 thin" rather than "3 lines".

### 5.16 The reticulum: what changed in the doing (2026-09-11)

The plan was five axes on a decagon, each family's phase sitting on its own
grid direction so that mod 1 is structural rather than enforced; wheel primary,
hundredths a notch and thousandths with shift; the same `{element, sync}` handle
as the dial bank so a page swaps one for the other. `src/ui/reticulum.ts`,
`mountReticulum` in `view/controls.ts`; SVG, pure view, no pentagrid mathematics
inside it.

Two revisions from Jake once it was running:

- **One line per family, not a train of hatch marks.** The reticulum draws the
  single line of family j nearest the origin, as a chord perpendicular to its
  axis at distance `frac(gamma_j) * SPACING`. Mod 1 survives the change — a whole
  turn reproduces the chord exactly, and a test pins that at gamma = 0, 1, -2 and
  7.25 — but the wrap is now a visible return rather than an invisible slide. A
  clock hand passing twelve, which is the metaphor the labels ask for anyway.
- **Labels round the rim, on their own axes**, colored, with the dependent one
  grayed. For an untwisted star they land at 0, 72, 144, 216, 288 degrees;
  `setSymmetry` turns them with their axes, since they are placed from
  `directions` rather than from fixed angles.

**Sigma joins the lock group — a model change.** Clicking a colored label makes
that offset the dependent one. Clicking **Sigma at the hub** makes the *total*
the dependent member: nothing holds it, and all n offsets are free at once.
Exactly one of the n+1 is gray, always.

That needed `GammaSet` to accept `setLocked(-1)`: `relock()` now recomputes
`sumQ` from the offsets instead of writing a dependent one, and the guard skips
its `q[locked]` check. `setSum` on an unconstrained set spreads evenly, since
there is no index left to absorb a change. **The dial bank gets the same
behavior** — its Sigma readout is clickable and grays the same way — because the
change is in the model, not in either view.

**Since then.** It floats (`ui/floating.ts`: draggable, resizable, position and
width remembered), carries the presets popup whose choice names the title bar,
and is on every page with the slider bank folded beneath it. Presets call
`setLocked(-1)` before writing so a locked index cannot fight the values. Both
controls drive one `GammaSet`; nothing should assume there is exactly one set
per page.

### 5.17 Inflation — nothing implemented, and the open question (2026-09-10)

Reference images, both in `jake/` (untracked):

- `levelonetiling.gif`, from the AMS feature column on Penrose tilings. The
  **Robinson** step: each rhomb is cut into half-triangles (gray) and the pieces
  reassembled into rhombs **phi** times larger (black). Linear ratio phi.
- `next-gen-penrose-type-1.gif`. The **P1** step: heavy black outlines mark the
  next generation's pentagons and star laid over the small P1 tiles. Linear ratio
  **phi^2**, and the child group sits **inside** the ancestor pentagon, which is
  what makes it look turned over.

**Jake's observation, and why it matters here.** Under Robinson inflation a **Pe5
rhomb group becomes a smaller St5 rhomb group**, ratio phi. That is the Sun/Star
relationship in motion, and it makes a prediction this plan can already state
sharply. Sun and Star are not different LI classes — every Penrose tiling is LI
with every other — they differ only by what sits at the center, and we now know
which gamma gives which: Sigma-gamma = 1 and 4 are Suns (origin index 5 is an
extreme), 2 and 3 are Stars (origin index 5 is a middle level). So **inflating a
Sun should produce a Star**, and the map on Sigma-gamma ought to be visible in
those four values. Untested — there is no inflation to test it with.

**Settled: big rhombs and little rhombs are TWO inflations apart**, i.e. one full
P1 generation, phi^2 — not the intermediate phi level. That closes the question
left open in §5.21, and kills the guess made there that
`penrose-mosaic`'s small/large rhomb pair might already be the missing half step.
It is not; it is a whole P1 generation. [[penrose-mosaic-rhomb-groups]] updated.

**The open question: what does inflation do to the pentagrid?** Is there a
formula taking gamma to gamma-prime for each of the two steps? Penrose only, so
Sigma-gamma = 0 throughout (or any integer — same LI class).

What can be said without doing the work:

- Inflation is a linear map on R^5. On E-parallel it multiplies by phi; on
  E-perp it must act by the **Galois conjugate**, -1/phi, since that is the
  other embedding of Q(sqrt 5) and E-perp is the conjugate plane. So the
  expected shape is that gamma's perpendicular coordinates **contract by 1/phi
  and change sign** each Robinson step.
- Sigma-gamma is preserved: Penrose maps to Penrose.
- **There is no flip, and an earlier draft of this section was wrong to look for
  one.** Jake: the P1 generation does not really flip — the inflated group sits
  *inside* the ancestor pentagon, and an inscribed pentagon is simply turned. It
  is the pentagram relation, measured here to be sure: outer/inner circumradius
  **phi^2 = 2.618034**, turned **exactly 36 degrees**, determinant +1. A rotation,
  not a reflection. Point-up becomes point-down, which reads as upside down and
  is not.

  That removes the tension the draft recorded. Two Robinson steps give
  (-1/phi)^2 = +1/phi^2 on E-perp, orientation preserved, and the P1 step's
  apparent flip is the 36 degree nesting rotation rather than a sign. Two P1
  generations turn by 72, a pentagon symmetry, so orientation returns. Nothing is
  anomalous and no code should be written expecting a reflection.

**The gen-2 substitution, in rhomb groups (Jake, 2026-09-10 — verified).** Jake
gave the compositions and they check out exactly against `wieringa-roof`'s own
expansion (`generatePatch(seed, true, 2)`, counting leaves that emitted rhombs):

    gen 1                       gen 2                              rhombs
    Pe5 = star                  Pe5 -> star + 5 boats                25
    Pe3 = boat                  Pe3 -> star + 3 boats + 2 diamonds   23
    Pe1 = diamond               Pe1 -> star + boat  + 4 diamonds     21
    St5 = (nothing)             St5 -> 5 diamonds                    15

Gen 1 is one group per tile, so gen 2 is where the **complete set** first
appears and the substitution becomes visible. The St5 line confirms the earlier
correction: a star does emit from gen 2 on, as five diamond groups, and those are
its five `Pe1` children.

As a matrix on rhomb groups, every pentagon makes **exactly six** groups:

    Pe5 -> 1 star + 5 boat + 0 diamond
    Pe3 -> 1 star + 3 boat + 2 diamond
    Pe1 -> 1 star + 1 boat + 4 diamond

The Pe-only block therefore has dominant eigenvalue exactly 6 — but that is not
the growth rate, because the St family feeds back in (St5 makes five Pe1). The
true rate is below.

**Measured: a P1 generation is phi^4 in count, hence phi^2 linear.** Rhomb count
seeded on Pe5, generation by generation:

    gen     1     2      3      4       5        6        7
    rhombs  5    25    140    835    5225    33820   223835
    ratio    -  5.000  5.600  5.964  6.257    6.473    6.618      -> phi^4 = 6.854

The shortfall from phi^4 falls by roughly 1/phi each generation, which is the
boundary of a seeded patch. **This settles §5.21's caveat that nothing there
had been measured in this repo: it has been now.** One P1
generation is linear phi^2, and the count/area factor is phi^4.

**The mosaic is the heart; real was the expansion (Jake, 2026-09-10).** Worth
having straight, because the natural assumption is backwards. The originating
program was **penrose-mosaic** — the discrete tiling — not tiles, and the real
geometry came later as an expansion of it. **Real does not even need the
wheels**: five-fold symmetric coordinates are just sines, cosines and phi. The
wheels exist for the *discrete* side, where the arithmetic is integer and exact.

So "the wheels are an artifact of the discrete tiling" is exact, not loose, and
the intermediate-level work below belongs in the discrete world by default rather
than as a port to it.

**The wheels skip a level, and the missing one is a subtraction (Jake,
2026-09-10 — verified).** Jake's diagnosis of why the Fibonacci-like series in
the wheels reads "far off": it skips numbers. Confirmed from the recurrence
itself, `wieringa-roof/src/geometry.ts:146`, which on a 10-spoke wheel is

    next[k] = w[k-1] + w[k] + w[k+1]

Three unit vectors 36 degrees apart sum to `(1 + 2cos36) * w[k]`, and
`2cos36 = phi` exactly, so that factor is `1 + phi = phi^2`. **The wheels step by
phi^2 per generation, and never rotate** — the sum is parallel to its middle term.
So the sequence is every *other* Fibonacci index, which is exactly why fitting a
Fibonacci recurrence to it looks wrong.

Because consecutive wheels are parallel, the intermediate is trivial, and there
are two equivalent one-liners for it:

    drop the middle term   w[k-1] + w[k+1]   =  2cos36 * w[k]      = phi * w[k]
    or subtract            next[k] - w[k]    =  (phi^2 - 1) * w[k] = phi * w[k]

Both work for the same reason, `phi^2 = phi + 1`. Measured: 2.618034 for the
three-term sum, 1.618034 for either intermediate, all on the same spoke
direction. Jake's bet that this would be easy is correct — it is one subtraction.

**This matters more than a tidy-up.** That intermediate wheel *is* the Robinson
level, and in wheel terms it has a two-line construction.

**Not unfound — already explored (Jake).** "There's a whole set of discrete tiles
in between, ready to generate." `penrose-mosaic`'s wheels use the same three-term
successor and carry an exact integer deflation (`predecessorPoint` /
`interpolateWheel`, round-trip verified over 20,000 triples). So the intermediate
is a two-term sum instead of a three-term one, exact in integers. **Inference, not
verified**: nobody has run the two-term sum on the discrete wheels and looked at
what comes out, or whether it lands as a clean set of the six P1 shapes.

**The Fibonacci extrapolation was applied across a skip.** The discrete wheels
were extrapolated with `k(n+2) = k(n) + k(n+1)`, ratio φ, but a wheel generation
steps by φ² — every other term. Either stay on the φ² ladder with
`a(n+2) = 3a(n+1) − a(n)` (since φ⁴ = 3φ² − 1; reproduces F(2n) exactly), or
generate the intermediate and plain Fibonacci is right again.
**The St* family are second-class citizens (Jake, 2026-09-10).** Not a figure of
speech — it is structural, and it is why the round trip below is stuck:

- **They own no rhombs.** At gen 1 an `St*` emits nothing at all; it is a gap.
  From gen 2 it emits only through its `Pe` children.
- **There is no St rhomb group.** The three groups — star, boat, diamond — all
  center on `Pe5`, `Pe3`, `Pe1`. Nothing centers on a star.
- **`clusters.ts` is blind to them by construction**, since it partitions *every*
  rhomb into a Pe group and leaves nothing over.
- **They are outnumbered**, and the ratio converges on phi^2:

        gen        4       5       6       7
        pentagons  221   1406    9196   61261
        stars       50    400    2965   21210
        Pe:St     4.420  3.515   3.102   2.888     -> phi^2 = 2.618

- Even the **naming** favors the other side: the *star rhomb group* lives at the
  center of a `Pe5`, which is the sun. See the vocabulary correction above.

**Settled exactly, and all six are powers of φ (2026-11-25).** The ratio above is
not just a limit the counts creep up on. The full substitution matrix over the six
P1 types has Perron eigenvalue **φ⁴ = 6.854102**, and its left eigenvector is the
limiting census:

    Pe1 = φ⁻²        Pe3 = φ⁻³        Pe5 = φ⁻³/√5
    St1 = φ⁻⁴        St3 = φ⁻⁵        St5 = φ⁻⁵/√5

So `Pe5:St5 = Pe3:St3 = Pe1:St1 = φ²` **per type**, not only in the aggregate —
and the aggregate is `(φ/√5) : 1/(φ√5)`, which is φ² again. Both families share
the internal ratio `1 : √5 : √5 φ`. This also finishes the "dominant eigenvalue
exactly 6" remark above: 6 is the Pe-only block, and φ⁴ is the true rate once the
St feedback is counted.

**The classic palette collapses the six to three, and the collapse is clean.**
`Pe3` yellow, `Pe1` orange, `Pe5` *and the whole St family* blue — `p1Palette:
"classic"` in `view/pentagrid.ts`, painted by `rhombPentagons` in
`geometry/decor.ts`. Blue is `φ⁻³/√5 + 1/(φ√5)`, which is exactly **φ⁻²**,
because `φ⁻¹ + φ⁻³ = √5 φ⁻²`:

        blue    Pe5 + St*   38.1966%   φ⁻²
        yellow  Pe3         23.6068%   φ⁻³
        orange  Pe1         38.1966%   φ⁻²

**blue : yellow : orange = φ : 1 : φ**, over `2φ + 1 = φ³`. Blue and orange come
out exactly equal: the ground is as common as the orange pentagons, tile for tile,
and yellow is 1/φ of either.

Weighted by the rhombs each color's tiles emit — the St family emits none, so blue
draws only `Pe5`'s star group — the same census in units of 1/φ⁵ is blue **√5**
thick and **no thin**, yellow **3** thick + **1** thin, orange **φ** thick + **2φ**
thin, with the columns summing to φ⁴ thick and φ³ thin. So **thick : thin = φ**
falls out of the palette as well, and **every thin rhomb is yellow or orange**.

By *area* none of it is a power of φ — blue 31.6294%, yellow 26.1153%, orange
42.2554%, where only `orange:yellow = φ` survives, those being two pentagons of
one shape. The φ : 1 : φ result is a **count**, and §5.6-a's overhang is a second
reason not to read it as paint: an orange pentagon straddles two tiles.

Derivation, the matrix and the area weighting:
[`wieringa-roof/HEXAHEDRA.md` Part 3](https://github.com/Jakeoil/wieringa-roof/blob/main/HEXAHEDRA.md#part-3--the-distribution)
— subsections *The classic palette* and *The same census by color*. The warning
there applies here: **a finite patch will not show these numbers.** Convergence is
boundary-dominated, and a `Pe5` at generation 6 still reads `St3` at 6.25% against
the limiting 9.02%. Verify against the eigenvector, never against a patch.

**The counterweight, and the way out.** [[penrose-mosaic-rhomb-groups]] records
that the St family emits no small rhombs "— in the dual it is the other way
around". So second-class is an artefact of looking from the rhomb side: in the
dual construction the St family is the one that carries. That is the obvious lead
for completing rhombs -> P1 — **recover the Pe tiles from the primary rhombs and
the St tiles from the dual** — and it is the same thing as the parked **Sun/Star
overlay** (TODO 4a), whose stated goal is that the overlaid pattern produces a P1
tiling with one pattern on thick and the other on thin. Worth noting the warning
attached to it: `goThickDual` / `thinDualRhomb` are built from the p and s wheels
rather than t, *may* be a genuine dual, and must not be blanket-renamed.

**The round trip, and what it would buy (Jake, 2026-09-10).** The six P1 shapes
— Pe5, Pe3, Pe1, St5, St3, St1 — each convert to a rhomb group of small rhombs,
and the conversion goes the other way too. That is mutual local derivability
made concrete, and it gives a *visual* conversion in both directions.

The payoff Jake names: with both directions in hand you can **see the Robinson
inflation of P1**. Since P1 generations are phi^2 apart and a Robinson step is
phi, the chain

    P1(n) -> rhombs -> one Robinson step -> rhombs -> P1

lands *between* P1 generations. That is the intermediate phi level, expressed
back in the six P1 shapes — exactly the thing §5.21
called unfound. It turns an open question into a construction.

**State of the two directions.**

- **P1 -> rhombs: implemented**, in `wieringa-roof`'s `emitRhombs` — star group 5
  thick, boat 3 thick + 1 thin, diamond 1 thick + 2 thin.
- **rhombs -> P1: half implemented.** `geometry/clusters.ts` recovers the **Pe**
  family and only that. Measured on a patch of 546 interior vertices: the 146
  extreme-index vertices own a cluster, all of them, and of the 400 middle-index
  vertices **none** does. So Pe* centers are exactly the extreme-index vertices —
  which is the rule the recognizer is built on, seen from the other side.
- **The St family is invisible to it**, because St tiles own no rhombs. Nothing
  is left over for them: the recognizer partitions *every* rhomb into a Pe group.
  So a full rhombs -> P1 conversion has to *place* the stars, boats and diamonds
  rather than read them off the rhombs.

**Lead for finding the St tiles.** They are the gaps in the Pe layout, and the
Sun/Star result says where to look: at Sigma-gamma = 2 and 3 the origin has a
middle index, owns no cluster, and sits inside an **St5**. So St centers live
among the middle-index vertices. Not all of them — 400 middle-index vertices in
that patch is far more than the St tiles it can hold — so the open part is which
subset, and by what local rule. That is the next concrete thing to work out, and
it is the last piece of the round trip.

**Nothing is implemented.** `pentagrid` has no inflation and no deflation. What
it does have is half the picture in one direction: `geometry/clusters.ts` reads a
rhomb patch up into P1 clusters (Pe5/Pe3/Pe1), which is one P1 generation of
recognition. Missing is the map itself, the Robinson half-step, and any way to
iterate. TODO, and it is the prerequisite for the deflation-tower idea above —
that proposal drives `acceptance.ts` from a tower nobody can currently build.

### 5.18 Caps, the index, and sun versus star (2026-09-09)

Prompted by Levochik's `Penrose_LI_classes.svg` on Wikipedia's *Aperiodic tiling*
(CC BY-SA 3.0, so we should redraw rather than embed). Eighteen patches, 6 across
and 3 down — the SVG is internally 3x6 with `matrix(0,1,-1,0,8833.5,-0.5)`
rotating it. Rendering note: `qlmanage` forces a square and silently gives a 3x3
crop; ImageMagick has no SVG delegate here; headless Chrome is correct.

**Measured: all eighteen are origin-centered.** 72 and 144 degree self-agreement
0.70-0.85 against a 0.21-0.28 control at 30/50/100 degrees. Five-fold symmetry
about the origin forces every offset equal — rotating by 72 sends v_j to v_{j+1},
so family j's lines land on family j+1's only if gamma_{j+1} = gamma_j mod 1. So
the figure is the *uniform* family Gn(c), one parameter.

**Sum arithmetic.** With every offset equal to c, Sigma-gamma = 5c. If c runs over
[0,1) then Sigma-gamma runs over [0,5) and the LI-class circle is traversed FIVE
times. One lap — the complete gamut — is c in [0, 1/5). The eighteen are a finite
sample of a continuum, and *origin-centered* is a second restriction: for a fixed
Sigma-gamma you can spread the dials and get a different tiling in the SAME LI
class with no symmetry at all. They are the symmetric representatives.

**Jake was right about mod 1.** Sigma-gamma = 2.5 and 0.5 are the same LI class.
Confirmed: flowers at both, none at integers or generic values.

**Cap = a minimum of the vertex-type count.** Sweeping Sigma-gamma at n = 5, in a
+-12 window:

    Sum  0.000  types  7   <== MIN      Sum  1.000  types  7   <== MIN
    Sum  0.375  types 12               Sum  2.000  types  7   <== MIN
    Sum  0.500  types 11               Sum  2.500  types 10

A sharp dip to 7 (classically 8; rare types need a bigger window) exactly at
integer Sigma-gamma, 10-12 everywhere else. Penrose is the minimum-complexity
member of the family, which is exactly the cap idea.

**No harmonics at 1/3 or 2/3.** The only distinguished points in [0,1) are
Sigma-gamma = 0, the type-count cap, and 1/2, where the ten-thin flower appears.
The flower band is Sigma-gamma in [0.34, 0.64], a symmetric staircase peaking at
1/2 (density 0, 5, 11, 21, 11, 5, 0) — the symmetry about 1/2 is the mirror
identification Sigma-gamma <-> 1 - Sigma-gamma. Nothing happens at 1/3.

**The index runs 4 values at integer Sigma-gamma and 5 otherwise.** The sharpest
Penrose test in the whole family:

    c     Sum   types  flowers  index    levels
    0.00  0.00    7      0      1..4       4    integer
    0.05  0.25   11      0      1..5       5
    0.10  0.50   12      9      1..5       5
    0.20  1.00    8      0      2..5       4    integer
    0.40  2.00    8      0      3..6       4    integer
    0.50  2.50   13     10      3..7       5

Reason: Sum_j v_j = 0, so Sum_j (x . v_j) = 0 and the index Sum K is a sum of five
ceilings of numbers totalling Sigma-gamma. An integer total collapses one case.
That is de Bruijn's index result, arrived at by measurement here.

**Correction — the Wieringa roof is NOT Penrose-only.** Checked at Sigma-gamma =
0, 0.5, 1, 1.23, 2.5: every lifted edge is exactly sqrt(5)/2 (max deviation 2e-15)
and every index step is +-1. The roof stands for the generalised tilings too; it
just sits on FIVE levels instead of four. The roof's restriction is n = 5, which
is a different thing from Sigma-gamma integer, and it is easy to slide between
them.

**The star/sun question was misframed here at first** — measured as P3 vertex
figures, every uniform c put five fat rhombs at the origin and the conclusion
"there is no star" followed. Wrong vocabulary: sun and star are P1 patch names
(§4.3), a star's center is an `St5` *gap*, and vertex probing could never find
it. The cluster recognizer settles it below.

**n = 7 has no Penrose-like cap.** At exact integers and halves:

    Sum   0.0  0.5  1.0  1.5  2.0  2.5  3.0  3.5
    types  23   24   21   25   20   23   25   20
    levels  6    6    6    5    6    6    6    5

No dip at the integers — the type count wanders in 20-25 with minima at 2.0 and
3.5 that are not obviously structural. The index span is 6 (= n-1) at most sums
and 5 at 1.5 and 3.5, which does *not* follow the n = 5 pattern of "integer gives
n-1". Measured, not explained. So the thing that makes Penrose special at five
appears to have no analogue at seven, which is worth saying on grow7.html.

**Ideas, not yet built.**

- ~~A *tweaking mode* for the dials~~ — the presets popup is this.
- Our own version of the LI-class grid: a row of patches across Sigma-gamma in
  [0,1), same even split, so the flowers appear and disappear as you sweep. All
  the geometry exists; it is a layout job.
- ~~Read Figure 3 of `multigrids.pdf`~~ — done, §5.15.

Two measurement gotchas from here are now standing rules (§4.3).

**The cluster recognizer (`geometry/clusters.ts`), and it settles Sun/Star.**

The rule is local and exact. Lift every vertex to its Wieringa index; a rhomb's
corners carry m, m+1, m+2, m+1, and Penrose uses exactly four levels, so a rhomb
spans either the bottom three or the top three and touches **exactly one**
extreme. Grouping rhombs by that vertex partitions the patch with nothing over:

    5 thick + 0 thin   star rhomb group     center of a Pe5  (the SUN)
    3 thick + 1 thin   boat rhomb group     center of a Pe3
    1 thick + 2 thin   diamond rhomb group  center of a Pe1

Measured on 1958 rhombs: no rhomb without an extreme, none with two, and 100% of
groups away from the patch edge are one of those three at every radius tried.
Off the integers the index takes five levels, a rhomb can span the middle three
and touch no extreme, and 1451 of 1952 rhombs go unassigned — so `defined` is
false and the reason says "not Penrose". That is correct, not a gap: P1
pentagons are a Penrose structure.

**Sun and Star, answered.** All four origin-centered Penrose caps show FIVE FAT
rhombs at the origin, so the vertex configuration cannot tell them apart — the
earlier reading above called them all suns on exactly that evidence and was
**wrong**. The index decides. The origin's K-tuple is (1,1,1,1,1) for a
uniform offset in (0,1), so its index is always 5, while the patch range is
[Sigma-gamma + 1, Sigma-gamma + 4]. Five is an extreme, hence a Pe5 center, only
at the ends:

    Sum-gamma = 1  origin index 5, range 2..5   MAX -> Pe5 -> SUN
    Sum-gamma = 2  origin index 5, range 3..6   middle -> no cluster -> STAR
    Sum-gamma = 3  origin index 5, range 4..7   middle -> no cluster -> STAR
    Sum-gamma = 4  origin index 5, range 5..8   MIN -> Pe5 -> SUN

So **Sun is the uniform offset 1/5 or 4/5, Star is 2/5 or 3/5**, and the pairing
1<->4, 2<->3 is the Sigma-gamma <-> -Sigma-gamma mirror again. A star's center
belongs to no cluster because it is an `St5` gap, which is why vertex probing
could never find it and why this needed the recognizer.

Lesson worth keeping: a five-fat-rhomb vertex is the *star rhomb group* wherever
it occurs, but it is a **Pe5 center** only when its index is extreme. Middle-index
sun-shaped vertices exist (7 at index 3 and 5 at index 4 in one patch) and are not
cluster centers.

**What is still missing.** Two dimensions of gamma never shrink: sliding along
E-parallel translates the pentagrid and leaves the tiling alone, so what converges
is the E-perp position plus Sigma-gamma, and the tower pins gamma only up to that
slide. And `pentagrid` has no cluster recognition — it knows rhombs, not `Pe5` /
`St5` / `deca` — so the seeding has to come from `penrose-mosaic` or
`wieringa-roof`, or a recognizer has to be written here. That is the real cost of
the idea, and it is worth scoping before starting.

**Also worth having.** Lutfalla notes de Bruijn's exact characterisation of
regular pentagrids covers only the Penrose case, Σγ ∈ ℤ. Ours was verified against
brute force at sums of 0.5, 0.9 and 2.5 as well, so it appears to cover the
generalised case too — for rational γ. Worth stating carefully rather than
claiming priority.

### 5.19 What the literature says — Lutfalla 2021, and n as a parameter (2026-09-09)

V. H. Lutfalla, *An Effective Construction for Cut-And-Project Rhombus Tilings
with Global n-Fold Rotational Symmetry*, AUTOMATA 2021,
[doi:10.4230/OASIcs.AUTOMATA.2021.9](https://doi.org/10.4230/OASIcs.AUTOMATA.2021.9);
SageMath companion at [doi:10.5281/zenodo.4698387](https://doi.org/10.5281/zenodo.4698387).
Jake has it locally as `multigrids.pdf`, deliberately not committed — the Pages
workflow publishes the repo root, and republishing someone else's paper on the
site is not ours to decide. It settled the ½ question and corrected two things
recorded here.

**Notation.** Lutfalla writes `H(ξ, γ) = {z : Re(z·ξ̄) − γ ∈ ℤ}` — offset
*subtracted*, and restricted to γ ∈ [0,1). Ours adds it, so their γ is our −γ mod
1. Nothing that matters turns on it, but translations should watch the sign.
`Gn(x)` means **all n offsets equal to x**.

**So the ½ is per-offset, not the sum.** `G5(½)` is five offsets of ½ each, which
in our terms is Σγ = 5/2 — the largest pentagon (§5.20). This also generalises, which a sum cannot:
`Gn(½)` means the same thing for every n.

**Theorem 1.** `Pn(½)` has global **2n**-fold symmetry for any n ≥ 4; `Pn(1/n)`
has global **n**-fold symmetry for odd n ≥ 5. So for genuine 7-fold symmetry the
target is **P₇(1/7)**, not P₇(½) — that one gives 14-fold.

**Theorem 2, the regularity result.** For any n ≥ 3 and any non-zero rational
r ∈ (0,1), `Gn(r)` is regular; and for **odd** n ≥ 3, *any tuple* of non-zero
rational offsets is regular. Proved via Conway–Jones on trigonometric diophantine
equations — vanishing sums of roots of unity.

Three consequences for us:

- **At n = 5 that is exactly our corollary**, arrived at independently: no γⱼ an
  integer ⟹ regular. Lutfalla proves it for all odd n.
- **Our statement is under-qualified.** The split `u + φv = 0 ⟹ u = v = 0` needs
  u and v *rational*, so the corollary holds for **rational γ**. The code is safe
  — γ is exact rationals over 6000n by construction — and §5.27 now says
  so.
- **n = 7 is much easier than this plan assumed.** An earlier note that the ℚ(ζ₇) split
  would need a real rederivation was wrong in practice: for odd n the guard is just
  "every offset a non-zero rational", which is trivially enforceable. What does
  *not* generalise is the **exact** criterion — knowing *which* triples are
  singular, which the meter reports. That stays n = 5 for now. And for **even** n
  only the all-equal case is covered, not arbitrary tuples.

**Done — n is a parameter (2026-09-09).** `NUM_GRIDS` is no longer a module
constant that everything reads: `Pentagrid` carries `n`, every family loop in the
geometry and the view reads `pg.n`, and `createGammaSet({ n })` /
`createPentagrid({ n })` take it. n = 5 is unchanged in every observable way —
same denominator, same wording, same palette — and a test pins that, because
method.html must not move under this.

What the threading turned up:

- **The denominator has to be a multiple of n.** γ is carried as exact rationals
  so the guard can *decide*, and the distinguished uniform offset is 1/n — but
  10000/7 is not an integer, so P₇(1/7) was not representable at all. The default
  is now `6000n`, which is 30000 at n = 5 and 42000 at n = 7, and keeps 1/n, ½
  and — since §12.1a's floor was lifted — the thirds exact. It was `2000n` until
  2026-10-31, when the thirds were wanted exactly.
- **`thick` is an n = 5 name.** A grid of order n makes ⌊n/2⌋ rhombs, corner
  angle 2πc/n, so a heptagrid has three. `Rhomb.cls` carries that separation;
  `thick` stays as the pentagrid reading of it (cls 1 is the fat one at 72°,
  but the most *acute* of the three at n = 7).
- **"Regular" needed splitting from "proved regular".** An empty triple list is a
  proof only where the criterion is exact. `provenRegular()` now picks the result
  that applies — exact at n = 5, Thm 2.2 for odd n, Thm 2.1 (uniform only) for
  even n — and the meter says *regularity unproved* rather than *regular, proved*
  when nothing covers the case. `singular()` returns [] off the pentagrid and
  documents that this means "no characterization exists", not "regular".
- **Theorem 2.1 is `isUniform() && noIntegerGamma()`**, which the Σγ-note work had
  already built for a different reason.

Still n = 5 only, and not needed by a grow page: the Wieringa lift (ℝ⁷ has a
5-dimensional perpendicular space, so there is no height function), the Penrose
decorations, `perpBasis` (returns the first of n = 7's two perpendicular planes),
and the exact `TRIPLES` criterion.

### 5.20 The sum, and the flowers (2026-09-09)

Σγ = 0 was hardwired at the time; generalizing it to Σγ = s opened real ground.

**Measured, with all five γ equal to g (so s = 5g):**

| s | g | central figure | index range | thick : thin |
|---|---|---|---|---|
| 0 | 0 | inradius 0 — all five lines concurrent | 0…4 | 1.686 |
| 0.5 | 0.1 | pentagon, inradius 0.1 | 1…5 | 1.656 |
| 1 | 0.2 | pentagon, inradius 0.2 | 2…5 | 1.638 |
| **2.5** | **0.5** | **pentagon, inradius 0.5 — the largest** | 3…7 | 1.589 |

**One correction to the sketch.** The largest pentagon is **γ = ½ each, which
makes the sum 5/2**, not a sum of ½. A *sum* of ½ puts each γ at 0.1 and gives a
small pentagon. Both are worth presets; they are different pictures and it is
worth deciding which "½" the control means. Recommended: the control sets the
**sum**, and the presets are named for what they show rather than for a number.

Beyond g = ½ the pentagon shrinks again — the lines are at `x·v ∈ ℤ − γ`, so g and
1 − g give the same figure. The useful range for the "all equal" preset is g ∈
[0, ½], i.e. s ∈ [0, 5/2].

Worth knowing: **Σγ ∈ ℤ gives Penrose tilings; other sums give the generalised
Penrose tilings.** Still the same two rhombs — thick:thin stays near φ across the
whole range — but not locally isomorphic to Penrose. That is a feature, not a
hazard, and it is most of the reason to want the control.

**Two consequences.**

**The regularity criterion does not care about the sum.** The derivation is
per-triple and only ever involves three γ; it never used Σγ = 0. Verified against
brute force at sums of 0, 0.5, 0.9 and 2.5 — 5/5 agree. So the guard, the meter
and `singularTriples` all keep working untouched.

**The index range does.** It is {1,2,3,4} only when Σγ = 0; at other sums it
shifts and can narrow. The Wieringa roof's "four levels" is therefore a property
of Σγ = 0, not of the construction; `roof.html` and `geometry/roof.ts` both say
so now, and the golden rhombus is untouched either way — a face is spanned by
two E_j, which know nothing about γ.

**The flowers — Σγ ≡ ½ is not Penrose, and we reproduce Figure 4(d).**

Jake, looking at Σγ = 5/2: *"I see the flowers of thin rhombs. We're not in
Penrose anymore there."* Both halves check out, and the second is sharper than
"non-integer sum".

**A vertex census over a ±20 patch**, counting only vertices whose corner angles
sum to 360:

| Σγ | mod 1 | vertex types | all-thin vertices |
|---|---|---|---|
| 0, 1, 2 | 0 | 7 | **0** |
| 0.25, 0.75, 1.25 | ¼, ¾ | 11 | **0** |
| 0.5, 1.5, 2.5 | ½ | 11–12 | **16–25** |

So the flower is the signature of a **half-integer** sum specifically, not of any
non-integer one. Every one of them is `0 thick + 10 thin` — ten thin rhombs at
their 36° corners, 10 × 36 = 360. Penrose has none.

The class turns on **Σγ mod 1**: 0/1/2 share a vertex-type set, 0.5/1.5 share
another, and 0.25 groups with 0.75 by the γ ↔ 1−γ reflection.

**And Σγ = 5/2 is Lutfalla's P₅(½)** — his `Gn(x)` is every offset equal to x, so
G₅(½) is our sum of 5/2. It is Figure 4(d) of the paper, captioned *10-fold*, and
visibly covered in the same blue rosettes. Checked: rotating our tiling by 36°
about the origin maps **100.0%** of vertices onto vertices, which is Theorem 1
confirmed on this implementation. Guarded Σγ = 0 manages only 92.6%, because
all-zeros is singular and forcing regularity costs the exact symmetry.

That is the second independent source this project has agreed with from the other
direction, after wieringa-roof's fold angles.

**One accounting error worth recording.** The first census gave vertices summing
to 576° and 792°, which is impossible in the plane. The corner angle at vertex 0
is the angle *between* v_j and v_k — 72° for |Δ|=1 but **144°** for |Δ|=2 — and I
had written the thin rhomb's angles the other way round, so its 36° and 144°
corners were swapped. The impossible totals are what caught it.

### 5.21 Which inflation, φ or φ² (Jake, 2026-09-09)

Shared vocabulary, so "one generation" stops being ambiguous. There are **two
natural notions of a step**, and they differ by a factor of phi:

| step | linear scale | area scale |
|---|---|---|
| **P1 generation** — a pentagon made out of pentagons | **phi^2** | phi^4 |
| **Robinson / P3 substitution** — rhombs cut and reassembled | **phi** | phi^2 |

So **one P1 generation is two Robinson steps**: phi x phi = phi^2. The Pe1 / Pe3 /
Pe5 generation numbers used across `penrose-mosaic` and `wieringa-roof` count P1
generations, which means a patch labeled generation 3 or 4 is **twice as deep**
in the elementary phi hierarchy as the number suggests. Worth remembering before
comparing a generation number against anything quoted in Robinson steps.

The phi^2 that turns up in the substitution matrix is the *area/count* eigenvalue
of the Robinson step, not a linear factor — tile counts grow by phi^2 per step
while edges grow by phi. Easy to mistake for the P1 linear factor, since it is
the same number.

**Consequence for this plan.** Wherever a note says "one inflation apart" without
saying which, it is ambiguous. [[penrose-mosaic-rhomb-groups]] says exactly that
about the large and small rhomb groups, and it matters: if they are a *Robinson*
step apart they are the intermediate phi level, and if a *P1 generation* apart
they are not. Say which from now on.

**Answered 2026-09-10** — big and little rhombs are **two** Robinson steps apart,
a full P1 generation of φ², so `penrose-mosaic`'s small/large pair is not the
missing half step. The intermediate φ level is ungenerated rather than unfound:
the wheels give it by dropping the middle term of the three-term successor
(§5.17). Measured in this repo: rhomb counts seeded on Pe5 grow toward φ⁴ = 6.854
per P1 generation. Attribution: the φ/φ² distinction and the intermediate-level
conjecture are Jake's.

### 5.22 A hall of mirrors, and telling the mirrors apart (2026-09-09)

Jake's framing: aperiodic tiling is a hall of mirrors — dichotomies, duals,
conjugates, parity, involutions everywhere — and **P1 is the ground truth.
Everything falls from there.** P3 rhombs are the derived view. That is a stance
about the project, not just about the maths: when the two disagree about what a
thing is called, P1 wins, which is exactly what the `Pe5` / `St5` correction
in §4.3 was about.

The discipline the hall of mirrors demands is telling structural resemblance from
accidental. Three kinds turned up, and they behave differently:

**1. Real involutions.** `Sigma-gamma -> -Sigma-gamma` on R/Z. Its fixed points
are exactly 0 and 1/2 — arithmetic, since 2x = 0 mod 1 — and those are precisely
the two distinguished values measured in §5.18: 0 is the vertex-type cap (Penrose),
1/2 is the flower. **That is why there is no harmonic at 1/3 or 2/3**: they are
not fixed points. The symmetric flower staircase is the same involution seen
sideways. (Empirically, comparing vertex-type multisets at c and 1-c gives 4-10%
mismatch in a +-15 window — sampling noise on rare types, so the fixed-point
argument is structural and the measurement only consistent with it.)

**2. Truncated ladders wearing a dichotomy.** Thick/thin is not a pair, it is
floor(n/2) — a ladder of length n, which dissolved into three at n = 7 exactly as
predicted. Large/small rhomb groups are *one inflation apart*
([[penrose-mosaic-rhomb-groups]]), so that ladder is Z; it looks binary only
because `shape-modes.js` builds two generations (`i < 2`), which is also why
`drawDualRhombusPattern`'s `[gen + 1]` throws at gen 1. The parked idea of a
generation index on `penta` / `star` / `deca` is the move that exposes the ladder.

**3. Two points in one class.** Sun/Star is not a structural pairing at all —
both are Penrose and mutually LI, differing only by which center you sit on,
`Pe5` or `St5`. Nothing is exchanged. The rhomb-groups memory already warns this
is not a dual, "a dual exchanges vertices and faces", and warns off blanket
renaming `goThickDual`.

**Where the binary structure comes from.** Most of the two-ness is one fact in
costume: **Q(sqrt 5) has degree 2**, so there is exactly one non-trivial Galois
involution, sqrt5 <-> -sqrt5 and phi <-> -1/phi. From it come the two conjugate
planes E-parallel / E-perp (literally the two embeddings — the "conjugate"), the
two rhombs, and the exact regularity criterion, where `u + phi*v = 0` forces
`u = v = 0` because one real equation splits into *two* rational ones. The test
is n = 7: the real subfield of Q(zeta_7) has degree **3**, and the dichotomies
became trichotomies on cue — three rhomb classes, and a regularity split needing
three equations, which is why de Bruijn's criterion does not generalise and
Lutfalla does not try.

**The anomaly.** Category-1 structure should survive a change of n, and
Sigma-gamma = 1/2 does (it is the 14-fold point at n = 7, and one of the two
type-count minima). But the *other* fixed point, Sigma-gamma = 0, is **not** a cap
at n = 7: 23, 21, 20, 25 types at sums 0, 1, 2, 3, no dip. So being a fixed point
of the involution is not sufficient for distinction, and Penrose's minimality at
five needs something the involution does not supply. Unexplained.

### 5.23 Reverse-engineering a patch back to a pentagrid (Jake, 2026-09-09)

**The question.** Start from a gen-0 core — `Pe5`, `St5` or `deca` — draw the
pentagrid lines that produce it, then step to the next generation and narrow the
lines again. Do the gammas converge asymptotically?

**Yes, and most of the machinery is already built.** `geometry/acceptance.ts` is
exactly this map run backwards: `vertexRealised(pg, K)` asks whether a K-tuple
survives, each surviving vertex is a linear condition on gamma, so the admissible
set is convex, and `convexBoundary` traces it by ray casting from any interior
point. `wiggle.html` already draws it. What Jake is proposing is to drive that
machinery from the *deflation tower* rather than from a hand-picked patch.

**Measured convergence.** Anchoring at a known gamma and growing the patch through
phi-spaced radii:

    radius  vertices   admissible area   area ratio   linear ratio
      1.20         6         1.991e-1         -            -
      1.94        16         6.141e-2       3.243        1.801
      3.14        36         2.350e-2       2.613        1.617
      5.08        93         8.909e-3       2.638        1.624
      8.22       253         3.421e-3       2.604        1.614

The region contracts by **phi in linear size and phi^2 in area per generation** —
2.618 and 1.618 to three figures after the first step settles. So convergence is
geometric with ratio 1/phi = 0.618, which is about 0.209 decimal digits per
generation: pinning gamma to the denominator we carry (1e-4) takes roughly
**17-18 generations**. Worth knowing before building a UI that promises to
converge.

**What it would settle.** Seeding from each of the three cores should converge to
three different gammas — and the `St5` seed is a *constructive* answer to the
Sun/Star centering question, which vertex probing could not reach
because a star's center is a star-shaped gap rather than a vertex figure. That is
the payoff, and it is the reason to build it.

The recognizer was then written (§5.18) and answered Sun/Star by the index
instead; the tower itself is not built. What it would still add: two dimensions
of γ never shrink — sliding along E∥ translates the grid and leaves the tiling
alone — so the tower pins γ only up to that slide, and seeding from `St5` or the
queen would need the P1 shapes placed, not just recognized (§5.17).

### 5.24 E1 — Wiggle room: the ribbon, the growth, and the acceptance region (2026-09-05/06)

Reading **(a)**, ribbon geometry, gave the closed forms below and then
`grow.html`. Reading **(b)** — the region of γ-space that produces a given finite
patch — became `wiggle.html`.

**The ribbon, and its channel.**

Fix a family `j` and a line index `nj`. That grid line's crossings are **exactly
collinear** (max deviation 1.2e-15) and each is one rhomb; all of them share edge
direction **v**ⱼ. That is a de Bruijn ribbon.

The classic picture joins **edge midpoints**, not rhomb centers. For a tile
`f, f+vⱼ, f+vⱼ+vₖ, f+vₖ` the two vⱼ-parallel edges have midpoints `f + vⱼ/2` and
`f + vⱼ/2 + vₖ`, so **every in-tile segment is exactly one unit step `vₖ`**. The
ribbon path is a walk of unit steps in the four non-`j` directions — that is why
it zigzags the way it does.

**The wiggle has a closed form.** Perpendicular spread of a ribbon about its own
generating line, constant to ~1e-14 across 45 ribbons, all five families, and two
different γ, and *attained* rather than merely bounded:

| path through | spread | exact |
|---|---|---|
| rhomb centers | 0.809016994 | **φ/2** |
| edge midpoints (the classic picture) | 1.118033989 | **√5/2** |

Not derived. The naive bound from the ε-terms gives √5 ≈ 2.236, so the true
answer is much tighter and there is structure unaccounted for. One suggestive
fact: **φ is the long diagonal of the thick rhomb**, so the center channel is
half a fat tile's long diagonal. That smells like the reason; it is a guess.

**A wrong prediction, recorded because the reasoning is tempting.** Thick steps
carry you +cos 72° sideways and thin steps −cos 144°, so keeping the walk bounded
looks like it should pin thick:thin along a ribbon to φ². Measured **1.59**,
against 1.61 for the whole tiling — both φ. The error: the step is ±vₖ depending
which way the path traverses that tile, so the sign is not fixed by tile type at
all. The real fact is better: **a ribbon has the same tile mix as the tiling it
sits in.**

**Implementation gotcha.** `collectRhombs` emits `j < k`, so a family appears as
*either* index. Filtering `r.j === j` gets 41 tiles where matching both positions
gets **83** — half the ribbon is invisible if you get this wrong.

**The better exploration: tiles growing out of their crossings** (`grow.html`).

Jake's redirection, and the right one: the ribbon picture is *an* answer, not
*the* answer. Instead of straightening a path, start from the step-2 intersection
dots and let them **grow into the tiles they generate**.

Each dot is not a dot but an infinitesimal Penrose tile, colored as the
composite of the two families whose lines crossed. As `t` rises the tiles grow to
unit size, and some must move because they cannot grow in place.

**The cross decoration.** In a tile's own frame `f + a·vⱼ + b·vₖ`, `a,b ∈ [0,1]`:

```
arm j    a ∈ [0.25, 0.75],  b ∈ [0, 1]
arm k    a ∈ [0, 1],        b ∈ [0.25, 0.75]
center   both — a half-scale rhomb, the composite
```

25 % white, 50 % color, 25 % white, exactly. Both arms run midpoint-to-midpoint
so the cross is centered for free, and **the arms join across shared edges by
themselves**: of 20,528 arm/edge crossing points, 19,856 are shared by exactly
two tiles (the rest are on the patch boundary). So the ribbons are not drawn —
they *emerge* from per-tile decoration. No ribbon logic, no ordering, no filter.

This makes one parameter run **step-2 dots → the tiling → the ribbon picture**.
The composite dot at `t = 0` is literally the center composite of a tile with
zero size.

**There is no struggle, and that is the finding.**

With one clock for every tile, the endpoint of an arm is

```
end_i(t) = (1−t)·qᵢ + t·(cᵢ + eᵢ) = (1−t)·qᵢ + t·M
```

— both neighbors are affine paths from their own crossing to *the same meeting
point* M. So the gap between them is exactly `(1−t)·|qᵢ − qⱼ|`. Measured over all
7,110 neighboring arm-ends: gap/initial = 1.000, 0.750, 0.500, 0.250, 0.000, and
the gap direction slews **0.00°**. Not small — zero, every pair. The tiling zips
itself together with no lateral motion anywhere.

The reason, in Jake's words: they are always ringing the gridline track. Every
tile starts *on* its gridline and ends in a ribbon confined to √5/2 of that same
line, so it never leaves. Belonging to two ribbons, a tile is penned inside the
**intersection of two channels** — a small parallelogram around its own crossing.
That is the entire freedom any tile has.

So the struggle is not in the mathematics; it is something you add. Per-tile
clocks break the shared target and the gap slews:

| schedule | mean slew | max |
|---|---|---|
| uniform | **0.00°** | 0.0° |
| by family | 37.4° | 179.7° |
| crowded finish first | 39.3° | 179.7° |
| thick before thin | 39.7° | 179.7° |
| random per tile | **54.0°** | 179.7° |

180° means some arms overshoot their partner and come back, which would read as a
snap. Note mean *mismatch* is the wrong metric for this — every staggered
schedule beats uniform on it, simply by parking finished tiles.

**Crowding is real and local.** Nearest-neighbor gaps among starting positions:
the tightest 200 average **0.013** — the near-concurrent triples, essentially
coincident — and those tiles travel 0.721 against 0.491 for the loosest. The most
dramatic motion happens exactly where the meter and the loupe were built to look.

**Reading (b) — `wiggle.html`.**

**The recorded obstacle was false.** The plan had said (b) "needs a way to draw a
region of 4-dimensional γ-space". It needs a way to draw a region of a *plane*.

Under the cyclic symmetry ℝ⁵ splits as E∥ (cos/sin 2πj/5) ⊕ E⊥ (cos/sin 4πj/5) ⊕
the all-ones line, and Σγ = 0 kills the last. Of the four dimensions that remain,
**two do nothing to the tiling at all**:

```
γⱼ → γⱼ + w·vⱼ   ⟹   the crossing moves to x₀ − w, but its K-tuple is
                      ⌈vᵢ·(x₀−w) + γᵢ + w·vᵢ⌉ = ⌈vᵢ·x₀ + γᵢ⌉ — unchanged.
```

Same tuple, same `f`. The pentagrid slides and **the tiling does not move**.
Measured: a shift within E∥ leaves **1235 / 1235 tiles identical**, even for
w = (−2.2, 3.1). Shifts within E⊥ genuinely change it — 1005, then 377, then 88
tiles surviving as the shift grows.

So the pattern depends only on the E⊥ component of γ. **γ-space for the tiling is
two-dimensional.**

**And the region is convex.** For a fixed patch, each tile's existence is a set of
*linear* inequalities in γ, hence linear in the two E⊥ coordinates. The admissible
set is a convex polygon, and growing the patch slices off a half-plane per tile.

Three things follow, and they are the reason to build it:

- **Its area, normalized, is that patch's frequency in the tiling.** This is the
  cut-and-project acceptance domain, reached from the "wiggle room" question
  rather than from the standard theory.
- **Crossing an edge of the polygon is a phason flip.** The γ sliders already move
  a point inside it; the moment it leaves, the patch changes.
- It is the literal answer to the question E1 asked. The polygon *is* the room.

**Built.** `wiggle.html` / `src/app/wiggle.ts`. The tiling on the left via
`createPentagrid` with a `patch` layer marking the vertices; the perpendicular
plane on the right as a plain canvas, since it is not a pentagrid. A radius
slider grows the patch, and the dot is **draggable** — which is the whole point.
Drag inside the region and the patch holds; cross the boundary and vertices go
hollow as they stop existing. Double-click re-anchors the patch to wherever you
have landed.

The region is found by **ray casting** from the anchoring γ, which is inside by
construction because the patch was read off it; convexity is what makes one
boundary crossing per ray the whole story. 120 rays, 18 bisections, and the test
for a single γ is `regionPoly(...).length >= 3` — the five strips still share a
point. Cost at the largest patch (173 vertices): **121 ms**, and only on radius
change, never while dragging.

Areas measured, showing the shrink is lumpy rather than smooth:

```
r = 1     5 vertices   room 0.26125
r = 2.5  26 vertices   room 0.06175
r = 4    52 vertices   room 0.02361
r = 5.5 104 vertices   room 0.02022     <- doubling the patch barely moved it
r = 7   173 vertices   room 0.01115
```

Most vertices you add were already forced by the ones inside them; the area only
drops when a genuinely new constraint binds.

**A derivation that failed, worth recording.** The tempting closed form is: K is
realised iff ‖P_{⊥⊕1}(s)‖_∞ < ½ for s = K − γ − ½·**1**. That is wrong — the
ℓ²-orthogonal projection minimizes the *Euclidean* residual, not the max-norm
one, so it over-rejects: 1415 of 3850 genuinely realised tuples failed it. The
honest test is 2D feasibility, which `regionPoly` already does, and which agreed
with sampled truth on all 2721 tuples with no misses.

Four tests in `tools/geometry.test.mjs` cover the claims the page rests on: the
two subspaces are orthogonal, an E∥ shift leaves every tile identical, an E⊥
shift genuinely moves things, and the acceptance region is convex and never grows
as the patch does.

**A cheap win worth taking regardless.** Two of the five sliders do not change the
pattern. Splitting the γ bank into its E∥ part (pans the grid, tiling frozen) and
its E⊥ part (actually changes the tiling) would make that visible on the method
page — and with registration permanent, "drag this and watch the grid slide under
a stationary tiling" is a demonstration in itself. A change to the bank's
callbacks, not new machinery.

### 5.25 E3 — The Wieringa roof (2026-09-06, `roof.html`)

Jake's ask after seeing `grow.html`: the same growth, but standing up.

**The lift costs nothing, because the height was already in the data.** Give
every vertex `z = RISE·ΣK` with `RISE = 1/2` — half its de Bruijn index — and both
rhomb types become the *same* golden rhombus: edge √5/2, diagonals φ:1, angles
63.4349° / 116.5651°. Thick and thin stop being different shapes; which you see
depends only on which corner sits at the shared vertex.

Equivalently the generators are `E_j = v_j + ½ẑ`, and `E_j·E_k / |E_j|² = ±1/√5`
for both |j−k| = 1 and 2 — one condition, both satisfied by the same `c = 1/2`,
which is why a single shape covers both.

In a tile's own frame `z = RISE·(m + a + b)` is affine, so every face stays
exactly planar and the surface is a **height field**. A depth sort over the faces
is therefore exact, and no 3D library is needed — Canvas 2D does it.

**Cross-validated against wieringa-roof.** That project verified these numbers
independently, from deflation rather than from the pentagrid. Measured here over
2384 interior edges:

```
edge length        1.118033989 = √5/2, every edge
interior edges     2384, none flat
thick|thick        36°
thick|thin         36° or 72°
thin|thin          108°
index range        exactly {1,2,3,4} — four levels
```

which reproduces `wieringa-roof/PLAN.md:46` exactly, from the other direction.

The lift lives in `src/geometry/roof.ts` — DOM-free like the rest of `geometry/`,
so the page is not where the mathematics is kept. Four tests cover it.

Since then: the level count follows Σγ (four levels only at an integer total,
§5.20), the height ramp on the flat pages shades by the same index, and the roof
carries the P1 overlay. The oblate and acute golden hexahedra — the roof is the
lid on them — are not built (§6).

### 5.26 The dual map has gain 5/2 (2026-09-05)

The tiling is drawn 2½ times the size of the pentagrid that generates it. Not an
error; a consequence of drawing unit rhombs. But it means the two pictures do not
register.

Writing `K_j(x) = x·v_j + γ_j + ε_j` with `ε_j ∈ [0,1)`,

```
f(x) = Σ K_j v_j = Σ (x·v_j) v_j + Σ γ_j v_j + Σ ε_j v_j
     = (5/2)·x   + const         + bounded wobble
```

because `Σ_j v_j v_jᵀ = (5/2)·I`. That value is forced and cannot involve φ: the
operator is isotropic by the five-fold symmetry, so it is a scalar times the
identity, and the scalar is `tr/2 = (Σ|v_j|²)/2 = 5/2`. The computation never
looks at the angles — five unit vectors, two dimensions.

**What it really is: 5 dimensions to 2.** The construction is the projection of
ℤ⁵ onto a 2-plane. For the orthogonal projection `P: ℝ⁵ → E∥`, each basis vector
satisfies `|Pe_j|² = 2/5` exactly — 2/5 of its squared length lands in the
physical plane, 3/5 in the perpendicular space, and `Σ|Pe_j|² = tr(P) = dim E∥ =
2`. Pythagoras in ℝ⁵. With those correctly normalized images (`|u_j| = √(2/5)`)
the frame operator is exactly the identity and **the dual map has gain 1**. The
5/2 appears only because the page renormalizes to unit rhombs, inflating each
vector by `√(5/2)`. So `5/2 = 1/(2/5)`, and in general n dimensions to d gives
gain n/d.

Which also means registration is not a fudge — it is the natural normalization.

**Where φ actually lives.** Walking one unit along v₀ you cross `2φ = 3.236068`
rhomb edges but net-displace only `5/2`, because the edges are not collinear
(ratio `4φ/5`). φ owns the combinatorics and the shapes; n/d owns the isotropic
gain. A φ-flavored gain would have meant the frame operator was not isotropic,
contradicting the five-fold symmetry the whole construction rests on.

Verified three ways: `n/2` holds for n = 3,5,7,9,11 to nine decimals, so it is a
frame fact and not a Penrose one; direct measurement over 38,550 rhombs built the
way the page builds them gives 2.50156 → 2.50044 → 2.50014 as the patch grows;
and the density ratio (7.6942 regions per unit area against 1.2311 rhombs) is
6.250000 = (5/2)².

**Consequences:**

- A transition from crossing to tile must be `lerp((5/2)·x₀, f, t)`, not
  `lerp(x₀, f, t)` — the latter is a 2.5× zoom-out with the content buried in it. Then the motion is *only* the wobble — each rhomb moves
  at most ~1.6 units and settles — which shows the actual theorem: **the dual map
  is a similarity plus a bounded perturbation.**
- A ribbon-straightening picture (§5.24) has the same defect. Comparing a wiggly dual path
  against its straight generator only means something at matched scale, or the
  2.5× swamps the wiggle being looked at.

**On the page:** registration is permanent — the pentagrid is drawn under
`x ↦ (n/2)x`, so lines sit 2.5 apart and each rhomb lands on the crossing that
made it. Scaling the grid up rather than the tiling down keeps the rhombs at the
size they deserve. You cannot have both registration and edge = line spacing;
the gain is the reason.

### 5.27 Regularity: decided, not tested (2026-09-04)

Two different claims, one of which an earlier draft got wrong. Region *size*
cannot be bounded below — that stands. But exact *concurrency* is a measure-zero
condition, and it is **decidable in closed form** for rational γ.

**The criterion.** Three lines `(j,n): x·vⱼ = n − γⱼ =: cⱼ` are concurrent iff the
3×3 determinant vanishes, which expands to

```
c_a·sin(θ_c−θ_b) + c_b·sin(θ_a−θ_c) + c_c·sin(θ_b−θ_a) = 0
```

For the pentagrid the θ are multiples of 72°, so dividing by sin 144° leaves every
coefficient in {±1, ±φ} — and for all ten triples the split has the same shape:
one `c_j` alone on one side, the other two together on the other. Each condition
therefore reads `u + φ·v = 0` with `u, v` rational, and since φ is irrational
**both** must vanish. The lone term gives `c_L = 0`, i.e. `γ_L ∈ ℤ`; the pair
gives `c_P + c_Q = 0`, i.e. `γ_P + γ_Q ∈ ℤ`. So

```
triple (a,b,c) is singular  ⟺  γ_L ∈ ℤ  and  γ_P + γ_Q ∈ ℤ
```

| triple | lone | pair | triple | lone | pair |
|---|---|---|---|---|---|
| 012 | γ₁ | γ₀+γ₂ | 034 | γ₄ | γ₀+γ₃ |
| 013 | γ₃ | γ₀+γ₁ | 123 | γ₂ | γ₁+γ₃ |
| 014 | γ₀ | γ₁+γ₄ | 124 | γ₄ | γ₁+γ₂ |
| 023 | γ₀ | γ₂+γ₃ | 134 | γ₁ | γ₃+γ₄ |
| 024 | γ₂ | γ₀+γ₄ | 234 | γ₃ | γ₂+γ₄ |

**Corollary: if no γⱼ is an integer, the pentagrid is regular everywhere** — for
rational γ, which is all the instrument can produce. Ten integer comparisons, no
tolerance, no window. This *decides* legality rather than
testing it — which is the thing the float scan can never do, however small its
epsilon.

Verified 205/205 against brute-force search, and the guarded default
(γ = [1,2,3,4,−10]/10⁴) has zero concurrencies out to radius 40 where γ = 0 has
380 out to radius 25.

**Why the old 5e-9 nudge failed, exactly.** Magnitude was never the issue. It left
γ₀, γ₂, γ₃ at exactly 0, and being *symmetric* it preserved γ₁ + γ₄ = 0 — so
triples 014 and 023 stayed singular for any step size whatsoever. Correctness here
is about rationality class, not smallness. The guard now shifts by 1/10⁴ with a
different offset per family, which is both invisible and provably sufficient.

**About size rather than legality:**

- **The old test was a proxy, and a narrow one.** Singularity is a condition on
  integer combinations of the γ's, not on pairwise equality; the table above is
  what it actually looks like.
- **A minimum region *size* still cannot be enforced.** Regularity buys *positive*
  area, never area *bounded below*. As the line indices range over ℤ the
  near-concurrency defects equidistribute (Weyl — the direction ratios are
  irrational), so for **every** γ the infimum of region size over the plane is
  zero. This is why the meter and the loupe are still needed even when γ is
  provably regular.
- **The small triangle is the content.** Three nearly-concurrent lines bound a
  genuine region with a genuine dual vertex; as γ crosses the singular value it
  collapses through zero and the tiling rearranges. That is the phason flip
  the method page promises. Nudging γ to keep triangles fat makes the most
  interesting phenomenon on the page unreachable.

**The meter.** Measured over the visible window, in pixels, live; it reports the
*count* of regions under the hoverable threshold, since the minimum is tiny
essentially always (generic γ at default zoom: 308 regions under 5 px, smallest
0.042 px). The candidate filter is exact: `h = |d − round(d)|` with
`d = P·v_c + γ_c` is the perpendicular distance from a crossing to the nearest
line of a third family.

**Concurrencies are a separate finding and reported separately.** A small
triangle has an interior and the loupe can open it up. Three or more lines
actually meeting have no interior at all, and no magnification will ever help —
that is where the dual stops being a rhombus tiling, though the construction is
not undefined there. Lutfalla: *the dual of an intersection point where k lines
meet is a 2k-gon with unit sides.* Three lines through a point give a hexagon,
not three rhombs. The scan's triangle test misses them by construction (the
triangle degenerates and falls out of the perimeter guard), so they have their
own branch: inradius below a tolerance in **math units**, then dedupe by position
and count how many families pass through the point.

**Γ = 0 is fully singular** — all ten triples, 97 concurrency points in the
default window, the origin among them with all five lines. The guard (*force
regular*) moves off it by 1/10⁴ and says so; unchecking sits on it deliberately.
The default is now the sun, c = 1/5, which is regular untouched.

### 5.28 The loupe (2026-09-04)

Regions are hoverable at *any* size already — `computeKTuple` at the cursor is
exact, so a 0.1 px triangle returns the right K-tuple. **The only thing that
fails is aiming.** So the loupe is magnification and no new picking code.

**Inset panel, not a fisheye.** A radial magnifier is not conformal: straight
lines curve and 72° stops being 72°, on a page whose subject is straight lines at
exact angles. And with `g(0)=0`, `g(R)=R` the mean of `g′` is 1, so `g′(0) > 1`
forces a compression annulus inside the rim — a ring where things are *harder* to
hit than at 1×. Compression ring or discontinuity; there is no third option. The
inset costs none of that.

As built: pinned to a corner, never floating; opens when the smallest region near
the cursor falls below ~5 px; magnification `40 / size_px`, latched on open;
freezes when the cursor enters it and releases on leaving; never closes on
distance (the first cut did, and vanished on the way to the panel); says what it
shows (`12k×  5 lines concurrent`); a footprint rectangle in the main view. Off
by default — it is a tool for near-singular configurations and gets in the way
of looking at the picture.

---

### 5.29 A preset is γ; the double click is the catalog's own picture (Jake, 2026-11-27)

Jake: *"Setting a new preset currently changes the I-lambda-gamma settings on
the reticulums. This is usually not the intension. Make it so those settings do
not get reset **unless** the preset is double clicked. This applies to method,
grow, moire etc. all the reticulums."*

**The row the presets were resetting.** The reticulum's exponent row is one
identity in three terms — ℐ^m · λ^q with φ^t where **m + q = t** — and only two
of them are stored: `m` is the generation and `q` the normalization, `t` never
is. So "the ℐ-λ-φ settings" is two numbers wearing three boxes, and homing them
means setting both to zero. Homing only the generation would move φ by exactly
the leftover `q`, which is not "as the catalog writes it" either.

**What it used to do, and why that was half right.** Every preset click called
`setGeneration(0)` — added 2026-10-23 on Jake's own report, *"reloading preset
does not set phi back to 0 either."* That argument still holds for what the
catalog *is*: every entry is written at λ = φ⁰, so a preset loaded at φ⁻³ and
drawn at that spacing is not the picture the catalog describes.

What it got wrong is which **gesture** that belongs to. Running through the
catalog while looking at one generation is the common act, and having the
exponents snap back under you each time makes the two controls fight: you set
the generation, pick the next preset, and the generation is gone. One intent was
being served at the cost of the other, with no way to ask for the first.

**So each reading gets a gesture.** A click sets γ and nothing else. A double
click means *the catalog's own picture* — both exponents to zero, and so φ with
them. Everything else a preset did is unchanged on both: the lock goes to γ₀ so
Σγ is what survives a dial (§5.11's rule), symmetry and the mirror go off, the
popup stays up, and the title bar takes the preset's name.

Two notes on the mechanics:

- **A double click arrives as click, click, dblclick.** The γ is therefore
  applied twice before the homing, which costs nothing because `load` is
  idempotent in γ and reads no history — the only difference the third call
  makes is the two exponents. No timer, no suppressed first click, and a
  single click is never delayed waiting to see whether a second arrives.
- **`setGeneration` is right here and nowhere else.** A step of the generation
  is a map on γ that happens to rescale, which is why the exponent boxes move
  it through `inflate`/`deflate` and never by assignment. In `load` the γ is
  overwritten wholesale on the very next line, so there is no γ to carry and
  the jump is exactly what is wanted.

One fix covers every page: all seven reticula are mounted through
`view/controls.ts`, and no page overrides `onPreset`. `restore` is unaffected
and was always the exception — it takes the generation out of the slot, so a
reticulum carried from a deflated page arrives deflated, which is the point of
carrying it. As of this change it is no longer an exception at all: a single
click on a catalog preset leaves the generation alone too.

The retired test is worth recording. `tools/gamma.test.mjs` pinned the old rule
by **reading the source** for a `setGeneration(0)` call and checking it came
before `setValues`. It could only ever have said that one line was present, not
that the behavior was right, and it had to be deleted rather than updated. Its
replacement, in `tools/reticulum.test.mjs`, mounts a reticulum, puts the
exponents at (−3, 1), and drives the buttons: a click holds them, a run through
the catalog holds them, and a double click homes them with γ unmoved.

---

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 5.99 An SVG renderer, alongside the canvas (Jake, 2026-10-24 — BUILT 2026-10-26)

> **Status.** Built and usable, as the open-items list above records: a
> recording context (`src/svg/record.ts`), the composite (`src/svg/export.ts`),
> the save (`src/svg/download.ts`), `handle.svg()`, and an **export svg**
> button in the panel's settings row. 41 tests. method exports one file,
> split two. What is left is optional and listed at the end: `<defs>`/`<use>`
> for the repeated prototiles, and a better `measureText`. The sections below
> are the discussion and the measurements that got there, kept because the
> numbers in them are what the decisions rest on.

Jake: *"I am toying with the idea of rendering the canvases in method and split
in svg alternativily. Not a replacement."*

Taken as written: a second output for the same layer stack, not a second
drawing path. That framing is what makes it cheap, and the measurements below
say how cheap and where it stops being so.

#### The route that costs least: a recording context

Every layer draws through one object — `(tc: CanvasRenderingContext2D, cx,
cy)` — and never touches the DOM. So the whole thing is a shim: an object with
the same members that records instead of rasterizing, and emits SVG at the
end. Nothing in `view/pentagrid.ts` or any layer's `draw` changes, which is the
entire argument for doing it this way rather than writing SVG emitters per
layer. (It is `canvas2svg`'s trick; there is no need to take the dependency,
and the surface is small enough to own.)

**And the surface IS small.** Counted over `src/`, the layers use **28**
distinct members of the context and nothing else:

| | members |
|---|---|
| paths | `beginPath` 78, `lineTo` 71, `moveTo` 63, `closePath` 29, `arc` 23, `quadraticCurveTo` 1 |
| paint | `fillStyle` 71, `stroke` 53, `fill` 53, `strokeStyle` 50, `lineWidth` 50, `globalAlpha` 41, `lineJoin` 7, `lineCap` 3, `setLineDash` 11 |
| text | `fillText` 14, `textAlign` 12, `textBaseline` 10, `font` 10, `measureText` 4 |
| state | `save` 11, `restore` 11, `clip` 3 |
| rects | `fillRect` 8, `clearRect` 7 |
| gradients | `createLinearGradient` 6, `createRadialGradient` 2 — the pool balls, and §17.13's terrace domes |
| raster | `createImageData` 1, `putImageData` 1 |

Most of it maps one to one: a path becomes a `<path d="…">`, `globalAlpha`
becomes `opacity`, `setLineDash` becomes `stroke-dasharray`, `save`/`restore`
become `<g>` nesting, `clip` becomes a `<clipPath>` plus `clip-path` on the
group. `arc` needs the `A` arc command (or two of them past a half turn), and
`quadraticCurveTo` is `Q` outright.

#### The four that do not map cleanly

**Gradients, and this is the scale problem.** Each `createLinearGradient` call
is one `<linearGradient>` in `<defs>`, and the height ramp builds **one per
painted face** — measured on a regular patch at reach 8: **658** over bare
tiles, **1974** over families2, since the ramp takes each band quad
separately. Thousands of `<defs>` entries is a large file for something whose
three stops are computable from the tile's index. Mitigations, in order of
appeal: deduplicate by stop triple (the index range is four or five levels, so
the distinct gradients number in the dozens, not the thousands); or emit the
ramp as a flat mean color when exporting; or carry it as a CSS variable per
level. Worth deciding before writing anything.

**`clip`, which the pentaplex inlay now depends on.** §5.6-a's inlay uses the
canvas clip precisely because it passes curves through unflattened and adds no
line along the cut. SVG's `clipPath` has the same property, so this survives
the translation — but it is one `<clipPath>` per clipped pentagon, and the
inlay clips every one. Same deduplication question: the clip is the TILE, and a
tile is clipped once however many pentagons it carries, so hoisting the clip to
a per-tile `<g>` is both correct and much smaller.

**`measureText`, which a serializer cannot answer.** Used four times, all for
the same thing: the width of a label, to size the box behind it (`ui/loupe.ts`
twice, the K-region labels and the hover readout once each). There is no layout
in a recorder, so the choices are to approximate from the font size and
character count, to drop the backing boxes in SVG output, or to emit
`<text textLength=…>` and let the renderer squeeze. The first is what everyone
does and is wrong by a few percent; the second is honest and probably right for
an export.

**`putImageData`, which is not vector at all.** One layer is a true raster:
`drawKRegions` colors **every pixel** by which K-region of the grid it falls
in — a per-pixel computation with no polygons to emit. In SVG it has to become
an embedded `<image>` with a data-URI PNG, or be left out of the export. Either
is defensible; nothing else in the stack is like it.

#### Node counts, which decide what this is for

Paths plus texts plus rects, over a regular patch at reach 8, 1000×1000:

| what is on | ≈ SVG nodes | gradients |
|---|---|---|
| tiles only | **725** | 0 |
| tiles + height ramp | 725 | 658 |
| families2 bands | 2041 | 1974 |
| + pentaplex face and edge | 3585 | — |
| + next-gen and kites | 7942 | — |
| everything on | **32480** | — |

725 nodes is nothing; 32480 is a slow document to pan and a sluggish one to
hover. So the honest shape of this is **an export, not a second interactive
renderer** — a button that re-runs the stack through the recorder and hands
back a file — and "not a replacement" is already Jake's own framing of exactly
that. An interactive SVG mode would be a third thing and would want its own
argument.

#### What it buys that the canvas cannot

- **A vector file.** Opens in Illustrator or Inkscape, prints at any size, and
  zooms without resampling. The project has no export of any kind today — no
  `toDataURL`, no `toBlob`, no print path — so this is the first one.
- **Text that stays text.** The index numbers, the K labels and the readout
  survive as glyphs rather than pixels.
- **Per-element identity, which is the interesting one.** Nothing stops a tile's
  `<path>` from carrying its own `data-k="2,1,0,1,1"`, `data-j`, `data-k2`,
  `data-index`. Then the SVG is not only a picture of the patch but a readable
  record of it — which would make de-dualization (§3 item 3) a matter of
  reading a file, and would give the wieringa net pages something to cut from.

#### Decided (Jake, 2026-10-24)

> *"The svg should be an export mode only. Only an SVG per canvas for now."*
> …*"It's a record of a canvas with all its layers. A single image that can be
> put into a pdf or web page. A single SVG file. For example in split, one for
> G and one for P."*

**Export only**, so the node counts stop being a constraint — 32480 nodes is a
fine file and a bad document to hover, and nothing has to hover it.

**One SVG per CONTAINER, all its layers composited.** The second quote corrects
a misreading of the first: `LayerStack.add` builds a canvas per *layer*, so
"per canvas" could have meant one file per layer, and it does not. The unit is
the stacked area you look at — one picture, droppable into a PDF or a page.
Measured:

| page | containers | files | layers in each |
|---|---|---|---|
| method | 1 | **1** | 12 |
| split | 2 (`container`, `containerP`) | **2** | G 6, P 6 + the mirrored `axes` = 7 |

split's homes are `{ container, groups: { Penrose: containerP }, mirrored:
["Axes"] }`, so the Penrose group goes right, everything else left, and `axes`
draws into both — which is exactly Jake's "one for G and one for P".

**Every canvas in a stack is the same size** (`resize` sets them all), so one
`viewBox` per file and the layers align with no transform of any kind. That is
the whole of the compositing geometry.

**Four details a composite needs that per-layer files would not.**

1. **Document order is z order, and it is not draw order.** `drawAll` iterates
   insertion order; the picture is stacked by the canvases' `z-index`. On G
   those differ — inserted `background@5 grid@10 axes@70 dots@29 ammann-grid@11
   klabels@28`, stacked `5 10 11 28 29 70`. SVG has no z-index, so the exporter
   must **sort by `l.z`** before emitting. Canvas got away with it because the
   browser did the sorting; an SVG that keeps draw order is silently wrong.
2. **A layer's opacity is on the element, not in the drawing.** `opacity: () =>
   gridAlpha` is applied as a CSS `opacity` on the canvas, so it becomes the
   `<g>`'s `opacity` attribute. Nothing in the recorded calls carries it.
3. **Invisible layers are `display: none`, not cleared** — deliberately, so an
   expensive layer is not rebuilt to hide it. So the exporter filters on
   `visible() && userVisible` rather than trusting an empty recording.
4. **The raw overlays are not layers and must not be exported.** `addRaw`
   canvases are the hover marker, the highlight and the input-capture surface —
   4 of them on G, 2 on P. They are §9.3's transient scope and have no place in
   a record.

So each layer is a `<g id="penrose-tiles" opacity="…">`, in z order, inside one
`<svg viewBox="0 0 w h">`. The per-layer `<g>` also gives back the affordance a
per-file export would have had: the recipient can turn a layer off in the
editor.

**The raster is no longer quarantined.** `drawKRegions` is the whole draw of the
`background` layer, which was convenient when every layer was its own file — the
one thing that cannot be vector was one file you skipped. Composited, it is a
`<g>` inside the single file, so when `kRegions` is on it has to become an
embedded `<image>` with a data-URI PNG. Skipping it instead now removes content
from the picture rather than declining to write a file. It is still one layer
and still the only one, which is as contained as it can be.

**And no data attributes on tiles.** Jake, 2026-10-24: *"SVG: No data, just a
record."* The file depicts the patch and does not describe it, so the exporter
emits what was drawn and never what it was drawn from. De-dualization (§3
item 3) gets no free ride from it, and the exporter stays a renderer.

#### Step 1 built: the recording context (2026-10-26)

`src/svg/record.ts`, `tools/svgrecord.test.mjs`. 19 tests, and the one that
matters records **every layer of a real view** — 3576 elements over the loaded
stack, all well formed, nothing carrying `NaN` or `[object`. That is the other
half of what `tools/ctxapi.test.mjs` asserts statically: if a layer reached for
a member the recorder lacks, it would throw there.

What the four awkward members became:

- **`clearRect` is nothing at all.** Every layer clears its whole canvas before
  drawing and an empty region is what an SVG starts as. A *partial* clear would
  be a hole in what is underneath, and nothing here does that.
- **`arc`** needed care twice: a full turn cannot be one `A` — the endpoints
  coincide and the command does nothing — so a sweep of 2π is split in half,
  which is how the dots and the pool balls are drawn; and an arc with no current
  point begins with an implicit move, as canvas does.
- **`measureText`** is 0.55 em per character, since there is no layout in a
  recorder. All four callers want the width of a box behind a label, so being
  wrong by a few percent moves a background rectangle and nothing else.
- **`putImageData`** emits nothing and sets a flag. `createImageData` returns a
  real buffer, because the layer writes into it and hands it back — a stub that
  refused would throw.

**And the gradient plan was wrong in a way worth recording.** §5.99 said to
deduplicate "by stop triple", and the first version keyed on the stops *and*
the geometry together, which deduplicated almost nothing: measured over a shaded
patch, **488 distinct geometries and 4 distinct stop sets**, because every
tile's ramp runs along its own diagonal. A gradient has **two** identities and
fusing them is the mistake.

Split, SVG expresses it exactly — a gradient may inherit its stops from another
through `href` — so the paint is one def and the placements carry four numbers
and a reference each:

| | tiles + shading | the loaded stack |
|---|---|---|
| stop defs | **4** | 26 |
| placement defs | 488 | 2635 |
| defs bytes | — | **470 400** |
| fused, as first written | — | ~677 700 |

**−31% on the defs**, and the placement defs carry no `<stop>` children at all.
The 2635 is irreducible: with bands each tile paints several quads whose ramps
differ, and SVG cannot combine two defs at the point of use. If a file must be
smaller than that, §5.99's other lever is the one to pull — emit the ramp as a
flat mean color on export.

Both spellings of the reference are written, `href` and `xlink:href`: the first
is SVG 2's, the second is what SVG 1.1 requires and every editor reads. **The
root must declare the xlink namespace**, which is the composite's business —
step 2.

#### Step 2 built: the composite (2026-10-26)

`src/svg/export.ts`, `tools/svgexport.test.mjs`. `exportSvg(view, opts)` records
a view once and hands back one `SvgFile` per container. Measured: **method one
file, split two** — `split-grid` with grid/dots/axes and `split-tiles` with
penrose-tiles/penrose-edges/axes, the mirrored `axes` in both, which is Jake's
"one for G and one for P" exactly.

All four gotchas hold, and each has a test that fails without it:

- **z order, not draw order.** On G the two genuinely differ, so the test asserts
  the emitted order is non-decreasing in `z` *and* that it differs from the order
  `drawAll` walks — otherwise it would pass on a stack where they coincided and
  prove nothing. Measured output: `grid → dots → axes`, where draw order is
  `grid → axes → dots`.
- **The layer's opacity is on its `<g>`.** `setGridAlpha(0.35)` →
  `<g id="grid" opacity="0.35">`, and an opaque layer says nothing.
- **Hidden layers are left out**, whether switched off by hand or by their
  feature.
- **The raw overlays are not in the file** — the test asserts every group in the
  file is a drawn layer.

And the rest of the step: **one `viewBox` and no `width`/`height`** (route A, so
the reader's zoom is the zoom); the **xlink namespace**, which step 1 made
necessary by writing gradient stop references in both spellings; and
`inkscape:groupmode="layer"` with a human label on each group, so a recipient
can switch a layer off in Inkscape or Illustrator — §5.99's happy medium,
without the links.

**The raster is an omission with a reason, or the caller's PNG.** This module
has no PNG encoder and does not pretend to: it emits
`<!-- layer background omitted: a raster … -->` and reports `droppedRaster`. A
page with a live canvas can pass `raster: (layer) => '<image href="data:…"/>'`
and get it embedded, which is where a `toDataURL` belongs.

**The page is exactly as it was afterwards.** The contexts are swapped for
recorders in a `try` and restored in the `finally`, so a redraw that throws
does not leave a page that cannot draw — tested both ways.

**The output parses.** Verified against a real XML parser (`xml.dom.minidom`):
well formed, root `<svg viewBox="0 0 800 800">`, 6 groups, 6351 defs children,
6021 `<path>`, 581 `<text>`, 2687 `<linearGradient>`, 488 `<clipPath>`, **1393
KB** over the loaded stack. The suite carries a dependency-free tag-stack
version of the same check, with its own guard test — a serializer's one
unforgivable failure is emitting something a parser will not read, and that is
exactly what a string-assembly test cannot see.

#### Step 3 built: a way to ask for it (2026-10-26)

`src/svg/download.ts`, `handle.svg()`, an **export svg** button in the panel's
`settings` beside the other three, and `tools/svgdownload.test.mjs`.

Steps 1 and 2 built the document and nothing could ask for one — the same shape
of gap `reset()` had before §9.4 gave it a button. A feature nobody can invoke
is not a feature.

- **`handle.svg(opts)`** returns the `SvgFile[]`, so a page or a test can do
  something other than download.
- **The button saves one file per container**, so split downloads two, and it
  reports in the same place the copy buttons do — `saved`, `saved 2 files`, or
  `in the console` when a browser refuses, because a save that silently does
  not happen is the worst of the outcomes.
- **Two download routes.** `URL.createObjectURL` plus a synthetic click on an
  `<a download>`, falling back to a `data:` URL where blobs are unavailable.
  The object URL is revoked on a turn of the event loop rather than in the same
  tick — Safari has been known to cancel the download otherwise. Nothing throws
  where there is no document at all.
- **Filenames** are made safe and only disambiguate when they need to:
  `method.svg` for one canvas, `split-split-grid.svg` and `split-split-tiles.svg`
  for two.

**And this is where the raster closes.** `exportSvg` has no PNG encoder and
§5.99 said the choice was an embedded PNG or an omission. A *page* has the live
canvas — and after a recorded draw that canvas still holds the last real one,
because the recorders never touch it — so `drawKRegions` goes out as an
`<image>` from `toDataURL()`, in both `href` spellings. That is the one place in
the program that can do it, which is why `exportSvg` takes a callback rather
than guessing. A `toDataURL` that throws (a tainted canvas) or returns something
that is not a data URL is refused rather than embedded, and the layer is dropped
with its comment as before — all three tested.

#### Is there a happy medium — files plus a coordinating file? (Jake, 2026-10-24)

> *"Is there a happy medium? multiple files and a central file that coordinates
> them. That's PDF like right?"*

**Not that medium, and the PDF analogy argues the other way.** Two separate
reasons, and the second is the one that bites:

- **External `<use href="layer.svg#id">` is in the spec and is not implemented.**
  Cross-file `use` has never worked in Blink or Gecko. It is the obvious
  mechanism and it is not available.
- **`<image href="layer.svg">` works in a document and not in an image.** When
  an SVG is used *as an image* — `<img src>`, a CSS background, most print and
  PDF pipelines — it runs in the SVG spec's **secure static mode**, where
  external resource loading is disabled. The layers would render as nothing.
  And *"a single image that can be put into a pdf or web page"* is precisely
  that case, so this arrangement fails exactly where it is wanted.

  (These two are from knowledge of the platform, not measured in session —
  everything else in §5.99 is measured. They are worth five minutes of checking
  against a real browser before anyone relies on them, because the whole
  argument below turns on them.)

**And PDF is not multiple files.** It is one container with internal structure:
objects, **optional content groups** — which *are* layers, and which a viewer
can toggle — and **XObjects**, content defined once and placed many times. So
"PDF-like" is one file whose layers live inside it. Which is what §5.99 already
says, and the medium Jake is reaching for is available *within* the single file,
in two forms:

**1. Make the layers real layers to an editor.** Inkscape and Illustrator both
read a `<g>` carrying layer metadata — `inkscape:groupmode="layer"`,
`inkscape:label="penrose-tiles"` — and show it in a layers panel: hide, lock,
reorder. That is PDF's optional content groups, in SVG, for two attributes per
`<g>`. It is the whole of what multiple files would have bought, without the
links.

**2. `<defs>` plus `<use>` — the XObject analogue, and it is a real win.**
Measured over the sun at reach 8: the 498-tile patch is **10 distinct shapes**,
one per family pair, because every rhomb of a pair (j, k) is v₀ + {0, vⱼ, vⱼ +
vₖ, vₖ} and so a translate of every other. (Pair 2,3 appeared to have two until
checked at 1e-9: 63 tiles, one shape. The extra was a rounding artifact.) So ten
`<path>` in `<defs>` and one `<use x y>` per tile:

| the tile layer, 498 tiles | size |
|---|---|
| as `<path>` elements | ≈ **34 KB** |
| as `<use>` + 10 defs | ≈ **19 KB** |

About 45% off, and the same trick applies to the pentagons, the kites and the
deflation, which are all per-prototile figures. Note what it does **not** do:
498 `<use>` is still 498 elements, so it saves bytes and not nodes — it helps
the file, not a renderer. For an export that is the right side of the trade.

**And if separate files are still wanted, emit them as well, not instead** —
which is where this lands, once Jake points out they can be stacked in HTML.
See the subsection below: the per-layer files and the composite come from one
recording, so both are emitted and neither is a compromise.

#### The use case, and the two ways to be "large" (Jake, 2026-10-24)

> *"My use case is faces, edges and vertices. If these are separate svg's, no
> good. I want something the user can zoom in on if it's large. That's why I
> _want_ svgs."*

Faces, edges and vertices are **three layers** — `penrose-tiles@z30`,
`penrose-edges@z32`, `penrose-vertices@z35` — so they must land in one file,
which settles the composite beyond argument. On method all twelve layers share
one container; on split all six Penrose layers share the P container. Either
way the three arrive together, which is what the per-container unit buys.

**And "large" is two different things.** Worth separating before anything is
built, because they want opposite treatments:

| | **A. export at screen size, zoom in the viewer** | **B. export a larger canvas** |
|---|---|---|
| tiles | the same 488 | **more**: 1357 at 1600², 4425 at 3200² |
| look | preserved exactly | preserved exactly (see the correction below) |
| for | inspecting a figure | a poster of a big patch |

The tile counts are measured at the same γ and scale: the window is what
`collectRhombs` collects to, so a bigger canvas is a bigger patch, about 9× the
tiles at 4× the width.

**Route A is free and is probably the answer.** Emit `viewBox="0 0 w h"` and
either no `width`/`height` or `width="100%"`, and the file scales to whatever
space it is given while staying crisp. That is the whole of the SVG advantage
over a PNG for Jake's purpose, and it costs nothing: page zoom on an `<img>`
already resamples a PNG and does not resample this. (Note that the crispness
under the *reader's* zoom is the benefit; an interactive pan-and-zoom inside the
image would need inline SVG and a script, which is a different thing and not
asked for.)

**Route B has no artifact — that was an error, corrected below.** The claim
here was that a 4× canvas draws 4× bigger tiles with the same 1px strokes. It
does not: raising the canvas at a fixed `scale` leaves the tiles exactly the
same size in pixels. See the next subsection, which measures it. The
stroke-weight problem is real but belongs to `scale`, not to pixel size.

#### Stacking them in HTML — and why both outputs are one job (Jake, 2026-10-24)

> *"Of course, the svg images could probably be stacked manually on a web
> page."*

They could, and it is better than it sounds: **that is what the canvas stack
already is.** `makeCanvas` sets `position:absolute; top:0; left:0; z-index`,
and `drawAll` sets `opacity` per layer — so an `<img src="edges.svg">` stack
with the same four properties is the same picture by the same mechanism. The
mapping is one to one, which also means the exporter could emit the HTML
snippet beside the files.

It dodges the §5.99 referencing problem completely, because **the coordination
is HTML, not SVG**: each file stays self-contained, so secure static mode never
comes up. And it does two things the composite cannot:

- **Layers toggle live**, by hiding an `<img>` in CSS — no editor, no
  re-export. For a web page that beats `<g>` layers.
- **The raster stops being a problem.** `background` ships as a plain PNG in
  the stack while everything else ships as SVG, and the stack does not care.
  In the composite it has to be an embedded data-URI `<image>`.

What it cannot do is be *one image*: not droppable into a PDF, not one file to
send, not usable where you do not control the markup — which was the original
requirement. So it is the web answer and the composite is the document answer.

**And they are the same job, which is the point.** Every layer already has its
own recording context — the recording is per-layer whether or not the output is
— and `drawAll` computes `cx = w/2`, `cy = h/2` **once** and hands the same
`w, h, cx, cy` to every layer. So every layer draws in **one common coordinate
frame**, and therefore:

- the per-layer bodies concatenate under a single `viewBox` **with no
  transform** — the composite is literally the pieces wrapped in `<g>`s;
- and the same pieces, written as separate files, stack in HTML at
  `top:0; left:0` and align exactly.

One run, two ways of writing it out, and no compositing arithmetic in either.
So there is nothing to choose: emit both. The composite is the deliverable and
the stack is the flexible form, and the second costs the price of a loop.

#### Pixel size and scale, separately (Jake, 2026-10-24)

> *"For SVG version, would it be practical to control pixel size and scale
> separately when saving."*

**Practical, and they are the right two knobs — but for SVG the thing a PNG
dialog calls "pixel size" splits in two, and one combination is a no-op.**

From the source: `mathToScreen` is `cx + (mx − viewX)·scale`, and the visible
rect is `viewX − (cx − margin)/scale`. So

    extent (how much plane) = W / scale        tile edge in pixels = scale
    stroke weight against a tile = lineWidth / scale

Measured at the sun, varying each:

| W | scale | tiles | tile edge | a 1px stroke is |
|---|---|---|---|---|
| 800 | 40 | 862 | 40px | 1/40 of a tile |
| 1600 | 40 | **2632** | 40px | 1/40 |
| 800 | 80 | **333** | 80px | 1/80 |
| 1600 | 80 | 862 | 80px | 1/80 |

- **Pixel size alone is how much of the plane.** 862 → 2632 tiles, and every
  tile looks *identical* — same 40px edge, same stroke ratio. A bigger patch,
  not a bigger picture of the same patch.
- **Scale alone is how big a tile is**, and so how heavy the strokes look
  against it: 862 → 333 tiles, edge 40 → 80px, ratio 1/40 → 1/80. This is zoom,
  and it is the only one of the two that changes the drawing's weight.
- **Both together is nothing.** 1600/80 gives the same 862 tiles as 800/40, with
  every coordinate doubled and the `viewBox` doubled — which for a vector file
  renders identically. For a PNG that combination is the whole point (more
  pixels); for an SVG there are no pixels to add.

**Which is why SVG has three knobs where a PNG has two.** The rendered size is
a separate, free parameter: `viewBox="0 0 W H"` fixes the content, and
`width`/`height` — or omitting them for `width="100%"` — fixes how big it
appears. So:

| knob | what it changes | for |
|---|---|---|
| **extent** (W at a given scale) | how much of the plane is in the file | a bigger patch |
| **scale** | tile size, and stroke weight against it | zoom, and the drawing's weight |
| **rendered size** (`width`/`height`) | how big it appears | free, and the reason to want SVG |

A save dialog of two numbers is therefore exactly right, provided "pixel size"
is understood as the extent — and the third knob is the one not to put in the
dialog at all, because leaving `width`/`height` off gives it to the reader.

**Correcting the previous subsection.** It said a larger export canvas makes
lines relatively thinner. That is wrong: pixel size at fixed scale leaves the
stroke ratio untouched, as the first two rows above show. The stroke-weight
problem belongs to **`scale`**, so the export-scale multiplier in the recorder
is not needed to fix route B. It is still worth having, for the case it really
serves: a *zoomed* export that should keep its strokes in proportion to the
tiles rather than growing finer as `scale` rises.

Nothing is open here. The steps: a recording context covering the 24 members
that map directly, with an optional scale applied to `lineWidth` and `font` for
a zoomed export; the
per-container composite with z sorting, `<g>` opacity and the visibility filter;
`viewBox` without fixed pixel dimensions; the editor layer metadata;
`<defs>`/`<use>` for the repeated prototiles; gradient and clip deduplication;
`measureText` by approximation or by dropping the backing boxes; and the
`background` layer as an embedded PNG or omitted.

### 5.99a The buttons reach roof and grow (Jake, 2026-11-26)

Jake, after a status review: *"Add the export svg and copy setup buttons to
roof and grow."* They had neither. The four — copy setup, reset page, copy
link, export svg — were built inside `createPentagrid`'s settings row, and the
growth pages have no panel at all: their controls are the page's own bar. So
the two pages that most want a vector file were the two that could not ask for
one.

**One helper, not a second copy.** `addSetupButtons` in `view/controls.ts` —
the seam between a page and a module — builds whichever of the four a host
offers, with the clipboard dance and the in-place report that `copy setup`
already had. `createPentagrid`'s settings row now calls it, and so do
`roof.ts`, `grow.ts` and `grow7.ts` with `["setup", "svg"]`.

Two details worth the note:

- **Thunks, not methods.** The panel is built before the handle exists, so
  `{ embed: (o) => embedNow(o) }` rather than `{ embed: embedNow }` — the
  latter reads a `const` still in its temporal dead zone.
- **A named slot in the markup.** The pages got `<span class="bar-setup"
  id="roof-setup">` and so on, rather than `querySelector(".bar")`. The
  reticulum's reopen button takes the `querySelector` route and is invisible
  to the DOM stub because of it: the stub hands back a fresh element per call,
  so the button lands on a throwaway and no test can see it. An id is stable
  there, which is what let this be tested at all.

**The export needed nothing new.** The growth layers draw into the pentagrid's
own stack — that is how they are drawn at all — so `view.svg()` is
`pentagrid.svg()` with `growth` and `vertex-index` in it. Checked before it
was offered: the roof records clean, 2.7 MB lifted and 1.3 MB flat, nothing
dropped.

And `.copy-said` moved from `site.css` to `lib/css/panel.css` with the code:
a class the library assigns is a class the library has to dress, which
`tools/surface.test.mjs` enforces.

### 5.99b Where the four buttons actually are (Jake, 2026-11-26)

Jake: *"What about method, split and moire. Is it deployed there?, and also, I
would like a copy url button on all those pages."* Audited by building each
page and asking it:

| page | copy setup | reset page | copy link | export svg | where |
|---|---|---|---|---|---|
| method | ✓ | ✓ | ✓ | ✓ | the panel's `settings` fold |
| split | ✓ | ✓ | ✓ | ✓ | the LEFT panel's `settings` |
| moiré | built but **hidden** | — | built but **hidden** | built but **hidden** | — |
| roof, grow, grow7 | ✓ | — | ✓ | ✓ | the bar, as `this page` |

**method and split had all four all along**, inside the `settings` fold — which
is why they were easy to miss rather than missing.

**Moiré was the real gap.** Its `exposeRows` list left `settings` out, so each
side BUILT the four and then hid them: the page had none of them but the bar's
own `reset page`, and asking for this page as a link or a file was impossible.
`settings` is on the list now, so each side has its own four — which is what
you want when the two sides differ: two canvases, two files, two links.

**Moiré's common line sticks now.** Jake: *"All I wanted to do is not have to
scroll up to the top for merge split."* The line was already in the right
place in the reading order — above both panels, where a page-wide control
belongs — and what it was not was REACHABLE: two panels and their canvases are
taller than a screen, and `.moire-bar` was the one bar on the site without
`position: sticky`.

The first attempt moved it down the page instead, between the panel pair and
the canvas pair, which meant taking the panels out of their figures so a
full-width row could sit between them. That **broke the merged layout**:
`.moire.merged .viewport` is `grid-row: 3` over figures with `display:
contents`, so inserting a row renumbered everything and the page came apart —
Jake: *"The page is all screwed up."* Reverted. Sticking it is the fix that
changes no geometry, and a test now pins both halves: the bar is sticky with a
ground, and the panels are still inside their figures.

**And the growth pages got `copy link`.** `GrowthHandle.link()` is new, and it
reads its own `embed()` back rather than walking the fields a second time —
the two are *"one idea in two spellings"* (§9.4), so a parse of our own markup
is cheap and cannot disagree with it. The point is that the URL reopens the
ROOF: measured, a roof link carries `grow`, `growth-band`, `direction`,
`paths`, `index-style` and `edge-style`, none of which the pentagrid's own
`link` knows about.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 5.100 The `image` menu: a file, a full window, and a link to it (Jake, 2026-11-27) — BUILT

Jake: *"I want to be able to show a canvas full screen as well as export the
svg. I also want to create a copyable link that will simply show the full
screen. Wherever there is an export-svg, make a button/dropdown called image.
pressing image will allow three choices. export-svg, show, and image-link."*

So `export svg` is no longer a button; it is the first item of the menu that
replaced it, in the same popup shape the reticulum's `presets` uses. Built once,
in `addSetupButtons`, so it appeared in all six places that had the old button
at once: the panel's `settings` fold on method, split and multigrid, the setup
bar on roof, grow and grow7, and both of moiré's canvas headers. The `svg` entry
in `SetupButton` kept its name — every caller already asks for the picture by
that name, and which of the three items appear depends on which methods the host
has.

### What "full screen" means here, and what it deliberately does not

The picture fills the browser's **window**: the canvas's container is lifted to
`position: fixed; inset: 0` and the view is told its new size, so the drawing is
re-laid out at the window's shape rather than scaled up from a smaller one.

It is **not** the Fullscreen API, and that is the whole design. `requestFullscreen`
needs a user gesture, so a LINK could never reproduce it — and then the menu
item and the URL would mean two different things, which is the one thing a
shareable link must not do. One mode, reachable by click or by address bar,
behaving identically either way. Real fullscreen is still one `F11` away, and it
composes with this rather than competing: `?show` inside fullscreen is the
picture and nothing else at all.

### Nothing is hidden

The first design hid the page's furniture — nav, prose, panels, bars. That means
knowing what furniture each page has, and the eight pages do not agree: method
has a narrative bar and a stage outside the wrap, moiré has two panels in a
three-row grid, the growth pages have a setup bar. Every one would have needed
its own rule, and a new page would come up with its chrome showing through.

A fixed box over the whole window covers all of it without naming any of it.
`body.showing { overflow: hidden }` stops the page behind from scrolling under
the picture, and that is the entire mechanism. The floating reticulum and the
loupe sit at `z-index: 200`; the stage is 9000 and the exit button 9100, so they
are covered — *the picture and nothing else* is the point.

### Why the view has to be TOLD its size

A `ResizeObserver` is not enough, and this is the trap worth recording. Two of
the pages give their container no height of its own: method's `#canvas-container`
is a `position: relative` box holding absolutely positioned canvases, so its own
rect is **zero tall**, and the observer skips a zero rect by design (`if (!(w > 0
&& h > 0)) return`). Entering would have worked — fixed inset 0 gives it a real
rect — and *leaving* would have stranded the canvas at window size, because the
rect it went back to is not a size.

So `resizeTo(w, h)` is now the one path, shared by the observer and by `show`,
and the size to come back to is **the view's idea of its canvas**, taken on the
way in, not the container's rect. `present.ts` holds no sizes at all; it calls
`fit(w, h)` and `restore()`.

### One exit for however many stages are up

Moiré merged is two containers in one grid cell, so showing the composite raises
**both** — and the stylesheet's merged rules still match at full window
(`.moire.merged figure:last-of-type .viewport` is still B), so B stays
transparent and multiplied over A and the composite survives going full window
with no second set of rules. §12.10 is why that works: the blend is commutative
and the order is structural, so nothing about the composite depends on the
geometry it was laid out in.

Two exit buttons, or a stage that only knew about itself, would both be wrong.
The live stages are a module-level `Set`; the exit button and the Escape key are
made once and leave all of them, and `body.showing` comes off when the last one
goes. Escape is bound on `document`, in the capture phase — a canvas is not
focusable, so a keydown on it never arrives.

### The link

`?show=<container id>`, appended to the same URL `copy link` writes. Named rather
than bare, because two of the pages have two canvases and a link has to say
which; a bare `?show` is still *accepted* on the way in, claimed by the first
asker, so a hand-typed URL does something sensible.

It is read **last**, after the session and the query have both had their say, so
what comes up showing is the setup the link carries rather than a half-built
default. And it is deliberately **not** an inventory attribute: `show` is how the
picture is presented, not part of the setup, so `?show` alone does not suppress
the session — a bare image link must still come up as the page the visitor left,
or the link would be quietly resetting their work to the defaults.

Moiré's two image links are the page's link plus `show=moire-a` or
`show=moire-b` — the PAGE's, per §12.11, since a side's own would describe half
the page. `?merge&show=moire-a` is the composite: A raises its own stage from
inside its view, before the merge is applied and so before anyone could know the
picture was two containers, and the page raises B itself on the line after
`setMerged`.

### What is still missing

No PNG, and this does not change that — §5.99's remainder stands. What `show`
does give is the cheapest honest route to one: full-window the picture and use
the operating system's own screenshot, at whatever the window's pixel ratio is.
That was always available in principle and was never reachable, because the
picture was 800 px in the middle of a page of furniture.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 6. Not built

Thought about, recorded, not started. None is scheduled.

- **Off Penrose, the next steps** (Jake, 2026-09-20: *I can think of many
  improvements, particularly in curves… dynamic animation of the instability?*):
  (a) stroke both readings' *arcs* on a bare face — the fills collide on the
  thin, the lines never do, so the middle tiles would show both continuations
  of every loop instead of a blend; (b) trace each loop through the decided
  tiles and color a middle tile's arcs by which loop they would continue,
  marking the tiles where two loops arrive from the two ends as the junctions;
  (c) weight the two readings by how close the tile's levels sit to either end
  rather than 50/50, so sweeping Σγ toward an integer shows the ambiguous
  tiles resolving continuously and snapping at the integer; (d) the
  animation: oscillate Σγ across an integer from the reticulum and watch the
  fifth level appear, the middle dressings double, the rhomb groups vanish and
  return — and on wiggle's perpendicular plane, the four-slice window becoming
  five; (e) an "ambiguous only" toggle.

- ~~**Circled digits for the vertex index.**~~ Built 2026-09-19 as the vertex
  mark on the Tile vertex row: the red dot, or the index in a circle once per
  vertex, ❶ white on black or ① black on white — drawn, not the glyphs, so it
  scales with the zoom. Jake's glyph sets, for the record:
  `⓪①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳`, `❶❷❸❹❺❻❼❽❾❿`, `➊➋➌➍➎➏➐➑➒➓`.

- **E2 — dualizing the discrete directions.** STARTED 2026-09-22 as its own
  corner of this project, `discrete-directions/` — one page, reached from the
  index's card, with Home as its only breadcrumb; the code is `src/discrete/`
  and builds and tests with everything else. The directions are settled
  there: the substitution and its inverse adapted from penrose-mosaic, the
  limit computed rather than quoted, checked against that project's stated
  results. What remains is the dualization — whether the dual stays two rhomb
  shapes or splits into ten parallelogram types (*the first result*), whether
  it is aperiodic (finite generations are rational, hence periodic; only the
  limit is irrational), and whether the P3 regroups into the discrete P1 tiles.
  Two things it must face: the frame is diagonal but **not** isotropic, so the
  dual map is a linear map with two gains rather than a similarity; and
  Σvⱼ ≠ 0, so ΣK is not a height and there is no index argument.
- **Phason flips in slow motion.** Crossing a singular γ rearranges tiles
  locally; the hunt presets put you on one and `wiggle.html` shows the boundary.
  A page that animates one crossing is the payoff for the exact criterion.
- **An exact certifier.** The scan is floats and `Math.ceil(dot + γ − 1e-9)` is a
  float with a fudge; at extreme loupe magnification that epsilon is the floor.
  The pentagrid lives in ℚ(ζ₅), degree 4, so every crossing is four BigInt
  rationals and concurrency is a decision. Not for the hot loop — as a one-shot
  "this γ has no concurrency in this window", which the meter cannot say.
- **The ℚ(√5) two-component phase.** Whether phases carried as `a + b√5` reach
  configurations a rational denominator cannot. Jake: "that's another app".
- **The golden hexahedra.** Oblate and acute; the roof is the lid on them
  (wieringa-roof's triacontahedra note).
- **The LI-class strip.** A row of patches across Σγ ∈ [0,1), so the flowers
  appear and disappear as you sweep — Levochik's figure, redrawn from our own
  geometry (the SVG is CC BY-SA). A layout job.
- **E∥ / E⊥ split of the instrument.** Two of the five phases only slide the
  grid under a stationary tiling (§5.24). Showing which is which on the
  reticulum is a change to callbacks, not machinery.
- **The deflation tower.** Drive the acceptance region from generations of a
  seed rather than a hand-picked patch (§5.23); convergence is 1/φ per
  generation, ~18 generations to the denominator we carry.
- **P1 round trip.** rhombs → P1 recovers only the Pe family; placing the St
  tiles is the missing half (§5.17). With both directions the Robinson half-step
  becomes visible in the six P1 shapes.
- **devicePixelRatio.** The backing store is CSS pixels, so the canvas is soft on
  a retina display. A couple of lines, but it changes how everything renders.

---

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 7. Ammann bars — the plan

Live, not a record entry: rewritten as it is built, and folded into §5 when it
is done. Asked for 2026-10-08.

Jake: *"Ammann Bars in classic red, before curves. They can be put on all LI
rhombs. They are implemented in penrose mosaic if that helps. Ammann Bars will
be first class citizens. They are parallel to the gridlines, but spaced in
Conway's musical sequence (Fibonacci sequence), see literature. For first class
citizenship, let's make a plan. I plan to put a switch in the reticulum to use
the Ammann Bars generated by the decagon to draw the penrose. I heard it
generates a penrose, how unexciting. This is for proof."*

### 7.1 What was measured first

penrose-mosaic has them (`penrose-screen.js`, `ammannSegments` / `ammannTarget`),
as six points per rhomb joined into one polyline, at offsets given in units of
φ. Before planning around that, four things were checked on a real pentagrid
patch. All four hold, and together they say the mosaic's figure is exact rather
than eyeballed — which it had to be checked for, because one of its offsets is
1 − 1/(4φ) and a lone 4 in a φ-world looks like a fudge.

**The offsets, as fractions of the edge.** `p0` is one acute corner and `p2` the
opposite one; `nl` = p0→p3 and `nr` = p0→p1 are the edges at p0, `fl` = p3→p2
and `fr` = p1→p2 the edges at p2. Six points, read in order, five chords:

| | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| thick | fl 1−1/(4φ) | fr ½ | nr φ/2 | nl φ/2 | fl ½ | fr 1−1/(4φ) |
| thin | fl 1/(4φ) | nl φ/2 | fl ½ | fr ½ | nr φ/2 | fr 1/(4φ) |

1. **Every chord is exactly parallel to a gridline family.** On the thick rhomb
   the five chords run at 54°, 18°, 90°, 162° and 126° to its edges — the five
   gridline directions, each used once, to 0.00°. Over 1665 chords of a sun
   patch, not one is off its family's normal by more than 1e-9. So a rhomb is
   crossed by all five families, once each, and the mosaic's polyline is five
   bars chained end to end: consecutive bars of different families meet on an
   edge of the rhomb, which is why drawing them as one path works.
2. **The figure is oriented by the INDEX EXTREME corner** — the same corner
   `rhombPentagons`, `rhombArrows` and `rhombDeflation` are placed from. With
   `p0` = the extreme, the 1665 chords of the sun fall on **68 lines**, 24.5 to a
   line; with `p0` = the opposite corner they fall on 198, 8.4 to a line, which
   is to say they do not assemble. The mirror image makes no difference: the
   figure is its own reflection.
3. **The spacings take exactly two values**, S = √5/2 = 1.118034 and
   L = φS = 1.809017, in units of the rhomb edge. L/S = φ to nine digits. The
   spacing being larger than the edge is the same fact as one chord per family
   per tile.
4. **The word is Conway's musical sequence.** Family 2 on the sun reads
   SLSLLSLLSLSLL, which is the Fibonacci word ⌊(n+1)/φ⌋ − ⌊n/φ⌋ at shift 5.

**And on all LI classes, which is what Jake asked about.** The index extreme
needs the patch to span four index levels, and every Penrose patch does, so the
orientation is available everywhere. Checked on four of them — the sun, an odd
Σγ = 1, Σγ = 2, Σγ = 0 — each gives ~68 lines at ~24.6 chords a line with **zero**
gaps that are neither S nor L. The one patch that breaks is the singular star
γ = (0,0,0,0,1): 90 of its tiles are superposed and carry no dressing, and the
bars they would have carried leave 41 gaps of L − S = 0.691. Off Penrose
(Σγ = 1.1) only three tiles are undressed and only three gaps are wrong, so the
bars nearly survive there too.

All six of these are assertions in `tools/ammann.test.mjs` as of 2026-10-08.

### 7.2 The geometry — BUILT 2026-10-08

`src/geometry/ammann.ts`, DOM-free, tested. The signature came out with the
pentagrid in it, because the family of a chord is read off the directions
rather than from a table of which chord is which:

```ts
export interface AmmannChord { a: Vec2; b: Vec2; family: number }
export function rhombAmmann(
    pg: Pentagrid, r: Rhomb, lo: number, levels?: number, extAt?: 0 | 2,
): AmmannChord[];
export function ammannOffset(pg: Pentagrid, c: AmmannChord): number;
export const AMMANN_SHORT, AMMANN_LONG, AMMANN_POINTS;
```

The same signature as every other per-tile dressing, so it drops into
`dressings()` and gets the off-Penrose half-strength readings for free. The
`family` field is what makes a chord more than a line segment: it says which
gridline it is parallel to, which the hover and the color want.

Tests, all four of §7.1 as assertions: zero skew; the chord count per line over
a patch; the two gap values and their ratio; the LS word against the Fibonacci
word. Plus the LI sweep over four gammas, and the star as the known exception.

### 7.3 The layer, the switch, the red — BUILT 2026-10-08

A per-tile dressing like the others, in `pentagrid.ts`:

- `tileStyle.ammann: boolean`, in the **penrose face** row's `misc` group,
  **before** `curves` as Jake asked.
- Classic red: `#d40000`, a shade off the mosaic's flat `red` so it does not
  shout over a pale tiling. The one decoration whose color is named rather than
  derived. Say the word and it moves.
- Drawn with the OUTLINE sets, after every face — the bars are lines and the
  whole point is reading them over a coloring. First within that group, under
  the group P1, next-rhomb and kites, since they are the coarsest figure: the
  spacing is wider than the tile. Jake confirmed "before curves" meant the
  panel position, which is what this is.
- No afterimage: red is red.

### 7.3a Where the ribbons row belongs (Jake, 2026-10-08)

Not Ammann, but the same idea and it came up while planning them. Jake:
*"ribbons is a reticulum filter and belongs near the top of the grid.
Technically it is a reticulum extension. But for now, it can sit in the view
area below the sliders."*

Half right, and the half that is wrong is worth writing down. What the row
actually does, read off the code: it writes `setFamilyEnabled` and
`setFamilyLine` on the **GammaSet**, and the only thing that reads them is
`collectRhombs`'s `ribbons` option, where a tile is kept when EITHER of its two
lines is selected. **The grid itself draws every family regardless.** So it is
not a filter on the reticulum — it is a filter on the DUALIZATION, addressed in
reticulum terms. The row's own comment has said "a filter on the tiling, P not
G" since it was built, which is why it sat with the Penrose dressings.

The move is still right, for a better reason than the one given: its state
already lives on the GammaSet with γ, not in `tileStyle`, and everything it
takes as input is a grid object — family j, line n. A control whose state and
vocabulary are both grid-side reads wrong among the face dressings.

"Technically a reticulum extension" is the sharp part. A family that can carry
*all* of its lines, *one* of them, or *none* is a pentagrid whose families hold
a line SET rather than all of ℤ — which is exactly the generalization §7.4
needs, where a bar family holds an arbitrary sorted position list. Two instances
of one idea. If §7.4 is built as "a family may carry any line set", ribbons
becomes a case of it and the row can say so.

Done: moved to the `view` section between View and settings, and out of
`P_ROWS` so the split puts it on the left with the grid. And then Jake, asked
whether it should filter the grid as well: *"Yes, filter the grid too. Show the
truth."* So it does, which makes his original description of the row the true
one. A family at `none` draws no line; a family at `one` draws that line only,
as it already did; a crossing is two lines and goes when either of them does,
so the dots and the K-labels follow. Every family off is an empty grid.

Still not filtered: the K-regions layer, and the grid hovers, which can still
name a line that is not drawn.

### 7.4 The bars as their own object, not a decoration

This is the step that makes them first class rather than another dressing, and
it is what the reticulum switch needs.

A bar family is a pencil of lines with normal vⱼ, so it is the same kind of
object the pentagrid already has — only the positions differ, ℤ for a gridline
and a Fibonacci cut for a bar.

**Correction, 2026-10-08.** The first draft of this section asked "what is cⱼ in
terms of γⱼ", with cⱼ a per-family offset. Measured, that question is
mis-framed, and the real one is better. There is no cⱼ: **there is one c for
the whole figure.** Take one bar as a reference and every bar of every family
sits at c + S·(a + bφ) for small integers a, b — 100-odd positions per patch,
zero exceptions, coefficients no larger than 11, at a tolerance of 1e-9, on the
sun, on an uneven Σγ = 1, on Σγ = 0, and off Penrose too. The five families
share one module S·(ℤ + φℤ), and only their first bar differs: off the
reference the five start at 0, −1−φ, −1−2φ, −1−2φ, −1−φ on the sun.

Which means the offset is not the content. S·(ℤ + φℤ) is DENSE, so "the bars
lie in it" rules almost nothing out; what picks a bar out of the module is the
**cut** — the window that says which members are bars of family j. §7.4 is
therefore the Fibonacci cut's window as a function of γ, not five translations,
and the position a bar of family j sits at is

    x·vⱼ = c + S·(a + bφ),   (a, b) ∈ the window for j

with one real c for the whole tiling. The observed nearest-to-origin bar is
φ²/4 at Σγ = 1 and the same number shifted by φ/2 per unit of Σγ, which is a
fact about the window and not about c. Still open, better posed:

```ts
export function ammannLines(
    pg: Pentagrid, vis: ViewRect,
): { family: number; at: number }[];
```

**BUILT 2026-10-08, and the characterization is proved.** What `ammann.ts` now
carries, each fact an assertion in `tools/ammann.test.mjs`:

- `ammannBars(pg, rhombs, lo)` assembles the chords into **bar objects** —
  `{ family, at, index }` — which is the provenance a chord lacked: a rhomb has
  known its `(j, nj)` all along, a chord knew only its family. Every chord of a
  patch lands on one of them, over a thousand chords onto a hundred-odd bars.
- A family **is a Fibonacci chain of window exactly φ**. `ammannFit` reads the
  cut off an assembled family — the module offset c, and a BRACKET on the
  window position, since a patch shows a finite stretch of an infinite chain
  and the conjugates seen never reach the window's ends. Twenty-odd bars
  bracket it to 0.056, which is φ⁻⁶.
- `ammannChain(c, w, from, to)` generates a family from its cut, exactly: two
  linear conditions on (a, b), one from the position range and one from the
  window, so b runs over an interval and a over another for each b. **The round
  trip is exact** — fit the cut off the bars, generate the family back, and the
  sets agree to 1e-7, on the sun, on an uneven Σγ = 1 and on Σγ = 0, all five
  families each time. That is the generator a grid of bars needs, since it
  extends a family past the tiles it was read from.
- **The window is φ only on Penrose, and that is the matching rule in a
  number.** On a Penrose patch the conjugates fit inside φ with room to spare,
  so the bracket is open. Off it the bars the broken figure adds have nowhere in
  the window to sit: the span saturates φ, the bracket shuts, and no chain of
  width φ reproduces the family at any w. So "the bars come out straight iff the
  tiling is Penrose" is testable from the bars alone, with no reference to γ.
- The two gaps fall in the ratio φ, so the average gap is S(2+φ)/φ² = 1.545085,
  and the gridlines of a family sit 5/2 apart in tiling coordinates: **φ bars to
  a gridline**, exactly.

**CLOSED, 2026-10-08.** The window position is

    w_j = C − q_j / S,     q_j = Σᵢ γᵢ cos(4π(i−j)/5)

— q_j is γ's PERPENDICULAR-space component along direction j, which is why the
sun, where every q_j is zero, puts all five windows at the same place. There is
one C for the whole tiling and not one per family: measured over eight γ at a
patch of 260 bars, the five C agree to 0.003 against a bracket of 0.0025. The
slope was pinned by scanning γ along a sum-preserving path and taking
unwrapped differences: κ = −0.8891, −0.9017, −0.8978 on three families, against
−2/√5 = −0.89443 and nothing else near (−φ/2 = −0.809 is ten brackets away).
And 2/√5 is 1/S, so the law carries no constant of its own.

C is fixed by Σγ, which is an integer on a Penrose patch and is the only case
where the chain exists. In units of 1/√5 it is a member of ℤ[φ]:

| Σγ | −1 | 0 | 1 | 2 | 3 |
|---|---|---|---|---|---|
| C√5 | −2 | 0 | −φ | −1 | −φ² |

`ammannPerp(pg, j)` computes q_j, and `tools/ammann.test.mjs` asserts the law,
the constant per Σγ, and the slope. What this buys: the five windows follow
from γ with no tiles, so a bar family can be generated anywhere once C is
known — and C is one number for the whole figure, so ONE measured bar
calibrates all five families.

**What was open** was this one number. It is bracketed per family per patch and the brackets narrow like φ⁻ⁿ with
the patch, so a fit is enough to extend a chain — but a closed form is what
would make `ammannLines` read off γ with no tiles at all, and §7.5's dual
honest rather than circular. Two ways in, and they check each other:

- **Fit it.** `ammannFit` brackets w already; sample a spread of γ and regress
  the bracket midpoints. The observed endpoints are themselves φ powers — the
  sun's family 0 brackets w into [−φ⁻⁵, −φ⁻⁷] — which says w lives in the
  conjugate lattice and a short search inside a bracket should land it exactly.
- **Read it off Socolar and Steinhardt.** §7.4a: their Eq. (23) is the closed
  form, and the only work left is matching conventions — the sign and units of
  γ, the family numbering, and one umklapp integer per family.
- **Derive it.** The bar positions should be the image of the gridline positions
  under the inflation, since L/S = φ and the inflation is the φ map. §5.17 has
  the inflation γ′ⱼ = γⱼ₋₁ + γⱼ₊₁ at λφ; the guess is that a bar family is a
  *selection* from one generation's gridlines rather than a pencil of its own,
  and the Fibonacci cut is which ones. If that is right, `ammannLines` is a
  filter over `collectRhombs`'s own line ranges and not new geometry at all.

The test that matters either way: the chords of 7.2 must lie on the lines of
7.4, on every patch. Two routes to the same figure, from the tile and from the
grid, which is the shape of every other verified claim in this project.

### 7.4a Socolar and Steinhardt have it (Jake, 2026-10-08)

Jake pointed at `jake/Socolar-unit-cell.pdf` — *Quasicrystals II: Unit-cell
configurations*, Phys. Rev. B **34**, 617 (1986) — section IV D, "Penrose
tilings: The 2D pentagonal PLI class". It is the same object, named, and it
settles two things.

**Their PP3 is our measurement.** Of the three properties that define the
Penrose local isomorphism class, the key one is: *"There exists a simple
decoration of the tiles in a Penrose tiling which forms a linear, quasiperiodic
(Fibonacci) pentagrid (which we have termed an Ammann quasilattice)."* Simple
in their sense means context-free — every fat tile marked the same way, every
skinny one the same way — which is exactly `rhombAmmann`'s two tables. And a
Fibonacci pentagrid is five Fibonacci grids, which is what §7.4 measured
before reading this.

**Their Eq. (3) IS our module.** A quasiperiodic grid is

    x_N = T[ N + α + (1/ρ)⌊N/σ + β⌋ ],   Fibonacci when ρ = σ = τ = φ,

with spacings T and T(1 + 1/ρ) = T and Tφ. Put M = ⌊N/φ + β⌋ and a = N − M,
b = M: then x_N = T(α + a + bφ), which is c + S(a + bφ) with **c = Sα** and
T = S = √5/2. And the floor is a window: M ≤ N/φ + β < M+1 with N = a+b,
M = b reduces to (1−φ)(a + b(1−φ)) ∈ [β−1, β), that is

    u = a + b(1−φ) ∈ [−φβ, −φβ + φ)

— an interval of width **exactly φ**, which is the number §7.4 measured and
could not derive. So **w = −φβ**, and the dictionary between their
parameterization and ours is complete: α = c/S, β = −w/φ.

**Their Eq. (23) is the closed form §7.4 is missing.** For the case where a
periodic pentagrid {γₙ} and a Fibonacci pentagrid {αₙ, βₙ} have the same dual
in the PLI class,

    γₙ = [ αₙ + (1/τ)(βₙ − ½) ] / (1 + 1/τ²)

and note that 1 + 1/φ² = (2+φ)/φ² = 1.381966 is exactly the factor in our
measured mean gap, S(2+φ)/φ². In our variables that is

    w = φ²·(c/S) − φ/2 − (φ²+1)·γ

so with one c shared across the families, w should be affine in γⱼ with slope
−(φ²+1) = −3.618 and NO cross terms, their relation being diagonal in n.

**Reconciled, 2026-10-08, and the difference is one change of basis.** Measured,
w_j is affine in γ with slope −1/S = −2/√5 and it DOES have cross terms: the
dependence is on q_j = Σᵢ γᵢ cos(4π(i−j)/5), γ's perpendicular-space component
along direction j. Put the two together — their dγₙ/dw against our dq_j/dw —
and

    γₙ^SS  =  q_j / (S(φ²+1))  =  2 q_j / (5φ)

where 5/2 is our registration gain. Substituting that into Eq. (23) reproduces
our measured coefficient exactly: the q_j term comes out at 1/(S φ² (1+1/φ²))
= 1/4.045085 = 2/(5φ), both ways, to every digit measured. **Their γₙ is our
perp projection, over φ, in grid units.** What is left over is the constant,
which is the umklapp they name — "an umklapp leaves the quasiperiodic pentagrid
unchanged and shifts the expression on the right-hand side by an integer" —
and which we measure as C(Σγ) in §7.4.

So the first check failing was not a disagreement: it was fitting a diagonal
law to a figure whose answer is the perp projection, which for the sun is
indistinguishable (every q_j is zero there and all five windows coincide) and
for an uneven γ is not.

**And they correct §7.5 before it is built.** *"The dual of the Ammann
quasilattice, now treated as a quasiperiodic pentagrid, is the DEFLATION of its
associated tiling... To each intersection in the Ammann decoration there
corresponds a rhombus of the appropriate type and orientation in the deflation
decoration."* So dualizing the bars does not give the tiling back — it gives
the tiling one generation down, at edge 1/φ. Jake's "I heard it generates a
penrose, how unexciting" is right about the class and wrong about the
generation, and the proof test below has to compare against the deflation.

Two more things worth having on the record:

- **Their singularity rule is ours.** *"The singularity must be resolved in all
  possible ways by shifting the grids infinitesimally with respect to one
  another in all possible directions keeping Σₙγₙ fixed."* That is
  `zonohedron.penrose` — the readings whose nudges sum to zero — arrived at
  independently in §5.0 and now with a citation.
- **Their matching rule is our window test.** The Ammann decoration *is* the
  matching rule: *"two tiles are only allowed to match edge on edge if all the
  decoration lines are continued linearly across the interface."* §7.4's
  measurement that the conjugates fit a window of φ only on Penrose is that
  rule stated as an interval.

### 7.5b The dual generalized — BUILT 2026-10-08 (step 2)

A family has always been an arithmetic progression: line n of family j at
x·vⱼ = n − γⱼ. It does not have to be, and now it need not be. `Pentagrid`
gains an optional `lines`, one `LineSet` per family:

```ts
interface LineSet {
    at(n: number): number;        // where line n sits. Strictly increasing.
    indexAt(t: number): number;   // the smallest n with at(n) >= t.
}
```

Two questions, and the whole construction goes through them and nothing else.
`linePos` and `lineIndexAt` are where the grid asks; `solveIntersection`,
`computeKTuple`, `computeRhomb`, `collectRhombs` and `lineRange` now ask rather
than compute. Omitted, or a null entry, is the periodic family, and the
arithmetic is the arithmetic it always was — 464 tests passed unchanged on the
step that introduced it, which is the only evidence that matters for a change
of this shape. The one thing that had to be rethought is the loop bounds: a
periodic family keeps the old symmetric window, and a family with a LineSet is
not centered on anything, so its window is read off the rect by projecting the
corners and asking the set.

`fibonacciLines(T, α, β)` is Socolar and Steinhardt's Eq. (3) at ρ = σ = τ,
which is O(1) in the line number — so an Ammann family is a FUNCTION, not a
list, and extends as far as it is asked. `ammannLineSets` fits the five cuts
off a patch and hands back five of them, dividing by the gain because a grid
places its lines in grid coordinates and the bars are measured in the tiling's.

**And the dual of the quasilattice is a Penrose tiling.** Feeding those five
sets to `collectRhombs` gives 507 rhombs on a modest patch, every edge of unit
length, both prototiles present, thick to thin at 1.52 against φ. Which is step
2 working and step 5's claim not yet tested: Socolar says the dual is the
DEFLATION of the tiling the bars came from, and comparing the vertex sets is
§7.5.

This is also the `ribbons` generalization §7.3a named: a family carrying a line
SET rather than all of ℤ. Ribbons is not yet rewritten in terms of it — it
still has its own path through `collectRhombs` — but the concept it wanted now
exists.

### 7.5 The reticulum switch — bars → the DEFLATION

Jake: *"use the Ammann Bars generated by the decagon to draw the penrose. I
heard it generates a penrose, how unexciting. This is for proof."*

With 7.4 in hand this is a multigrid dual with a non-uniform spacing: five
families of lines, the dual of their arrangement, one rhomb per crossing. The
existing `collectRhombs` is written for ℤ-spaced families, so the work is
letting a family carry an arbitrary sorted position list — which is also what
the reticulum's own non-uniform modes would want.

**PROVED, 2026-10-08.** `ammannGrid(pg, gain)` builds the five Fibonacci
families from γ alone — no patch, no fit, no bracket — using `ammannCut` for
the two numbers the figure needs and `ammannPerp` for the window per family.
Fed to `collectRhombs`, the dual of those five families is the **deflation**,
exactly:

| Σγ | dual vs the deflation | dual vs the tiling itself |
|---|---|---|
| 1, the sun | **151/151** | 93/140 |
| 2, uneven | **138/138** | 111/144 |
| 0, uneven | **136/136** | 115/136 |

Every vertex, at rotation 0, no reflection, over a disc of 6 — and nothing like
a match against the tiling the bars were read off, which was the expectation
before reading Socolar. The dual is fixed only up to a translation, since the
bar indices have no canonical origin and f(K) can slide by any Σmⱼvⱼ, so the
test anchors the vertex nearest the origin onto each target vertex and takes
the best.

**And it only worked with the cut exact.** Fitted from a patch, the match wobbled
between 58% and 95% and moved with the patch size: `ammannFit` brackets w to
±0.005 and `asZphi` starts dropping members at large patches, so the chain
drifts from the true one far from its reference, and one flipped gap in one
family is a whole ribbon of the dual. The closed form of §7.4 is what made the
difference, which is the best argument for it there is.

The older plan for this section follows, for the record. The proof is a test,
not a picture: build the tiling from the bars of a given γ,
and assert its vertices are those of the **deflation** of that γ's tiling —
γ″ⱼ = −(γⱼ₊₂ + γⱼ₊₃) at 1/φ, which §5.17 and `nextPentas` already compute, and
which §7.4a says is what the dual of an Ammann quasilattice is. Not the tiling
itself: that was the expectation, and Socolar and Steinhardt say otherwise.
"How unexciting" is the right attitude and also the point — if it comes out as
anything but the deflation, something upstream is wrong.

The switch itself goes in the reticulum section, beside the other line-source
choices.

### 7.5a The quasilattice, drawn — BUILT 2026-10-08

Jake: *"Draw the quasilattice, but in normal colors, we can see the spacing...
It's drawn on the grid I'm assuming."* Yes, and that settles where it goes.

`ammann-grid`, z 11 — immediately over the gridlines, under the tiles, in the
Pentagrid group — strokes every bar as a full LINE in its family's own color,
where the `ammann` switch under penrose face draws the per-tile chords in red.
The switch is in the grid section's `style` row beside K-labels. Drawn in the
TILING frame, which is where the offsets are measured and where the
registration puts the two figures together.

The point of putting it there is that the comparison is immediate: a gridline
family is evenly spaced, its bar family is not — two gaps in the ratio φ, in
Conway's musical sequence, φ bars to a gridline. Both in the same five colors,
one over the other.

Under the tiles, like the grid itself, because it is a grid object. Turn the
faces off to read it against the gridlines, which is what it is for.

### 7.6 First-class, the rest of it

- **A hover.** Bar → the ribbon it marks. One-way, grid-side, under the rules
  §5.0 set out: the readout names the family, the S-or-L gap either side, and
  the position in the musical sequence.
- **A readout.** The LS word of the family under the cursor, as a string — the
  musical sequence made literal, which is the thing Jake is pointing at when he
  cites Conway.
- **`tools/ammann.mjs`.** The probe of §7.1, landed as a tool beside
  `rhombgroups.mjs`: offsets, skew, assembly, gaps, word, and the LI sweep, on
  any γ.
- **Not planned.** Bars on roof/grow, bars on the group-P1 scale, bars as a
  matching-rule checker. All reasonable, none asked for.

### 7.7 Order of work

1. ~~§7.2, the geometry and its four tests.~~ Done 2026-10-08, six tests.
2. ~~§7.3, the switch and the red.~~ Done 2026-10-08.
3. §7.4, `ammannLines` — fit cⱼ first, then try to derive it, and keep the
   two-route test either way.
4. §7.5, the dual, and the proof test.
5. §7.6, the hover and the readout.

Steps 1–2 are a session. Step 3 is the research. Steps 4–5 follow from 3.


---

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 8. The 3D section — the plan

Live, not a record entry. Asked for 2026-10-14.

Jake: *"The roof project does not have the pentagrid math. We do. I would also
like to introduce three.js to this project and move forward with a whole 3D
section — in the vein of discrete, where we explore Wieringa as a short intro,
then real three d."* Sources: Dietl and Eschenburg, *Three-Dimensional Penrose
Tilings and Self-Similarity* (Augsburg preprint 12/2012), and Socolar and
Steinhardt II, which §7.4a already quarried.

### 8.1 Why here and not in wieringa-roof

Because the mathematics is here. `geometry/` already computes the thing the 3D
section is about: §5.0 builds the zonohedron of a k-fold singularity from its
generators, finds the two rhombohedra and their φ ratio of volumes, and names
the sixth zone it cannot have. wieringa-roof has the solids but not the grid.
Moving the grid there would be a port; bringing the third dimension here is an
extension of what is already written and tested.

### 8.2 The spine: π(C^k)

Three sources, one object, and the whole section hangs off it. Dietl's Lemma 6:

    K30 = π(C⁶)   the rhombic triacontahedron, Kepler
    F20 = π(C⁵)   the rhombic icosahedron, Fedorov
    B12 = π(C⁴)   the rhombic dodecahedron, Bilinski
    A6  = π(C₂³)  the acute (long, prolate) rhombohedron
    O6  = π(C₁³)  the oblate (flat) rhombohedron
          π(C²)   the golden rhomb, which is every face of all five

Project a k-cube from ℝ⁶ into 3-space and you get a golden isozonohedron;
Coxeter's five are exactly k = 3, 3, 4, 5, 6.

**And the ladder does not stop there — it goes down to the rhomb, and that is
the emphasis** (Jake, 2026-10-14, pointing at Dietl's figure 35, the five as a
row of Zometool models). π(C²) is the golden rhomb, and Dietl says plainly
that *"the faces of these bodies are golden rhombs congruent to π(C²)"*. So it
is not five solids and then, separately, a face. It is **one operation at every
rung**:

| k | π(C^k) | what it is in the tiling |
|---|---|---|
| 6 | K30, the triacontahedron | the window |
| 5 | F20, the rhombic icosahedron | the lens |
| 4 | B12, Bilinski's dodecahedron | the minilens |
| 3 | A6 and O6, two rhombohedra | **the tiles** |
| 2 | the golden rhomb | **the face of all of them** |
| 1 | an edge | the generator eⱼ |
| 0 | a vertex | the origin |

Every rung is the face-figure of the one above, and the whole row is a single
projection with k turned up. A page that shows only k = 3…6 shows solids; a
page that runs 0 to 6 shows a **construction**, and the rhomb stops being a
given and becomes the k = 2 case.

The plane already has most of this and we built it without seeing the ladder:
§5.0's singularity solids are π(C³), π(C⁴), π(C⁵) — hexagon, octagon, decagon
— and a Penrose tile is π(C²). The pentagrid can show rungs 0 to 5 and cannot
reach 6; the hexagrid adds the top. That is the whole relationship between the
two halves of the section, in one sentence.

**And there are exactly two at k = 3** because the icosahedral group acts transitively on the six diagonals
and on their pairs but NOT on their triples: a triple is either a chain or an
equilateral triangle, two orbits, two rhombohedra. That is §5.0's K122/K113
split one dimension up, and §5.0 measured the volumes at a ratio of exactly φ
before we had read any of this.

What each is FOR, in the tiling (Dietl): the two hexahedra are the tiles, the
dodecahedron and icosahedron are the **minilens** and the **lens**, and the
triacontahedron is the **window** — the acceptance region of the projection.

### 8.3 What Socolar adds, and it is the efficiency Jake was after

Two statements, and they are why the 3D case is not just the 2D case with a
dimension bolted on:

1. **The periodic route is unavailable.** *"In the 3D icosahedral vertex model,
   the PLI class cannot be generated by duals to periodic hexagrids."* In 2D
   you may take the Penrose class from a periodic pentagrid or from the Ammann
   quasilattice, as you like. In 3D only the Fibonacci hexagrid works, and he
   gives the element: **αₙ = 1/τ, βₙ = −½ for all six grids** — which §7.4a's
   dictionary turns into our (c, w) directly.
2. **Do not resolve the singularities; name them.** *"The 3D Ammann
   quasilattices are singular in the extreme — anywhere one might have expected
   an intersection of three planes whose dual is an oblate rhombohedron,
   additional planes pass through the intersection."* So: *"Rather than resolve
   the singularities by shifting grids, we introduce a unit-cell shape for each
   type of intersection"*, and *"it is actually simpler to describe the
   structure in terms of the zonohedra."*

| order of the intersection | its dual cell |
|---|---|
| 3, non-singular | the prolate rhombohedron — the ONLY non-singular dual |
| 4 | rhombic dodecahedron |
| 5 | rhombic icosahedron |
| 6 | rhombic triacontahedron |

Four cells rather than two, and no resolution step. His Table I lists every
vertex of all four, and of their deflations, as k₀…k₅ over the six generators —
which is the same mask notation `zonohedron.ts` already uses.

So the arc of §5.0 — a singularity is not a defect, it is a solid — turns out
to be the standard way to build the 3D tiling. We arrived at it from the wrong
end and can now say so.

### 8.4 What it is FOR: scenery AND anatomy, alternating

Jake, deciding the shape: *"The goal would be exploding diagrams and cutaways
of small sections."* And then, correcting a false dichotomy of mine: *"2D
sections would be scenery, because larger patches."*

Which is right, and better than what I had written. It is not a choice between
the two — it is a **rhythm**. A Penrose patch is large and is taken in at a
glance: that is the wide shot, and the 2D pages are it. A zonohedron is small
and has to be taken apart: that is the close shot, and the 3D pages are it.
The section alternates, and each 3D page answers a question the 2D page before
it raised.

| | the 2D pages | the 3D pages |
|---|---|---|
| | scenery — a large patch | anatomy — one small solid |
| scale | hundreds of tiles | tens of cells |
| what it shows | that a pattern exists | what one piece is made of |
| the control | γ, the grid, the reading | **explode** and **cut** |
| what is hard | nothing new — this is built | the exactness of the dissection |

What makes the close shots worth having is that every one of these solids
dissects:

| cell | dissects into |
|---|---|
| B12, Bilinski's dodecahedron | 4 rhombohedra |
| F20, the rhombic icosahedron | 10 |
| K30, the triacontahedron | **20** — ten acute, ten oblate |

An exploded triacontahedron IS the statement that the window is built from the
two tiles, and no sentence says it as well.

### 8.5 three.js is already decided — next door

I drafted a section arguing for three.js as a first dependency and setting
terms for it. Unnecessary: **wieringa-roof has done all of it**, and the terms
I was about to propose are the ones it already uses.

    wieringa-roof/vendor/   three.module.js, three.core.min.js,
                            OrbitControls, LineSegments2,
                            LineSegmentsGeometry, LineMaterial
    an importmap in each 3D page, "three" → ./vendor/three.module.js
    src/*3d.ts for the renderers, geometry in its own modules, tested apart

Vendored, pinned, no npm runtime install, importmap per page. Copy the pattern
rather than re-deciding it. Rule 4.2 is unthreatened: the roof's explode is a
slider and a render, which is a float and a `render(t)`.

**And more than the pattern — take the work.** Jake: *"Take some inspiration
from the cage in Wieringa, some very impressive 3D in bands vs Kowalewski."*
What is there:

- **`rhombohedra.html`, the Cage.** The twenty cells of a triacontahedron as a
  wireframe you can turn and pull apart: explode, color by acute/obtuse or one
  hue per cell or by axis, either family alone, faces on or off, auto-turn.
  This is the exploding diagram, built. Its explode mechanic is the one to
  keep: **each cell moves along the direction of its own center**, so zero
  reassembles exactly and full travel is the same arrangement magnified, and
  faces go translucent while the cells are close, since assembled they share
  every internal face.
- **`src/dissect.ts` and `tools/dissect.mjs`.** The dissection, and its proof:
  twenty cells one per triple, ten and ten, ratio φ, volumes summing to
  4√(5+2√5), every corner inside the solid, no two cells overlapping, 93,809
  sampled interior points each in exactly one cell. The module says the
  dissection is one of many rather than pretending it is canonical.
- **Kowalewski five and bands, on 3D cells.** `EXCEPTIONAL.md`: *"Color comes
  from Kowalewski five or from bands."* These are pentagrid's two colorings
  (§ the system dropdown) already carried into three dimensions, which is the
  "very impressive 3D" Jake is pointing at — and it means the 2D and 3D halves
  of this section can be colored the same way and read as one argument.
- **`src/cutaway.ts`.** Cutting, with the geometry done exactly and
  `tools/cutaway.mjs` checking it against a closed form. A different cut
  (spheres, not planes through a packing) but the same standard of proof.
- **Fat lines.** `LineSegments2` is vendored, so a cage can have real line
  width, which plain WebGL lines cannot.

**So the division of labor is clean.** wieringa-roof has the solids, the
renderer, the dissection and the colorings; pentagrid has the grid — the
duality, `zonohedron.ts`, `ammann.ts`, and a `LineSet` that does not care how
many dimensions it is in. The 3D section brings the roof's stack here because
the mathematics is here and the stack travels more easily than the
mathematics. The cost is honest and should be said: a second copy of the
three.js container, in two projects that do not share a build. If that becomes
painful, the answer is a shared module, not a merge.

### 8.6 The pages

In the vein of the discrete strand: a short sequence, each page one idea, the
previous page's object carried into the next.

Wide, close, wide, close. The odd pages are scenery — a large patch, the grid,
the thing you take in at a glance — and the even ones are anatomy, one solid
with **explode** and **cut** and nothing else in the frame.

1. **The roof** — the intro Jake asked for, and short. The Wieringa lift we
   already have: a flat Penrose patch folds up, every rhomb goes rigid, and the
   fold angles are 36/72/108. One page, mostly the existing picture, ending on
   the question the rest answers — *what is the solid this is the surface of?*
2. **The cube's shadow** — π(C^k) for k = 0 to 6, one generator added at a
   time, **all the way down to the rhomb**. A vertex, an edge, the golden
   rhomb, the two rhombohedra, Bilinski's dodecahedron, Fedorov's icosahedron,
   Kepler's triacontahedron: not five isozonohedra in a row but one operation
   with k on a slider, and the face of every solid is the rung two below it.
   Dietl's figure 35 is the still version of this page; the point of ours is
   that k moves. Explode then shows each one as its rhombohedra — 4, 10, 20 —
   which is the same statement as the projection, seen from inside.
3. **Why two rhombohedra** — the icosahedral group on triples of diagonals:
   chain or equilateral, and nothing else. Acute and oblate, volumes in the
   ratio φ. Cross-reference §5.0, which found this in the plane.
4. **The hexagrid** — six families of planes on the icosahedral axes, and its
   dual. Socolar's impossibility: the periodic hexagrid cannot give the PLI
   class. Then the Fibonacci hexagrid at α = 1/τ, β = −½, which can.
5. **Singular in the extreme** — the four unit cells, and the packing built
   from them. The payoff page, and the one Jake was reading for. Cutaway does
   the work here: a plane through a small packing, the cells in section, each
   one colored by the order of the intersection that made it.
6. **Deflation in 3D** — Dietl's self-similarity: the lens, the minilens, and
   theorem 3.12, the coarse long tile as two triacontahedra meeting in a flat
   tile.

### 8.7 Order of work

1. `geometry/zono3.ts` — the six icosahedral generators, π(C^k) for k = 3…6,
   the two rhombohedra and their orbit argument, Socolar's Table I as a test
   fixture. DOM-free, tested, no three.js. **This is a session, and it is the
   whole mathematical spine.** Everything after it is presentation. Check it
   against wieringa-roof's `dissect.ts` while writing: the triacontahedron's
   twenty cells are already verified there, so the two should agree, and if
   they do not one of them is wrong.
2. ~~three.js vendored, the container, page 2.~~ **BUILT 2026-10-14.** `three`
   and `@types/three` as devDependencies and a `vendor` script, which is the
   roof's arrangement exactly: npm at build time, three vendored files served
   by an importmap, no runtime dependency. `view/zono3d.ts` is the container
   (rule 4.1) with orbit, flat matte lighting, explode and a clipping plane;
   `golden-zonohedra/index.html` is the page, linked from home as an aside
   beside Discrete directions. **Explode pulls the FACES off, not cells** —
   each along its own outward normal, so zero reassembles exactly — which says
   the thing the cells cannot yet: thirty rhombs off a triacontahedron, twenty
   off an icosahedron, six off a rhombohedron, and they are all one rhomb.
   Faces are colored by the pair of axes that spans them, the bands grammar.
   `tools/beyond.test.mjs` is the pagecheck substitute: WebGL will not run in
   node, so it checks instead that every id the app reaches for is in the page,
   that the importmap and the script point at files that exist, that every bare
   specifier the view imports is mapped, and that geometry/ imports neither
   three nor the DOM. The cell dissection, and exploding into cells, is its own
   step.

   **Named 2026-10-17.** Jake: *"Not beyond-wieringa. Make name
   golden-zonohedra."* So the directory, the page and the nav entry are
   `golden-zonohedra`, which says what is on the page rather than what the
   page is past. And the controls in the same breath: *"k should be a dropdown
   with the short names (K30, F20 etc, rhomb, edge, point). Edge is a dropdown
   none, thin, ball and colored stick. Face none, transparent, solid."* Built.
   The solid dropdown has EIGHT entries for seven rungs, because k = 3 is two
   solids and a list of names can say that where a slider on k cannot: O6 the
   oblate, from a chain of axes (012), and A6 the acute, from an equilateral
   triple (013). Faces off plus ball-and-stick IS Dietl's figure 35, each
   strut colored by the one axis it runs along.

   The original note, for the record: three.js vendored FROM wieringa-roof — the same six files and the same
   importmap — and a `view/three/` container with orbit, lighting, **an
   explode parameter and a clipping plane**, those two being the container's
   job and not each page's. Read `rhombohedra3d.ts` before writing it: the
   explode law (each cell along its own center) and the translucency-while-
   close trick are both worth taking as they are. Page 2 is the first thing
   to look at.
3. Pages 1 and 3.
4. ~~The hexagrid in `geometry/` — the 6-direction grid, its dual, and the
   Fibonacci families from §7's `fibonacciLines` (which already generalizes:
   `LineSet` does not care that it is 3D).~~ **BUILT 2026-11-06** — §8.8.
5. Pages 4–6.

Step 1 is worth doing whatever happens to the rest: it is the mathematics, it
is testable, and §5.0 has already done two thirds of it in the plane.

### 8.8 The hexagrid, and Socolar measured — BUILT 2026-11-06

Jake: *"Do the hexagrid in geometry."* `src/geometry/hexagrid.ts`, with twelve
tests in `tools/hexagrid.test.mjs`. It is de Bruijn's construction one
dimension up and **nothing else changed**: `Kⱼ(x) = ⌈x·vⱼ + γⱼ⌉` and
`f(K) = Σⱼ Kⱼ vⱼ`, the same two formulas, with planes where the pentagrid has
lines and `ICO_AXES` for the normals.

`fibonacciLines` moved out of `ammann.ts` into **`geometry/fibonacci.ts`** on
the way, because a quasiperiodic position function belongs to neither
dimension — it took the hexagrid to notice. `ammann.ts` re-exports it, so
nothing that used it had to change.

**The gain is the same formula.** Σⱼ vⱼvⱼᵀ = (n/d)·I, measured at 2·I: six unit
vectors isotropic in three dimensions, trace 6 over dimension 3. The plane's
5/2 (§5.26) is the same statement at n = 5, d = 2. So `DUAL_GAIN = 2` is not a
constant anyone chose, and every edge of the dual is one vⱼ — unit length,
every face the golden rhomb, diagonals in the ratio φ, asserted over every
face of every cell of a patch.

#### The periodic hexagrid — the regular case

Generic γ, box of side 5: **1541 cells, every one of order 3**, no coincidences
anywhere. Two shapes and no others, and the number ratio is φ:

| | count | ratio |
|---|---|---|
| A6, prolate | 950 | |
| O6, oblate | 591 | **1.607** → φ, and 1.616 at the larger box |

Which is thick-to-thin in the plane, one dimension up. It **tiles**, and that
is measured rather than hoped: 120 sampled points, each in **exactly one** cell
by the half-space test, and Σvolume over the cells is 1.000 of (gain·L)³.

#### Socolar's Fibonacci hexagrid — and the oblate rhombohedron vanishes

Their αₙ = 1/τ, βₙ = −½ for all six grids, which §7.4a's dictionary hands
straight to `fibonacciLines`. The census, box of side 7:

| cell | order | count |
|---|---|---|
| A6, prolate | 3 | 362 |
| B12, Bilinski | 4 | 30 |
| F20, Fedorov | 5 | 50 |
| K30, Kepler | 6 | 35 |
| **O6, oblate** | 3 | **0** |

**Zero oblate rhombohedra, in every box tried.** That is §8.3's second
quotation, measured: *"anywhere one might have expected an intersection of
three planes whose dual is an oblate rhombohedron, additional planes pass
through the intersection."* Every would-be oblate has been swallowed by a
higher-order intersection, which is also §8.3's table row — *the prolate
rhombohedron, the ONLY non-singular dual* — arriving as a count rather than a
claim. And the four cells are π(C³), π(C⁴), π(C⁵), π(C⁶) with no reading, no
nudge and no choice: the cell of an order-k intersection is `zonohedron` of
exactly the k incident normals, k(k−1) faces and k²−k+2 vertices, asserted.

**Both of their numbers are load-bearing**, which is the sharpest evidence they
are not decorative:

| α | β | oblate rhombohedra |
|---|---|---|
| 1/τ | −½ | **0** |
| 1/τ | −0.2 | 148 |
| 0 | −½ | 316 |
| ½ | −½ | 317 |

Move either and the oblates come back in force. The zero is a property of that
cut and of nothing else. (The β-window is wider than the point: −0.6 through
−0.4 all give zero, so what is special is an interval, and −½ is in it.)

**And the singular tiling still tiles.** Same test, four cell shapes in play:
120 points, each in exactly one cell. Volume: at T = 1 the dual fills
1/MEAN_GAP³ = 0.379 of the periodic one's space — a *density*, not a gap, since
a Fibonacci family's mean spacing is T(1 + 1/φ²) = 1.382T — and at
T = 1/1.382 = 0.7236 the two fill the same space, ratio 1.0. So the comparison
between the two grids is now on equal terms.

#### What this does not claim

That the Fibonacci dual IS the icosahedral PLI class. Socolar says it is and
says the periodic one cannot be; what is measured here is a necessary
consequence — the vanishing of the oblate as a non-singular dual, and the four
named cells. A local-isomorphism test would be its own piece of work.

#### What it opens

Pages 4 and 5 of §8.6 now have their mathematics. Page 4 is the two grids and
this census side by side; page 5 is the packing of the four cells, and
`cellContains` is already there for the cutaway — a point-in-zonotope test by
support function, which is what proved the tiling and is what a cutting plane
needs.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 9. Parameterizing the canvases — the plan (Jake, 2026-10-24)

Jake: *"I also want a plan to parameterize these canvases. I want to be able to
save setups for embedding, for creating urls of existing pages eventually. I
also want to remember the reticulum for so it can carry over to other pages
(for example, create a setting on method, switch to roof, and use it there).
Also remember the current state of the page. And as always, a reset to defaults
for a page."*

Five wants, and they are one feature: **the state has to become a value.** Right
now it is not one — it is four owners with four shapes, mutated in place, and
with no way to read most of it back.

### 9.1 Step 0: the read side — BUILT 2026-10-24

`PentagridHandle` was `redraw · setFeatures · setGridAlpha · setTileStyle ·
exposeRows · panelRow · onFeatureOn · getView · setView · setGamma · gamma ·
stack`: every setter, and **no getter but `getView`**. The panel mutated
`tileStyle.pentaFace = v; draw()` directly on a closure object nothing outside
could see, so nothing below could be built. A test earlier the same session
wanted `getTileStyle()` and had to infer the value from the drawing instead.

Built, as step 1 of §9.10:

- `getTileStyle()`, `getFeatures()`, `getGridAlpha()` on the handle — each
  returning a **copy**, since the panel mutates those objects in place and a
  live reference would both change under a caller and let one change the view
  without a redraw, which is the class of bug §9 exists to remove. Shallow is
  enough: every field of both is a primitive, which §9.2's test counts and so
  would notice if one stopped being.
- `LayerStack.visibility()` and `setVisibility()` — `userVisible` by layer id,
  which is the only per-layer state that is not derived. A layer's actual
  visibility is `visible() && userVisible` and `visible()` is a function of the
  features, so serializing it would store a conclusion beside its premises.
  `setVisibility` ignores unknown ids and leaves absent ones alone, which is
  §9.5's omission rule at this level.
- `tools/readside.test.mjs`: set-then-get for a boolean, an enum and a number;
  that the getters hand back copies and two calls are two objects; that reading
  everything and writing it straight back leaves the recorded drawing identical;
  and that visibility restores and ignores what it does not know.

**And one thing the tests found.** `setFeatures` without `{ merge: true }`
"replaces", and replacing means `{ ...NO_FEATURES, ...next }` — back to the
view's defaults and then apply, **not** everything-off. So `gridLines`, which is
`true` in `NO_FEATURES`, comes back on. Which is exactly why §9.6 says a reset
must go to the **page's** baseline: `setFeatures({})` already resets, but to the
wrong place.

### 9.2 The state, inventoried

Counted from the defaults literals, which are the authoritative lists:

| owner | where | booleans | enums | numbers | exact? |
|---|---|---|---|---|---|
| `Features` | `NO_FEATURES` | **19** | 0 | 0 | yes |
| `TileStyle` | `TILE_DEFAULTS` | **21** | 5 | 3 | enums/bools yes, `ramp`/`opacity`/`band` float |
| `GridStyle` | `GRID_DEFAULTS` | 0 | 0 | **2** | `gridAlpha`, `gridLineWidth` — added §10.4 |
| `GrowthState` | `DEFAULTS` | **13** | 3 | **8** | `grow`/`fold`/`band`/`azimuth`/`elevation` float |
| `GammaSet` | `geometry/gamma.ts` | guard, symmetry | — | γ as **integers over `den`**, locked, generation, family flags, family lines, isolated | **yes, exactly** |
| view | `getView`/`setView` | — | — | scale, viewX, viewY | float |
| layer visibility | `LayerStack` | one per layer | — | — | yes |

**74 fields: 53 booleans** — nine base64url characters — plus eight enums at two
or three bits each and thirteen numbers. A complete setup is on the order of 60 to
120 characters. Length is not the constraint; precedence and defaults are.

(Growth's numbers read as 7 here until step 2 derived them: the regex used to
count the first draft was `/([a-zA-Z0-9]+):\s*-?[0-9.]+/`, which does not match
`elevation: Math.PI / 2`. Which is the argument for §9.10 step 2 in one line —
a list read off the live objects cannot miscount them.)

**γ is the one piece that is already exact.** `gammaSet.exact()` returns integer
numerators over `den = 6000n`, and the deflation gauge fixing (§5.3) keeps those
numerators small. So the reticulum can be carried byte-exact between pages with
no float round-trip — which matters, because `provenRegular` and the whole
singularity catalog are decided on the rationals, not measured on the doubles.

### 9.2a The inventory module — BUILT 2026-10-24

`src/state/inventory.ts`, step 2 of §9.10. **Derived where it can be, declared
only where it cannot** — which is what makes it unable to go stale:

- **The fields, their kinds and their defaults are read off the defaults
  literals themselves.** `NO_FEATURES` and the tile-style literal were private
  to `createPentagrid`; they are now module-scope exports (`NO_FEATURES`,
  `TILE_DEFAULTS`) beside growth's `DEFAULTS`, and `FIELDS` is derived from the
  three. A switch added to any of them appears in the inventory with no edit,
  so it cannot be forgotten by the reader, the writer, the reset or the test.
  **72 fields**, and `typeof` the default gives the kind.
- **Enum value sets are declared**, because a TypeScript union does not exist
  at runtime — and `tools/inventory.test.mjs` parses the unions back out of the
  source (inline, or through a named type, which is how growth's `paths` reads
  `Paths` from `geometry/walls.ts`) and compares. So they cannot drift.
- **Attribute names are derived**: camelCase to `data-kebab-case`, one rule, no
  table of sixty names to mistype. `keyOf` inverts it.
- `parse` and `format` per kind, with HTML's notion of a boolean — present is
  true, and only `false`/`0`/`off`/`no` are false — and **null for anything it
  does not understand**, so a reader ignores a bad attribute rather than
  guessing, which is §9.5's rule.
- `alternative(field, value)`, some other legal value, for §9.7's per-field
  walk. It owes only "different, and legal": the walk restores from the value
  it saved.
- `SLICES` names the three things that are not flat fields — `gamma` (shared),
  `view` and `visibility` (page) — so a serializer can see the whole and
  nothing is silently left out.

**And the test found a collision worth recording.** `isogloss`, `band` and
`offPenrose` exist on **both** `TileStyle` and `GrowthState`, and a roof page
carries both objects — `createGrowthView` builds a pentagrid underneath itself —
so `data-band` there would be ambiguous. Method and split are the pages whose
attribute names Jake wrote out, so those keep the plain form and the growth side
takes a `growth-` prefix, in a declared table.

Declared rather than computed on collision, deliberately: a rule that prefixed
"when there is a clash" would **rename an existing attribute** the day a
clashing field was added, and an old embed would quietly lose it. A table only
grows, and the test fails on any collision it does not cover.

### 9.3 Three scopes, which is what want #3 really asks for

Jake wants the reticulum to travel and the rest to stay put. That is not one
blob with one lifetime, it is three:

| scope | what | lifetime |
|---|---|---|
| **shared** | the reticulum alone: n, `den`, γ's numerators, locked, symmetry, guard, generation, family flags and lines. **Not the view** — Jake, 2026-10-24 | one slot, pushed on leaving and pulled by the `restore` preset |
| **page** | `Features`, `TileStyle`, `GrowthState`, layer visibility, view | per page id |
| **transient** | hover, the loupe, pointer position, the readout | never saved |

And the one hazard is **n** — `grow7.html` is a heptagrid, so the shared slice
carries its own n and a page with a different n must refuse it rather than
reinterpret five numerators as seven. Same for `generation`, which is the
pentagrid's only (λ = φᵐ because φ is ℤ[ζ₅]'s unit).

**Decided (Jake, 2026-10-24) — a one-slot stack, pulled by a preset.**

> *"Simplify the shared reticulum for now. At the very least, it could be
> pushed on a stack (single entry stack) when switching pages. Add preset named
> 'restore' to pull it off the stack on the new page. (In this case the title
> bar will show what's in the stack, not restore)"*

So not a synchronized shared scope at all — **one slot, written on the way out
and read on request**:

- **push** the reticulum when leaving a page.
- **pull** it with a preset named `restore` in the popup the catalog already
  uses, so the new page's reticulum does not move until asked. Nothing is
  overwritten behind the user, which is the whole reason this is simpler than a
  live shared scope: no precedence, no merge, no surprise.
- the **title bar shows what is in the slot**, not the word `restore` — the slot
  carries its own name, and `restore` is the verb, not the thing.

**Built 2026-10-24**, as step 4 of §9.10: `src/state/slot.ts`, the `restore`
button in the reticulum's preset popup, and `tools/slot.test.mjs`.

Four things the building settled:

- **`restore` is not a preset.** It shares the popup and it is a *verb*: it
  names no point in the catalog, it sets the one you carried. So it does not
  carry the `preset` class — which matters, because two existing tests
  enumerate `.preset` and assert every one of them sets the phases its label
  promises and locks γ₀. `restore` does neither, correctly: it restores the
  lock that was saved. Keeping it out of that class is the honest reading, not
  a workaround.
- **And it must not reset the generation.** `restoreGamma` takes the generation
  out of the slot, so a reticulum carried from a deflated page arrives deflated
  — which is the point of carrying it. Between 2026-10-23 and 2026-11-27 this
  made `restore` the exception, every catalog preset homing λ to φ⁰ on a plain
  click; §5.29 moved that to the double click, so a single click on a preset
  now leaves the generation alone as well.
- **Written on the way out, not when γ changes.** Writing on change would be
  more robust against a missed unload, and would be wrong: arriving somewhere
  and nudging γ before clicking `restore` would overwrite the very thing you
  came to restore. `pagehide` rather than `beforeunload`, which is not fired
  reliably on mobile, with `visibilitychange` as the belt — and on `window`
  rather than `globalThis`, since node has no `globalThis.addEventListener` and
  the first version therefore registered nothing outside a browser while
  looking as though it had.
- **Hidden, not disabled, when the slot is empty or holds the wrong n.** A
  control for a thing that is not there is noise, and `slotFor` refuses a
  heptagrid's seven numerators to a pentagrid page — §9.3's one hazard, tested.

Storage is `localStorage` where there is one and a module variable otherwise, so
it works in a page, in `pagecheck` and in a test with no special case at the
call site; every access is guarded, since the accessor itself throws where site
data is blocked. The stored value is shape-checked on the way back in, because
it came from outside the program.

**And a preset is a jump to a state, not a state.** Jake, answering §9.11's
third question: *"As for the preset, it only sets things, among them the title
bar. If things changed, that's what's saved."* So a saved setup records the
**values**, never the preset's name — the title bar is simply one more thing a
preset sets, and it is saved like any other field. Changing the preset table
later therefore cannot change what an old setup means, which is the property
that was wanted.

### 9.4 Three sinks, one precedence

    URL  >  session  >  page defaults

- **URL** (`?s=…`) — a link or an embed. Wins outright, and is what want #1 and
  want #2 are.
- **session** (`localStorage`, keyed by page id for the page scope and once for
  the shared scope) — want #4, remembering where you were.
- **page defaults** — want #5.

A URL present means "show me exactly this", so it must also suppress the
session for that load, or a shared link would come up wearing the recipient's
last visit.

**Decided (Jake, 2026-10-24):** *"Don't update the URL. Just a copy-to-clipboard
button would be fine."* So the address bar is never written — no history
entries, no back-button damage, and no question of when to rewrite. The page
reads a setup from the URL if one is there and otherwise ignores it entirely;
producing one is a button that puts the string on the clipboard.

**Built 2026-10-25** — `src/state/query.ts`, a **copy link** button, and
`tools/query.test.mjs`. It had been missed: step 5 built the attribute reader
and the URL was left out because *"don't update the URL"* had been read as *"no
URLs at all"*. It is not — the address bar is never **written**, which is a
different thing from never being **read**, and want #2 was *"creating urls of
existing pages"*. Jake, 2026-10-25, noticing the gap from the other end: *"This
would include the query parameters for pages."*

- **One vocabulary, two spellings.** The parameters are the same fields as the
  attributes, by the same names and the same parsing — `attributes.collect`
  does the sorting for both, so they cannot diverge the first time a field
  changes kind. A URL may spell them with or without the `data-` prefix, since
  `?data-color=bands` is canonical and `?color=bands` is what anyone types.
- **A query suppresses the session for that load**, entirely rather than
  merging. Otherwise a link you shared arrives wearing the recipient's last
  visit, which is the one thing a link must not do. Tested.
- **It outranks the container's attributes too**, but only where it speaks: a
  field the link is silent about still comes from the markup.
- **`reset page` discards it**, as it discards the session, and returns to the
  markup.
- **`copy link`** sits beside `copy setup`: one idea in two spellings, the
  markup for a page you are writing and the link for the page you are on. A
  test asserts nothing in the view or the reader touches `history` or assigns
  to `location`.

### 9.4a Session memory — BUILT 2026-10-24

`src/state/session.ts` with `src/state/store.ts` underneath, step 7 of §9.10.

**Where it sits**, with the URL gone from §9.4's order:

    attributes (the markup, or a saved setup)  >  session  >  page defaults

Read **after** `markBaseline`, which is the point: the baseline is the page's
own setup, so `reset()` throws the session away and returns to the markup
rather than to your last visit. The session is the transient layer and reset is
how you leave it. Tested both ways.

**Opt-in, per page.** `method`, `split`, `roof`, `grow` and `grow7` ask for it;
the narrative pages do not, and must not — a step imposes its own feature set
and a session restoring the features from three steps ago would fight the step
you are on. A test asserts both halves of that.

**Keyed per page**, with the container's id in the key so two canvases on one
page do not share. Saved on a **debounce** (400 ms), because a pan fires
continuously and what is worth remembering is where you ended up, not the
thirty places you passed through — one write for thirty calls, tested.

**Versioned, and a later version is refused rather than misread.** `v: 1`, and
`loadSession` returns null for anything else, so an old page meeting a new
session takes its defaults instead of half-reading a shape it does not know.
Same instinct as §9.5's omission rule, one level down.

**`src/state/store.ts` is the one place that knows about `localStorage`**, since
the slot (§9.3) and the session both wanted the same guards and written twice
they would have been guarded differently. Three facts it exists for: the
accessor itself throws where site data is blocked (so the test is a `try`, not
a `typeof`); a write can fail on quota long after a read worked; and it can come
back empty for reasons that are not bugs. Everything falls back to a module map,
which is also what makes this work in node and in `pagecheck` with no special
case at the call site.

**The growth slice rides in the same record.** `GrowthState` lives in the growth
view's own closure, so the pentagrid cannot see it, and two records for one page
would be two things to keep in step. `config.sessionSlice` is how the outer view
contributes its share — filtered through the inventory, so only real fields are
stored.

**And the reset button landed here, not in step 3.** A page that remembers where
you left it and offers no way home is a trap: the only escape would be clearing
site data. So **reset page** sits beside **copy setup** in the panel's
`settings`, which also makes want #5 reachable at last — it had been API with no
control since step 3.

### 9.5 Defaults, omission, and why an old embed must keep working

**A serialized setup carries only what differs from that page's defaults.** Two
reasons, and the second is the important one:

1. A short, readable string.
2. **Forward compatibility.** A field added later is absent from an older setup
   and takes its new default, so embeds do not rot. The alternative — a fixed
   bit layout — invalidates every existing one the first time a switch is
   added, and this session alone added `pentaOverlay`, `axis`, `direction` and
   `paths`.

So the encoding is a map of differences, not a packed struct: unknown keys
ignored, missing keys defaulted. As HTML attributes (§9.8) this is simply what
HTML already means — an absent attribute is a default and a boolean is present
or not — so the rule needs no version field and no machinery. Pack it later if
length ever matters; the omission rule is what cannot be retrofitted.

### 9.6 Reset is to the PAGE's defaults, not the view's — BUILT 2026-10-24

The view's literals are `NO_FEATURES` and the `tileStyle` literal, but no page
runs on those: each layers its own `config.features` and `config.tileStyle` over
them, and `createGrowthView({ lift: true })` further sets `grow`, `fold`,
`elevation` and `azimuth`. `roof.html` opens folded; `method.html` opens on the
sun. So **each page must record its own baseline at construction** — the state
right after the page's own setup, before any URL or session is applied — and
reset to that. Resetting to the view's literals would land every page somewhere
it has never been.

**Built**, as step 3 of §9.10: `markBaseline()` and `reset()` on both handles,
plus `src/state/baseline.ts` for γ.

**Two calls, not one — "at construction" was wrong.** Pages keep configuring
*after* the factory returns: `roof.ts` binds its controls and fires every one's
`apply()` to push the markup's initial values in, so a page's real home is after
that wiring. `markBaseline()` is a page saying *this is home*; one is taken at
the end of construction anyway, so a page that never calls it still resets
somewhere sensible.

**A snapshot of whole objects, not a walk over the inventory.** §9.10 step 2
said the reset would read the one list; it does not, and should not — copying
whole objects cannot miss a field, where a walk could. The inventory is the
**auditor** instead: `tools/baseline.test.mjs` checks a snapshot's keys against
the fields the inventory names, so the two descriptions of the state cannot
drift apart.

**γ needs its own care**, in `state/baseline.ts`. `GammaSet.reset()` is not a
snapshot restore — it spreads evenly to hit the current sum — so `captureGamma`
and `restoreGamma` do it properly, and the order matters: symmetry first,
because it rebuilds the direction vectors; the guard off while writing, because
it nudges γ; the lock released before the values and restored after, or the
locked index is re-derived from the others and the vector is not the one saved.
The numerators go back as `numerator / den`, which `setValues` rounds by `den` —
exact arithmetic, which is what §9.2 means by γ being the one piece already
exact.

The growth view marks and resets **both** its own state and the pentagrid
underneath, since a roof page is both and resetting half would leave the two
disagreeing.

`tools/baseline.test.mjs`: that reset goes to the page's config and not the
view's; that `markBaseline` moves home; **every field in the inventory
perturbed and restored one at a time** — §9.7's walk, which an end-to-end reset
would miss for a field sitting at its default; that the view, the layer
visibility and γ all come home; that the recorded drawing is identical byte for
byte after a reset; that γ restores exactly including its flags; and that the
growth view resets the pentagrid under it.

### 9.7 What makes it safe: the round trip

One acceptance test, applied per page:

> **capture → reset → restore → the drawing is identical.**

Recorded as a path string (`moveTo`/`lineTo`/`arc`/`fill`/`stroke` into an
array, joined), which is the technique the suite already uses throughout — it is
how `both` was shown to be the union of `high` and `low`, and how the isogloss
containment was measured. If the two strings differ, something in the inventory
is not being captured, and the diff says which layer.

And a second test that walks §9.2's inventory field by field: perturb one field,
capture, reset, restore, compare. That is the test that catches a field added to
`TileStyle` and forgotten in the serializer — the failure mode this whole
section exists to prevent, and the one a single end-to-end round trip would
miss, since a forgotten boolean usually sits at its default.

**Superseded in part by §9.8a.** Once the widget is a function of its
attributes, the stronger statement is available and does not depend on a capture
step being complete: set the attributes, draw, record; build a fresh instance
from the same attributes, draw, record; the two path strings must match. Keep
the per-field walk — it is what names the culprit — but the headline test is
that one.

### 9.8 Embedding: the canvas as a widget, configured by attributes

**Decided (Jake, 2026-10-24), and it redirects the format.**

> *"Save setups. Currently only works within app. but imagine exporting a
> library and allowing the canvas to be a widget. The settings would be html
> attributes. The output would be a string that could be embedded in the apps
> page to build it. As a goal, it could even be embedded in "method.html"
> itself."*

So the serialized form is **HTML attributes on the container**, not a query
string and not a base64 blob. A saved setup is the string you paste:

    <div id="stage" data-width="800" data-penrose-tiles data-color="bands"
         data-band="0.5" data-penta-face data-penta-shape="innie"></div>

Three consequences, and the third is the valuable one:

- **The pattern already exists.** `readCanvasSpec` reads `data-width`,
  `data-height` and `data-margin` off `config.container` today — the widget's
  first three attributes are shipped. The rest of §9.2's inventory joins them.
- **§9.5's omission rule becomes natural rather than engineered.** An absent
  attribute is a default, which is what HTML already means, and a boolean is
  present or not. The versioning falls out: an attribute added later is simply
  missing from an older embed.
- **method.html built from its own embed is the completeness test.** If the page
  can be expressed as attributes on a div, then the attribute surface covers
  everything the page does, *by construction* — there is nowhere else for state
  to hide. That is a far better acceptance criterion than any checklist, and it
  is Jake's own stated goal. It also forces the §9.1 read side to be total: a
  page that writes its own embed has to be able to read every field it sets.

**Built 2026-10-24**, as step 5 of §9.10: `src/state/attributes.ts`, read in
both factories, and `tools/attributes.test.mjs`.

- `readAttributes(el)` sorts a container's `data-*` into the three owners
  through `BY_ATTR`, so the names, kinds and parsing cannot disagree with the
  reset or the tests. **Only attributes the inventory names are touched** — a
  host's `id`, `class`, `data-analytics-id`, and `readCanvasSpec`'s own
  `data-width`/`-height`/`-margin` are left alone, because a widget lives on
  someone else's div.
- **The markup is the last word**: the view's defaults, then the page's config
  in code, then the attributes. A host writing `data-color="bands"` means it.
- **And it is read before the baseline is taken**, so for a widget the markup
  *is* the page's setup and `reset()` returns to it (§9.6).
- `watchAttributes` is §9.8a's observer, filtered to the inventory's names, and
  returns null rather than throwing where there is no `MutationObserver`.
- Tested: every one of the 72 fields is reachable by its own attribute; an
  unparseable value is ignored and listed, never guessed; a container with no
  attributes behaves exactly as before; and the growth slice takes
  `data-growth-band` while `data-band` goes to the `TileStyle` underneath.

**Two things the building cost.** First, a cycle:
`pentagrid → attributes → inventory → pentagrid`, which through a `const` is
not a warning but a `ReferenceError: Cannot access 'NO_FEATURES' before
initialization` in six test files at once. The defaults literals now live in
`src/state/defaults.ts`, which imports its two interfaces as `import type` and
so has no runtime edges at all; `view/pentagrid.ts` and `view/growth.ts`
re-export them, so every existing importer is unaffected.

Second, a duck-typing bug worth remembering: `attributesOf` first tested
`el.attributes` for a numeric `length` — which a **function** also has, its
arity — so against a Proxy-based stub it matched the *method* and read every
element as having no attributes. It asks `getAttributeNames()` first now, which
is exactly the question anyway.

Still open at this level: whether an embedded widget is interactive (pan, zoom,
hover) or inert. Inert is one line and is probably right for a figure in a blog
post; the library would want the choice to be an attribute like everything else.

### 9.8a The widget is a function of its attributes

> *"embedded widget can be interactive in so far that it can be redrawn with
> changed attributes."* (Jake, 2026-10-24)

Not inert and not a second app: **attributes in, drawing out, and a change of
attributes redraws.** The widget carries no panel of its own; the host page
drives it by writing attributes, which is the same surface §9.8 serializes. One
API, used two ways.

That is a real constraint, and a good one. It says the drawing must be a
**pure function of the attributes and the defaults** — because if some state
can be reached by clicking in the app but not named by an attribute, then a
host cannot reach it and the widget is incomplete. So:

- **It makes the attribute surface necessarily total.** Which is the same thing
  *"method.html built from its own embed"* tests, from the other direction: the
  embed test says the page can be written as attributes, and this says the
  attributes can produce any page. Together they close the loop.
- **It replaces §9.7's acceptance test with a stronger one.** Capture → reset →
  restore → identical drawing is a round trip through whatever the serializer
  happens to cover. *Drawing is a function of attributes* is checkable directly:
  set attributes, draw, record the path string; set them again from scratch on a
  fresh instance, draw, and the strings must match. No capture step to be
  incomplete.
- **It says what "interactive" does not mean here.** No built-in pan, zoom or
  hover in a widget — those are the app's panel and the app's pointer handlers.
  A host that wants them writes the view attributes itself.

Implementation note, not a question: something has to notice an attribute
changed. A `MutationObserver` on the container is the declarative route and
needs no API at all; an exported `refresh()` is the explicit one. The observer
is more in keeping with "it is its attributes", and costs one listener.

### 9.8b Writing a setup out — BUILT 2026-10-24

`src/state/embed.ts`, step 6 of §9.10. `embed()` on both handles returns the
markup for a container that reproduces what you are looking at, and a **copy
setup** button in the panel's `settings` puts it on the clipboard. The address
bar is never written, per Jake: no history entries and no back-button damage.

    <div id="stage" data-penrose-edges data-color="bands" data-band="0.25"
         data-penta-face data-penta-shape="innie"
         data-gamma="2000,2000,2000,2000,2000" data-gamma-den="10000"
         data-gamma-locked="0" data-gamma-symmetry data-scale="72"
         data-view-x="1.25" data-view-y="-0.5" data-hide="klabels"></div>

**It carries more than the flat fields, and it has to.** §9.3's scopes are
about what *travels between pages*; an embed is a complete description of a
figure, so γ and the view belong in it — a patch at the wrong γ is a different
patch. So `SLICE_ATTRS` adds `data-gamma` (**integer numerators**),
`data-gamma-den`, `-locked`, `-gen`, `-symmetry`, `-guard`, `-off`, `-lines`,
`-isolated`, plus `data-scale`, `data-view-x`, `data-view-y`, and `data-hide`
for the layers switched off. γ as numerators over a denominator is what makes an
embed round-trip it **exactly**, so `provenRegular` and the singularity catalog
decide the same way on the far side.

**γ is all-or-nothing; the view is part by part.** One component of γ differing
writes the whole block, because half a grid is not a grid — and on the way back
in, numerators with no denominator are *refused* rather than guessed at (§9.5).
The view's three parts are independent and are written only where they moved.

**An untouched page embeds as `<div id="stage"></div>`** — §9.5's omission rule,
and the reason is forward compatibility over brevity: a field added later is
absent from an older embed and takes its new default, so embeds do not rot.

The growth view splices its own slice into the pentagrid's element rather than
emitting a second one, since a roof page is one canvas.

**The acceptance test is §9.8a's, and it is the one that matters**: perturb both
objects, γ, the view and a layer's visibility; take the embed; build a *fresh*
instance from that string alone; and the recorded drawing must be identical. No
capture step to be incomplete. `tools/embed.test.mjs` also checks γ's exactness,
the growth splice, the refusal of a half-written γ, and that the string wraps
and is stable so two copies of one setup are one string.

**The button reports in place** — "copied", "blocked", or "in the console" with
the string logged. The clipboard is asynchronous and can be refused outright,
and a button that says nothing leaves you unsure whether it worked.

### 9.8c The completeness test — BUILT 2026-10-24

`tools/complete.test.mjs`, step 8 of §9.10, and the last.

**The goal's point was never the embedding.** Jake: *"As a goal, it could even
be embedded in method.html itself."* What that would prove is the thing worth
having — if a page can be written as attributes on a div then the attribute
surface covers everything the page does, *by construction*, and there is
nowhere else for state to hide.

**But method.html has no static state to swap.** It passes no `features` and no
`tileStyle` at all: its state is its **seven narrative steps**, each with an
`enter` that is, in `app/narrative.ts`'s own words, *"the ONLY thing that
decides what the page shows"*. So the literal form of the goal is not available
— and the available form is stronger. The test runs over **all seven states the
page can reach**: enter the step, embed, build a *fresh* view from that markup
alone, and compare **every layer's** drawing, not just the tiles — the features
decide which layers draw at all, so a difference there shows up as a layer that
drew nothing or everything.

All seven pass. And they pass for the right reason, which is worth recording
because an empty embed would pass trivially:

| step | its embed |
|---|---|
| 1 The Pentagrid | `<div id="stage"></div>` — step 1 *is* the page's home |
| 2 Intersections | `data-intersection-dots data-hover-crossing` |
| 3 Pentagrid Regions | `data-k-regions data-k-labels data-hover-region` |
| 4 Dual Vertices | `data-penrose-vertices data-hover-region data-hover-vertex` |
| 5 Building Rhombs | `data-penrose-edges data-hover-crossing` |
| 6 Penrose Tiling | `data-penrose-tiles data-penrose-edges` |
| 7 When lines meet | the above plus `data-gamma="0,0,0,0,0"`, `data-gamma-den`, `data-gamma-locked="4"`, `data-gamma-symmetry` |

Step 7 is the interesting one: it is the singular step, Γ = 0, and its **γ
travels exactly** — numerators and lock — which is what §9.2 meant by γ being
the one piece already exact. A second test guards against the first passing
vacuously (seven steps must give more than three distinct embeds, and at least
one must be substantial), and a third does the literal form of the goal on a
page that *does* have a static setup: configure one in code, write it as
attributes, build from the attributes with no code config, identical style and
features.

**So §9 is complete.** All five of Jake's wants, and the eight steps of §9.10.

**One correction, 2026-10-25 — and it is fixed, 2026-10-26.** This test proved
less than it claimed. It compared *draw calls*, and `gridAlpha` is a CSS
`opacity` on a layer's canvas rather than a draw call — §5.99's gotcha 2
arriving from the other side — so the seven steps matched layer for layer
**while differing in their grid alpha**, which every one of them sets. And
`gridAlpha` was in no defaults literal, so it was not in `FIELDS`, had no
attribute and took no query parameter: `setGridAlpha(0.15)` then `embed()` gave
`<div id="stage"></div>`.

`picture()` now records each layer's `opacity()` and `userVisible` beside its
path, and §10.4's fix put both grid knobs in the inventory. Verified the way a
guard should be: with the grid fields removed from the built inventory, this
test **fails**. It was blind to the class; it is not now.

### 9.8d Where the API is written down — BUILT 2026-10-25

Jake: *"Where is the API for all the settings of the 'containers'
(copy-setup)"* — and there was not one. The data was in `state/inventory.ts`
and the names were derivable from it, but nothing rendered them, so the only
way to learn what `copy setup` can emit was to read the source. §9.10 step 2
even claimed the inventory *"is also the widget's documentation"*, which was
true of the data and not of any reader.

`tools/attrdoc.mjs` generates it, the way `tools/layerchart.mjs` generates the
layer chart: printed by default, `--write` rewrites the marked block in
**MODULES.md**. Generated rather than written, because a hand-kept list of
seventy-odd attributes is a list that goes wrong — and it reads the same
`FIELDS` the reader, the writer and the reset read, so the document cannot
disagree with the behavior. `tools/attrdoc.test.mjs` fails when it is stale,
and separately when a field is undocumented or an enum value is missing.

It carries all 72 fields with their values and defaults, the shaped slices
(γ, the view, `data-hide`), the three canvas-sizing attributes, and — the part
people get wrong — **the precedence**, query over session over attributes over
config over defaults.

### 9.9 Saved setups, in the app

*"Currently only works within app"* — so the first form is a library the user
keeps: name a setup, revisit it, and copy its embed string to the clipboard
(§9.4). The reticulum slot of §9.3 is a special case of the same machinery with
one unnamed entry, and `restore` is its preset; a named library is the general
case. Both read and write the same value, which is why §9.10 builds the value
first and the storage after.

### 9.9b How this meets §5.99

A saved setup is the name of what an SVG export exported, and after Jake's
2026-10-24 answers that is the whole of the relationship: *"No data, just a
record."* The SVG carries no per-element data, so the pairing is an attribute
string that reproduces the figure beside a file that depicts it — the record of
what, next to the record of how it looked. Not one file doing both.

§9.1's read side is still a prerequisite for both, and more so for a composite
than it was for per-layer files: an exporter that puts every layer in one
picture has to know which layers are on, at what opacity, in what z order —
quite as much as a serializer does.

### 9.10 Steps, as decided

1. ~~**The read side.**~~ **Built 2026-10-24** — `getTileStyle`, `getFeatures`,
   `getGridAlpha`, `LayerStack.visibility`/`setVisibility`, and
   `tools/readside.test.mjs`. See §9.1.
2. ~~**The inventory, as data.**~~ **Built 2026-10-24** — `src/state/inventory.ts`
   and `tools/inventory.test.mjs`. See §9.2a.
3. ~~**Reset to the page's baseline**~~ **Built 2026-10-24** — `markBaseline`
   and `reset` on both handles, `src/state/baseline.ts`,
   `tools/baseline.test.mjs`. Want #5 delivered. See §9.6.
4. ~~**The reticulum slot**~~ **Built 2026-10-24** — `src/state/slot.ts`, the
   `restore` button, `tools/slot.test.mjs`. Want #3 delivered. See §9.3.
5. ~~**Read attributes on the container**~~ **Built 2026-10-24** —
   `src/state/attributes.ts`, read in both factories, with §9.8a's observer.
   `tools/attributes.test.mjs`. See §9.8.
6. ~~**Write attributes**, plus the copy-to-clipboard button~~ **Built
   2026-10-24** — `src/state/embed.ts`, `embed()` on both handles, a **copy
   setup** button in the panel's `settings`, `tools/embed.test.mjs`. Wants #1
   and #2 delivered. See §9.8b.
7. ~~**Session memory**~~ **Built 2026-10-24** — `src/state/session.ts`,
   `src/state/store.ts`, opt-in per page, plus the **reset page** button.
   `tools/session.test.mjs`. Want #4 delivered, and #5 finally reachable.
   See §9.4a.
8. ~~**method.html from its own embed**~~ **Built 2026-10-24** —
   `tools/complete.test.mjs`. See §9.8c. **All eight steps done.**

Steps 1 and 2 are worth doing whatever happens to the rest, exactly as §8's
step 1 is: they are what let anything read the page's state, and the tests come
free with them. Note the order has changed from the first draft — the URL has
dropped out entirely and the attribute surface has taken its place, so the
widget is not a last-mile add-on but the mechanism everything else uses.

### 9.11 Answered — all of it

Jake, 2026-10-24, settled three of the four:

- ~~**Should the URL update as you work?**~~ It should not update at all. A
  copy-to-clipboard button instead (§9.4).
- ~~**Is a preset state, or a jump to a state?**~~ A jump. *"It only sets
  things, among them the title bar. If things changed, that's what's saved."*
  So setups record values, never a preset's name (§9.3).
- ~~**One shared slice, or a named library?**~~ Both, and the slice is the
  degenerate case: a one-entry stack pulled by the `restore` preset now (§9.3),
  a named library later (§9.9).

And the last three, the same day:

- ~~**Does the carried reticulum include the view?**~~ *"No it doesn't include
  the view."* So the slot is γ and the reticulum alone — no pan, no zoom, no
  camera. The view stays page state (§9.2), saveable and embeddable like
  anything else; it simply does not travel. Which is the right cut: the pages
  sit at different scales and roof's camera is 3D, so a carried view would
  arrive wrong on every destination.
- ~~**Is an embedded widget interactive or inert?**~~ *"embedded widget can be
  interactive in so far that it can be redrawn with changed attributes."*
  Neither, and the answer is better than either — see §9.8a.
- ~~**Does an exported SVG carry `data-k` per tile?**~~ *"No data, just a
  record."* No per-element data attributes; the file is a faithful record of
  the drawing and nothing more. So de-dualization (§3 item 3) gets no free ride
  from the exporter, and the exporter stays simple — it emits what was drawn,
  not what it was drawn from.

**Nothing is open.** §9.10 is the build order.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 10. Page defaults as data, and palettes (Jake, 2026-10-25 — A WISH, nothing built)

Jake: *"Perhaps a json file with each page's (even 'method' step's) standardize
the config or even organize it. just a wish for a plan. Might be difficult
going from flat to tree like."* And, clarifying: *"defaults. I was talking about
defaults."*

So: one file holding what each page — and each of method's seven steps — starts
as, instead of those defaults being scattered through the code.

### 10.1 Where a page's defaults live today

Three places, which is the complaint:

1. **The view's own literals**, `src/state/defaults.ts`: `NO_FEATURES`,
   `TILE_DEFAULTS`, growth's `DEFAULTS`. The floor every page builds on.
2. **Each page's `config`**, in code: `createPentagrid({ features: …,
   tileStyle: … })`, and `createGrowthView({ lift: true })`.
3. **Each method step's `enter`**, which `app/narrative.ts` calls *"the ONLY
   thing that decides what the page shows"*. Counted over the seven steps, it
   calls exactly three things, seven times each:

   | called | times |
   |---|---|
   | `pg.setFeatures(…)` | 7 |
   | `pg.setGridAlpha(…)` | 7 |
   | `pg.exposeRows(…)` | 7 |

### 10.2 The flat-to-tree worry dissolves — the leaves are already flat

Jake's stated difficulty is the one that turns out not to bite. **A step's state
is already a flat record**, and that is not a hope: §9.8c's test takes each of
the seven steps, writes it as flat attributes, rebuilds a fresh view from those
alone, and compares every layer's drawing. All seven pass. So the tree is only
an *index over flat leaves*:

    {
      "method": {
        "config": { "...": "the page's own baseline" },
        "steps": [ { "features": {...}, "gridAlpha": 0.25, "rows": [...] }, ... ]
      },
      "split":  { "config": { ... } },
      "roof":   { "config": { ... } }
    }

Nothing has to become a tree. `state/inventory.ts` already describes the leaf,
`readAttributes` already reads one and `embed()` already writes one — so a file
of them needs no new serializer, only a loader that walks the index and hands
each leaf to the code that exists.

### 10.3 The difficulty is somewhere else: two defaults are outside the inventory

Measured, and this is the part worth knowing before anyone starts.

**`gridAlpha` was not a field — FIXED 2026-10-26.** It had a setter and a
getter, and the baseline captured it so `reset` restored it; but it was in none
of the defaults literals, so it was **not in `FIELDS`**, had **no attribute**
and took **no query parameter**. Measured before the fix: `setGridAlpha(0.15)`
then `embed()` gave `<div id="stage"></div>`. Every method step sets it and no
step could say so in a setup.

**And looking for its owner found a worse one of the same shape.**
`gridLineWidth` is a panel slider writing a closure variable that **nothing
captured** — so `reset page` did not put it back, which is a plainer bug than
the first. A sweep for the pattern (`(v) => { x = v; draw(); }` over a local
that is in no defaults literal) found exactly these two.

So they are now a third owner, `GridStyle` in `state/defaults.ts` as
`GRID_DEFAULTS`: `data-grid-alpha` and `data-grid-line-width`. They are
neither features (which say what exists) nor tile style (which is the Penrose
dressing), so a corner of one of those would have been the wrong home. And
making them one object rather than two loose `let`s is most of the fix —
there is a single thing for the baseline to copy and for the inventory to
describe, and nothing has to remember to add a knob to four lists.

**`exposeRows` is not readable at all.** It writes `el.hidden` on each row and
keeps no list, so there is nothing to capture: the baseline does not hold it,
`reset()` does not restore it, and no attribute carries it. And it is a **list
of row labels** where every field in the inventory is a scalar — which is
Jake's flat-versus-tree difficulty in its true location. Not the file's shape:
one field's shape.

Three ways out, in order of appeal:

- **A set of booleans.** One field per row label — `data-row-pentaplex` and so
  on. Fits the inventory exactly, and the labels are already a fixed list
  (`SECTIONS` names them). Verbose, and the right kind of verbose.
- **One string field**, comma separated, as `data-hide` already does for
  layers. Precedent, compact, and it means a second list syntax to parse.
- **Leave it in code.** Which rows a narrative step exposes is arguably not a
  default but a part of the prose — it is about what the reader should be
  looking at, not about what the canvas is.

### 10.4 And a consequence: §9.8c's completeness test proved less than it claimed — FIXED

The seven steps matched layer for layer **while differing in their grid alpha**,
because the test compares *draw calls* and `gridAlpha` is a CSS `opacity` on the
layer's canvas — §5.99's gotcha 2, arriving from the other side. So "every state
method.html can reach survives the round trip" is true of everything the
recorder can see and not of everything there is.

That was a defect in a shipped feature, found by Jake asking about defaults.
**Closed 2026-10-26**, both halves: `picture()` records each layer's
`opacity()` and `userVisible` beside its path, and the two grid knobs are
fields. The fix is verified against its own absence — strip the grid fields
from the built inventory and the completeness test fails, which it did not
before. 74 fields now, and `copy setup`, `copy link`, the session and `reset
page` all carry the grid's look.

### 10.5 What the plan would be

1. ~~**Close §10.4's hole**~~ **Done 2026-10-26** — `GridStyle` /
   `GRID_DEFAULTS`, `data-grid-alpha` and `data-grid-line-width`, and §9.8c's
   test widened to compare each layer's opacity and visibility as well as its
   path.
2. **Decide `exposeRows`** — §10.3's three ways.
3. **The schema**, as a type in `src/state/` with the loader beside it, so the
   file is checked rather than trusted: unknown page ignored, unknown field
   ignored (§9.5), and a bad value refused rather than guessed.
4. **The file**, with the defaults lifted out of the three places in §10.1 —
   and a test that each page's baseline is *identical* to what it was before
   the lift, which is what makes the move safe.
5. **Steps last**, since they are the awkward ones: `METHOD_PAGES` keeps its
   `title` and `html` and names a config id instead of carrying an `enter`.

### 10.7 Palettes — and this is the easy case, not the hard one

Jake, clarifying the wish: *"I mean we might use some palletes for thick/thin
colors, penta colors etc in the future."*

**A palette's selection is a scalar, so everything §9 built carries it for
free.** One new enum field — `palette`, whose values are the palette names —
and `copy setup`, `copy link`, the session, the reset and the completeness test
all handle it with no new machinery, because they handle every field. The
palette *table* is the tree; the *state* is a name. Which is the flat-versus-
tree question answered the right way round, and it is why palettes are easier
than §10.3's `exposeRows`: a list of exposed rows is irreducibly a list, a
choice of palette is a word.

**The colors are scattered but the primitive set is small.** 33 named constants
across the source, 46 lines of hex in `view/pentagrid.ts` alone — and most of
them are **derived**, which is the measurement that matters:

- `MIX` is `FAMILY_COLORS.map(a => FAMILY_COLORS.map(b => …))`: 25 entries from
  5 primitives.
- Kowalewski's color is an **index**, `(3(a + b)) mod 5`, into five fills — so
  the mathematics is fixed and only the five colors are a choice.
- `tint`, `ramped` and the height gradient all derive from a base color.

So a palette is on the order of **26 primitives**, not 33 constants and
certainly not every hex in the tree: two tile fills, two next-gen fills, the P1
three plus its blue ground, kite and dart, five family colors, five Kowalewski
fills, a few edge inks, the arc pair.

#### The one role vocabulary that already exists — P1 / HBS

Jake, 2026-10-26: *"there's the penta(P1)/rhomb-groups(HBS) color scheme. Three
or Six colors. P135 and S135 generally need 3 colors. Almost always P5 and S135
share BLUE (the others are YELLOW and ORANGE)."*

**The code already says this, and already has two palettes of it** — which is
the argument for palettes-as-data made by the source itself rather than by
anyone's opinion. `geometry/clusters.ts`:

| role | `P1_FILL` — the P1 tiling | `CLUSTER_FILL` — the rhomb groups |
|---|---|---|
| Pe1 | `#e46c0a` **orange** | `#eec09b` orange-tan |
| Pe3 | `#ffff00` **yellow** | `#e6e68e` olive |
| Pe5 | `#0000ff` **blue** | `#9292e3` blue-purple |
| the rest | `P1_STAR = #0000ff` — **blue, the same as Pe5** | — |

So Jake's *"P5 and S135 share BLUE"* is literally `P1_STAR === P1_FILL.Pe5`,
and the comment beside it already says why: *"whatever the pentagon does not
cover — star, boat, diamond — is `P1_STAR`."* Four cells, three colors. And
`CLUSTER_FILL` is the same three roles at the rhomb-group scale in a muted key
— **two instantiations of one vocabulary, hard-coded as separate constants**,
which is exactly what a palette table is for.

**And the six-color case is not representable today.** `ClusterKind` is
`"Pe5" | "Pe3" | "Pe1"` and `P1_STAR` is a single color for every non-pentagon
cell, so the drawing cannot tell a star from a boat from a diamond. Jake's
*"Three or Six"* is therefore a real extension and not just a palette: the
three-color case is a **collapse** of the six, S135 folded onto Pe5's blue, and
supporting six means distinguishing the three gap shapes first — which
`geometry/clusters.ts` knows about in prose (*"The stars, boats and diamonds
are what is left between"*) and not in the type.

So the palette's role list wants both, with the collapse as a palette property
rather than a separate scheme: six roles, and a palette may map three of them
to one color. That keeps one vocabulary and lets *"almost always"* be the
default rather than the rule — which is how Jake stated it.

**The hard part is naming the roles, not holding them.** Today's names grew one
at a time and do not line up: `THICK_FILL` beside `NEXTGEN_THICK`, `P1_FILL.Pe1`
beside `KITE` and `DART`, `WARM_FILLS` and `COOL_FILLS` beside
`KOWALEWSKI_FILLS`. A palette file forces one vocabulary, and that is most of
the work and all of the value — the file is the easy half. It also forces a
decision the code currently dodges: which colors are a *style* (swappable) and
which are *identity* (the family colors are the reticulum's own, and changing
them changes what a reader is being taught).

**And it wants the same discipline as the rest.** A palette named in a setup
that the page does not have must take the default rather than guess (§9.5), so
the enum's values have to come from the table — which means the table is loaded
before the inventory is built, or the field's values are read from it at
startup. That is the one piece of plumbing palettes need that nothing else in
§9 did, since every other enum's values are fixed at compile time.

### 10.6 Open, for Jake

1. **Does the prose move too?** It is **73%** of `app/method-steps.ts` — 9005
   bytes of HTML against 12375 in the file — so moving the config out leaves
   that file as almost pure prose, which may be the real win. Moving the prose
   *in* would make the JSON mostly HTML strings, which is the worst of both.
2. **Authored or generated?** A file the pages read is authored. A file
   generated from the current code is a one-time migration aid — and could be
   written by extending `embed()` over each step, which already produces exactly
   these records.
3. **One file or one per page?** One is easier to see whole; per page keeps a
   diff local to what changed.
4. **Are the family colors a palette or an identity?** They are the
   reticulum's own, and the five hues are how a reader tells the families
   apart across every page — so making them swappable may be a kindness or a
   way to break the argument, depending on who is swapping.
5. **Do palettes come before the defaults file?** They are the easier half
   (§10.7) and they are the part Jake actually wants; the config file is the
   part with `exposeRows` in it. Palettes first is the better order.
6. **Three colors or six, for P1/HBS?** Three is what the code does and what
   Jake says is almost always wanted. Six needs the star, boat and diamond
   told apart first — `ClusterKind` has only `Pe5 | Pe3 | Pe1` and `P1_STAR`
   is one color for all three — so six is a change to the geometry's types
   before it is a change to a palette. Worth knowing which is wanted before
   the role list is fixed, since adding roles later renames nothing but adding
   them to an old palette file leaves it silently three-colored.

---

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 11. Vertex environments (Jake, 2026-10-26)

Jake's ask: port the index dropdown (`dot`, `numbers`, pool ball) from roof and
grow to method and split, keep the pool-ball colors as the de Bruijn index, and
add a **VE** mode that writes a vertex-environment letter into the center of
the ball, color unchanged.

The letters come from the Nature paper's figure 5a — `D Q K L M J R S T U V W
X Y Z ST` — and overlap de Bruijn's own codes, which Jake maps as `D Q K J`,
`S` = de Bruijn's `S5`, `V` = `S3`, `T` = `S4` (figure 7, journal page 48,
which is page 10 of the PDF).

**`ST` is written `*`.** Jake's call, and the right one: it is the only
two-character code in the set and a pool ball has room for one glyph.

### 11.1 What a Penrose patch actually contains — MEASURED

Classifying a vertex by the cyclic word of its corner angles, in units of 36°
(a thin rhomb contributes 1 and 4, a thick 2 and 3; a complete vertex sums to
10), a Penrose patch contains **exactly seven** words, and their frequencies
are consecutive powers of φ:

| word | share | | word | share |
|---|---|---|---|---|
| `334` | 0.3844 = φ⁻² | | `22222` | 0.0558 = φ⁻⁶ |
| `12133` | 0.2304 = φ⁻³ | | `1121122` | 0.0558 = φ⁻⁶ |
| `244` | 0.1488 = φ⁻⁴ | | `112222` | 0.0352 = φ⁻⁷ |
| `2224` | 0.0898 = φ⁻⁵ | | **sum** | **1.0000** |

They sum to 1, so the set is closed — nothing is missing, and the same seven
come out of Σγ = 0, Σγ = 1 and the symmetric 0.2×5.

**The strays were a bug — WITHDRAWN 2026-10-26.** Earlier runs also turned up
`11332`, `12313`, `121222`, `1112212`, and I reported them as vertices on the
singular walls, on the evidence that their counts grew linearly with the patch
radius and that they sat on lines (every `11332` at y = −16.33, every `121222`
at x = −31.64). The positions were real; the reading was not. They were
permutations of `12133` and `112222` produced by the ordering bug §11.10
describes. With it fixed there are no strays at all: every complete star in a
Penrose patch is one of the seven, and the walls have nothing to do with it.

The seven and their φ frequencies survive unchanged — the words immune to the
bug (`334`, `244`, `2224`, `22222`) were the ones with only one arrangement,
and the four that were sensitive lost a fraction of a percent to it.

### 11.2 Seven words, eight de Bruijn types — Jake's resolution

De Bruijn, page 48: "The vertices in an AR-pattern can be of 8 different types
according to the figure formed by the **colored arrows**." His classification
is of the decoration, not of the rhomb star. Jake:

> The deBruijn distinguishes the arrow orientation of the tiles. Hence S and S5
> were two separate VEs. [...] the diagram of 16 rhombs is not and in many
> cases can not use the green rhomb arrows. (thus S == S5).

So the two counts are two different questions, and both are right: eight
arrowed types, seven un-arrowed stars, with `S` and `S5` sharing a star. The
figure-5a vocabulary is the un-arrowed one, which is the one a pool ball can
carry.

An experiment confirms the arrows are not recoverable from the raw index:
refining each star by the cyclic word of neighbor indices over-splits badly —
`12133` falls into ten classes — because the index pattern around a vertex is
not rotation-invariant on its own. Jake: in generalized Penrose "the arrow
orientation is ambiguous, but some clues may be glinted from the indexes."

### 11.3 Why the 16 are the right vocabulary for this app

The Nature paper counts 16 VEs for the **generalized** Penrose quasicrystal,
not for Penrose: "The Penrose LIC (LIC1) with γ = 0 is distinguished for having
a fewest types of VEs." Its worked example — at the endpoint p of VE Q, LIC1
allows {Q, K, J, S, T, V}, six letters all inside de Bruijn's eight, while LIC2
allows ten, pulling in M, R, U, W, Y, Z. Since this app sweeps γ, it needs the
whole 16.

Measured across eight LICs (Penrose, 1/2, 0.73, 0.31, 0.25), about **18** words
carry area density up to rotation and reflection. Among them `1111111111` — ten
thin rhombs around a point — appears only off Penrose, which fits the paper's
remark that `ST` has the highest proportion of thin rhombi. That is one letter
identified; the rest want the figure transcribed, not guessed.

Note the two sources use different equivalences: de Bruijn counts "apart from
rotation", the paper folds M's mirror pair into one letter. Use the paper's,
since the letters are the paper's.

### 11.4 The sixteen, transcribed — BUILT 2026-10-26

The table was read off figure 5a rather than copied from prose: each of the
sixteen pictures segmented into tiles, the corner every tile shares located,
and the angle measured there. All sixteen came out summing to exactly 10 with
every angle within 0.1 of an integer, which is the check that the reading is a
reading and not a guess.

| | | | | | | | |
|---|---|---|---|---|---|---|---|
| D `334` | Q `244` | K `2224` | L `1333` | M `1243` | J `12133` | R `11242` | S `22222` |
| T `112222` | U `121213` | V `1121122` | W `1121212` | X `11112112` | Y `11111212` | Z `111111112` | **\*** `1111111111` |

Three things fall straight out, and all three are confirmations:

1. **The Penrose seven are D, Q, K, J, S, T, V.** Exactly the set §11.1
   measured, at exactly those powers of φ — D φ⁻², J φ⁻³, Q φ⁻⁴, K φ⁻⁵, S and
   V φ⁻⁶, T φ⁻⁷. And exactly Jake's de Bruijn mapping, S5 folded into S.
2. **It is the paper's own six plus D.** The text gives LIC1 at point p as
   {Q, K, J, S, T, V} and then says "The analysis also applies to D". Seven.
3. **M is `1243`, and its mirror form transcribes to the same word** — which
   is what the paper says of M and nothing else, and it is why the canonical
   word folds reflection as well as rotation.

**And the sixteen are complete — the three "extra" words were the same bug,
WITHDRAWN 2026-10-26.** I reported `1234`, `1324` and `11224` as real words the
figure does not name, on the strength of their area density. Jake, looking at a
patch: "some of the question marks are M's some should be R's." He was right,
and the tell was there to be read — every unnamed word was a PERMUTATION of a
named one: `1234` and `1324` of M's `1243`, `11224` of R's `11242`, `11233` and
`12313` of J's `12133`, `121222` of T's `112222`. See §11.10. With the order
fixed, seven γ across Penrose, singular Penrose, LI 1/2, 0.73 and 0.25 produce
no unnamed star at all, and `tools/vertexenv.test.mjs` asserts that closure.

### 11.4a Order of work — done

1. Port the dropdown and the pool balls to method and split. §11.7.
2. The letters, from a transcribed table, with an unmatched star drawn as `?`
   rather than guessed. §11.8.
3. A **VE census readout** — which words are present at the current γ and at
   what frequency, reproducing figure 5b/c. §11.9.

### 11.5 Where Jake is going after this

> after the vertexes are classified, we will try other things to classify, like
> rhomb groups that center on local extremes, or ambiguous extremes.

And the constraint that makes it hard, in his words: in the non-zero LI classes
**inflation does not work, but the Wieringa golden-ratio rules do** — which is
why the rhomb groups (HBS, always centered on an extreme vertex) are the
instrument he wants to point at the ambiguity. The hyperuniformity of a class
is the pattern to look for.

### 11.6 Edge style as a dropdown — BUILT 2026-10-26

Jake: "make the edge style a dropdown, none, arrow, colored arrows, and dots."

`TileStyle.coloredArrows` (a boolean modifier on the `arrows` feature) became
`TileStyle.arrowStyle: "plain" | "colored" | "dots"`, and the two checkboxes
became one select whose `none` is the feature off. The feature flag stays what
the layer reads, so a page or an attribute can still turn arrows on without
naming a drawing — the same shape as `vertexMark` beside `penroseVertices`.

`dots` is de Bruijn's figure 3, whose caption gives the meaning —
"AR-pattern with dots indicating the vertices towards which the green arrows
point" — but not the placement. Jake, on the first attempt, which put them on
the edges: "It's ambiguous whether the dots is an edge treatment or a face
treatment, but the location of the dots in figure 3 is on a face, not an edge.
check it."

Checked, by measuring the figure itself (page 5 of the PDF at 400 dpi,
components labeled, faces flood-filled):

* **46 dots in 46 faces, exactly one each.** Not one per green arrow, and not
  one per edge — one per *tile*.
* 18 thin faces and 28 thick, 28/18 = 1.56, which is φ, so the detection is
  reading the tiling and not noise.
* Every dot sits at a 72° corner on a thick rhomb and a 144° corner on a thin
  one. Both of those are v0/v2 — the two corners the index runs between — so
  the dotted corner is exactly the extreme corner `extremeCorner` already
  finds, and a tile's two green arrows both point into it. The caption and the
  figure agree after all; only my placement was wrong.
* The dot is at a constant **perpendicular** distance from both edges at that
  corner: median 0.10 of an edge on the thick, 0.12 on the thin, call it 0.11.
  A constant distance *along the bisector* would not do — it would crowd the
  72° corner's edges while leaving the 144° one adrift. On the bisector the
  offset is `0.11 / sin(half the corner angle)`: 0.18 of an edge into a thick
  rhomb, 0.11 into a thin one, which is what the figure measures (0.174 and
  0.126).

The ambiguity falls out of machinery that already exists. `dressingReadings`
hands an ambiguous tile — the (2,3,4,3) middle off a Penrose patch — back twice,
once per candidate extreme, at half alpha. So it is dotted at **both** ends of
its short diagonal, which is Jake's "the non ARs could essentially have two
dots to indicate the ambiguity" without a line of new policy.

Jake's framing stands: this is a face treatment living in the edge-style
dropdown. It is there because it is an alternative to the arrows, not because
it is drawn like them.

### 11.7 The index dropdown, ported — BUILT 2026-10-26

Step 1 of §11.4. `TileStyle.vertexMark` went from `"dot" | "index"` to
`"dot" | "numbers" | "pool"` — roof and grow's three, in their order — and the
checkbox became a select. The pool colors are the index: 1 yellow, 2 blue,
3 red, 4 purple, with the cue ball and the orange showing up only off Penrose
where the index takes a fifth value.

The mark itself moved to `src/view/pool.ts` as `drawIndexMark`, which both
views now call. They could not share before because `createGrowthView` builds a
pentagrid underneath itself, so `growth.ts` → `pentagrid.ts` is already an
import and the reverse would close a cycle. A third module with no dependencies
of its own is the fix, and it is what makes "ported" mean the same picture
rather than a second copy of it.


### 11.8 The VE vertex style — BUILT 2026-10-26

Jake: "Pool ball color reflecting index and letter indicating VE type."

A fourth value on the vertex-style dropdown, `ve`. The ball keeps the index's
color — that is the whole point of putting them on one mark, two readings of
the same vertex at once — and what rides it is the environment's letter instead
of the number. `ST` is `*`, per Jake.

Two things the mark says by saying nothing:

* **A blank ball** is a star that runs off the edge of the patch. Its arms do
  not add to a whole turn, so it has no environment, and claiming one would
  invent rare letters all around the rim.
* **`?`** is a complete star the sixteen do not name — `1234`, `1324`, `11224`
  off Penrose, and the wall vertices of §11.1 on it.

`src/geometry/vertexenv.ts` holds the table and the classification:
`cornerUnits` (with the winding fold that turns an exterior angle back into an
interior one), `veWord` (canonical under rotation and reflection), and
`vertexStars`, which keys vertices exactly the way the renderer keys them so
the environment found in one pass can be looked up in the other.

`tools/vertexenv.test.mjs` asserts the table is a whole turn sixteen times
over, that a Penrose patch shows the seven at powers of φ summing to 1, that
the unnamed words on a Penrose patch lose their share as the patch grows while
the seven hold theirs, and that off Penrose the letters widen to L, M, R, U, W,
Y, Z and `*` with those three words left unnamed.


### 11.9 The VE census readout — BUILT 2026-10-26

A row under the vertex style, shown while the VE mark is selected, saying what
the patch on screen is made of. `veCensus` in `src/geometry/vertexenv.ts` does
the counting; the row formats it.

Two lines, because the two halves want different units:

```
194 stars · D 40.2  J 20.6  Q 13.9  K 9.8  S 5.2  V 5.2  T 3.6
unnamed 12313 ×3 · 78 at the rim
```

* A **letter's share** is the quantity that means something: it is what figure
  5b plots, and on a Penrose patch it lands on a power of 1/φ.
* An **unnamed word's count** is the quantity that means something: the ones on
  the walls do not scale with the patch, and a share would hide exactly that.
  A wide Penrose patch shows `12313 ×3` whether it is twice the size or four
  times; `D` holds 38.4% at any size.
* The **rim** is counted and kept out of the shares. It is not small — about a
  tenth of the patch at a normal zoom, which would outrank four of the seven if
  it were folded in — so it is reported rather than dropped silently.

It rides with the mark rather than taking a switch of its own: the mark says
which environment each vertex is, the census says how many of each there are,
and wanting one without the other has not come up.

A share under 0.05% prints `<0.1` rather than `0.0`, so a letter that is
present once does not read as absent. The readout recomputes only when the
patch actually changes — it is keyed on the rhomb cache's identity, so panning
within a cached patch costs nothing.


### 11.11 Singular vertices are superposed VEs, not missing ones (Jake, 2026-10-27)

> grow/roof has a lot of work that makes singularities first class. They have
> their own complex, but predictable order. (but ambiguous VE's) But they are
> superpositions of finite sets of VE's.

Measured, and it is exactly that. On a singular γ the arm-sum at a vertex is
not always ten:

* **under 10** — the star runs off the edge of the patch. Nothing to say.
* **exactly 10** — one whole turn, one environment.
* **over 10** — a superposition. Several readings' stars standing on the same
  point, sharing some tiles and not others, so the union overruns a turn
  without being a multiple of one.

At γ = (0,0,0,0,0), the fully singular pentagrid, a patch of radius 7 carries
sixty-two vertices of the third kind, with arm-sums of 11, 12, 14, 18 and 30.
Pushing γ off the singular set by each of `walls.ts`'s fifty sum-zero nudges
and reading the environment that appears there gives:

| superposed arms | units | resolves to |
|---|---|---|
| `13133` | 11 | {D, J} — 21 nudges each, 8 leave no vertex |
| `1121133` | 12 | {J, V} — 21 each, 8 leave none |
| `42224` | 14 | {K, Q} — 21 each, 8 leave none |
| `2422242` | 18 | {K, Q, S} — 12, 11, 11, and 16 leave none |
| `2442242424` | 30 | **{}** — all fifty leave no vertex there |

So the sets are small, and the split across readings is even — Jake's "complex,
but predictable order". And the deepest singularity is the striking case: the
thirty-unit point at the origin is **not a vertex of any resolution at all**.
It is the center of the decagon, and every way of resolving it opens a hole
where it stood.

**The defect this exposed — SPLIT 2026-10-27.** `vertexStars` tested
`sum === 10` and called everything else `complete: false`, which put a
superposition in the same box as the patch's rim. They are opposites: the rim
has too little information and a singular vertex has too much, and the VE mark
drew both as a blank ball.

A `VertexStar` now carries `turn` (the arm total) and
`kind: "whole" | "rim" | "superposed"`, with `complete` kept as the alias for
`kind === "whole"`. The VE mark draws a letter for a whole star, **`+`** for a
superposition — several readings at once, so the answer is a set rather than
one of them — and nothing for the rim. `veCensus` counts the two apart, and
the readout's tail says `92 superposed` beside `288 at the rim`; on a regular
pentagrid the clause stays silent, because the count is zero.

So the number is also a reading of HOW singular a γ is, which nothing else in
the app reports.

**A caveat the split turned up.** On a singular patch a whole turn is no longer
proof of one reading. Five vertices at γ = 0 are `whole` and yet carry words
outside the sixteen — `11323` and `12313` — and every one of them is **exactly
one edge** from a superposed vertex. They are the ring around the singularity,
collecting arms from tiles that belong to different readings which happen to
total ten. A `?` on a singular patch is that, not a new environment. Tested.

**Still to do: name the set.** A singular vertex is a `{K, Q, S}`, not a
nothing, and `walls.ts` already holds the machinery — `nudgeStates`,
`completions`, `stateAt`, and `wallView` with its `high | low | both`, which is
the same choice of reading seen from the roof. §5.-1b's census of the fifty
nudges and §11's letters are the same subject from two sides, and this is where
they meet. The test now does by brute force (nudge fifty ways, collect what
appears) what the resolver should do directly.

### 11.10 The ordering bug — FIXED 2026-10-26

`vertexStars` sorted each vertex's wedges by the bearing to the rhomb's `next`
corner. `cornerUnits` already knew that would not do: its fold, `u > 5 → 10 −
u`, fires exactly when a rhomb's vertex list is wound the other way, and on
those tiles `next` is where the wedge BEGINS rather than where it ends. Sorting
a mixture of beginnings and endings puts them in the right cyclic order only
while the wedges are much the same size; put a wide one beside a narrow one and
two of them swap.

So the word came out a **permutation** of the true one. That is the signature,
and it is what should have been noticed without a picture: a classification
whose stray values are all anagrams of its valid ones is not discovering
anything.

Which words were affected follows from it. `334`, `244`, `2224` and `22222`
have only one arrangement each, so no permutation of them is a different word
and they were never wrong — which is why a Penrose patch still summed to 1 and
still landed on the powers of φ, and why the bug survived a frequency check
that looked conclusive. Everything with a mixture of wide and narrow wedges —
`12133`, `112222`, `1121122`, and off Penrose `1243` and `11242` — lost a
slice of its count to a scrambled twin.

`cornerSector` now returns the wedge's width and its starting bearing together,
taking the start from the same branch that decides the width. The regression
test is the closure: over seven γ, every complete star has a letter.

What it cost: at LI 1/2, M went from 7.2% to 11.8% and R from 1.4% to 3.5%.
On a Penrose patch J went from 22.5% to 23.2%, which is φ⁻³ to three figures.

---

### 11.14 The flag, as a third P1 palette (Jake, 2026-11-19)

Jake: *"New color scheme in dropdown for pentaplex. To classic and
after-image, add patriotic. stars, boats, diamond white, pe1 is blue, pe3 is
red, pe5 is white. U.S flag colors. To double check classic blue->white
classic orange->blue classic->yellow->red."*

**Keyed by the classic color, not by the cluster kind**, because his two
statements are the same statement: the Pe5 and the ground the pentagons do not
cover are *the same blue* in the classic palette, so one table covers both and
the palette stays a function of a color the way the afterimage is.

| classic | | patriotic | |
|---|---|---|---|
| `#0000ff` | Pe5 **and** the star/boat/diamond ground | `#ffffff` | white |
| `#e46c0a` | Pe1 | `#030267` | the canton |
| `#ffff00` | Pe3 | `#eb0100` | the stripes |

**The three are measured, not looked up — corrected 2026-11-19.** The first
draft used the official cloth colors, Old Glory Red `#B22234` and Old Glory
Blue `#3C3B6E`, and Jake answered with a picture of a flag: *"You're a bit
off."* He was. Those are dye specifications, and a flag on a screen is brighter
and more saturated than dyed bunting. Sampling his 1588×1588 image by its
commonest colors settles it:

```
#fefefe ×159255   the white
#eb0100 × 26567   the stripes
#030267 × 12787   the canton
```

— the rest of the tally (`#ed0202`, `#ee0102`, `#020166`) being the
antialiasing around those three.

Measured on the sun, counting the fills a draw actually makes, the three
palettes paint the same tiles in the same numbers:

```
classic     #0000ff×506  #e46c0a×63  #ffff00×38
afterimage  #f1e07b×506  #b6e6ff×63  #d9dbfe×38
patriotic   #ffffff×506  #3c3b6e×63  #b22234×38
```

**`afterimage: boolean` became `p1Palette: "classic" | "afterimage" |
"patriotic"`** — the same move `coloredArrows` made when the edge style became
a dropdown, and for the same reason: a two-way switch that grows a third way is
an enum. So `data-afterimage` is gone and `data-p1-palette` replaces it; the
field count holds at 78 while the booleans go 56 → 55 and the enums 9 → 10. An
old link or saved setup carrying `data-afterimage` is ignored rather than
misread, which is §9.5's rule and why it is safe to retire an attribute.

It is one dropdown in the shared panel, so method, split and both sides of
moiré have it — verified on the three built pages.

### 11.15 The systems stack: a fold of faces, not a dropdown (Jake, 2026-11-21)

Jake: *"make dropdown system/kowalewski a fold. give it a face checkmark, and
a separate opacity box, 0 to 100. remove from dropdown and put in next line
under system. Do similar with rhomb groups. a face checkmark and a opacity
box. That leaves thin and thick. do the same with that. checkmark and opacity
text box, the opacity boxes are scrollable."*

The dropdown is gone and the systems have stopped being alternatives. Each has
a **face switch and an opacity of its own**, and they paint in order, each over
the last. Three at a third each is a question the dropdown could not ask:
**which classifications agree where**.

| | | |
|---|---|---|
| `thick/thin` | 2 types, the shapes | every n |
| `rhomb groups` | 3, Pe5/Pe3/Pe1 | n = 5 |
| `Kowalewski` | 5, by the rhomb's own axis | n = 5 |
| `families` | the two ribbons blended | **retired the next day — see below** |

One list, `SYSTEMS`, with an `at` on each, read by both the face pass and the
fold, so the panel cannot offer a system the drawing does not have.

**`families` lasted a day — RETIRED 2026-11-21.** Jake, seeing it in the fold:
*"It was called bands... when it was at 100% it looked exactly like the
families colors."* He was right, and the code says so outright — the band
pass's composite square is `pairColors` with its alpha swapped to 1:

```js
pairColors.get(`${r.j},${r.k}`)?.replace(/,0\.55\)$/, ",1)")
```

At 100% width that square covers the tile, drawn last, so the tile reads as
the two gridline colors blended: the families coloring exactly. And the band
row says more besides — at any width below 100 you see the two ribbons
crossing, which a flat face cannot show at all.

So: *"we don't really need families, just an opacity box for bands."* Done,
with the two things that had to come with it.

**The band row now exists at every n.** It was built inside the `n === 5`
block with the Penrose dressings, while the drawing always worked off the
pentagrid — `pairColors` is built for every n. Measured before the change:
`n=7: band row MISSING | band=100% paints 1467 fills`. That gap is *why*
`families` was needed as a face system: it was the only way to the family
coloring on a heptagrid. With the row where it belongs it is not.

**`bandOpacity` is its own field.** The width says how much of the tile the
ribbons cover and the opacity how much of the face shows through — two
questions the one number could not ask apart:

```
band 100%          15 colors, 1452 fills, alpha 1.00
band 100% at 50%   15 colors, 1452 fills, alpha 0.50
band 40%           15 colors, 1452 fills, alpha 1.00
```

The one thing the face system could do that the bands cannot is sit UNDER a
dressing — the band pass runs after the faces and before the edges, by Jake's
own rule about ribbons — and nobody wanted that. Net: 85 fields became 84.

**All four off is a bare tile** — no face at all, the dressings straight onto
the page — which the dropdown could not say either. Measured:

```
type only           #e8c170@1.00×297  #7eb8da@1.00×187
groups only         #eec09b@1.00×192  #e6e68e@1.00×148  #ececec@1.00×74 …
type + groups 40%   #e8c170@1.00×297  #eec09b@0.40×192  #7eb8da@1.00×187 …
all four off        (nothing painted)
```

**`color` the enum became six fields** — `typeFace`/`typeOpacity` and the two
others — so the inventory derives them and they round-trip as
`data-type-face`, `data-type-opacity` and the rest. With `bandOpacity`, 78
fields became 84, the booleans 55 → 58, the enums 10 → 9, the numbers 13 → 17. The enum's fifth
value, `bands`, went with it: nothing had read it since the bands became the
band bar's own business, which is one more list that had stopped matching the
code.

The opacity boxes are `0..100` in the markup and `0..1` underneath, like
`band` and the ramp, with a wheel handler of their own — *"the opacity boxes
are scrollable"* — and tabular digits in a fixed width, so 5 becoming 100
cannot reflow the line and move the box out from under the pointer.

### 11.12 The panel's backing data, made single-source (Jake, 2026-11-15)

Three nits, and the thread through them is the one Jake named: *"the goal of
course is to have consistency in the structure of the backing data."*

**The `for groups` fold was not missing.** Jake: *"The for-groups fold on method
is not on split or moire."* Audited by building all three real page modules
against the stub: they build the identical rows in the identical order, and
`for groups` is hidden while the system is thick/thin and shown when it is
rhomb groups — on each of them, verified by firing the actual dropdown. What
differs is the **session**: each page remembers its own `tileStyle` whole under
its own key, so method remembered rhomb groups and split and moiré remembered
thick/thin. Nothing to fix.

**`P_ROWS` is retired.** It was a set naming the fourteen rows that go to the
right-hand panel on split — which is exactly the rows the last section of
`SECTIONS` already names, so the same list was written twice. And it had
drifted: the set still carried `penrose face`, a row the dressing folds
replaced and nobody builds. `panelFor` now asks `SECTIONS` instead, since that
is the list that has to be right anyway (it decides the reading order).
Measured after: split still divides 6 rows left, 13 right, in the same order.

**The VE census is retired.** It was the one readout that walked the whole
patch on every draw, and it was the row moiré excluded while keeping the mark
that switches it on — so one page could show the VE letters and no census.
`veCensus` stays in `geometry/vertexenv.ts` with its tests: the measurement is
worth keeping, a readout on every pan was not. The rule it broke is now a
test: **a row with its own `rowWhen` condition is never excluded by a host**,
checked against the source so adding a conditional row and forgetting moiré
fails in the suite rather than on screen.

**And one thing added**: a `recenter` button beside the `center` checkbox in
the View row. The pan only, at whatever scale you are at — which is what
separates it from double-clicking the canvas, and is the useful half: having
zoomed in and wandered, you want the origin back without losing the
magnification.

### 11.13 The outlines, and `for groups` unconditional (Jake, 2026-11-15)

**`for groups` is always shown.** Jake: *"Always show for-groups fold. It is
independant of system."* It was hidden unless the system was rhomb groups, on
the reasoning that its controls decorate the groups — but the two are different
questions: the system says how a BARE tile is colored, and these draw the group
figure over it whatever the tiles underneath are doing. Shut, the fold is one
word.

**Which retired `rowWhen`** — the second mechanism deciding whether a row was
up — with its last user, the VE census having gone the same day (§11.12). The
host's list is now the only thing that hides a row, which is one answer to one
question where there were two.

**And a new fold: `outlines`.** Jake: *"This is independent of other edge
states. Motivation is to eliminate lines to extreme indexes and show rhomb
groups with special heavy outline. Generalization is to eliminate lines to any
index and research LI's other than zero. That means one checkbox for each
index. All off. Edges will only be drawn between indexes that are turned on."*

Five switches, `outline1` … `outline5`, in `TILE_DEFAULTS` — so the inventory
derives them and they round-trip as `data-outline1` … `data-outline5` with no
edit (73 fields became 78, 51 booleans 56). An edge is drawn when **both** its
ends are on a switched-on index, in a layer of its own at z 33, just above the
ordinary edges: nothing here consults `penroseEdges`, `boldEdges` or the
arrows, and they do not consult this. All off draws nothing, which is also the
layer's visibility test.

**The index is the one the MARKS show — FIXED 2026-11-15.** The first draft
used the raw `vertexIndex` while the vertex marks draw it shifted, `vertexIndex
− lo + 1`, so that the patch's lowest level reads 1. Wherever that shift is not
zero the switches were off by it, which is most patches — the page's own
default γ, the sun, has a raw range of **2..5** and shows 1..4. Jake: *"On
penrose 3,4 should outline rhomb groups. 4,5 does instead, but looking at
indexes it's connecting 3 and 4."* Exactly the shift, and now a switch means
the number you can read on the vertex.

Which also settles how many there are. Normalized, the lowest level IS 1, so
there is no 0 to offer, and 5 appears only off the Penrose class — Jake: *"only
index 1-4 with penrose. 5 necessary for LI. 0 not needed."* Five switches, and
on a Penrose patch the fifth has nothing to pair with, which the test asserts.

**Both ends rather than either**, because of what the motivating case wants: a
rhomb's corners sit at levels (m, m+1, m+2, m+1), so "either end" would keep
every edge that merely starts in the middle. Measured, in the shown index, over
a patch of about 330 tiles:

| switches | the sun (Penrose) | generic Penrose | class ½ |
|---|---|---|---|
| shown range | 1..4 | 1..4 | **1..5** |
| 1, 2 | 26.4% | 24.8% | 5.8% |
| **2, 3** | **50.0%** | **50.0%** | 44.5% |
| 3, 4 | 23.6% | 25.2% | 44.2% |
| 4, 5 | **0** | **0** | 5.5% |
| 1, 2, 3, 4 | all | all | 94.5% |

Two facts fall out. **One index alone draws nothing**, and so does a pair two
apart: a tile's four edges join (m,m+1), (m+1,m+2), (m+2,m+1), (m+1,m), so no
edge joins two corners of the same level and none joins levels two apart —
those are opposite corners. And the **middle pair is exactly half** the edges
on a Penrose patch, since whatever level a tile sits at, two of its four edges
join its middle two corners.

The generalization Jake names comes free: off the Penrose class the shown index
reaches 5, the `4, 5` column stops being empty, and those are the levels a
Penrose patch does not have.

One constraint it had to respect: the stroke width is a **literal**, 3.2
against the ordinary edge's 2.2. `tools/stateinv.test.mjs` holds the premise —
§5.99's export scale is applied once in the recording context, which only works
while no call site has scaled itself — and the first draft of this scaled with
the view and was caught by that test.

### 11.16 Circular cut lines (Jake, 2026-11-28)

The source is Ulrich Reitebuch, **"Linked Penrose Tilings"**, *Bridges 2025
Conference Proceedings*, pp. 263–270 —
<https://archive.bridgesmathart.org/2025/bridges2025-263.pdf>. The reduced
tiling is the **starfish / ivy leaf / hexagon tiling**, named by E. A. Lord
(*Current Science* **61**:5, 1991), and the paper reaches it exactly as this
project's outline fold does: *"removing all vertices with index sums 1 and 4
from the rhombus tiling, keeping only edges between vertices with index sums 2
and 3."* The cut lines are physical — he builds five linked tilings out of paper
and cuts a hole in each tile so the other four can pass through, the holes cut
*"along circular arcs"* — which is why the green is a **frame**: it is the
material left behind, and the arcs are where the scissors went. README has the
full note.

Jake, from Figure 6 of that paper — its fourth panel, *"used representation …
with circular cut lines"*: *"Adding this option
to the 2 3 outline fold. An alternative outline 'edge'. An edge will actually be
a shape consisting of two opposing arcs, each centered on a respective circle of
a radius of the obvious decagon."*

The second panel of that same figure — *"rhombus tiling with labels 1 and 4
removed"* — **is** §11.13's outline fold at 2, 3, and so is Lord's own rule of
deleting the double-arrowed edges (§17.2c, measured: 1056 of 1056 edges agree).
That is why this belongs here and not in a section of its own: the graph is
already on screen, and this is a way of drawing its edges.

#### The construction, and why it is the tiling's own and not a free parameter

The circles are centered at **decagon centers**, and every 2–3 edge is a chord of
two of them, one each side. Measured on a Penrose patch, ±9, 623 edges:

| | |
| --- | --- |
| distinct 2–3 edge lengths | **exactly one: 1.000000** |
| the unit-edge decagon's circumradius | φ = 1.618034 |
| its apothem, center → edge midpoint | **a = 1.538842** = √(φ² − ¼) |
| angle a chord subtends at its own center | **36.000000°** — ten tile a circle |
| distance center → either endpoint of its chord | **φ**, exactly |
| neighbor pairs at 144° that share a circle | **794 / 804** |
| neighbor pairs at 72° that share a circle | **0 / 449** |
| distinct centers | 339, of which **40 carry a full ten edges** |

Those last three lines are the whole behavior of the figure, measured rather
than assumed. Jake: *"one side of the lens is usually collinear because its
neighbor shares the same circle, the other side's edge must end when it reaches
its neighbor's circle."* It is not *usually* — it is **every** 144° joint and
**no** 72° joint. The forty full decagons are the drawn decagon in his second
picture; the other 299 centers are partial, where no decagon is there but the
curvature still is. His third picture is exactly that case: *"the center of the
circle/decagon's point is not defined here, but is obviously the same
curvature."*

So only the radius is free, and it has a named range:

| R | shape of the edge | width at the middle |
| --- | --- | --- |
| R < a | **negative lens** — the two circles are disjoint | 2(a − R) |
| R = a = 1.538842 (inscribed) | **tangent** — pinched to a point | 0 |
| a < R ≤ φ | **positive lens** — the circles overlap | 2(R − a) |
| R = φ (circumscribed) | the maximum: the arc tips land on the two vertices | 0.1584 |

And the sign change is the same number from two directions: an edge's own two
centers are 2a = 3.0777 apart, so its two circles begin to overlap at exactly
R > a. Jake: *"if the R is the inscribed circle it is tangent to its other
circle… circumscribed circle. This is the maximum size R… Smaller values will
start have negative lenses until intersection, then positive lenses in the
overlap."*

#### The control is a signed width, not the radius

#### The five colors, and fill and outline apart

Jake, 2026-11-29, with Figure 7 in hand: *"Use these five examples for the
respective configurations. dropdown for color and checkboxes for fill and
outline."*

The five are **sampled from that figure**, not guessed — the modal ink of each
disk with gray, white and the tinted paper filtered out. A straight average came
out muddy on the two light ones, which is the usual anti-aliasing trap:

```
green  #2f8268      indigo #3737b4      blue #4293e4
mint   #84dec0      yellow #fcf084
```

They are in Reitebuch's order, one per friend, so when §17.3's page comes to
draw all five at once the colors are already right and already paired. Until
then it is a palette, and the names are the colors' own.

The two switches are independent, and each of the four combinations is a
picture the paper actually shows:

| fill | outline | |
| --- | --- | --- |
| on | on | Figure 6's fourth panel — the colored band with its dark arcs |
| on | off | **Figure 7** — five flat colors, no outline |
| off | on | the cut lines alone, the skeleton with nothing between them |
| off | off | nothing |

A note for whoever reads the figures side by side: **the paper's are mirrored
about the horizontal and ours about the vertical.** Jake spotted it — *"Our
outputs are always made with vertical axis symmetry. These have horizontal."*
It is §4.3's direction convention: family 0 points at 90°, so the grid's mirror
is the vertical axis (§17.2d measured both at 100%). Nothing is wrong in either
picture; they are the same tilings a quarter turn apart.

The checkbox is the label — `circular cut`, with the box immediately before the
words and no redundant `on` beside it — and the number box is wide enough for
the whole number, sign and all. Two things conspired to keep it narrow on the
first try, and both are the kind that look like nothing: `.cut-box` is written
BEFORE `.pct-box` in the stylesheet and the element carries both, so at equal
specificity the 46px won and the widening did nothing; and a number input
spends about 17px of whatever it has on spinner arrows, which a box driven by
scrolling has no use for. `.cut-line .cut-box`, 84px, spinners off.

R is a bad thing to scroll. The entire positive-lens range is 1.5388 … 1.6180 —
the top 4.8% of the travel — so 95% of the box would be negative lenses and the
interesting sign change would be a sliver at one end. The control is therefore
**w = 2(R − a)**, signed: negative for the concave band, 0 at tangency, positive
for the convex lens, with R derived. Scrolling runs smoothly from fat filigree
through the pinch to a thin lens, and the number on the box is the thing on
screen. Default **−0.12**, which is Jake's fourth panel.

**The range is ±2a, symmetric about the pinch** — not −2a … +0.158. φ is where
the construction's own story ends, since past it the crossings run outside the
edge, but nothing breaks there: the band is one piece again, the same two arcs
simply swapped, and it goes on fattening until the green closes over. Jake,
2026-11-28: *"Is it possible to gracefully go higher than that? and take the
number to the bitter end."* It can, and the switch needs no special case — the
three-piece split is used exactly when the crossings lie **on** the arcs, which
tests the angles rather than R and so accounts for the overshoot an arc gets at
a 72° joint. At the circumscribed circle itself the two end lobes have zero
area, so one piece and three draw the same picture and the knife edge does not
matter.

The wheel step is 0.01 within 0.25 of the pinch and 0.05 outside it: the whole
lens regime is 0.158 wide, and at one step per hundredth the far end would be
six hundred notches away.

#### How it draws — and the wrong turn, which is worth keeping

Not per edge in the obvious sense. The structure the numbers point at is a
**circle registry**: centers deduplicated *by tolerance* — 8 pairs of computed
centers came out 0.0000 apart under a 1e-5 string key, which is float noise and
would have split one circle into two — each carrying the chords that lie on it.
334 circles for 623 chords, where nothing shared would give 1246.

**The wrong turn.** The first implementation drew the green as *everything
outside every disk*, clipped with an even-odd path of the view rectangle minus
all the circles. It is a beautiful idea: a 72° joint ends where the neighbor's
circle cuts in, automatically; the starfish at a five-fold vertex is what is
left between five disks; nothing is computed per joint. It is also wrong, and
the measurement that killed it is worth writing down:

```
distance from a chord's midpoint to the nearest center
   0.3633  ×87      ← not one of its own two, which are at 1.5388
over the plane: mean nearest-center distance 0.5457, minimum 0.0048
```

The centers are **dense**. A disk of radius ~1.48 swallows almost every point,
so foreign circles run straight through the band, and the green came out at
**0.1%** of the patch — a few specks. A band is bounded by **its own two
circles** and trimmed only by its *neighbors'*; the global complement is a
different object entirely.

So what it actually does, per band, is two arcs with worked-out ends:

- **At a 144° joint**, the neighbor is a chord of the same circle, the two
  sectors are adjacent, and the arc simply continues. There is no joint.
- **Anywhere else**, the two facing circles are different, and the arc stops at
  their intersection nearest the shared vertex. Both arcs stop at the *same*
  point, so the bands abut exactly instead of leaving a notch. Measured, those
  arcs run a little past their 36° sector — up to about 40° — which is the
  overlap at a 72° joint made visible.
- **Past the apothem the two arcs CROSS**, at ±√(R² − a²) along the edge:
  0.279 at w = 0.05, and exactly ±0.5 — the vertices — at R = φ. The first
  version swapped to the lens alone there, which put a discontinuity at 0: the
  band vanished and a smaller shape appeared in its place. Jake, 2026-11-28:
  *"going positive from negative we don't need that discontinuity, full curves
  should overlap and filled in. There are the two negative portions and the
  lens."* So the arcs are the **same arcs** either side of the pinch and the
  band becomes three pieces — a lobe at each end, still the way round it was,
  and the lens between where they have swapped. Measured in the export: 512
  bands give 670 subpaths below the pinch and 1694 above, which is 512 × 3 plus
  the joints.

#### What the roundabouts actually are — MEASURED

Jake, 2026-11-29: *"We have 5 independent roads between all those 2 nodes and 3
nodes with triangle and pentagon roundabouts. Did I really see equilateral
triangles during our circle cutting earlier?"* Nearly. Measured on the ±9
patch, at the default width:

| polygon | count | sides |
| --- | --- | --- |
| pentagon | 55 | 0.2076 × 5 — **exactly regular** |
| triangle | 141 | 0.2564, 0.2564, 0.2648 — isosceles, 3.3% off equilateral |
| triangle | 8 | 0.2076, 0.3358, 0.3358 |

So the **pentagons really are regular** and the common triangle only looks
equilateral: two sides equal and the third longer by a thirty-third. At a wider
band the gap narrows (0.4275, 0.4275, 0.4359 at w = −0.30, under 2%), which is
presumably why it read as equilateral.

And the reason is exact. A side of a joint polygon spans **one band's end**, so
its length depends on the pair of gap angles flanking that band — and the gaps
only ever take the four values §11.16 measured:

```
flanking gaps      side
  72°, 72°        0.2076      a pentagon is five of these: all five gaps are 72°
  72°, 144°       0.2564
 144°, 144°       0.2648
  72°, 216°       0.3358
```

A degree-5 vertex has five 72° gaps, so every side is the same one — **regular
by construction**. A degree-3 vertex has gaps 72+144+144, giving sides from
(72,144), (144,144), (144,72): two equal and one not. The eight odd triangles
are the other degree-3 pattern, 72+72+216, and their short side being 0.2076 is
not a coincidence — it is a (72°,72°) side, the pentagon's own.

**And the joints are filled, by a rule rather than by brute force.** Every gap
between two edges meeting at a vertex yields ONE point — the two bands either
side of it both stop there — so k edges give a **k-gon**, and the bands' own end
lines are its sides. Left out, that k-gon is a hole: Jake, 2026-11-28, *"Those
blank squares and pentagons should not be there. Fill brute force, or
preferably by a logical rule on their interactions."* This is the rule, and it
is exact — nothing is estimated and nothing is overdrawn. Measured on the
patch, the degrees are 1, 2, 3 and 5, and the joints come out **149 triangles
and 55 pentagons**, one per vertex of degree three or more. A degree-2 vertex
needs none: its two end lines already coincide.

Two passes on the layer's own canvas: fill every band piece and every joint
polygon into one path (nonzero, so they merge rather than seaming), then stroke
the two arcs of each band at a literal 1.4 — whole arcs, crossings included.
Measured green on a ±9 patch: **17.6%** at the default width, 33% at −0.30,
13.1% at the maximum lens. Exported, the layer is two paths and about two
thousand `A` commands.

The SVG recorder gained `fill-rule` / `clip-rule` along the way. The clip is no
longer used, but the fill rule is a real gap closed — it had no way to say
even-odd at all.

#### Scope

General in the index pair, used at 2–3. Jake: *"This is a general edge
treatment, but we are only using this target 2,3 at the moment."* So it reads
the outline fold's switches like the line style does, and an LI class other than
0 gets the same treatment for free.

Not in this piece: filling the **starfish and ivy-leaf holes** as faces, which is
face extraction from an arc arrangement and a real job of its own.

### 11.17 The pentaplex group fold, and three readings of the origin (Jake, 2026-11-30) — BUILT

Jake: *"Plan to implement pentaplex group fold for method/split/moire
controls… P1 group type pentaplex with matching rhombs. I would like to see
this group realised."*

#### Three different things have been called the same name

This is the knot, and it is a naming knot rather than a drawing one. Three
readings answer "what sits at the origin" differently for the same tiling:

| n | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| c = n/5 | 0 | 1/5 | 2/5 | 3/5 | 4/5 |
| ours (§4.3) | deca | sun | star | star′ | sun′ |
| Schoen | CARTWHEEL | STAR | SUN | SUN↕ | STAR↕ |
| **P1 inlay** | | penta′ | star | star′ | penta |
| **rhomb group** | | star | 5-diamond | 5-diamond′ | star |
| **P1 group** | | star | penta | penta′ | star′ |

Jake's own account of where the trouble came from: *"the P1 inlay is the
original pentaplex inlays that caused me to use the 'ours' naming. It was
imperfect. And maybe wrong. I thought the P1 inlay was the definitive P1
tiling. Now I'm inclined to go with the tiling, based on rhomb groups."*

So the `ours` row — the one §4.3 calls authoritative — was read off the
**inlay**, which is a decoration drawn inside each rhomb, and the inlay is not
the P1 tiling. The **group** reading is the one built from rhomb groups, and
it disagrees: at n = 1 the inlay says penta′ where the group says star.

**This is a decision to make, not a bug to fix.** §4.3's names are used
everywhere — presets, prose, a dozen plan sections — so changing them is not
free. What this section records is that there are three columns and which one
each is, so the next person does not have to rediscover it.

And a way to see it, which Jake supplies: *"It is obtained visually with moiré
A ret xxx(000) b ret xxx(101)"* — the same γ on both sides, B one inflation up
with φ = 1, so the generation above is drawn over the generation below at its
own scale.

#### The target is the 101 pentaplex, not the 202 — CORRECTED

A first draft of this section proposed building out the **group P1** —
`p1Face`, `p1Grid`, `p1Shape` in the `for groups` fold, driven by
`p1Pentagons`. Jake, 2026-11-30: *"No, pentaplex groups is not the target. It
is a different configuration. The correct one is moiré 000 rhombs, vs 101
pentaplex. The one your touting is the 202 pentaplex."*

So the configuration is **two generations in register**: the rhombs at 000, and
the **pentaplex inlay of the generation above** at 101 — ℐ = 1, λ = 0, φ = 1,
one inflation up and drawn at φ× so it lands on the tiling below.

**Why it is canonical, measured.** Jake: *"Every rhomb group has a matching
pentaplex st\* in its center. That's why I believe it's the canonical one."* It
does, exactly:

```
                          complete rhomb groups    centers that are a vertex
                          in r < 6                 of the inflated tiling
generic γ, class 0             43                        43 of 43
sun,  c = 1/5                  41                        41 of 41
star, c = 2/5                  40                        40 of 40
```

Every kind, every γ: Pe1, Pe3 and Pe5 alike, with no exceptions. **A rhomb
group's center is a vertex of the generation above** — and the pentaplex inlay
puts its star gaps at that tiling's vertices, so a star lands in the middle of
every group by construction, not by coincidence.

The registration that makes this true is already in the codebase, in the
`big-rhombs` layer: the inflation is the **raw** map γ′ⱼ = γⱼ₋₁ + γⱼ₊₁ with no
uniform shift and **no reduction**, collected over the rect divided by φ and
drawn at φ×. Worth saying because it is a trap: `GammaSet.inflate()` is not the
same thing — it subtracts the preimage shift (§17.6) and calls `reduce()`, and
reducing a component by a whole turn *translates* the tiling, so the two
generations stop registering. That cost three attempts here. The layer's own
check is the one to copy: every inflated vertex well inside the patch is a
vertex of the patch, measured again at **225 of 225**.

**And why it is cheaper than what I proposed.** Jake: *"It's disadvantage, that
it needs to color the whole rhomb-group. Three color schemes over multiple
rhombs. The one there just needs one scheme for thick rhombs, and another for
thin."* Exactly so. The group P1 is a per-**group** figure — three kinds, each
spanning two to five rhombs — while the 101 pentaplex is a per-**tile** inlay
at the generation above: two shapes, thick and thin, each drawn inside one
rhomb of its own tiling. The group structure comes out of the registration for
free.

#### What was built

Jake, 2026-11-30: *"In short, replace the 202 with the 101. continue to
distinguish it as group. Organize the for-groups into two folds: pentaplex and
big-rhombs."* Done, and the 202 is gone rather than kept beside it — his
judgment on it: *"The current pentaplex for groups, the 202, is pointless. It
was just a nice accident that I was trying to keep."*

**`groupPentas()`**, the mirror of `nextPentas()` one generation the other way.
That one takes the deflation γ″ⱼ = −(γⱼ₊₂+γⱼ₊₃) at 1/φ; this takes the
inflation γ′ⱼ = γⱼ₋₁ + γⱼ₊₁ at φ, the same grid `big-rhombs` draws — so the
two folds are now two readings of ONE generation, which they were not before.
Raw inflation, no shift and no `reduce()`; §11.17's trap above.

It reads its **own** index range off the laid tiles, which matters more than it
looks: a Penrose patch and its inflation share 1..4, but the sun's 2..5 becomes
3..6 and class 1/2's **five** levels become **four**. Borrowing this tiling's
range would be wrong on two of those three.

Measured, against the base inlay on a sun patch:

```
group pentaplex   582 pentagons   median area 3269
base  pentaplex   812 pentagons   median area 1249
area ratio 2.618  =  φ² exactly
```

φ² to three places is the check that it really is one inflation up and not a
figure scaled to look like it.

**And it draws where the base inlay cannot.** Jake had the hunch before it was
built: *"I have since learned that class 1/2 inflates to penrose… that means
that the pentaplex may look pretty nice under class 1/2. Can't wait to try
it."* It does, and the reason is the index range again — the inlay needs four
levels, and class 1/2 has five, but its **inflation has four**:

```
                 group pentaplex   base inlay
Penrose (sun)          582             812
class 1/2              625               0     ← the group draws, the base cannot
class 1/4                0               0
```

So at class 1/2 the group pentaplex is placeable with `off Penrose` untouched,
because the figure it draws lives one generation up where the class is Penrose.
Class 1/4 draws neither: its inflation is 1/2, still five levels.

**The fold, in two.** `for groups` now holds two `<details>` of its own —
`pentaplex` (face, edge) and `big-rhombs` (face, edge) — on the edge/face
convention Jake asked for, replacing the old `face` / `grid` / `big-face` /
`big-grid` spread across one line. `big-rhombs` keeps its warning: not
penrose-mosaic's big rhombs, which are two inflations up.

**What went:** `p1Shape`, `p1Face`, `p1Grid`, and with them `p1Outline` and
`drawP1Pass`. `geometry/clusters.ts`'s `p1Pentagons` stays — `view/growth.ts`
draws it on the roof pages and that is a different question. One enum fewer, the
same two booleans, 88 fields where there were 89. An old link carrying
`?p1-face` now names nothing and is ignored, which is §9.5's rule for an
attribute the view does not understand.

#### Still open

The naming. Three readings answer "what sits at the origin" differently and
§4.3's `ours` row was read off the **inlay**, which Jake now thinks was the
wrong authority: *"It was imperfect. And maybe wrong."* What makes one
canonical is not settled — he sees merits on both sides, the 000 having the
physical tiles he can cut and assemble by hand, the 101 having Reitebuch's
paper behind it and a star in the middle of every rhomb group. Recorded, not
decided.

### 11.18 The group inlay: one figure per rhomb group (Jake, 2026-11-30) — BUILT

Jake: *"under system rhomb-groups put a pentaplex fold with face and edge. This
will display the correct inlay in each of the three rhombgroups. (This is in
addition to the forgroups pentaplex overlay)"*

Three kinds of group, three figures: the star's, the boat's, the diamond's.

**It draws the SAME shapes as §11.17 — the 101 — inside the group outlines.**
Jake, 2026-11-30: *"They should have the 101 shapes within the group outlines.
The same one as 'for group' pentaplex. I have plans for 'for group'."* So the
two folds differ in their **extent**, not their figure: the for-groups one lays
the inflated inlay over the whole patch; this one shows only what falls inside
a rhomb group, each group clipping its own share.

*A first version drew this generation's own per-rhomb pentagons and clipped
those to the group. Wrong figure — that is `penta` with the cuts moved, and
what a group wants to hold is the generation above. Corrected the same day.*

The clip is the group: its member rhombs go into one path, nonzero, so their
union is the clip and the tile edges inside it are not cuts. A pentagon
straddling two groups is therefore drawn once in each and clipped to each,
where the overlay draws it once over everything — same figure, cut up by the
groups.

**Where it lives.** Under `system` → `rhomb groups`, not beside it, because it
*is* that system read as shapes rather than as a fill. Which also settles its
silence: `findClusters` gives up off a Penrose patch, so the fold draws nothing
at class 1/2 and says so rather than guessing. Measured:

```
                        clips (groups)   blue   yellow   orange
off                            0           0       0        0
face                         607         119     512     1800
edge                         607           0       0        0   (7151 outlines)
the §11.17 overlay           488           1     138      444
class 1/2, face              480           0       0        0
```

The reach test is what keeps that affordable. Nine cells around a group's
center finds every pentagon that could touch it, but most of those would be
drawn and then thrown away by the clip; a group reaches about 1.6 from its
center and a pentagon at this scale 1/φ, so a 2.3 cutoff covers every one that
can touch and little else. Measured, it took the draws from 7151 to 2312.

#### The ground, which both figures were missing

Jake, 2026-11-30: *"The inlay coloring should appear like for-group face and
edge… but a problem with for-groups. The st\* are not assigned colors."*

He is right, and it was the same omission in both. `rhombPentagons` returns the
yellow Pe3 and the orange Pe1 **and nothing else** — everything a pentagon does
not cover, the Pe5 and the whole star family alike, is blue, and the blue is
painted as the **ground underneath** rather than as a shape of its own. That is
how the retired group P1 did it: *"the tile is filled blue, clipped, and the
pentagons laid over it"*. Both new figures dropped the ground and so left the
star gaps unpainted.

Fixed in both, each taking its ground from what it is clipped to:

- **§11.17's overlay** keeps the inflated tiles alongside the pentagons —
  `GroupPentaSet` carries them — and fills them blue in one path before the
  pentagons go over. Face only: an outline of the ground would just be the
  inflated tiling, and `big-rhombs` draws that already.
- **§11.18's inlay** has the group's own union as its clip path, so it fills
  that same path blue and then lays its pentagons on it. One ground per group.

Measured after: the overlay paints one batched ground and 582 pentagons; the
inlay paints 119 grounds, one per group, under 1129 pentagons. Before, both
painted none.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 12. Moiré — what deflation does off the Penrose class (Jake, 2026-10-27)

> Non zero LI classes do not deflate when gridlines are divided by Phi, but what
> do they do? I would like to explore the moire patterns generated by overlaying
> the two inflation levels.

A new page, `moire.html`: two pentagrids side by side, each with a trimmed
column of controls above its canvas, and a switch that merges the two canvases
into one big one so the tilings overlay.

### 12.1 What deflation does to the LI class — MEASURED

The LI class of a generalized Penrose tiling is **Σγ mod 1**. Adding an integer
to any single γⱼ translates the tiling and nothing more (`reduce()`'s own
argument), so only the fractional part of the total is an invariant.

Deflation is `γⱼ ↦ −(γ_{j+2} + γ_{j+3})`. Every row of that matrix sums to −2,
so Σγ ↦ −2Σγ, and on the class:

> **s ↦ −2s (mod 1)** — the doubling map, with a sign.

Measured, by deflating the real `GammaSet` eight times:

| class | orbit under deflation |
|---|---|
| 0 | 0 → 0 → … Penrose is **fixed** |
| 1/2 | 1/2 → **0** → 0 … falls into Penrose in one step |
| 1/4 | 1/4 → 1/2 → **0** |
| 1/8 | 1/8 → 3/4 → 1/2 → **0** |
| 1/5 | 1/5 → 3/5 → 4/5 → 2/5 → 1/5 … a **4-cycle** |
| 2/5 | 2/5 → 1/5 → 3/5 → 4/5 → 2/5 |
| generic | wanders — the doubling map is chaotic |

So the answer to Jake's question is not "nothing" and not "it breaks": **a
non-Penrose tiling deflates into a tiling of a DIFFERENT LI class.** The
operation is perfectly well defined; what it stops being is *self-similar*.
That is exactly why the two levels make a moiré: on Penrose they are the same
tiling at two scales, and off it they are two different tilings.

**Inflation is the same statement with the other sign.** It is
`γⱼ ↦ γ_{j−1} + γ_{j+1}`, whose rows sum to +2, so on the class it is
`s ↦ 2s`. Jake: "inflation leaves penrose (sum + sum) mod 1 = 0." Penrose is
closed under both directions, and for the same reason — 0 is fixed by doubling
whichever way you turn it.

**And the dyadic case is the same observation read forwards.** Deflating m
times multiplies the class by 2ᵐ, and `2ᵐ · k/2ᵐ = k ∈ ℤ`. There is nothing to
prove: a dyadic class reaches Penrose exactly when the doubling has cleared its
denominator, which is the m in its own name.

**What the `shift` in `inflate()` is for.** Deflation is two-to-one on classes —
`s` and `s + ½` both land on `−2s` — so inflation has to choose a preimage, and
the plain doubling `s ↦ 2s` is not one. `inflate()` subtracts
`round(Σq / 2)` from every offset when the patch is not Penrose, and that is
exactly the correction: measured, inflate-then-deflate returns the class it
started from for 0, 1/2, 1/4, 1/5, 1/8 and 3/8. On Penrose the shift is zero
because nothing needs choosing.

| class | inflates to | deflates back to |
|---|---|---|
| 0 | 0 | 0 |
| 1/2 | 3/4 | 1/2 |
| 1/4 | 7/8 | 1/4 |
| 1/5 | 9/10 | 1/5 |
| 1/8 | 15/16 | 1/8 |

Three consequences worth putting on the page:

* **1/2 is the special case.** One deflation lands it in Penrose. A tiling that
  is not Penrose, deflated once, is.
* **The fixed classes are 0, 1/3 and 2/3** — `−2s ≡ s` iff `3s ∈ ℤ`. Those are
  the only classes besides Penrose that deflate to themselves, so they are the
  only other candidates for a self-similar generalized tiling.
* **Dyadic classes are transient**: `k/2ᵐ` reaches Penrose in m steps, and
  nothing else does.

### 12.1b-i The 97.4% was mine, not the tiling's — CORRECTED 2026-10-27

The first run of §12.1b reported Penrose at 97.4%, and I left it open whether
deflation carried a stray translation. It did not. **The γ was wrong.**

I had generated each class by spreading it evenly — `[s/5, s/5, s/5, s/5,
s/5]` — so Penrose came out as `(0,0,0,0,0)`: every family's line 0 through the
origin, **ten singular triples**, the most degenerate pentagrid there is. That
patch is not a Penrose tiling in general position and has no business standing
for the class. With `guard: false` in the measuring script there was nothing to
nudge it off the singular set either — which is precisely what the guard is for.

A γ in general position registers **100.00%**, with no non-zero distance
anywhere. The off-Penrose figures moved much less (those γ had Σγ ∉ ℤ, so they
were not singular) but are now measured over four independent offsets each.

The lesson for the page: **uniform γ is the singular family.** A control that
spreads a class evenly is the most convenient way to reach it and the worst way
to measure it, and moiré will want to reach classes by moving *one* offset, or
to keep the guard on.

### 12.1a The numerical floor — LIFTED, 2026-10-31

The floor was real and this is the record of it. `GammaSet`'s denominator was
2000n = **10000**, and the doubling map doubles the representation error at
every step, so a class that is not exactly representable visibly walks away
from itself. 1/3 is a fixed class in exact arithmetic and measured:

```
0.33350 → 0.33300 → 0.33400 → 0.33200 → 0.33600 → 0.32800 → 0.34400
```

— the error doubling each time. The note ended "1/3, 1/7 and friends are not
available at this denominator; raising it is a separate question."

**Raised.** The default is now `6000n` = **30000** at n = 5, so 1/3 is the
whole numerator 10000 and 2/3 is 20000. Deflation `s ↦ −2s` holds each of them
and inflation `s ↦ 2s` swaps them, now exactly and forever: the walk above does
not happen. Nothing else moved — 10000 divides 30000, so every preset, link,
session and stored γ restores to the same number it was saved as, and a test
pins that round trip.

What it cost: the guard's nudge is one unit of the denominator, so it is a
third of its old size (3.3e-5, from 1e-4). That is a nudge off the integers,
where only rationality class matters, so a third of nothing is still nothing.

1/7 is still not available at n = 5 and does not need to be: it is not fixed by
either map. The classes that are — 0, 1/3, 2/3 — are all exact now.

**The strip stops at them.** Jake, 2026-10-31: *"1/3 is a very special class
(sum) put a stop at the 1/3 and 2/3 mark on the sum… Note that inflation will
alternate between 1/3 and 2/3."* The sum strip carries the two thirds as
detents alongside its grid: a coarse notch reads 100, 200, 300, **33\***, 400 …
600, **66\***, 700, and a fine one 333, **33\***, 334. A third is not a whole
number of thousandths, so it cannot be *said* in them — hence the star in the
last digit, which is also what distinguishes 33\* from the plain 333 beside it.
A drag has a half-unit catch either side, since a continuous gesture would
otherwise pass straight through a point it can never land on. `describeSum`
names the class, and the thirds are marked on the bed in their own color.

### 12.1b What the overlay actually shows — MEASURED

Take a patch, deflate it, scale the result by λ = 1/φ to put both in one world
frame, and ask how far each parent vertex is from the nearest child vertex. The
answer is **always either 0 or exactly φ⁻² = 0.3820** — nothing in between.

On Penrose it is always 0. **Every** parent vertex is a child vertex, which is
what the substitution says and what `tools/gamma.test.mjs` now asserts: over
four γ in general position, not one vertex of several hundred moves, and the
set of non-zero distances is empty.

Off it, the share that registers is a **property of the class**, not of the γ —
four independent offsets agree to within a point — and it is symmetric about
s = 1/2:

| s | 0 | 1/16 | 1/10 | 1/8 | 1/5 | 1/4 | 0.31 | 3/8 | 1/2 | 5/8 | 3/4 | 4/5 | 7/8 | 15/16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| registers | **100** | 89.9 | 85.1 | 81.0 | 72.7 | 68.9 | 65.3 | 61.6 | **59.6** | 61.9 | 70.0 | 75.1 | 83.2 | 91.1 |

So the moiré is not a vague beat pattern — it is the field of φ⁻²
displacements, and its density is a direct, class-invariant reading of how far
deflation has carried the tiling out of its own class. The page should show the
number as well as the picture.

Two things to notice, both counterintuitive enough to be worth the page saying
out loud:

* **s = 1/2 registers worst, at 59.6%** — even though it is the class that
  deflates *into* Penrose in a single step. Landing in Penrose and resembling
  your own parent are different questions.
* The curve is smooth in s, with no feature at the rational classes. The
  arithmetic of §12.1 — which classes are fixed, which fall into Penrose —
  lives entirely in where the orbit *goes*, and leaves no trace in how much the
  first step disturbs.

*Open:* an exact form for the curve. A quadratic symmetric about 1/2,
`0.596 + 1.62(s − ½)²`, fits to about a point, and 1.62 is suspiciously φ — but
the residuals are the same size as the scatter, so this is a shape, not a
result.

### 12.2 The page

Two columns. Each is a panel above a canvas, as split already does — `.duo`
carries the column tracks and the collapse, and split's own contribution is
the three-row `grid-auto-flow: column` that keeps the two canvases level
whatever height the panels come out. Moiré wants the same.

The **merge** switch puts both viewports in one grid cell at method's size
(`height: min(calc(100vh - 150px), 720px)`, full width), the upper one
transparent and blended. No rebuild is needed: `createPentagrid` already
installs a `ResizeObserver` whenever the canvas size is not explicit, so a
CSS-driven layout change re-measures and redraws on its own.

### 12.3 Two pentagrids, which is the simplest thing that works

`pair.ts` already runs **two independent `createPentagrid` instances** on the
index page and keeps them in register by relaying `onViewChange` into the
other's `setView` — "a one-hop relay rather than a loop", since `setView` does
not re-fire. Two instances is therefore the answer to "whatever is simplest":
each brings its own `GammaSet`, which is two reticula without any new concept.

What the page adds on top:

* a **link** between the two γ, so B is A deflated k times, with k a stepper
  (default 1) — change A and B follows. Unlinked, they are two free reticula
  and the page is a general two-tiling comparator.
* the **view relay**, forced on in merged mode (an overlay of two different
  views is meaningless) and optional side by side.
* optionally a **relative offset**, which is the other moiré in the
  literature: the Nature paper's figure 4b is two *isomorphic* tilings
  translated against each other. Worth having, but it is not Jake's question.

### 12.4 The controls, minimized

`exposeRows(labels)` already does exactly this — it hides every row not named
and then hides any section heading left with nothing under it. Each instance
uses `panel` alone (not `panelP`), so one column carries both the G and the P
rows, as method does.

A first cut at the subset, to be argued over:

```
view:     View
grid:     Pentagrid
Penrose:  Penrose, edge style, vertex style
```

Everything else stays reachable through the reticulum and the settings button.

### 12.5 Three things in the existing code that will not survive the move

1. **`mountFloatingReticulum` hard-codes `id: "reticulum"`**, and that id is
   both the DOM id and the localStorage key for the panel's remembered
   position (`pentagrid.panel.<id>`). Two of them on one page collide on both.
   Either it takes an `id` option, or moiré mounts two *inline* reticula with
   `mountReticulum(set, container, …)`, which takes any element and has no id
   at all. Inline is probably right here: the two reticula are the page's
   subject, not an accessory.
2. **`session` keys must differ** — `"moire-a"` and `"moire-b"` — or the two
   instances overwrite each other's remembered state.
3. **`.viewport` is opaque** (`background: var(--panel)`). The overlaid one
   needs a transparent background, or it hides the one beneath it.

### 12.6 Nav and index — DONE 2026-10-27

Jake: "The breadcrumbs are just to get around easier wiggle and sun-and-star
are deprecated, only visible from home. On every page: home, method, split,
roof, moire, grow, multigrid, grow7."

So the bar is the breadcrumb, and it is now that list, in that order, on every
page:

```
Home · Method · Split · Roof · Moiré · Grow · Multigrid · Grow 7
```

**Sun & Star and Wiggle are off it.** They are reachable from home — which
keeps both the nav entry and the card there — and from their own page, where
each still carries its own entry so a visitor can see where they are rather
than find themselves on a page the bar does not admit exists. Index also keeps
the two `.aside` links to the sub-sites.

The eight non-index bars were byte-identical modulo `aria-current`, so this was
one rewrite applied nine times rather than nine separate edits, and the sub-site
bars (`discrete-directions/`, `golden-zonohedra/`) are local and were left
alone. Generating the bar is still the better long-term answer; it was not
needed this time.

`moire.html` is a **placeholder** so the link goes somewhere: the nav, the
title, and the mathematics of §12.1 in prose — the class map, what each class
does, and the φ⁻² measurement — with a line saying nothing is built yet and
pointing here. No script tag.

The index card landed 2026-10-28, once the page was worth the click — after
Split, where the nav puts it.

### 12.7 Order of work — 1 to 4 BUILT 2026-10-27

1. ✅ `moire.html` and `src/app/moire.ts`: two instances, the view relay,
   `exposeRows`.
2. ✅ The LI-class readout, in each side's caption.
3. ✅ The merge switch and the blend.
4. ✅ The link (B = deflate^k A) and the deflation stepper.
5. Nav ✅ (§12.6). Index card still to do.
6. The relative-offset knob, if it still looks wanted.

Built as described, with three things worth recording:

**The view relay has to convert.** A `View` is in tiling units and a tiling
unit is λ world units, so two sides at different generations do not share view
numbers — relay them raw and B drifts off by a factor of φ per deflation. The
invariants are `scale/λ` and `λ·view`, the same pair the view code uses when λ
changes under it, and `src/view/register.ts`'s `convertView` is just that.
`pair.ts`'s raw relay is the special case where both λ are 1.

**The reticulum needed a name.** `mountFloatingReticulum` hard-coded
`id: "reticulum"`, which is the panel's DOM id *and* the key its remembered
position is stored under, so two of them would have claimed one spot. It now
takes `id`, `title` and `reopenLabel`, defaulting to what every other page
already gets.

**Two reticula, floating, not inline.** §12.5 guessed inline would be right.
Floating won: two reticula is a lot of column, and the panels are already
carrying five rows each. Each side's View row has its own "show A's γ" /
"show B's γ" button.

The page exports `sideA` and `sideB` so `tools/moire.test.mjs` can drive the
link rather than only click it. Six tests, each checked by mutation — the first
version of the unlink test passed with the checkbox ignored, because it moved A
to 1/2, whose deflation is the Penrose that B was already showing. It moves A
to 1/4 now, so a B that follows reads differently from one that does not.

### 12.9 The link is retired (Jake, 2026-11-15)

Jake: *"Since we have two reticulums with independent inflation, presets and
sizing, I don't see a use for link B and φ controls. We only need the merge
checkbox. Just set the defaults on both window the current standard for the
left screen."*

The bar carried a `link` checkbox, a step count — *B = k × inflate(A)* — and an
`n = φ` box. All three are gone; `merge` and the two rescue buttons stay.

**They had become a second set of controls for state the reticula own**, and
the second set was winning. Measured before the change, with the link on,
which was the default:

```
B gen=-1 n=0
setNormalization(2) on B  →  B n = 0        (silently undone)
inflate B                 →  B gen stays -1 (silently undone)
```

B's own `ℐ` and `λ` boxes were **dead controls**: B's `onChange` saw the write,
called `syncB`, and `syncB` rebuilt the generation from A plus the step count
and the normalization from the box in the bar. Two controls for one number, and
no sign on screen that one of them did nothing.

So each side now owns itself — a change to either only re-reads its caption —
and both arrive at the same defaults, which is the second half of the ask: B is
no longer pre-deflated, and taking it down a generation is a scroll on its own
`ℐ` box. What the page still does for you is the part the reticula cannot: the
view relay that keeps the two canvases on one rectangle of the plane, `pairScales`
for the zoom limits, and `merge`.

The page's own claim is unchanged and still tested — a deflation moves the class
by s ↦ −2s, 1/2 into Penrose, 1/8 needing three steps, 1/5 running its
four-cycle — only now the test drives it the way a reader does, on B's own
deflation rather than through a link.

### 12.10 Merge order, and the blend algebra (Jake, 2026-11-27)

Jake: *"What is the current treatment of merge. Render A first, then B on top?
or the other way around."* Then: *"since we have two switches, one for panel A
and one for panel B, the final product can show one of two different states. A
then B or B then A. Does that buy us anything?"* And the ruling: *"Leave it as
one switch then, But document that little course you gave me about commutative
and non commutative rules. This relates to layers too. Perhaps in the future,
each layer may be able to select it's own merge operation."*

**What it does today: A under, B over.** The order is pure DOM order. The grid
holds figure A then figure B, and merged puts both viewports in the one cell —
`.moire.merged .viewport { grid-row: 3; grid-column: 1 / -1 }` — so they overlap
and paint in source order, with no `z-index` on either to say otherwise. B is
the one treated:

```css
.moire.merged figure:last-of-type .viewport {
    background: transparent;
    mix-blend-mode: multiply;
}
```

`last-of-type` is B because the figures are the grid's children — `display:
contents` moves only their *contents* into the grid, the figure elements stay in
order.

**The background is A's `--panel`, which is `#ffffff`.** The canvases paint no
ground: they are cleared, so every pixel that is not ink is transparent, and the
white comes entirely from A's viewport div. White is the right ground under
multiply because white is multiply's identity — the overlap is exactly A's ink ×
B's ink, with no overall darkening. B's `background: transparent` is therefore
belt-and-braces while `--panel` is pure white, and it is what keeps the merge
honest if the panel ever stops being white (a dark theme, a tinted paper).

The export is built the same way round: `compositeSvg()` takes A's whole
document and splices B's groups in before `</svg>`, inside
`<g style="mix-blend-mode: multiply">`.

**One switch, by ruling.** Both headers' buttons call `setMerged(!merged)` — one
shared boolean — the class goes on the grid, and the order is *structural*
(`figure:last-of-type`), not state. So merging from A's header and merging from
B's header produce the identical composite; there has never been a second state
to choose. The question was whether there should be. The answer is no, and the
reason is the algebra.

#### The theorem

**Order matters if and only if the blend function is non-commutative.** Nothing
else enters it — not opacity, not which one you call the background.

W3C compositing-and-blending composites a source over a backdrop as

```
Co = (1 − αb)·αs·Cs  +  (1 − αs)·αb·Cb  +  αs·αb·B(Cb, Cs)
αo = αs + αb·(1 − αs)
```

Swap the roles of backdrop and source: the first two terms exchange, `αo` is
already symmetric, and the third becomes `αs·αb·B(Cs, Cb)`. So the whole
expression is invariant under the swap *exactly* when `B(x, y) = B(y, x)`.

**Partial alpha does not break it.** Worth stating, because the intuition says
opacity is what makes order matter, and it is not: a half-transparent layer
blended with a commutative `B` lands in the same place from either side. The one
thing that makes order matter is the blend function.

Commutative — the order is a no-op:

| mode | B(a, b) |
| --- | --- |
| multiply | a·b |
| screen | a + b − ab |
| darken | min(a, b) |
| lighten | max(a, b) |
| difference | \|a − b\| |
| exclusion | a + b − 2ab |

Non-commutative — the order is a real choice:

| mode | why it is asymmetric |
| --- | --- |
| normal | B = Cs; the source simply wins. Maximally asymmetric. |
| overlay, hard-light | multiply or screen *depending on which operand is dark* |
| soft-light | the source steers a curve applied to the backdrop |
| color-dodge | Cb / (1 − Cs) |
| color-burn | 1 − (1 − Cb) / Cs |
| hue, saturation, color, luminosity | non-separable: some attributes from one operand, the rest from the other |

And one identity that settles the design question before it is asked:

```
overlay(a, b) = hard-light(b, a)
```

Swapping the operands of a non-commutative blend is the same as **naming a
different blend**. So an order switch is never an independent control: where both
members of such a pair are on the list, order is redundant, and where only one
is, the swap is just the missing name. The thing to expose is *the operation*,
not the sequence.

#### Why multiply is right here anyway

Three places the order could have touched, all empty:

1. **The ground.** Whoever is bottom supplies the white. Swap them and the other
   supplies the same white.
2. **Pointer capture.** The top viewport catches the drag — but each side relays
   view changes to the other (`onViewChange: relay(other, self)`), so panning
   either moves both.
3. **The blend.** Multiply is commutative; pixel-identical either way.

Multiply is also the *honest* operation for what this page claims. A × B is
symmetric in A and B, and the page's claim — that two deflation levels of one
class make a moiré — is symmetric too. Neither tiling is the subject with the
other as its overlay. An asymmetric blend would assert a hierarchy the
mathematics does not have.

The one asymmetry that does exist is not a rendering one: `setMerged(true)`
pushes A's view onto B (`relay(() => b, () => a)(A.getView())`), so A is the
authority on which rectangle of the plane you are looking at, and the merged
header reads `A × B — class … over class …`.

#### Where this goes: a blend per layer

Jake: *"This relates to layers too. Perhaps in the future, each layer may be
able to select it's own merge operation."* The stack is already built for it.

Every layer is its own canvas with its own `zIndex` (`view/layers.ts`), and
`LayerSpec` already carries `opacity?: () => number`, *"applied as CSS opacity,
so it costs no redraw"*. A `blend?: () => BlendMode` is the same shape at the
same cost: set `canvas.style.mixBlendMode` alongside the opacity, no redraw, no
change to any `draw` function. Canvas 2D's `globalCompositeOperation` takes the
same sixteen mode names, so a stack that is ever flattened into one canvas has
the same vocabulary; and the SVG recorder already emits `mix-blend-mode` on a
`<g>`, which is how the moiré composite is exported. Three vocabularies, one
list of names.

Three things to settle when it is built, and not before:

1. **Isolation is the failure mode to test for.** `mix-blend-mode` blends with
   the backdrop *within the layer's stacking context*. `.viewport` sets
   `z-index: 0` deliberately — *"its own stacking context, or the layer canvases
   would paint straight over the sticky bar"* — so a blended layer sees the
   viewport's background and the layers below it, which is what is wanted, and
   nothing of the page behind. But any future wrapper that creates a stacking
   context, or an `isolation: isolate`, cuts a layer off from the layers below
   it, and the blend then silently degrades to `normal` against white. It looks
   like the feature was never wired rather than like a CSS mistake.
2. **The control is one dropdown, not two.** By the theorem, the useful
   per-layer control is an operation; `z` already fixes the sequence.
3. **Which operations to offer.** The commutative six are safe — a layer
   carrying one of them reads the same wherever in the stack it sits, which is
   the right property for a layer whose order the user can change. The
   non-commutative ones make a layer's appearance depend on its `z`: more
   expressive, and much easier to make incomprehensible. Start with multiply,
   screen, darken, lighten; add a non-commutative one when a specific picture
   asks for it.

### 12.11 One link for two canvases (Jake, 2026-11-27) — BUILT

Jake: *"We have to nail some stuff down. There's ambiguity in some of the moire
saves."* And then the vocabulary, which is worth keeping because the page has
six places a button can be and no name for any of them:

| his name | what it is |
| --- | --- |
| **status line** | `#moire-bar`, the sticky line at the top |
| **A settings** / **B settings** | the `settings` fold in each side's panel |
| **canvas header A** / **B** | the two `figcaption`s, split |
| **canvas header A+B** | A's caption, spanning, merged |

#### The ambiguity

Every other page mounts one pentagrid, so `?gamma=…` has one possible meaning.
Here it has two. Each side defaults its `query` to `location.search`
(`config.query ?? pageQuery()`), so **both sides read the same flat
parameters** — and each side's own `copy link` wrote exactly those. A link
copied from A described A and then arrived setting B to A's γ as well; B's did
the reverse. Two buttons, each describing half the page and lying about the
other half.

So the page namespaces them, and owns the link itself:

- **`a-` and `b-`** carry one side each: `?a-gamma=…&b-gamma=…`.
- **A flat parameter still reaches both**, which is how you ask for two sides
  dressed alike in one word — `?p1-palette=patriotic`.
- **A prefixed parameter wins on its own side**: `?scale=60&a-scale=90` gives A
  90 and B 60.
- **`?merge`** is the page's own, a bare boolean, and is handed to neither side.

`sideQuery(search, who)` does the splitting and `mergeFromQuery` the layout. No
attribute in the inventory begins `a-` or `b-`, and `tools/moire.test.mjs` pins
that so a future one fails loudly instead of quietly stealing a side's
namespace.

#### What moved

| was | is |
| --- | --- |
| `copy link` in A settings **and** B settings | one `copy link` on the status line |
| `export svg` in A settings and B settings | gone — the canvas headers already have it |
| `copy setup`, `reset page` per side | unchanged: these act on one canvas and belong to it |

Jake: *"A and B settings copy-link is common and should be removed from the
settings and moved to a single button 'copy-link' on the status line. A and B
settings export-svg are redundant and are currently in the current canvas
headers. they can be removed."*

`createPentagrid` grew `setupButtons?: readonly SetupButton[]` for this — moiré
passes `["setup", "reset"]` — and the handle grew `attrs()`, the raw attribute
map behind `embed()` and `link()`, which is what lets the page prefix two of
them and join them into one query. Neither `embed` nor `link` can be composed
from outside; `attrs` can.

#### What the link carries

`?merge` when merged, then every attribute of each side that differs from its
baseline under its own prefix, then **both views unconditionally**. The view is
written even when it equals the baseline, for two reasons:

1. Jake asked for it — *"copy-link contents should restore the status: merge or
   split and also restore the position and zoom of the viewports that were
   currently displayed."*
2. It is what makes the link outrank the session on **both** sides. A side
   whose query names nothing of ours falls back to what that browser
   remembers, and a link that honors one side and the recipient's last visit on
   the other is the worst of the three possible answers.

B's view is *read* back for that suppression and for a reader's eye, but it is
not what decides B's view: the view is a function of A's and the two λ, and the
page puts the pair in register on the way in. One generation down, B arrives at
A's scale over φ. `tools/moire-link.test.mjs` is a whole page built from a URL
— its own file, because ESM caches the module and `location.search` has to be
in place before the import.

#### A hole this found, which was never moiré's

`hasQuerySetup` — the gate that decides whether a query suppresses the session
— walked `BY_ATTR` only. That is the **fields**: one attribute, one value. γ,
the view and the hidden layers are **slices**, in `SLICE_ATTRS`, read by their
own code and therefore invisible to the gate.

So a link carrying nothing but `?gamma=…&gamma-den=…&scale=…` — the commonest
kind of link there is, and the only kind moiré writes — had its γ applied and
was then **not** allowed to suppress the session. The γ in the URL took; the
view came from the recipient's last visit. Every page with a session was
affected: method, split, roof, grow, grow7. A link honoring half of itself is
worse than one honoring none, because nothing on screen says which half.

Fixed in `state/query.ts`: the gate walks the fields and the slices both.
`tools/query.test.mjs` pins it from the gate's end and from the view's.

#### The headers read their view

Jake: *"Canvas headers should show their current position and zoom."* A second
span, `.cap-view`, beside the caption text — its own element because it is
rewritten on every frame of a drag and the caption costs an Σγ and a fraction
search.

The numbers are each side's **own**: scale in pixels per tiling unit, center in
tiling units. The two sides do not share them, because a tiling unit is λ world
units and their λ differ by φ per generation. Two headers reading different
numbers for the same rectangle of the plane is therefore correct, and is the
clearest place on the page to see what `convertView` is for. Merged, A's header
is the composite's and A is the view's authority, so A's numbers are the ones
shown. Tabular figures, so they do not shuffle sideways while you drag.

It is refreshed from two places, which is the one subtlety: on a gesture
(`onViewChange`), and from `say()`. The second is needed because `setView` does
**not** fire `onViewChange` — that is what keeps two linked views from looping
— so the relayed side would never hear about its own new numbers, and because a
generation or a normalization rescales a side without any gesture at all.

### 12.8 For Jake

1. **Which classes should the presets offer?** 1/2 is the one with the clean
   story (one deflation to Penrose). 1/5 gives the 4-cycle. 1/3 is a fixed
   class but is not representable at denominator 10000 — do we raise the
   denominator, or leave it out and say why?
2. **Should the two sides be locked to one γ with a deflation offset, or free?**
   Linked is the experiment as described; free makes it a general comparator
   and costs one checkbox.
3. **What is drawn in the overlay?** Edges alone will read as a moiré; filled
   tiles on both sides will mostly read as mud. Suggest the top layer defaults
   to edges only, with its own color.
4. **Is the φ⁻² displacement field worth drawing directly** — a segment from
   each parent vertex to its child, where they differ? That is the moiré's
   skeleton rather than its appearance, and it would make the 97.4% / 53.8%
   visible as a picture.

---

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 13. Site chrome — one bar, built not copied (Jake, 2026-10-27) — UNTABLED 2026-12-04, STEP 1 BUILT

> about the nav: I think we will need a common area on the top with
> hierarchical drop downs eventually, even things like moble/medium/wide and
> dark/light mode. This would be another plan. create it and table it.

**Tabled at Jake's word**, 2026-10-27 — written down so the shape was agreed
before the eleventh page forced it.

**Untabled 2026-12-04**, and §19 is why: dark mode wants a switch in this bar,
and a switch in ten copies is ten switches. Jake: *"untable 13 and build the
bar once."* **§13.4 step 1 is built** — the bar is `src/site/nav.ts`, the ten
pages carry `<nav class="site"></nav>` and a script line, and 116 lines of
markup are gone.

#### What step 1 settled

The ten copies had drifted three ways and nobody had decided it: the main eight
everywhere, `sunstar` and `wiggle` on their own bars only, and `index` carrying
everything plus two asides. The first build reproduced all three exactly, as a
rule rather than by accident, and the test pinned the old markup as the
expected output.

Then Jake looked at it: *"The bar looks good on all pages except home.
crowded."* Which it was, at twelve — and **home never needed any of it**:
`index.html` carries a card in its own body for every one of those ten
destinations, so its bar was duplicating its content.

So the rule lost its only branch. It is now **the main eight, plus the current
page if it is not one of them** — no page special-cased, home included. And
the two subdirectories left the table entirely, on Jake's reading: *"Discrete
directions is completely out of scope for this because of it's declared
independence. Only home points to it."* They are separate projects with their
own `package.json` and build; a card on home is the right way to point at one,
and a nav entry is not. Home: twelve entries to eight.

Two things worth knowing for step 2. A module script is **deferred**, so the
bar is empty for one frame; `nav.site` has a `min-height` to reserve its row
rather than letting every page jolt on first paint. And §13.5's first open item
is now enforced rather than intended: `src/site/nav.ts` imports nothing of
ours, and a test fails if it ever does.

### 13.1 Why it will have to happen

The bar is hand-copied into ten HTML files. It has survived three rewrites
because all ten copies stayed byte-identical, which is luck rather than
design — §12.6 rewrote nine of them at once only because a script could check
they were the same first. The moment one page wants a different bar, the
copies diverge and nobody notices until a link is dead.

Three things want to live up there and none of them can, in a copied block:

1. **Hierarchy.** Eight entries is already the width of the page. The
   deprecated pages are off it (§12.6) and the sub-sites are an afterthought
   with a different style. Grouping — *the method · the tilings · the
   solids · asides* — needs a menu, and a menu needs to be built once.
2. **Width.** mobile / medium / wide. The canvas is sized in CSS today
   (`min(calc(100vh - 150px), 720px)`) and the pages that put two side by side
   carry their own breakpoints. A width mode is a page-level decision that
   every page has to agree on.
3. **Theme.** dark / light. This is the one with teeth — see 13.3.

### 13.2 What it is

One module that renders the bar into a `<header>` every page carries, from a
table of pages it owns, with the current page marked from `location.pathname`.
The HTML keeps one line; the module keeps the list.

Settings — width, theme — are **per reader, not per page**, so they belong in
`localStorage` under one key and are applied to `<html>` as data attributes
before first paint. §9's machinery is the wrong home: that is state *of a
canvas*, scoped to a page and shareable in a URL, and a reader's theme is
neither.

### 13.3 Theme is not a color swap, and this is the part to think about first

The site's colors are in `site.css` custom properties and would mostly follow
a `[data-theme]` switch. **What would not follow is everything drawn on a
canvas**, and that is most of what the site is:

* `FAMILY_COLORS`, the five family hues — the reticulum's own, and the thing a
  reader uses to tell families apart on every page (§10.6 question 4 already
  asks whether they are a palette or an identity; a dark mode answers it by
  force).
* `CLUSTER_FILL` and `P1_FILL`, two palettes of one role set, with
  `P1_STAR` on top.
* `POOL`, the index balls, whose three stops per ball are tuned for a light
  ground.
* `ARC_COLORS`, the arrow greens and reds, the `#222` dots, the `#c0392b`
  vertex dot, the hairline grays — scattered constants in `pentagrid.ts` and
  `growth.ts`.

So **theme is §10's palette work with a second column**, not a CSS change.
Doing the chrome first and the palettes later gets a switch that lightens the
page around a stubbornly light picture. That is the real dependency here, and
it is why this is tabled behind §10 rather than beside it.

### 13.4 Order, when it is untabled

1. ~~The bar as a module, rendering today's eight entries and the current-page
   mark. No behavior change, ten files lose their copy.~~ **BUILT 2026-12-04.**
2. Grouping and the dropdowns.
3. Width modes — which needs the per-page breakpoints gathered first.
4. Theme — and **not** after §10 any more. §19.3 measured it: six near-black
   inks and one halo, the palettes untouched. The dependency that put this
   last is gone, so theme can come second if it is wanted sooner.

### 13.5 Open

1. ~~Does the chrome belong to this site or to the widget?~~ **Settled by
   construction, 2026-12-04**: `src/site/nav.ts` imports nothing of ours and
   `view/` never imports it, with a test either way.
2. **Where does the narrative sit?** `method.html` has its own step bar, which
   is a second navigation with a different shape. One bar or two.
3. **Theme-aware canvases, or a fixed picture?** A diagram that keeps its
   light ground inside a dark page is a legitimate choice — many papers do it —
   and it is a great deal less work than restating every palette. Worth
   deciding before 13.4's step 4, not during.

---

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 14. The dissection lab (Jake, 2026-10-29) — PLANNED, nothing built

> Sun outie with Sun B=-2. The don't fit, but Oh So Close. Most doesn't fit at
> all! What tiling it this? Is this a P(?) [...] I believe there are several
> definite tilings for each innie or outie. And they would break rules. How to
> proceed? Make a lab page with the possible dissections (and genuinely
> occurring) of the rhombs.

### 14.1 Why it does not fit — MEASURED

The group-scale P1 is pentagons of circumradius exactly **one rhomb edge**,
centered on the rhomb-group centers. Asking where its outline's points sit
against the rhombs of each generation, on the sun at radius 16 (885 corners,
~900 apexes):

| | pentagon corners | outie apexes | innie apexes |
|---|---|---|---|
| rhombs at gen 0 | **0%** | 72.5% | 28.0% |
| rhombs at gen −1 | **0%** | 72.5% | 28.0% |
| rhombs at gen −2 | **0%** | **100%** | **100%** |
| rhombs at gen −3 | **0%** | **100%** | **100%** |

**B = −2 is the pairing Jake was looking at**, and the table says why it drew
his eye: that is exactly the generation where the outie apexes go from 72.5% to
every single one. He found the row by looking; the measurement only names it.

Two facts, and between them they are the whole of "oh so close":

1. **Every 18° apex is a vertex of the tiling two deflations down** — all of
   them, innie and outie alike, and so of every finer generation after that,
   since a Penrose deflation contains its parent's vertices (§12.1b). The legs
   are 1/φ, which is the *next* generation's edge, so the bend points being
   φ⁻² points is one step finer than the legs suggest. That is the near miss.
2. **No pentagon corner is a vertex of any generation of the PENROSE tiling.**
   Not at −2, not at −4. `p1Pentagons` puts the corners at `c − vⱼ` at a
   minimum-index center and `c + vⱼ` at a maximum, which is *opposite* the
   directions the rhombs leave along: they point into the gap.

### 14.1a The two shapes, and what they are made of — MEASURED

Jake: *"The rhombs ARE a Penrose tiling. It's the innies and outie dissections
(not iterated). They can be dissected with rhombs, presume uniquely, some (like
the hex) several ways. Can you make a set which builds an LI class tiling?"*

Measuring the bent outlines directly — every leg, every angle, and the areas —
rather than guessing at them:

**Every leg is 1/φ exactly, and every angle is a multiple of 36°, on both.**

| | shape | area, in rhombs of edge 1/φ |
|---|---|---|
| **outie** | a **regular decagon** of side 1/φ — ten equal sides, every interior angle 144° | **5 thick + 5 thin** = 10 tiles |
| **innie** | a five-pointed star, points 72°, reflex 216° | **5 thick**, no thin |

And the thing Jake asked for next:

> I'm also interested in the rhombs formed by the innie outie xor.

**The XOR is five thin rhombs** — one straddling each pentagon edge, with the
innie's apex and the outie's apex as its two opposite corners. Measured on all
five: sides 0.61803 to twelve places, angles exactly 36° and 144°. So

```
    innie (5 thick)  +  XOR (5 thin)  =  outie (5 thick + 5 thin)
```

which is why the two differ by exactly the thin tiles and why the pair always
looked like two readings of one object.

### 14.1b It is not a coincidence: the outie IS the singularity decagon

> Or is it just a co-incidence that pentaplex works that way.

No. A regular decagon of side s dissects into ten rhombs of edge s — it is a
zonogon, the sum of five directions — and **the number of ways is 62**. That
number is already in this repo, measured for a different reason:
`src/geometry/zonohedron.ts`, *"the rhombic tilings of the 2k-gon are exactly
those surfaces. There are 2 for the hexagon, 8 for the octagon, 62 for the
decagon."*

So the outie's dissections **are** the readings of a pentagrid singularity —
the same 62 §5.-1b enumerates, of which §5.-1b's own table says **10 are
Penrose-legal**. Jake's *"some (like the hex) several ways"* is the hexagon's
2, which is the Necker flip.

The 18° bend does not resemble the singularity decagon. It produces one, at
every pentagon.

**So the answer to "can you make a set which builds an LI class tiling" is yes,
and the set is already enumerated.** What is open is whether a consistent
GLOBAL choice exists — 62 local options per decagon, and the constraint is that
neighbors share edges. That is a satisfiability question over the patch, and
`walls.ts` already holds the per-decagon half of it.

### 14.1c A correction to 14.1's reading of the LI class

§14.1 reported that the pentagon corners sit in no Penrose tiling's vertex set
at any depth, and in several non-zero classes' at φ⁻². **That measurement
varied the class but kept the PHASE tied to A's own γ** — every comparison
tiling was a deflation of A. Two tilings of one class differ by a translation,
so "class 0 excludes the corners" is proven only for A's deflations, not for
class 0 at large. The honest statement is narrower: *the corners are not
vertices of A's own deflations, at any depth.*

§14.1a supersedes it in any case. The corners are the decagon's own vertices,
and the decagon's dissections are rhombs of edge 1/φ — so the question is not
which tiling the corners belong to but which of the 62 readings each decagon
takes.

### 14.1d The tile space: six shapes, P1-3 and S1-3 — MEASURED

Jake: *"tilespace is 3 pentas, 3 stars. P\* and S\*"* — confirmed against the
patch, and it is six. Taking each pentagon's five edges as a cyclic word of
which bend OUTWARD, canonical under rotation and reflection, over 241 pentagons
of the sun at radius 20:

| | class | bends out | count | boundary, as ±vⱼ at length 1/φ |
|---|---|---|---|---|
| **P1** | Pe3 | `00011` | 85 | `-1 +4 -2 +0 +1 -3 +2 -4 +3 -0` |
| **P2** | Pe1 | `01011` | 20 | `-1 +4 -2 +0 +1 -3 -4 +2 +3 -0` |
| **P3** | Pe1 | `01111` | 100 | `-1 +4 -2 +0 -3 +1 -4 +2 +3 -0` |
| **S1** | Pe5 | `00001` | 15 | `-1 +3 +4 -2 -3 +0 -4 +1 -0 +2` |
| **S2** | Pe5 | `00111` | 15 | `-1 +4 -2 +0 -3 +1 +2 -4 +3 -0` |
| **S3** | Pe5 | `11111` | 6 | `+3 -1 +4 -2 +0 -3 +1 -4 +2 -0` |

Six, and the classes sort themselves: **Pe3 is always 2-of-5, Pe1 always 3 or
4, Pe5 always odd.** The pentas are the Pe3 and Pe1 forms, the stars the three
Pe5 ones. Only S3 is the full regular decagon, and it is the rarest at 6 in
241; the all-in star never occurs at all.

**All six have the same edge multiset.** Every boundary is ten edges of length
1/φ, each of the five directions appearing exactly once with each sign. They
differ only in the CYCLIC ORDER of those ten edges — which is to say, they are
the same ten vectors assembled six ways. S3's order is the angular one, which
is what makes it the convex zonogon; the rest are the non-convex rearrangements.

That is a strong constraint on the next step. A region whose boundary uses each
direction once each way has the right edge bag for a rhombic dissection; what
differs between the six is how much area the order encloses, and so how many
rhombs each takes.

### 14.1e All six occur in real patches, Penrose included — MEASURED

Jake: *"Look for fits in the patches. Look for fits in LI != 0 patches."* —
which sidestepped the enumeration entirely and got the answer empirically.

The test: slide each shape over a patch at every vertex and all twenty
orientations (ten rotations, two mirrors), and accept a placement when no rhomb
straddles the boundary and the enclosed rhombs' areas sum to the shape's.
Deduped by the SET of rhombs covered, since a symmetric shape is otherwise
found once per orientation and S3's ten-fold symmetry would count every decagon
twenty times. Patch radius 9; `thick` and `thin` are controls.

| class | P1 | P2 | P3 | S1 | S2 | S3 | *thick* | *thin* |
|---|---|---|---|---|---|---|---|---|
| **0 (Penrose)** | 59 | 109 | 145 | 84 | 59 | 55 | *225* | *126* |
| **1/2** | 27 | 151 | 132 | 60 | 56 | 46 | *222* | *124* |
| **1/4** | 36 | 112 | 149 | 57 | 55 | 55 | *219* | *128* |
| **1/5** | 43 | 105 | 147 | 67 | 54 | 55 | *221* | *128* |
| **0.31** | 32 | 120 | 148 | 55 | 56 | 52 | *219* | *128* |

**Every one of the six is a union of whole rhombs, in every class tried,
Penrose included.** So each qualifies on its own — Wieringa-wise too, since a
union of patch rhombs inherits the patch's own index labeling and that is
what the lift needs.

**P1 is the one that moves.** It is markedly rarer off Penrose — 59 down to 27
at class 1/2 — while P2 goes the other way, 109 up to 151. The other four
barely shift. If the six are to be a tile set, P1's frequency is the only one
strongly class-dependent, and worth watching.

What is NOT answered: whether a *consistent* choice exists across a whole
patch. Each shape fits somewhere; that is not the same as the six tiling
together.

### 14.1f Three wrong turns, recorded so they are not retaken

This took four attempts and the first three were mine being wrong. Worth
writing down, because two of them are traps the next attempt could fall into.

1. **Corner-cutting hung.** Shaving a rhomb off a convex corner swaps two
   adjacent letters of the boundary word — true, and the basis of the standard
   bijection — but the word keeps its LENGTH. The termination test was "word
   is empty", which never happens, so it recursed forever.
2. **Adding an area test did not save it.** Corner-cutting terminates only on a
   convex zonogon, and five of the six shapes are not one. A star has no lower
   surface to peel from. That model does not reach them at all, which is also
   why `zonohedron.ts`'s enumerator — which is exactly this method — gives S3's
   62 and says nothing about the other five.
3. **The fit scan returned zero everywhere, including Penrose**, which should
   have been visibly impossible. It was caught only by adding a control: a
   single thick rhomb also scored 0. The bug was counting a corner that lies
   ON the shape's boundary as inside, so every neighboring tile looked like a
   straddler. A corner on the boundary belongs to neither side.

The control is the lesson. A scan whose answer is "none anywhere" should be
made to find something known before its zero is believed.

**The abstract enumeration is still unbuilt**, and after two wrong models it
wants thinking about rather than a third attempt. §14.1e answers the question
that prompted it without needing it.

### 14.1g A P1-style tiling for the other LI classes — MEASURED

Jake's actual goal, stated after the innie/outie thread ran out: *"I would like
to find a P1 style tiling for the other LI classes. [...] I was looking for a
pentagon packing (pentagons with the blue spacer/st\* tiles)."*

**It exists. It is the same three pentagons, and it is sparse.**

`p1Pentagons` returns nothing off Penrose, which looked like the obstacle but
is only `findClusters` refusing a patch whose index spans five levels. The
mechanism underneath still works, and splits cleanly:

| index level | which tiles land there | choice? |
|---|---|---|
| 1 | the LOW tiles (m = 1), at their v0 | none — forced |
| 5 | the HIGH tiles (m = 3), at their v2 | none — forced |
| 2 and 4 | the MIDDLE tiles (m = 2) | either end |

On Penrose there are four levels and no middles: every tile is forced, which is
why the packing is complete there.

**The forced groups off Penrose are exactly Pe5, Pe3 and Pe1 — nothing else.**
At class 1/5, radius 11: Pe1×25, Pe3×17, Pe5×5, and no other composition
whatever. Same at 1/2 and 1/4. So the question "what vocabulary would a
generalized P1 need" has the answer **none beyond Penrose's own**.

What changes is density:

| class | pentagons | area covered |
|---|---|---|
| **0 (Penrose)** | 105 | **79.4%** |
| 1/5 | 39 | 29.5% |
| 1/4 | 33 | 25.0% |
| 0.31 | 30 | 22.7% |
| 1/2 | 26 | 19.6% |

So a non-Penrose class gives a genuine P1-style packing — the same three
pentagons, in the same three kinds — covering a quarter of the plane instead of
four fifths, with the rest spacer. Which is what Jake asked for, with a lot more
blue.

### 14.1h Full density is not available — MEASURED

Could the middle tiles be assigned so that every tile joins a group and the
packing reaches Penrose's density? Each middle has two candidate centers, which
is exactly what `dressingReadings` already hands back at half strength. That
makes a constraint-satisfaction problem: choose a center for each middle so
that every center ends as Pe5, Pe3, Pe1 — or empty, since most vertices are not
centers at all.

Searched with propagation, Penrose as the control:

| centers required within | Penrose | 1/5 | 2/5 | 3/5 | 4/5 | 1/10 | 0.31 |
|---|---|---|---|---|---|---|---|
| 8 | **true** | **true** | false | false | false | **true** | false |
| 10 | **true** | false | *timeout* | false | false | **true** | false |
| 12 | **true** | false | *timeout* | *timeout* | false | false | *timeout* |

**Penrose is true at every radius; every non-zero class eventually fails.** 1/5
and 1/10 reach furthest — radius 8 and 10 — then fail. A local solution that
will not extend, which is the same shape as everything else in this section.

So the sparse packing of §14.1g is the ceiling, and the middle tiles are
irreducibly spacer: they do not aggregate into anything pentagon-like.

Two things this does NOT establish. The **timeouts** are undetermined rather
than false. And the search required Penrose's three group types — which would
be an arbitrary constraint, except that §14.1g measured the forced groups and
found those three and nothing else. The constraint is the tiling's own.

### 14.1i The controls, again

Three of the four searches in §14.1e–h were wrong before they were right, and
every one was caught by a control rather than by inspection:

* the fit scan returned zero everywhere until a single thick rhomb was added as
  a control and also scored zero;
* the first CSP had **Penrose coming out false**, because it demanded every
  center near the patch rim classify when those groups are simply unfinished;
* the second had Penrose false again, because it required every candidate
  vertex to BE a group — when most vertices are not centers and empty has to
  count as an answer.

A search over a quasilattice should always be run on Penrose first, where the
answer is known. All three bugs were invisible in the off-Penrose numbers and
obvious the moment the control ran.

### 14.1j Why the six cannot tile anything — MEASURED

Jake: *"I think you have already determined that the innie/outie tiles filled
in with rhombs are not useful for tiling any LI class."* The conclusion is
right; what had been determined was not quite that, so it is worth separating.

What §14.1e showed was that each shape **fits** — every one of the six occurs
as a union of whole rhombs, in Penrose and in every class tried. What §14.1h
showed was that the *cluster* packing cannot reach full density. Neither is the
statement that the six cannot tile. That one needs its own measurement, and it
is this:

**On a Penrose patch the bent pentagons cover 83.0% of the plane.** Straight
they cover 79.4%; bending gains 3.6 points. They never cover, so they never
tile — and Penrose is their best case. Off it the pentagons themselves drop to
20–30% (§14.1g), so the gap only widens.

So the six are a **packing with spacer**, which is exactly what P1 is and was
never going to be otherwise. The reason they do not tile is not that they fail
to fit — they fit everywhere — but that they do not cover.

**And the innie/outie rule is sound, which is the positive half.** Of the 525
pentagon edges in a radius-10 disk, **293 are shared with another pentagon and
every single one of those is bent opposite ways by its two owners — 293
opposite, 0 same.** The interlocking is exact: no overlap, no gap, no choice
to make. The other 232 edges border blue, where an outie bulges into the
spacer with nothing pushing back, and that is where the 3.6 points come from.

So the construction does what it was designed to do. It is a decoration of a
packing, not a tiling, and no amount of rhomb-filling changes that.

### 14.2 What the lab page is for

The question underneath is Jake's: *"I believe there are several definite
tilings for each innie or outie. And they would break rules."* §14.1 says the
current figure is not a rhomb dissection; it does not say no dissection exists.
A rhomb can be cut into next-generation rhombs in more than one way, and the
standard deflation is only the one that preserves the matching rules. The page
is for laying the alternatives out and seeing which the figure actually uses.

Three panels, left to right:

1. **The prototiles, large.** A thick and a thin at generation m, with the
   next generation's grid over them, and every candidate cut drawn as a
   choosable overlay. Robinson's is one entry; the others are whatever the
   enumeration in 14.3 turns up.
2. **The census.** A real patch, each tile labeled with which dissection it is
   carrying, and the frequencies — the same shape as §11.9's VE census, and
   for the same reason: the question is which ones *occur*, not which ones
   are drawable.
3. **The rule check.** Each dissection with the AR arrows on, marking where
   the matching rule fails. Jake expects them to break rules; the page should
   say exactly which edges and how often, rather than leaving it at "breaks".

### 14.3 The enumeration, which is the first piece of work

Before any page there is a question to answer: **what are the dissections?**
A rhomb of edge 1 cut into rhombs of edge 1/φ has area φ² times the small
tile's, so a thick holds φ²·sin72/sin72 = φ² ≈ 2.618 — not an integer, so a
dissection into whole next-generation rhombs *of the same two shapes* does not
exist tile-for-tile, and Robinson's cuts are into HALF tiles. That is the first
thing the page has to be honest about, and probably the reason the figure does
not dissect: the pieces are half-rhombs, and a boundary drawn through whole
tiles has nowhere to land.

So the enumeration is over **half-rhomb** dissections, and the thing to count
is how many ways the two prototiles cut into the next generation's halves with
the edges matching across the seam. Robinson's is one. §14.2's panel 1 needs
the rest.

### 14.4 Order of work

1. The enumeration, as a measurement with a test — the count, and each
   dissection as data. No page yet.
2. Panel 1, the prototiles and the overlays.
3. Panel 2, the census over a real patch.
4. Panel 5.99-style: the rule check.

### 14.5 Open

1. **Which non-zero class, exactly?** Several reach 100% at φ⁻², so the test
   as run says "not 0" sharply and "which one" not at all. A sharper question:
   is the corner set a *natural* sub-pattern of one class's vertices — its
   rhomb-group centers, say — rather than an arbitrary subset of several? That
   would name the class instead of excluding one.

2. **Is the 18° figure meant to be a dissection at all?** §14.1a says half of
   it is not Penrose, so it cannot be a dissection of Penrose rhombs. It may be
   a decoration that happens to use φ-related lengths, or it may be a genuine
   object of a non-zero class drawn on the wrong parent — which would make the
   pentaplex thread and the dissection thread two different investigations.
2. **Which generation is the figure's natural partner?** The apexes say φ⁻².
   Worth drawing the φ⁻² rhombs under the 18° figure before anything else —
   it is one `n` away on moiré and would settle whether the near miss is a
   near miss or a coincidence of two scales.
3. **Is the apex fit a fact about the figure, or about φ⁻² being fine?**
   Every generation below −2 also scores 100%, because a deflation contains
   its parent's vertices. So −2 is the FIRST generation that fits, which is
   the meaningful statement — but the test should be that it is the coarsest
   one, not merely one that works, or the claim says less than it sounds.

---


### 14.2 The union of innie and outie edges IS the dissection — MEASURED

Jake, 2026-12-08:

> In section 14 we tried to dissect the odd shapes generated by P1 innies and
> outies. We were hung up on LI classes and Octagon singularities. It turns out
> if you do a union of the innie and outie edges, you get a rhomb tiling
> consisting of star rhomb group surrounded by thin and thick rhombs!

**He is right, and it dissolves the open question of §14.1b.** That section had
left it as a satisfiability problem — a decagon has 62 rhombic dissections, the
neighbors must agree along shared edges, so is there a consistent global
choice? This does not solve that problem; it sidesteps it. **Draw both forms
and keep every edge, and the arrangement makes the choice by itself.**

Measured by planar arrangement rather than by eye — `tools/innieunion.mjs`
splits every segment at every crossing, walks the graph into faces, and bills
each face's area as `a·sin36 + b·sin72`, which φ's irrationality makes unique
when it exists. On the sun at reach 10, 226 pentagons' worth:

| face | count | sides | area / s² | bill |
|---|---|---|---|---|
| thin rhomb | 835 | 4 equal | 0.5878 | 1 thin |
| **star** | 226 | 10 equal | 4.7553 | **5 thick** |
| thick rhomb | 50 | 4 equal | 0.9511 | 1 thick |
| **octagon** | 20 | 8 equal | 2.8532 | **3 thick** |

Every edge is **1/φ³** of the host rhomb edge, which is what §14's `bend 18`
already said the legs were. Nothing else occurs except a handful of ragged
faces on the outer boundary, where the pentagons simply run out.

**Two things the measurement adds to his description.**

**1. There is a second group, and it is also a fan.** Beside the star — five
thick rhombs about a point, 10 equal sides — there is an equilateral octagon
of exactly three thick rhombs, 20 of them against 226 stars. Three thick
rhombs about a shared vertex use 3×72° = 216° and so do not close, leaving
eight sides. So the face set is not "star plus loose rhombs" but **fans of
thick rhombs about a point, at 5 and at 3, plus the single tiles** — and the
even fans, the 2-fan hexagon and the 4-fan, never occur at all.

**2. It is a Penrose-class property, and that is the answer to the LI-class
hang-up.** On a generic class-0 γ the census is the same four faces and
nothing else — so it is not an artifact of the sun's symmetry. At class 1/2 it
breaks: new equilateral faces appear with areas **1.3143** (a hexagon) and
**2.2654** (an octagon), and neither is `a·sin36 + b·sin72` for any whole a
and b. They are not unions of rhombs at all.

| γ | thin | star | thick | 3-fan | not a rhomb bill |
|---|---|---|---|---|---|
| sun, Σγ = 0 | 835 | 226 | 50 | 20 | — |
| generic, Σγ = 0 | 498 | 137 | 23 | 13 | — |
| generic, class 1/2 | 551 | 110 | 21 | 20 | **28 + 20** |

So §14's two hang-ups answer each other. *"We were hung up on LI classes"* —
rightly, because the construction is a fact about class 0 and fails off it.
*"and Octagon singularities"* — and an octagon is exactly what the second fan
turns out to be, though a fan of three thick rhombs rather than a singularity's
2k-gon.

### 14.2a The dissection IS forced — PROVED from the measured angles

Jake, on seeing the above: *"It is a decoration on a class(0) tiling. But it
**is** a brand new aperiodic rhomb tiling. Someone did a paper on this tiling,
calling it P3\*. I'm just disappointed we didn't crack the dissection. It's
very elegant."*

The disappointment is unwarranted — the faces leave no choice at all, and the
measured angles are what show it. With the walk's orientation undone:

| face | interior angles | sum |
|---|---|---|
| star (10-gon) | 72° ×5, 216° ×5 | 1440 = (10−2)·180 ✓ |
| octagon (8-gon) | 72° ×3, 108° ×2, 216° ×3 | 1080 = (8−2)·180 ✓ |

**1. No thin rhomb can appear inside either face.** The star's area is exactly
5·sin72, and `a·sin36 + b·sin72 = 5·sin72` has the single whole solution
`a = 0, b = 5`, because φ is irrational. Likewise the octagon at 3·sin72 gives
`a = 0, b = 3`. The bill is unique before any geometry is considered.

**2. The sharp corners then place the thick rhombs.** A 72° corner admits only
a thick rhomb's sharp corner once thin tiles are excluded — the alternative,
two thin rhombs meeting at 36° + 36°, is gone by step 1. The star has exactly
five such corners and needs exactly five thick rhombs; the octagon exactly
three and three.

**3. They cannot overlap.** Each lies inside its face and their areas already
sum to the whole of it, so an overlap would leave a gap requiring more area
than the face has. Disjoint, and therefore a tiling.

So **every face has exactly one rhombic dissection**, and the union determines
a unique rhomb tiling with no choice left anywhere. §14.1b's 62 readings per
decagon never arise: the arrangement's own edges cut each decagon into faces
whose dissections are forced. The satisfiability question was not sidestepped
after all — it was dissolved.

Fully dissected, reach 10: **1240 thick to 835 thin**, a ratio of 1.485
against φ = 1.618. Whether that converges to φ from below or is simply not φ,
one patch cannot say, and it should not be claimed either way.

### 14.2b It is P3\*, and the paper's construction is this one

Jake supplied the reference. Nobuhisa Fujita and Komajiro Niizeki, *A novel
variant of rhombic Penrose tiling*, [arXiv:2505.14013](https://arxiv.org/abs/2505.14013),
published as *Structural insights into a rhombic Penrose tiling variant
abundant in five-petaled flower motifs*,
[Sci. Rep. **15**, 41523 (2025)](https://www.nature.com/articles/s41598-025-25284-x)
([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12644897/)). They call it
**P3\*** or the Pentas tiling.

Their construction, in their words:

> replacing each edge of the P1 tiling with a thin rhombus, with the acute
> corners aligned at the ends of the edge. The remaining gaps are then
> **uniquely filled with three distinct configurations, comprising one, three
> and five thick rhombuses**.

**One, three and five thick rhombuses** — which is exactly §14.2's three thick
faces, found here by measuring an arrangement rather than by following a
recipe: the single thick rhomb, the 3-fan octagon, the 5-fan star. And their
*"uniquely filled"* is §14.2a's forcing, arrived at from the area bill and the
sharp corners.

**The first half was already in §14.1a and went unrecognized.** That section
measured *"the XOR is five thin rhombs — one straddling each pentagon edge,
with the innie's apex and the outie's apex as its two opposite corners"*,
which IS "replace each edge of P1 with a thin rhombus". It sat there as a
curiosity about how innie and outie differ instead of as step one of a
construction. Jake's union does both steps at once, which is why it produces
the whole tiling rather than half of it.

Three things from the paper that this project should carry:

- **P3\* is MLD with P1, P2 and P3** — the same mutual-local-derivability
  class. Jake: *"It is a decoration on a class(0) tiling. But it **is** a brand
  new aperiodic rhomb tiling."* Both halves are right, and the paper's
  derivation back is the clean statement of the first: the edges of P1 are the
  **long diagonals of P3\*'s thin rhombuses**.
- **The result the paper exists for is hyperuniformity.** P3\* has slightly
  *higher* hyperuniform order than P3, which had been the highest among the
  generalized rhombic Penrose tilings.
- **"A dual grid pattern with folded lines."** They build it from a dual grid
  whose lines are FOLDED — which is a pentagrid with bent gridlines, and so is
  this project's own machinery. **That is the obvious next thing to try here:**
  bend the gridlines and let the existing dual map produce P3\* directly,
  instead of arriving at it by decorating P1.

Two cautions. Their six prototiles — three thick (a, b, c) and three thin
(d, e, f) — are colorings by inflation role, and should NOT be assumed to be
§14.1d's six bend-words without checking; the counts agreeing at six is not an
argument. And their tile frequencies come from the inflation matrix's leading
eigenvector and are therefore exact, where §14.2a's 1.485 thick:thin is a
finite-patch estimate with boundary in it. Theirs supersedes it.

**What is still open.** Whether the 5-fan and 3-fan are the only faces possible
or merely the only ones these patches show; whether the break at class 1/2 is
sharp or graded with the class, which one sample cannot distinguish; and
whether the four faces, taken as a tile set with the arrangement's own edge
matching, generate anything beyond what they were cut from.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 15. What `big-face` and `big-grid` are (Jake, 2026-10-30) — MEASURED

> I have a question about what you are rendering in groups, big-face and
> big-grid. What's it based on. [...] Why does it survive non penrose, unlike
> groups. [...] Is it an inflation? phi or phi squared?

### 15.1 The algorithm: one inflation, φ

Three lines in the `big-rhombs` layer, and no more:

```
γ′ⱼ = γⱼ₋₁ + γⱼ₊₁          one inflation, the matrix N = S + S⁴
collectRhombs(γ′, rect / φ)  a fresh pentagrid, dualized in its own right
vertex × φ                   scaled back into this tiling's units
```

**φ, not φ².** Measured: the big rhombs' edge is **1.6180** in the patch's own
units, where the base tiles are 1.

The thing to see is that it is not a figure drawn *on* the tiling. It builds a
**second pentagrid** out of the inflated offsets and dualizes it exactly the
way the base tiling was made. The ×φ only puts the result in the same
coordinates.

### 15.2 Why it survives off Penrose: it is a GRID construction, not an INDEX one

| | needs | breaks when |
|---|---|---|
| `groups`, `p1Pentagons` | the index to span exactly **four** levels | Σγ ∉ ℤ gives five |
| `big-face`, `big-grid` | only **γ** | never — `collectRhombs` takes any γ |

`findClusters` reads the index and refuses a five-level patch (§14.1g). This
reads nothing: it makes a grid and dualizes it, which is defined for every γ.
That is the whole of the difference.

### 15.3 It is not based on the groups — but on Penrose it CONTAINS them

Jake: *"It's great, but not really based on groups (like group pentaplex)...or
is it."* The code never computes a group. But the two are not unrelated.

Inside r = 10 on a Penrose patch there are **146** inflated vertices, and they
sit at these index levels:

| level | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| inflated vertices | 54 | 22 | 19 | 51 |

Levels 1 and 4 are the extremes, which is exactly what a group center is — and
**54 + 51 = 105, which is every one of the patch's 105 group centers, with none
missing.** The other 41 sit at the middle levels 2 and 3, where no group is.

So the containment is one way and exact:

> **group centers ⊊ inflated vertices**, the extras being the middle-index ones.

The inflated grid finds the group centers without being told what a group is —
they are its extreme-index vertices — and then carries 41 more besides. "Based
on groups" is the wrong way round: the groups are a *part* of it, picked out by
the index it never consults.

Off Penrose the question lapses, because there are no groups. The inflated
vertices spread across all five levels, and 17 of 148 at LI 1/2 are **not patch
vertices at all** (5 of 148 at 1/5) — see §15.4.

### 15.4 The inflated grid is in a DIFFERENT LI class

| patch class | big-rhombs class | inflated vertices that are patch vertices |
|---|---|---|
| **0 (Penrose)** | **0** | **586/586 — 100%** |
| 1/5 | 2/5 | 97.1% |
| 1/4 | 1/2 | 94.1% |
| 0.31 | 0.62 | 93.4% |
| **1/2** | **0** | 90.7% |

On Penrose it is exact: every inflated vertex IS a patch vertex, which is what
earns it the name "the generation above". Off Penrose it is 91–97% — close
enough to read as the generation above, and genuinely not one. A few percent of
its corners sit where the patch has no vertex.

**And the 1/2 row is §12.1 arriving early.** Jake: *"It is what I suspected,
LI(.5) inflates to penrose (we discovered) this was before the discovery."* The
layer was written long before the class map `s ↦ 2s` was worked out, and it has
been quietly demonstrating it: a half-class patch draws a Penrose grid over
itself, because 2 · ½ = 1 ≡ 0.

One detail that is a choice rather than a law: this uses the **plain**
inflation, with no `shift`. `GammaSet.inflate()` subtracts `round(Σq/2)` off
Penrose to pick one of deflation's two preimages (§12.1), and this does not —
so the class here is exactly 2s where the button's would differ. Neither is
wrong; they are answering different questions, and only one of them has to
invert anything.

---

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 16. `lib/` — the pentagrid code as a library (Jake, 2026-11-03)

In its own document: **`LIBRARY.md`**. Jake: *"want to make the pentagrid code
and knowledge available to the wieringa-roof project as a library, and in the
future all other projects... In particular the pentagrid code and reticulum
stuff."* And, on the shape: *"No new repo"* — browser-compatible ES modules
under `lib/`, importable by a sibling project locally and from this repo's
Pages URL, with the application unchanged. penrose-mosaic's `lib/` plan is the
model.

The short of it, measured 2026-11-03: all 45 built modules import in plain node
with no DOM and no stub (59 ms, 7.7 MB), the reticulum's whole dependency
closure is one 97-line helper, and `view/pentagrid` is a 39-file, 17,272-line
knot that stays internal. So the instruments and `geometry/` are library
material and the application is not — which changes nothing about whole-canvas
embedding, since that already works off the Pages URL (`MODULES.md`).

Two measurements decide the mechanics. **`dist/` is gitignored** and built by
`deploy.yml` on push, so the Pages URL and a local working tree are the only
places the modules exist — a git or jsDelivr dependency would fetch a tree with
no `dist/` in it. And **a sibling's `../pentagrid/lib/x.js` needs one HTTP root
above both repos**, since `http.server` sanitizes `..` away.

Jake, 2026-11-04, named four things to expose, and they are not the same size
(`LIBRARY.md` §1a). The **reticulum** and the **pentagrid/dualization
mathematics** need a facade and nothing else. The **dressing** — vertices,
edges, faces, groups — is already library-shaped on the mathematics side
(`decor`, `ammann`, `clusters`, `vertexenv`, `walls`, `resolve`, `pool`, every
one of them pure with a closure of two or three files) and is 1,248 lines of
panel plus ~1,800 of drawing inside `createPentagrid`'s closure on the UI side,
which is the largest extraction in the repo and goes last, since that panel is
the thing currently being reorganized. Meanwhile the dressing is already
drivable through the 73 attribute fields, which is why waiting blocks nothing.

And the **grow logic** was the surprise: `view/growth.ts` drags the whole knot,
but the grow and fold mathematics is `world()`, **25 lines**, plus the already
top-level `projectToScreen`. Extracting it as a pure `geometry/growth.ts` is
the highest value per line in the plan and the one ask that opens a page for
wieringa-roof rather than deleting a duplicate — it has the lift already, and
no partial fold and no grow at all.

**Stage 2b is built, 2026-11-04**, on Jake's *"Do the grow core first."*
`src/geometry/growth.ts` holds the law — `tileCorner`, `outlineCorner`,
`crossingLerp`, `standHeight`, `registrationGain`, `projectToScreen` — and
`view/growth.ts` keeps `world()` and `outlineAt()` as two-line wrappers over
it. `lib/grow.js` is the first public entry point, `tools/growcore.test.mjs`
pins the drawn output against five `(grow, fold)` states captured **before** the
move (identical to the last digit), and `tools/surface.test.mjs` pins the
export list so the promised surface cannot drift. The sibling import Jake asked
for runs today from `wieringa-roof/`.

Two sections of this plan are implicated. **§10 (palettes and defaults as data,
TABLED)** is already built in wieringa-roof as `palettes.yaml` compiled to TS,
so it can arrive from there rather than be written here. **§5.99's SVG
remainder** gains a second consumer only if some future project draws to canvas
and wants paper — wieringa emits SVG directly from `sheet.ts` and does not need
the recorder.

---

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 18. Reticulum: the sum floats in symmetric mode too (Jake, 2026-12-03) — BUILT

Nothing to do with §17. Jake: *"This has nothing to do with the friends
project."*

### 18.1 Two states, and symmetric mode only had one

*"The symmetric sum float or fix works analogously to normal. Two states: gamma
float and sum float. sum default is zero."*

The **sum** here is Σγ **mod 1** — the LI class, which is what the strip reads
out and what means something. The two states:

| | Σγ mod 1 | the offsets |
| --- | --- | --- |
| **sum fixed** (γ floats) | held | only where that holds |
| **sum float** | follows | free |

Normal mode carries this on the γ set, as `locked`: one offset absorbs every
change and the class is held, or nothing does and it follows. Clicking Σ on the
strip releases it; clicking a γ fixes it again. That part has always worked.

**Symmetric mode could not reach the second state.** All n move together, so no
offset can be the absorber — `locked` is −1 either way — and the class was held
by the **step** instead: a notch moves the uniform γ by 1/5, which changes Σγ
by exactly 1 and so leaves Σγ mod 1 alone. Jake's *"5 spots per sum"*. Correct,
and the only thing on offer, because all three places that could have changed
it were gated off:

```
onLock      if (!symmetric && !mirror) …        clicking a γ did nothing
onRelease   if (!symmetric) …                   clicking Σ did nothing
strip.sync  released: locked < 0 && !symmetric  Σ never grayed
```

### 18.2 As built

A `sumFloat` flag beside `symmetric` and `mirror` — it belongs in the control
rather than on the γ set, because the thing holding the class in symmetric mode
is the step size, not a locked offset.

- **Σ click** floats it: *"It will gray out. Now gammas move smoothly in all
  ranges and sum reflects their sum mod 1."* The drag passes the dragged value
  straight through instead of stepping, and `released` lets the strip gray
  itself and refuse being set — which it already knew how to do.
- **γ click** fixes it again, at whatever class the offsets now sit on, and the
  fifth-stepping resumes from there.
- Entering symmetric mode starts held, as it always has.

The other half was already right and is left alone: with the sum fixed the
strip is still live, so *"sum can be set. gammas will move with the sum"* —
`setSum(v, true)` spreads evenly, which for five equal offsets is the symmetric
family — *"but gammas can still be moved, discontinuously to other valid
settings that add up to that sum"*, which is the fifth-stepping.

<sub>[&uarr; contents](#contents)</sub>


So it turns out §18 has something to do with §17 after all. Jake, on seeing it
work: *"When the gammas are floating, the sum effectively accumulates in the
gammas. the sum has to go through 5 cycles before the gammas repeat. So every
time the sum hits zero again we get another penrose friend. deca sun sun' etc
back to deca. Its cool."*

It is, and it is exact. Holding the class and stepping the uniform γ by a
fifth adds **1** to Σγ each notch — the class never moves, but the integer part
accumulates, and the index window rides along with it. §17.8's rule,
n = (c + Σγ) mod 5, then walks the friends:

```
γ each   Σγ   class   window   friend
  0.0     0     0      1..4    deca
  0.2     1     0      2..5    sun
  0.4     2     0      3..6    star
  0.6     3     0      4..7    star′
  0.8     4     0      5..8    sun′
  1.0     5     0      6..9    deca     ← and the tiling is IDENTICAL to γ = 0
```

Five notches, five friends, home. And the last line is not merely the same
*kind* of tiling: adding 1 to every γⱼ adds 1 to every Kⱼ, which moves the
tiling by Σvⱼ = **0**. Measured on the tile centroids, it is the same tiling to
the last decimal — while the window has gone from 1..4 to 6..9, which is the
same window mod 5.

So the symmetric reticulum's five stops are the five friends, reached by
sliding one dial, and the sixth stop is where you started. That is the
five-fold family §17.4 asked about — *"Is the five-fold family visible on the
reticulum?"* — and the answer is that it was always the thing that control was
doing.

<sub>[&uarr; contents](#contents)</sub>


Jake: *"Isn't this demonstrating the shift equivalence principle…"* It is, and
it is in the paper by that name, which is better than the account I gave him
off the cuff. Reitebuch, p. 265:

<!-- sic -->
> *"Two rhombus tilings T for ξ and T̃ for ξ̃ are **shift–equivalent** if and
> only if ξ − ξ̃ ∈ P, here P is the ideal of all n₀ + n₁ζ + n₂ζ² + n₃ζ³ + n₄ζ⁴,
> with (n₀, n₁, n₂, n₃, n₄)ᵀ ∈ ℤ⁵ and n₀ + n₁ + n₂ + n₃ + n₄ = 0.
> Shift–equivalent tilings can be transformed into each other by a global
> translation."*

#### Why the sum-zero condition is the whole point

Because 1 + ζ + ζ² + ζ³ + ζ⁴ = 0, the coefficient vector of an element of
ℤ[ζ] is **not unique** — adding (1,1,1,1,1) changes nothing. So Σnⱼ is not
well defined on ℤ[ζ], but **Σnⱼ mod 5 is**, and "has a representation with
Σnⱼ = 0" means exactly "Σnⱼ ≡ 0 (mod 5)". P is the ideal of index five.

In our coordinates the γ's are the 5-vector, and an integer shift n does two
things at once:

```
the tiling    translates by Σ nⱼ vⱼ
the window    moves by Σ nⱼ
```

So **Σnⱼ mod 5 is the friend**, and P — the shifts with Σnⱼ ≡ 0 — is precisely
the set that keeps it. Measured, on a Penrose γ with window 1..4:

```
n                  Σn    in P   translation      window   friend   is it that translate?
(1,1,1,1,1)         5    yes    (0, 0)            6..9     same     yes
(1,0,0,0,0)         1    no     (0, 1)            2..5     +1       yes
(4,−1,−1,−1,−1)     0    yes    (0, 5)            1..4     same     yes
(1,−1,0,0,0)        0    yes    (0.951, 0.691)    1..4     same     yes
(2,1,1,1,0)         5    yes    (−0.951, 0.691)   6..9     same     yes
```

Every row is a translation — that part never depended on P. What P decides is
whether the **window** comes back, and the table is exactly Reitebuch's rule.
His own example is row three: 5 = 4ζ⁰ − ζ¹ − ζ² − ζ³ − ζ⁴ ∈ P, and *"translating
the tiling T̃ by −5 in ζ⁰ direction"* is our (0, 5) = 5v₀, since Σvⱼ = 0 makes
4v₀ − v₁ − v₂ − v₃ − v₄ = 5v₀.

And row one is why γ + (1,1,1,1,1) is the identity: it represents **0** in
ℤ[ζ], so it is not merely shift-equivalent but the same parameter. The window
moves by 5 and the friend by 0, which is §18.3's last line.

Reitebuch's remark about the index sums is the same observation: shifting a
tiling with s̃ ∈ {1,2,3,4} gives sums in {−4,−3,−2,−1}, *"which still — as de
Bruijn remarks — omits index sums that are multiples of 5."* The same window
mod 5.

#### What it would have saved

§17.8's bug in one line: **we named the friends by a coordinate that is not
shift-invariant.** The offset c is a choice of representative; the window is a
property of the tiling. They agree at Σγ = 0, which is why it looked right, and
part company everywhere else. Naming by the window was not a fix so much as
finally measuring the invariant instead of the gauge.

Two cautions for later. *Shift–equivalence* here is Reitebuch's and de Bruijn's,
not the shift equivalence of symbolic dynamics (Williams' conjecture, matrices
over ℤ₊) — unrelated, same words. And it is **finer** than LI class: the five
friends are all Penrose, all Σγ ∈ ℤ, and are five *different* shift-equivalence
classes inside that one LI class — one LI class, five shift classes.

<sub>[&uarr; contents](#contents)</sub>

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 19. Dark mode (Jake, 2026-12-04) — BUILT

Jake: *"What would it take to make a switchable dark mode for these pages.
Plan. What is the general requirments for adding a theme like this. I imagine
that the background (and the outputs background or base) will switch to black.
Are there other things like edges that must be changed. The switch would most
likely be in the breadcrumb line."*

He asked for this once before, in October, and it was tabled inside §13: *"even
things like moble/medium/wide and dark/light mode. This would be another plan.
create it and table it."* §13.3 got the central argument right — **theme is not
a color swap** — and this section is the measurements it did not have.

<sub>[&uarr; contents](#contents)</sub>

### 19.1 Three things that are already true, and one of them is a gift

**The canvases do not paint a background.** Every layer begins with
`clearRect`, so the canvas is transparent and the page shows through. Switching
the CSS background switches the picture's ground *for free*, on every page and
every layer, with no drawing code touched. This is the single most useful fact
here and §13.3 did not state it.

**The page chrome is already tokenized**, if thinly: `site.css` declares eight
custom properties on `:root` — `--bg`, `--panel`, `--ink`, `--ink-soft`,
`--ink-faint`, `--rule`, `--accent`. Against that it still has **51 literal
colors** scattered through the rules, which is the actual chrome work: not
inventing tokens, but finishing the ones that exist.

**The house already has a pattern, in `turns-and-spirals`.** `boot.js` reads
`localStorage`, falls back to `prefers-color-scheme`, and stamps
`data-theme="light|dark"` on `<html>` **before first paint**; `site.css` then
carries `:root { color-scheme: light; … }` and
`:root[data-theme="dark"] { color-scheme: dark; … }`; a settings popover offers
light / dark / system. That is the design, it is working in a sibling project,
and this plan should copy it rather than invent a second one.

<sub>[&uarr; contents](#contents)</sub>

### 19.2 What does not follow — measured

`src/` holds **200 literal color strings, 109 distinct**. They are not one
problem; they are three, and conflating them is how this gets mis-estimated.

| tier | what | where | size |
| --- | --- | --- | --- |
| 1 | page chrome | `site.css` literals | 51 |
| 2 | canvas chrome | hairlines, labels, backing boxes | ~20 |
| 3 | the palettes | tile, cluster, friend, pool colors | the rest |

**Tier 2 is small and nameable**, which §13.3 implied was worse than it is. The
whole of the canvas chrome in `pentagrid.ts` is twelve constants —

```
#111  #222 ×2  #555 ×2  #777 ×2  #999  #bbb       hairlines, dots, labels
#141414 ×3                                        the weave and cut outlines
rgba(255,255,255,0.7)                             the label backing box
```

— plus `#fff` fills in `pool.ts`, `region-panel.ts` and `loupe.ts`. Twenty-odd
call sites, each of which wants the same thing: *ink* and *paper* as values
rather than constants.

**Tier 3 may not be work at all** — §19.3 measured it and the palettes do not
need to move. That is the main way this plan departs from §13.3, which assumed
they would and tabled the whole thing behind §10 for it.

<sub>[&uarr; contents](#contents)</sub>

### 19.3 It is the edges, and only five of them

Jake, sharpening it: *"This dark mode is for all the outputs, not just friends.
I'm worried about edges, not so much shading. Some dressings have edges."*

Right on both counts, and there is a reason worth stating. **A face carries a
hue; an edge is drawn in ink, and ink is defined by its luminance.** A hue
survives either ground — our reds and blues and golds are all somewhere in the
middle — while an ink is chosen *relative to the paper* and so is exactly the
thing a change of paper breaks. The shading is fine because it is faces.

Measured. Every edge role on the site, contrast against a light page
(`#fafafa`) and a dark one (`#14141c`), with 2.0 as the floor:

```
edge                        light  dark
rhomb edge, bold             15.2   1.2   MUST FLIP
pentaplex / P1 edge          16.0   1.1   MUST FLIP
cut arcs, weave outline      17.7   1.0   MUST FLIP
arrows                       15.2   1.2   MUST FLIP
axes                         18.1   1.0   MUST FLIP
isogloss                     10.6   1.7   MUST FLIP
                                          ── and the rest do not ──
rhomb edge, hairline          4.3   4.1   survives both
rhomb edge, dotted            2.7   6.4   survives both
gridline                      2.7   6.4   survives both
group pentaplex / inlay       7.1   2.5   survives both
Ammann bar, kite edge         5.3   3.3   survives both
arrow families (growth)       5.4   3.3   survives both
region dual (computed)        3.0   5.8   survives both
gridline faint, faintest      1.8   9.5   already faint on light
```

**Six roles, and every one of them is a near-black** — `#222`, `#141414`,
`#111`, `rgba(38,28,18)`, `rgba(60,60,60)`. Nothing else on the site is at
risk. The mid-grays are mid-grays on purpose and sit comfortably on either
ground; the chromatic edges — Ammann red, the arrow families, the kite edges,
the computed region duals — carry hue and never cared about the paper.

So Jake's *"some dressings have edges"* resolves to a short list: the
**pentaplex / P1 edge** and the **cut arcs** must flip; the **group pentaplex**
and **group inlay** edges (`#555`) and the **kite** edges (Ammann red) do not.

#### The rule: reflect the ink, do not fix the failures

The temptation is to flip only the six that fail. That is wrong, and the reason
is `boldEdges`: **emphasis is encoded as darkness.** Bold is `#222`, hairline
`#777`, dotted `#999` — a scale running dark to light as emphasis falls. Flip
only the bold one and on a dark page the bold edge is the lightest and the
hairline the darkest, which is the ordering intact; flip none of the others and
the *spacing* of that scale is nonsense.

One transform does the whole of it — **reflect an achromatic ink's luminance
about the midpoint**, and leave anything with a hue alone:

```
#111     L 0.07  ->  #eee   dark-ground contrast 15.8
#141414  L 0.08  ->  #ebebeb                     15.4
#222     L 0.13  ->  #ddd                        13.5
#555     L 0.33  ->  #aaa                         7.9
#777     L 0.47  ->  #888                         5.2
#999     L 0.60  ->  #666                         3.2
#bbb     L 0.73  ->  #444                         1.9
#eee     L 0.93  ->  #111                         1.0
```

The last two look like failures and are not: the faintest gridline has contrast
1.1 on light today, and 1.0 after reflection. **Faint stays faint**, which is
the intent preserved rather than a bug introduced. The rule carries the
*meaning* of each ink across, which is the thing a per-color fix-up would lose.

#### The one case the rule cannot cover

An edge drawn in a **palette** color rather than in ink. There is exactly one:
Figure 9, where each friend is stroked in its own hue and nothing else.
Reflecting there would wreck the palette, and leaving it alone moves which
friend vanishes — measured, on light it is white and silver and the pale mint
and yellow; on dark it is navy:

```
                     light   dark
reitebuch  star       1.53   11.50
           star′      1.12   15.64
patriotic  white      1.04   18.32
           navy      12.08    1.45
```

So: **edges in ink reflect; edges in palette need a halo** — stroked in the
ink's reflected value underneath the palette stroke, which is the same one
transform doing the work a second time. That is the whole of §19.3, and it is a
good deal smaller than §13.3 feared.

### 19.4 The general requirements, which is what Jake actually asked

For this site or any other, a theme needs five things, in this order:

1. **One source of truth for the ground.** `data-theme` on `<html>`, set before
   first paint so nothing flashes. Three states, not two: light, dark, and
   *follow the system* — and the third is the default.
2. **Tokens, not constants, in CSS.** Finish the eight that exist and retire
   the 51 literals.
3. **The same tokens reachable from drawing code.** This is the step that does
   not exist here. Canvas cannot read a CSS variable; something has to hand the
   draw an `ink`/`paper` pair. Either read the computed style once per redraw
   and pass it through the style object, or keep a small theme module the view
   imports.
4. **A rule for the inks, and a separate one for the palettes.** §19.3's
   answer: achromatic ink reflects about mid-luminance, carrying its meaning
   with it; anything with a hue is left alone; and the one place an edge is
   drawn in a palette color gets a halo. The virtue of this is that the
   palettes **never change** — which is §13.3's requirement and Jake's, and
   it removes the §10 dependency that kept this tabled.
5. **A decision about exported artifacts.** Measured: the SVG export writes
   **no background rectangle**, so it is transparent and takes whatever it is
   dropped onto. A dark-mode export viewed on white would show light-on-light
   chrome. Either bake the ground into the export or keep the export
   permanently light — and the second is defensible, since an exported figure
   is for printing.

<sub>[&uarr; contents](#contents)</sub>

### 19.5 Where the switch goes, and the one real dependency

Jake: *"The switch would most likely be in the breadcrumb line."* Agreed — it
belongs in `nav.site`, next to the page links.

**But the nav is copy-pasted into all ten pages.** Measured: ten `.html` files,
ten copies of the same `<nav class="site">`. Adding a control there means
editing ten files and keeping them in step, which is precisely the problem §13
was written to solve and then tabled.

**Settled 2026-12-04**: Jake untabled §13 and the bar is built. The theme
switch is now one edit in `src/site/nav.ts`, not ten in the markup.

### 19.6 As built — 2026-12-04

Jake: *"now do the theme switch."* Steps 1 and 2 of the order below; step 3,
the Figure 9 halo, is the one thing left.

**The switch** is at the far end of the bar — one button cycling
`auto → light → dark`, remembered site-wide under `pentagrid.theme`. It is one
button because §13 was untabled first; in ten copies it would have been ten.

**`boot.js`**, a classic script in every `<head>`. It has to be classic and it
has to be synchronous: a module script is deferred by definition and the page
would flash the wrong ground. It is hand-written plain JS at the root rather
than part of the build, because `dist/` is ES modules. Its rules live in
`site/theme-choice.ts` as well, and `tools/theme.test.mjs` **runs boot.js
against them** over every combination of stored choice and system preference —
so the duplication cannot drift silently.

**The tokens** moved into `site-tokens.css`, imported by `site.css`. That was
not tidiness: `index.html` carries its own `<style>` and never loaded
`site.css`, so without the split the switch would have reached nine pages out
of ten. 59 literal colors became tokens across the two files.

**The canvas** gets `view/theme.ts` — `themeOf`, `isDark`, and `ink()`. The
call sites were wrapped by hand: every hairline, near-black and white backing
box, and nothing else. End to end on a dark document, the edge stroke goes
`#222 → #dddddd` while all five family hues come through untouched.

#### One thing measured and then thrown away

The first `ink()` tried to decide for itself what was an ink, by luma and
chroma. It is in the record because it was **worse than useless**: by those
tests `#ffffff`, `#c0c0c0`, `#003366` and `#fcf084` are all inks, and all four
are friend palette colors that §17.15 says must not move. A palette is an
identity and only the code holding it knows that.

So `ink()` reflects whatever it is handed and **the call site is the
classifier**. The test records the four counter-examples so nobody adds the
heuristic back.

#### Suggested order

1. ~~`boot.js` + `data-theme` + the token blocks.~~ **BUILT.**
2. ~~Tier 2, the canvas chrome constants, through `ink()`.~~ **BUILT** — the
   site is usable in dark mode.
3. **The §19.3 halo for Figure 9.** Still open, and the only thing between
   here and *correct*: with the weave off, each friend is stroked in its own
   palette color, so on dark it is navy that vanishes rather than white.
4. Tier 3, the palettes — **not needed, and that was the finding.** §19.3
   measured it: six near-black inks and a halo cover it. The §10 dependency
   that kept this tabled was real in October and is gone.

<sub>[&uarr; contents](#contents)</sub>

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 17. Linked Penrose tilings — five friends (Jake, 2026-11-28) — PLANNED

The paper §11.16's circular cut lines came from: Ulrich Reitebuch, **"Linked
Penrose Tilings"**, *Bridges 2025*, pp. 263–270.
<https://archive.bridgesmathart.org/2025/bridges2025-263.pdf>

Jake: *"This paper showed how five wieringa roofs can be linked together. It
gave a very good introduction with no-holds-barred math concentrated at the
beginning. The paper used some terminology from Lord's quasicrystals paper that
I never encountered. It called the 3 rhomb groups that I named after their
stellar cousins, star, boat and diamond: starfish, ivy leaf and hex."*

**The three figures are our rhomb groups.** Lord's names and ours are the same
three objects, and this project already draws them:

| Lord / Reitebuch | ours | what it is |
| --- | --- | --- |
| starfish | star | five thick rhombi, a P1 star |
| ivy leaf | boat | three thick and one thin, a P1 boat |
| hexagon | diamond | two thin and one thick, a P1 diamond |

So `for groups` and the starfish / ivy leaf / hexagon tiling are one subject,
and the cut lines are a way of drawing it rather than a new construction.

### 17.1 The five friends are Σγ = 0, 1, 2, 3, 4 — MEASURED

Jake: *"The five tilings were the five combinations generated by the five gamma
values set to zero, one fifth, two fifths, three fifths, and four fifths… By
eyeballing, their method of making the 5 was very complicated, I could not
follow their method, something to do with translating."*

He is right, and it is one line in our terms. The paper gets its five by
shifting the complex parameter, ξ → ξ + n, and then translating the result back
by −n along the real axis — hence the "something to do with translating". The
same family is reached here by

> **γ ↦ γ + (1/5, 1/5, 1/5, 1/5, 1/5)**

which adds exactly 1 to Σγ and leaves the class alone, every friend being
Penrose. Measured on a **generic** Penrose γ (Σγ = 0, nothing singular about
it), ±7 patch:

```
T0: index sums {1,2,3,4}   414 rhombs
T1: index sums {2,3,4,5}   413
T2: index sums {3,4,5,6}   427
T3: index sums {4,5,6,7}   427
T4: index sums {5,6,7,8}   413
T5: index sums {6,7,8,9}   414   ← 465 of 465 vertices shared with T0
```

Three things fall out, and each is the paper's own claim arriving from our side:

- **T5 is T0.** Identical geometry, every index sum five higher — *"The tiling
  T₅ is identical to T₀, and in general Tₙ = Tₙ₊₅."*
- **Each omits one residue mod 5**, which is what the window {k+1 … k+4} says.
- **Neighbors share exactly the middle three levels.** T0 ∩ T1 = 271 vertices at
  index sums {2: 68, 3: 142, 4: 61} and nothing else — *"T₀ does not contain
  vertices with index sum s = 5 and T₁ does not contain vertices with index sum
  s = 1, they only share points with index sums s ∈ {2, 3, 4}."* Non-neighbors
  (T0 ∩ T2) share at {1, 3, 4} instead, and after the reduction to each
  window's middle two — which is the starfish / ivy leaf / hexagon tiling — they
  share **nothing**, which is why only neighboring pairs interlock.

Why Σγ decides it: K_j = ⌈x·v_j + γ_j⌉ and Σv_j = 0, so the index sum is Σγ
plus five fractional parts in (0,1]. The window is (Σγ, Σγ+5), and **Σγ is the
friend index**. Nothing else about γ matters.

### 17.2 The five singular representatives, and the cartwheel problem

The uniform γ = (c,c,c,c,c) at c = k/5 are the symmetric members of each
friend, and **§4.3 already names them**. Its table is the authority:

```
sun    c = 1/5, 4/5      Pe5 at the origin
star   c = 2/5, 3/5      origin in an St5 gap
5-fold c = 0             singular; resolves to the deca under a mirror nudge
```

**The capitals are the convention**, and §4.3 writes it down: *"Alan Schoen
names the tilings the other way round — our sun is his STAR, our star his SUN,
our deca his CARTWHEEL."* CAPITALS are Schoen's names, lower case ours. Jake's
list — *"the singular CARTWHEEL, STAR, SUN, upside down SUN, and upside down
STAR"* — is in Schoen's, and it agrees with §4.3 exactly:

| c | Schoen | ours |
| --- | --- | --- |
| 0 | CARTWHEEL | deca / 5-fold, singular |
| 1/5 | STAR | sun |
| 2/5 | SUN | star |
| 3/5 | SUN upside down | star, reflected |
| 4/5 | STAR upside down | sun, reflected |

Measured, 3/5 and 4/5 are the point reflections of 2/5 and 1/5 — the mirror
`c ↔ 1−c` of §4.3, confirmed on a patch (97% of vertices agree, the rest being
the rim). *An earlier draft of this section said Jake's sun and star were the
other way round from the presets. They are not: he was writing Schoen's, in
capitals, as the convention says.*

**And then the cartwheel, which is the open problem.** Jake: *"My problem is
with the cartwheel. It's a singularity and there are 10 different
configurations (jiggles). They have their own inflation sequence independent of
star and sun alternating."*

This is real, and it caught my own measurements out. c = 0 is γ ≡ 0: **every
phase integral at once**, which is the most singular point there is — the
preset note already says *"all five couples at once, ten hexagons"*. A singular
γ is not a tiling but a limit of them, and which tiling you get depends on the
direction you approach from. Two different perturbations of the same c = 0,
both of size 1e-7:

```
gamma_j = 1e-7 * (j - 2)                → index sums {1,2,3,4}
gamma_j = 1e-7 * cos(2*pi*(2j+d)/10)    → index sums {0,1,2,3,4}      five levels
```

A five-level window is not a Penrose tiling's window at all. So **17.1's
measurement is sound only because it was run on a generic γ**; the c = 0 row of
any table of uniform ones is reporting one jiggle, not the decagon. The other
four are regular (`sun`'s note: *"Regular: no three lines"*) and have no such
ambiguity.

What this means for the family: four of the five friends have a well-defined
symmetric representative and the fifth does not. Jake's ten configurations are
the resolutions of that degeneracy, and his claim that they carry their own
inflation sequence — independent of the sun ↔ star alternation under s ↦ −2s —
is the thing to settle first, because it decides whether "the five friends"
is five tilings or four plus a family.

### 17.2a The pentagon centers are the vertices the construction throws away — MEASURED

The paper's second characterization, paraphrased into house spelling: the edges
of the starfish / ivy leaf / hexagon tiling can also be had by joining the
centers of adjacent pentagons in the corresponding P1 tiling. Jake, 2026-11-28:
*"Do the pentagon centers characterization, see if it's cheaper."*

**It is not cheaper, and at our scale it is not even the same points.** Measured
on a ±8 Penrose patch, 498 rhombs, against `p1Pentagons`:

| | |
| --- | --- |
| 2–3 vertices | 405 |
| 2–3 edges | 519 |
| P1 pentagons | 115 |
| pentagon centers that are 2–3 vertices | **0 of 115** |
| what index the centers sit at | **1 (60) and 4 (55)** |
| pentagon-center distances | φ (138 pairs) and 2 sin 72° = 1.9021 (111) |

So the P1 pentagons sit **exactly on the vertices the construction removes** —
index sums 1 and 4, never 2 or 3. That is a real structural fact and it is what
Figure 6's third panel is showing: the heavy black edges run *between* the
pentagons, each face of the reduced tiling enclosing them. It is the
complement of the vertex set, not the vertex set.

Two further readings were tested and fail at this scale: neighboring centers are
φ apart, not 1, so connecting them does not give unit edges; and the dual
reading fails too — **0 of 138** φ-pairs have their midpoint on a 2–3 edge's
midpoint, so the edges are not those pairs' bisectors either.

The sentence must therefore be about a P1 tiling **one generation finer** than
the one this project draws: ours has pentagons of circumradius 1 (the rhomb
edge) with centers φ apart, and centers 1 apart need circumradius 1/φ.
**§17.2c confirms it from Lord's own text** — his pentagons are the ones his
markings draw inside each rhomb, which are smaller by exactly that factor.

**And on cost, which was the question.** The index filter is two integer sums
per rhomb edge — the whole of `outlineChords`. The pentagon route needs
`findClusters` over the patch (a cluster recognizer that gives up off a Penrose
patch, so it cannot generalize to the other LI classes at all), then
`p1Pentagons`, then a neighbor search over 115 centers, and then a scaling step
to get back to unit edges. Keep the filter.

### 17.2c Lord's own rule is the 2–3 filter — MEASURED

Jake supplied the source: Eric A. Lord, **"Quasicrystals and Penrose
patterns"**, *Current Science* **61**:5, 10 September 1991, pp. 313–319 —
<https://ericlord.neocities.org/ericsfiles/pdfs/49.pdf>. It is where the three
names come from, and it defines the tiling a **third** way, neither by index
sums nor by pentagons:

> *"If all the edges carrying double arrowheads are deleted from a rhomb
> pattern, what remains is an aperiodic tiling pattern formed from a set of
> three different tiles … a starfish consisting of five fat rhombs, an ivy leaf
> consisting of three fat rhombs and a thin rhomb, and a hex consisting of a
> fat rhomb and two thin rhombs."*

This project already draws those arrows, so the claim is directly testable, and
it holds exactly. Measured on a ±8 patch, every rhomb edge classified both ways:

| edge | count | arrow |
| --- | --- | --- |
| 1–2 | 272 | **double** |
| 2–3 | 520 | **single** |
| 3–4 | 264 | **double** |

**1056 of 1056 agree, 0 disagree.** Lord's *"delete the double arrowheads"* and
Reitebuch's *"keep edges between index sums 2 and 3"* and this project's
`outlines` fold at 2, 3 are one operation in three vocabularies. `decor.ts`
already said so in prose — *"the doubles are the 1-2 and 3-4 edges"* — and this
is that sentence measured rather than read.

There is a check anyone can do on the page: switch on the arrows and the
outlines at 2 and 3 together, and the outlines fall exactly on the
single-arrowed edges.

**And it closes §17.2a's open question.** Lord also gives the pentagon version —
*"join the mid-points of every pair of adjacent pentagons; we get a pattern of
starfish, ivy leaves and hexes"* — but his pentagons are the ones his own
markings draw INSIDE the rhombs, by *"golden section of two of the edges of
each rhomb and perpendicular bisection of the other two"*. Those are smaller
than the P1 pentagons this project computes from rhomb groups, by exactly the
factor §17.2a inferred from the measurement. The sentence was never about our
pentagons.

### 17.2b Their algorithm for choosing the five, plainly

Jake: *"I don't understand their algorithm for choosing the five yet."* It is
three sentences once the de Bruijn setup is in place, and §17.1's measurement
says it is the same thing as adding 1/5 to every γ.

**De Bruijn's test.** A point of ℤ⁵ is a vertex of the tiling when two things
hold: its index sum s = Σkⱼ is one of 1, 2, 3, 4, and its image in the
perpendicular plane, v = p − ξ, lands inside the pentagon **V_s** — one of five
nested pentagon windows, which one chosen by s. Index sum picks the window;
the window decides membership.

**Reitebuch's five.** For tiling Tₙ he keeps the same five windows but slides
the index range: s runs over {1+n, 2+n, 3+n, 4+n}, and the window tested is
**V_{s−n}** rather than V_s. Same lattice, same ξ, same five pentagons — only
the pairing between index sum and window is rotated by n. That is all "choosing
the five" is.

**Why it reads as translating.** He then notes the same result comes from
ξ → ξ + n followed by translating the tiling back by −n along the real axis,
and that is the form Jake could not follow. The two are the same operation
written in different places: shifting ξ by an integer shifts every index sum by
n, and the translation puts the picture back where it was.

**And why ours is one line.** Adding 1/5 to every γⱼ adds exactly 1 to Σγ, and
the index window is (Σγ, Σγ+5) — so the index range slides by one and nothing
else moves. Same family, no translation to undo, and §17.1 measured that it
lands on the same five: T₅ = T₀ to the last vertex, neighbors sharing exactly
the middle three levels.

### 17.2d If one fits, any of them fit — MEASURED

Jake, 2026-11-29: *"The four must be suns and stars. And in that crowd you can
place any of the deca rotations. Of course! I just saw why. The crowd has five
fold symmetry, so all the decas are equivalent!"*

That is the cartwheel problem answered for this construction, and all three
premises measure exactly.

**The four are suns and stars**, by §4.3's own table: c = 1/5 and 4/5 are suns,
c = 2/5 and 3/5 are stars, and the mirror c ↔ 1−c pairs them. Only the fifth
slot, c = 0, is the singular one.

**The crowd has the full dihedral symmetry D₅.** On a *disk* of radius 6 — the
patch has to be rotation-invariant or its own rim spoils the test — every
vertex is carried onto a vertex:

| | 72° turn | mirror in the vertical |
| --- | --- | --- |
| sun, c = 1/5 | **142/142 = 100%** | **100%** |
| star, c = 2/5 | **152/152 = 100%** | **100%** |
| star′, c = 3/5 | **152/152 = 100%** | **100%** |
| sun′, c = 4/5 | **141/141 = 100%** | **100%** |
| deca | 106/136 = 78% | 100% |

So the four are fixed by the turn and the deca is not — which is the asymmetry
the argument needs.

**And the deca's resolutions are its rotations.** Cyclically shifting its phase
vector by k is exactly turning it by k·72°:

```
γ shifted by 1  ==  deca turned 72°    100.0%   (against the untouched deca: 78%)
γ shifted by 2  ==  deca turned 144°   100.0%   (88%)
γ shifted by 3  ==  deca turned 216°   100.0%   (88%)
γ shifted by 4  ==  deca turned 288°   100.0%   (78%)
```

Which completes it. Turn the whole assembly by 72°: the four are carried onto
themselves, and the deca is carried onto a different resolution. The assemblies
before and after are congruent, so the choice of resolution is not a choice —
every deca sits in the crowd the same way. The degeneracy that looked like it
would need enumerating is quotiented out by the symmetry of the company it
keeps. Jake's one line for it:

> **"If one fits, any of them fit."**

#### And so the five together have only order-two symmetry

Jake's corollary, 2026-11-29: *"And it means that the five linked tiling
together have only two fold symmetry."* It does, and the two facts are the same
fact seen from either side.

Each friend is distinguishable from the others — its index window says which it
is — so a symmetry of the **assembly** has to carry every member onto itself,
not merely permute them. The symmetry of the whole is therefore the
intersection of the five. Measured, operation by operation, on the same disk:

| | id | 72° | 144° | 180° | 216° | 288° | mirror | mirror+72° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sun, c = 1/5 | 100 | **100** | **100** | 37 | **100** | **100** | **100** | **100** |
| star, c = 2/5 | 100 | **100** | **100** | 61 | **100** | **100** | **100** | **100** |
| deca | 100 | 78 | 88 | 74 | 88 | 78 | **100** | 78 |

The four carry the full **D₅**, ten elements. The deca carries exactly two:
the identity and the mirror. The intersection is **{identity, mirror}** — order
two, and it is a *reflection*, not a half-turn. A half-turn was never on offer:
D₅ contains no 180° rotation, which is why the sun and star fail it too (37%
and 61%).

So a five-fold assembly is impossible, and the obstruction is the one member
that had to be chosen. The 72° turn is still there — it is what makes every
deca equivalent — but it maps an assembly to a **different** congruent
assembly rather than to itself. One sentence covers both: the turn is a
symmetry of the *family* of assemblies and not of any assembly.

#### The count is ten: five up, five upside down — MEASURED

Jake, 2026-11-29: *"I think the decas count out to 5 rotated right side up and
5 upside down. Each one would fit."* Both halves hold.

The orbit is bigger than D₅ because **the singular arrangement is**. At Γ = 0
the grid is five families of lines through the origin, and a family of lines is
unchanged by negating its normal — so the **180° turn is a symmetry of the
arrangement** even though it is not in D₅ (D₅ has no half-turn). Together 72°
and 180° generate 36° steps, so the rotation group is C₁₀ and the whole group
is **D₁₀, order 20**. The deca's stabilizer is order two — the identity and its
mirror — so its orbit is 20/2 = **ten**. Exactly Jake's count, and the two
halves are the two cosets of C₅ in C₁₀: five turned, and those five turned over.

Measured:

```
γ ↦ −γ IS the half-turn                                     100.0%
the turned deca against the five rotations   73.5  94.1  82.4  82.4  94.1 %
```

Never 100 — so the upside-down deca is a genuinely different resolution, not
one of the five in disguise. Five plus five.

**And each one fits.** The interlock against T₁, the sun:

```
deca               shares 76 vertices with the sun   gap +1 × 76
deca upside down   shares 77 vertices with the sun   gap +1 × 77
```

No exceptions either way, which is the same clean +1 the generic friends give
(§17.2e). One from each coset is enough, because within a coset the five are
related by 72° turns and those fix the crowd — so all ten fit.

#### Two decas do not link — MEASURED, and it is why five is five

Jake, 2026-11-29: *"Now forget the other 4. Does a deca and it's upside down
partner link. If they do, the paper is wrong."* They do not, and the way they
fail is the cleanest statement of the whole structure.

Both decas are **T₀**, so both lift with heights s − 0. Measured on the disk:

```
deca vs deca upside down    100 shared positions of 136   height gap  0 × 100
deca vs deca turned 72°     106 shared positions of 136   height gap  0 × 106
```

**Zero, every time.** Not one shared vertex is at a different height. Two roofs
built this way do not thread through each other — they *touch*, at a hundred
points. That is an intersection, not a link.

And the reason is structural rather than incidental. A shared 2D position comes
from the same lattice point, so it carries the same index sum; and two tilings
of the same friend lift by the same offset, so the same index sum is the same
height. **The stagger that makes linking possible IS the friend index.** Two
members of one friend have no stagger at all.

So the paper is right, and more than right: this is why the family is exactly
five and not more. You cannot smuggle in a sixth tiling by choosing a different
resolution of a friend you have already used — it will land on the one you have
got. The ten decas are ten choices for **one** slot, not ten tilings.

**What the ten do not do is give ten congruent assemblies.** The crowd is D₅
and has no half-turn (the table above: 37% and 61% at 180°), so nothing carries
one coset onto the other. The ten resolutions therefore make **two congruence
classes of five**: inside a class the assemblies are the same object seen
turned, between classes they are two different objects. Jake's *"if one fits,
any of them fit"* is exactly right about fitting, and the refinement is that
fitting and being-the-same part company at the half-turn.

### 17.2e The interlock, measured

§17.3 listed this as item 4. It is done, on a generic Penrose γ, ±7 patch.

**Every friend lifts into the same band.** With the paper's heights, s − n:

```
T0 {1,2,3,4}   T1 {1,2,3,4}   T2 {1,2,3,4}   T3 {1,2,3,4}   T4 {1,2,3,4}
```

**At every shared 2D position, neighbors differ by exactly one level, always
the same way round** — which is the whole of why five roofs can occupy one
space:

```
T0 & T1   271 shared   gap +1 × 271
T1 & T2   279 shared   gap +1 × 279
T2 & T3   273 shared   gap +1 × 273
T3 & T4   281 shared   gap +1 × 281
```

Not one exception, which is the paper's *"the heights are always different, and
in each pair always the same tiling has the top vertex."* Non-neighbors have
mixed gaps — T0 & T2 are −3 and +2, T0 & T3 are −2 and +3 — so there is no
consistent top and bottom and no interlock.

**Reduced to each window's middle two levels**, which is the starfish / ivy leaf
/ hexagon tiling, the non-neighbors separate completely:

```
neighbors        T0&T1 142   T1&T2 155   T2&T3 145   T3&T4 154   T0&T4 143
not neighbors    T0&T2   0   T0&T3   0   T1&T3   0   T1&T4   0   T2&T4   0
```

Exactly zero, five times — the paper's Figure 8. And T0 & T4 sharing 143 says
the family is a **cycle**, which it must be, since T₅ = T₀.

What the circular holes do is the part heights cannot: vertices and edges are
already clear, but the rhomb *interiors* still intersect, and cutting the
centers out is what lets the other four tilings' edges pass through. That is the
physical model, and §11.16's cut lines are its drawing.

### 17.2f Deflation permutes the friends by n ↦ −2n (mod 5) — MEASURED

§17.3's second item, and Jake had the shape of it on 2026-11-28: *"They have
their own inflation sequence independent of star and sun alternating."* They do.

Deflation sends γⱼ ↦ −(γ_{j+2} + γ_{j+3}), and every row of that matrix sums to
−2 — so it takes Σγ to −2Σγ. On the LI class, where Σγ is read mod 1, that is
§12's doubling map. On the **friend index**, where Σγ is an integer read mod 5,
it is the same map at a different modulus:

```
 n   Σγ    window      deflates to   Σγ'    window'        n'
 0    0    {1,2,3,4}        →         0     {1,2,3,4}      0
 1    1    {2,3,4,5}        →        −2     {−1,0,1,2}     3
 2    2    {3,4,5,6}        →        −4     {−3,−2,−1,0}   1
 3    3    {4,5,6,7}        →        −6     {−5,−4,−3,−2}  4
 4    4    {5,6,7,8}        →        −8     {−7,−6,−5,−4}  2
```

**n′ = −2n mod 5.** And it reproduces the paper's own table exactly — p. 267:
*"The tiling C₁ is the child of friend tiling T₂, C₂ is the child of friend
tiling T₄, C₃ is the child of friend tiling T₁ and C₄ is the child of friend
tiling T₃"* — which is 2→1, 4→2, 1→3, 3→4. The same permutation, arrived at
from the phase vector rather than from his pentagon windows.

**One map, two moduli.** s ↦ −2s mod 1 is the LI class, the whole subject of the
moiré page; s ↦ −2s mod 5 is the friend index. §12 and §17 are the same
arithmetic read at two scales, which is worth knowing before either page gets
built.

**And the cycle structure is Jake's remark, exactly:**

```
0 → 0                       the cartwheel is a FIXED POINT
1 → 3 → 4 → 2 → 1           the other four, a 4-cycle
```

Reading the 4-cycle through §4.3's names: sun (1) → star′ (3) → sun′ (4) →
star (2) → sun. **Alternating sun and star**, four long — while the deca's slot
maps to itself and never joins in. *"Their own inflation sequence independent of
star and sun alternating"*, measured.

#### The assembly is its own inflation, with period four

Jake, 2026-11-29: *"I just realized that the inflation of this thing is itself.
Decas the only one that doesn't turn upside down. The other 4 turn into each
other."* The first and third are right; the middle one is the other way round,
and the correction is the interesting part.

**Self-similar as a set.** n ↦ −2n is a *bijection* on {0,1,2,3,4}, so deflation
permutes the five friends among themselves and the assembly maps onto an
assembly. No member is fixed except the deca's slot, and yet the whole is
inflation-stable — a stronger property than any single member has.

**Everything turns over, every step.** Deflation is γⱼ ↦ **−**(γ_{j+2} +
γ_{j+3}); that minus is what makes the class map s ↦ −2s rather than 2s, and
geometrically it is a half-turn. So the deca turns upside down too — it is just
the only one you can *see* do it, because it is the only one that stays in its
own slot. For the other four the flip is folded into the change of slot and
hides there. Measured:

```
deflated deca vs deca turned 0/72/144/216/288    73.5  94.1  82.4  82.4  94.1 %
deflated deca vs FLIPPED deca                         100.0 %
```

**The orbit, and the period.** Deflating repeatedly:

```
0×  γ = 0,1,−1,−1,1      deca
1×      2,0,−1,−1,0      FLIPPED deca
2×      2,1,−2,−2,1      deca
3×      4,1,−3,−3,1      FLIPPED deca
4×      6,2,−5,−5,2      deca          ← and the numerators are Fibonacci
```

The deca blinks with **period 2**. The four run their 4-cycle:

```
0×   0.2  0.4  0.6  0.8
1×   0.6  0.2  0.8  0.4
2×   0.8  0.6  0.4  0.2     each has become its own upside-down partner
3×   0.4  0.8  0.2  0.6
4×   0.2  0.4  0.6  0.8     home
```

So the **assembly's period is four**, lcm(2, 4), and the halfway house at two
steps is its own object: the deca right side up and all four swapped with their
partners. Jake: *"Yes it does. and fits of course. Make for an interesting
transition."* It does fit — §17.2d measured that the flipped deca interlocks
with the sun at a clean +1 × 77 — so every step of the orbit is a legal
assembly, and the transition runs through four of them before closing.

That is the demonstration §17.3 item 4 wants: deflate and watch the deca flip
on every beat while the four turn into each other, the whole figure coming home
on the fourth. A finite orbit that closes, which is something the moiré page
can never show.

### 17.2g The roads: one grade, and every face a triacontahedron face — MEASURED

Jake, 2026-11-29: *"What's the road grade on these paths. Can they be
smoothed"* and then *"These edges behave like triacontahedra edges."* They do
not merely behave like them.

**One grade, everywhere.** Every 2–3 edge rises exactly one level over a run of
exactly one, so:

```
grade 0.500000 × 519 edges   =  26.565°   sloped length 1.118034 = √5/2
```

Not one exception. And it is not a property of the 2–3 selection at all —
checked across **every** edge of the roof, 1–2 and 3–4 included, all **2360**
come out at 0.500000. The five lifted generators each carry z = RISE = 0.5, so
every edge in every direction rises half a level per unit run. The cut paths
inherit it.

**The network is bipartite by level.** All 519 edges join a 2 to a 3; there is
no 2–2 or 3–3. So traversing any path you alternate up and down at a constant
±26.565° — a corrugation, not a landscape. Every level-2 junction has all its
roads rising away from it; every level-3 junction has all of them falling.

**And the faces are golden rhombi — RT faces:**

```
the five lifted generators    |g| = 1.118034 = √5/2 each, every one with z = 0.5
angle between them            |Δ|=1 → 63.4349°      |Δ|=2 → 116.5651°
the golden rhombus            acute  63.4349°       obtuse 116.5651°
face diagonals                1.902113 / 1.175571 = 1.618034 = φ, BOTH shapes
```

So both tile shapes lift to the **same** golden rhombus — the thick presenting
its acute corner to the plane, the thin its obtuse — and a golden rhombus is
exactly a face of the rhombic triacontahedron. Every tile up there is an RT
face, which is why `wieringa_roof_triacontahedra` found face normals meeting at
RT centers.

The deeper statement is zonohedral. Every edge of the roof is one of **five
vectors of equal length**, and that is the defining property of a zonohedron's
edge set. The RT is the zonohedron on **six** equal generators, the icosahedral
axes; the Wieringa roof is the five-generator member of the same family. Same
construction, one generator short — which is the honest form of Jake's
observation.

**Where the analogy stops**, and it is worth knowing before leaning on it: an
RT's edge graph is bipartite between 3-valent and 5-valent vertices. Ours is
bipartite by *level*, not by valence — degrees 1, 2, 3 and 5 all occur at both
heights:

```
level 2:   deg 2 × 116    deg 3 × 80    deg 5 × 29
level 3:   deg 2 × 140    deg 3 × 69    deg 5 × 26
```

So the RT likeness lives in the edges and the faces, not in the cut network's
vertex figure. §11.16's triangles and pentagons come from the degrees, and
those mix freely across the two heights.

#### Smoothing, three ways

Jake: *"Can they be smoothed"*. In increasing effort:

1. **Leave it faceted.** It is a polyhedral roof and every fold is a real rhomb
   edge. The kinks are honest.
2. **A cubic height profile along each band.** Run the height 2 → 3 with zero
   slope at both ends instead of linearly: the joint polygons sit horizontal,
   the bands become S-ramps, every kink goes. One line in the ribbon's height
   function, no new geometry. The cost is the steepest point — a smoothstep's
   maximum slope is 1.5× its average, so mid-band reaches 0.75, about 36.9°.
3. **Dome the junctions.** Keep the straights honest and round only the joints,
   which is where the kink actually is: a level-2 polygon sits in a bowl, a
   level-3 one caps a dome. More work, better-looking, and the one to reach for
   if the cubic comes out too wavy.

Build the faceted version first. It is free, and the corrugation has to be on
screen before anyone can judge whether it wants softening.

### 17.3 What a sub-project would build

Jake, 2026-11-29: *"I want to see this leaky roof in 3d. It's like there are 5
worlds intertwined. Center alone would make a great game board. And the
inflation rules!"*

That is the page, and most of the arithmetic behind it is now measured rather
than planned. In the order the work wants doing:

1. **The five roofs in 3D — the page.** three.js is already vendored
   (`vendor/three.module.js`, `OrbitControls.js`), §8.5 settled it as the
   renderer, and **`src/view/zono3d.ts` is the working template**: a whole 3D
   page in 338 lines — Scene, OrbitControls, a hand-built `BufferGeometry`,
   `MeshStandardMaterial`. Copy that shape. `geometry/roof.ts` already lifts by
   `RISE · vertexIndex`. What is new is five at once, each lifted by **s − n**
   so they share one band (§17.2e), each reduced to its window's middle two
   levels, each cut with §11.16's holes so the others' edges can pass. Five
   colors, already sampled (§11.16).

   **How the bands get off the plane**, in two stages:

   - **Ruled ribbons, first.** Every band runs from a level-2 vertex to a
     level-3 one (§17.2g: all 519, no exceptions), so lift *linearly along* the
     band: the two joint polygons lie flat at their own heights and the strip
     between is ruled. One quad strip per band, two triangles per flattened arc
     segment. No clipping, no CSG, no new mathematics. The only error is that
     the band ignores the rhomb fold across its own **width**, and the band is
     0.12 wide against an edge of 1.
   - **Exact, per rhomb, when it is wanted.** The lift is affine on each rhomb
     and `roof.ts` already has `liftLocal(pg, r, a, b)` and `flatLocal`. So:
     flatten the arcs to a polygon, clip it to the rhombs it crosses, push each
     piece through that rhomb's local coordinates, lift. The only new code is
     polygon clipping.

   **Do not thicken, at least not first.** Render double-sided; the picture
   reads correctly and the interleaving is what there is to see. A real slab
   means offsetting along the face normal (`faceNormal` exists) and stitching a
   rim, which doubles the triangles and adds a seam problem at every joint.
   §17.2g says what the slab would be made of if it ever gets built: golden
   rhombi throughout, RT faces.
2. **The center alone.** Jake: *"Center alone would make a great game board."*
   The symmetric assembly around the origin is a bounded, five-colored,
   five-fold-ish figure with a mirror (§17.2d: order two, a reflection) — and
   the deca slot has ten legal pieces that all fit, which is a game's worth of
   structure sitting there already. Worth cutting out as its own small page
   before the infinite version.
3. **One reticulum, and one integer.** Jake: *"We have to juggle 5
   reticulums… How to organize the friends with so many Ts"*. Neither problem
   is real. The five friends are γ + k/5 in every component, so **one phase
   vector determines all five** and the friend index is an offset, not a free
   parameter. The only extra freedom in the assembly is which of the ten decas
   fills slot 0 — one discrete pick, not a sixth reticulum.

   And everything else hangs off the one integer **n**:

   | n | 0 | 1 | 2 | 3 | 4 |
   | --- | --- | --- | --- | --- | --- |
   | c = n/5 | 0 | 1/5 | 2/5 | 3/5 | 4/5 |
   | window | 1..4 | 2..5 | 3..6 | 4..7 | 5..8 |
   | lifted | 1..4 — **always**, by s − n |
   | drawn | s ∈ {n+2, n+3} |
   | color | green | indigo | blue | mint | yellow |
   | ours | deca | sun | star | star′ | sun′ |
   | Schoen | CARTWHEEL | STAR | SUN | SUN↕ | STAR↕ |

   Three things that kill the bookkeeping: one γ rather than five; **no C and
   P** — the paper needs children and parents as separate families because it
   builds them separately, while here deflation is n ↦ −2n mod 5 (§17.2f), so
   the child of friend n is simply friend −2n and a second alphabet buys
   nothing; and **heights always 1..4**, so "level 2" never needs qualifying by
   which friend it is in. The whole model is

   ```ts
   const friends = (gamma) => [0, 1, 2, 3, 4].map((n) => ({
       n, gamma: gamma.map((g) => g + n / 5), color: CUT_COLORS[n],
   }));
   ```

   plus the deca pick.
4. **The inflation rules on the page.** §17.2f is the arithmetic; what it wants
   is to be *seen* — deflate and watch the cartwheel sit still while the four
   suns and stars rotate around it in their 4-cycle. That is a better
   demonstration of s ↦ −2s than the moiré page can give, because here the
   orbit is finite and closes.
5. **Five Wieringa roofs, for wieringa-roof.** The heights come from the same
   index sums, so the friend index decides which tiling is on top at a shared
   vertex — and §17.2e measured that the winner is always the same one within a
   neighboring pair. That is the fact a physical model needs.

### 17.7 Figures 7 to 10: the weave, and what it takes (Jake, 2026-11-30)

Jake: *"Examine Reitebuch's figure 7… figure 8 shows all the combinations of
two. The main problem with figure 8 is that all the pieces of the paths have
height. Some parts cover (opaquely or transparently) the other colors parts.
figure 9 shows all the cuts of all five parts. The amazing thing is that there
are never more than two pieces to consider for every crossing. Figure 10 is a
final realization I would like to imitate."*

#### The rule is one sentence, and it is in the paper

Figure 9's text gives the whole over-and-under law:

> *"At all edge crossings for all pairs of tilings, the information about which
> edge is on top is induced by **linear interpolation of vertex heights along
> the edges**."*

Every 2–3 edge runs from a level-2 vertex to a level-3 one (§17.2g: 519 of 519,
no exceptions), so its height is a straight ramp from 2 to 3. At a crossing,
interpolate each edge's height at the crossing point and the larger wins. That
is the same ruled-ribbon lift §17.3 proposes for the 3D page — the 2D weave and
the 3D roof are one computation, read two ways.

#### Never more than two — MEASURED

Jake's *"amazing thing"*, and it is the fact the whole renderer rests on.
Measured on the five friends of a generic Penrose γ, all pairwise crossings of
their 2–3 edges inside r < 5:

```
edges per friend          519  524  533  534  528
crossings found           319
friends meeting at one    {2: 319}
```

**Every crossing is a two-friend crossing. Not one has three.** So the
over/under relation is decided pairwise everywhere, there is no three-way
ambiguity, and no A-over-B-over-C-over-A cycle can exist. A five-color weave
is therefore the pairwise rule applied everywhere rather than a harder problem
— which is exactly why the paper can build it out of paper.

It also explains Jake's complaint about Figure 8: *"all the pieces of the paths
have height. Some parts cover… the other colors parts."* Drawn without the
rule, each band is simply painted over whatever came before; with it, each
crossing is resolved on its own and the result reads as a weave.

#### What we already have

| | |
| --- | --- |
| the five friends | §17.1 — γ + k/5 in every component, one phase vector |
| each reduced to 2–3 | §11.13's outline fold |
| the bands | §11.16's circular cut lines, already general in the class |
| the five colors | §11.16, sampled from Figure 7 itself |
| the heights | `roof.ts`, `RISE · vertexIndex`, lifted by s − n |

So **Figure 7 is already reachable**: five tilings, one per friend, each with
its cut lines in its own color. What is missing for 8, 9 and 10 is drawing
more than one at a time, and the weave.

#### The staging

1. ~~**Figure 9 first, not Figure 8.**~~ **BUILT 2026-11-30.** The `outlines`
   fold carries `all five friends`: a `penrose-friends` layer that collects
   γ + k/5 for k = 0…4, reduces each by **its own** index window, and strokes
   every one's cut lines in its own color. No over/under — outlines alone, so
   nothing can hide anything, which is what Figure 9 is.

   Three things it settled in passing. The friends are in register **by
   construction** — same directions, same coordinates, only the phases moved —
   so unlike the generation-above figures there is no scaling or translation to
   get wrong. Each friend needs its own index range, because the window slides
   with Σγ and taking this tiling's would draw one tiling five times; the test
   checks the five arc counts differ for exactly that reason. And the switch
   reuses the fold it sits in: the same index checkboxes decide what each
   friend keeps, and the same width shapes every band, so `2, 3, cut` gives the
   paper's figure and any other pair gives the generalization §17.5 is about.

   Measured on a generic Penrose γ: five colors, 5002 arcs, one `<path>` per
   friend.

   **Five switches, not one.** Jake, 2026-11-30: *"make the 5 friends into 5
   off on buttons with their name."* So the line reads

   ```
   friends  ☐ deca  ☐ sun  ☐ star  ☐ star′  ☐ sun′
   ```

   with §4.3's names, each box carrying its friend's color as a swatch so a
   name and a curve on screen can be matched without a legend. The fold's
   summary lists whichever are on.

   That also **hands over Figure 8**, or most of it: his ten pictures are the
   ten pairs, and a pair is two of these switched on. What those still want is
   the over/under — the next item, and the only thing between here and Figure
   10.
2. ~~**The crossing machinery**~~ **BUILT 2026-11-30**, and it came out far
   smaller than this item expected — because measuring it first turned up a
   theorem. `weave`, at the end of the friends line, fills every band in its
   friend's color, outlines it dark, and settles the crossings.
3. ~~**Figure 10**~~ **BUILT 2026-11-30**, in the same stroke: all five on
   with `weave` is Figure 10, and two on is one of Figure 8's links.

#### The crossings were the wrong unit — CORRECTED 2026-12-01

Everything in the next three subsections is true and none of it governs the
picture. Jake, on the first woven build: *"Looking at combinations with two
friends. Many do not show weaving. Shouldn't they all. Also yellow combination
alone looks wrong… In deca sun star above, there a three levels in one spot.
should that happen?"* All three complaints are one mistake.

**The crossings of the edge graphs are a measure-zero set.** The figure is
made of **bands** — the paper left between two cut arcs — and bands overlap
over AREAS. Sampling the material on a patch:

```
pair    overlap samples    first friend on top
0-1          4586                87.8%        ← gap 1
0-2          3678                41.8%        ← gap 2
0-4          4306                19.0%
1-2          4816                90.0%
2-4          3159                29.5%        …all ten alike
three friends' material overlapping: 2087 samples
```

**Every one of the ten pairs overlaps, and every one is mixed.** Which is what
Reitebuch says in the text (p. 268), and what his Figure 8 shows when you
enlarge it:

<!-- sic -->
> *"For each pair of tilings with neighboring shifts n and n+1, where they
> have common vertices, the heights are always different, and in each pair
> always the same tiling has the top vertex… **Some of the vertices of the
> tiling on top, which are not contained in the neighboring tiling, are below
> edges of the bottom tiling and vice versa, so the edge graphs of neighboring
> tilings are linked into each other.**… For each of the five pairs… with not
> neighboring shifts, there are no common vertices… **Also here, the edge
> graphs of all pairs of tilings are linked into each other.**"*

The 88/12 split on a gap-1 pair is that sentence exactly: mostly one on top,
at the shared vertices, with the minority where the top tiling's own vertices
duck under the other's edges. **That minority is the link.** Checked against
our own friends: gap-1 pairs share ~89 vertices with the levels always
differing (0 of 89 the same), gap-2 pairs share none — so the indexing matches
the paper's shifts n and n+1.

And the triples: the paper's *"not more than two tilings have a vertex at the
same 2D position"* is about sharing a **vertex**, not about overlapping
material. Three friends' bands do overlap, over about a twentieth of the
overlap area. Jake's three levels in one spot are real and correct.

#### What it does — the height sweep

Height is a plain number at every point of the figure: a band ramps from the 2
at one end of its chord to the 3 at the other, and a joint k-gon sits at one
vertex and so is all at that vertex's own level. Whoever is higher at a point
is on top there. Which makes the whole thing **a painter's sweep and nothing
else** — no pairs, no crossings, no cycle to break.

So: sweep h from 2 to 3 in `WEAVE_SLABS` = 24 steps; in each slab draw, for
every friend, the slice of each band between two lines perpendicular to its
chord, plus the level-2 joints in the first slab and the level-3 joints in the
last. `bandSlice()` solves for where those lines cross each arc — `cos(θ − φ) =
d/R` — so the arcs stay arcs rather than becoming polylines. Fill and outline
per slice, and only the arcs are stroked: a slab boundary is where the sweep
cut the band, not where the material ends, and stroking it rungs the figure
like a ladder.

Verified against a rasterization of the output: **5050 overlap samples across
three friends, including 172 triple overlaps, 0 disagreements** with the height
rule. For a pair, 1195 samples, 0 disagreements.

Two details that cost a debugging pass each. An arc does **not** span its
chord from 0 to 1 — it is trimmed where the neighbor's circle cuts in, so it
starts past one vertex and overshoots the other; clamping slices to t ∈ [0,1]
instead of to the arc's own range put white spikes at every junction. And two
slices of one band abut along a cut that is not an edge of anything, which
antialiases into a hairline; `WEAVE_SEAM` overlaps them by 0.4% of an edge.

The cost is each band drawn 24 times: about 60 ms a redraw with all five woven,
and an SVG export of ~10 MB. A single friend skips the sweep entirely, since
it has nothing to be above or below. Slicing only the contested stretches of
each band would bring both back down and is the obvious next optimization.

#### What the crossings do say — MEASURED, and NOT the rendering rule

Written to be implemented, the machinery was going to split every band at its
crossings. Walking the crossings first instead — all ten pairs, every crossing,
on the Penrose class and off it at 1/4 — found three facts that made the
splitting unnecessary and one of this section's own predictions wrong:

```
pair   crossings   verdict                     heights
0-1        0       neighbors never cross        —
1-2        0       neighbors never cross        —
2-3        0       neighbors never cross        —
3-4        0       neighbors never cross        —
0-4        0       neighbors never cross        —
0-2      212       2 over 0, all 212            2.3820 / 2.6180
1-3      209       3 over 1, all 209            2.3820 / 2.6180
2-4      211       4 over 2, all 211            2.3820 / 2.6180
0-3      214       0 over 3, all 214            2.6180 / 2.3820
1-4      233       1 over 4, all 233            2.6180 / 2.3820
```

1. **Neighbors never cross.** The five pairs {k, k+1} — 0-4 included — have no
   crossing anywhere. Their cut lines run alongside each other, which is the
   same *"neighbors share gap +1"* the index windows showed (§17.2e).
2. **Every other pair crosses, and one friend takes every crossing of it.**
   For {k, k+2} it is k+2, at all 212 or 209 or 233 of them. Not a majority —
   all of them, so the verdict is a property of the pair and not of the place.
3. **A crossing always cuts both edges in the golden ratio.** The interpolated
   heights are 2 + φ⁻² = 2.3820 and 2 + φ⁻¹ = 2.6180 and nothing else, in the
   whole patch, both classes. That is *why* fact 2 is exact rather than
   statistical: there is only one crossing to have, repeated.

And the shape of it: the over relation at the crossings is the 5-cycle
0 → 2 → 4 → 1 → 3 → 0, so even there no painting order satisfies every pair.

**But a weave built on these verdicts alone has no weave in it.** Eight of the
ten pairs got nothing — the five gap-1 pairs because they never cross, and
three of the gap-2 pairs because the verdict was already the painting order —
and the remaining two came out as one strand buried under the other, which is
what made yellow look chewed up. The crossing point is one point of an overlap
region whose verdict is mixed; taking it for the whole region is the error.
What survives is a fact about the edge graphs, and it is a real one. It is
kept as a test, labeled as not being the rendering rule.

#### The roundabouts, twice (and they survived the rewrite)

Jake, 2026-11-30, on the first woven build: *"fix those problems in the
roundabouts. blank or mismatching space."* Both were the joint k-gons, and
both were the friends layer forgetting that a band and the joint closing it are
**one region**, not two:

- **blank** — the fill walked `bands` only, so every junction came out as the
  empty triangle or pentagon §11.16's joint rule exists to close. `drawCuts`
  had always put the k-gons in the same nonzero path as the bands; the friends
  layer never did.
- **mismatching** — a lift clipped to the under friend's **bands**, so the
  repaint stopped dead at each of its joints and the under friend's color stood
  in a wedge inside the over friend's own band. The clip has to be the under
  friend's whole figure, joints included.

A third, found while fixing those and before it could be seen: the weave is
**opaque**, not `tileStyle.opacity`. A lift repaints the over friend where it
has already been painted once, so at any alpha below 1 the overlap would come
out three layers deep and a shade off the same band elsewhere — and
transparency defeats a weave anyway, which is the other half of Jake's
complaint about Figure 8: *"Some parts cover (opaquely or transparently) the
other colors parts."* The opacity control still governs everything else.

Both outlived the lift they were found in: the sweep fills bands and joints
in one nonzero path per slab, and `jointVerts` is what tells it which end of
the sweep each k-gon belongs at. (`cuts.near()`, added for the lift's
per-crossing path, went with it.)

#### Which lift

All five are lifted by s − n so they share levels 1..4 (§17.2e), and the drawn
levels are 2 and 3 for every friend — so all five bands occupy the **same**
height band and genuinely interleave rather than stack. That is what makes it
a weave and not five sheets, and it is what makes two friends' heights
comparable at a crossing at all.

### 17.8 A friend switch names a FIGURE, not an offset — MEASURED (Jake, 2026-12-01)

Jake, on the first five-friend build: *"Your c = 0 (deca?) is drawn
incorrectly."* It was drawn correctly and **labeled** wrongly, and the
distinction is the whole of this section.

#### The rule

A friend's figure is fixed by its index-sum **window** — window {n+1…n+4} is
figure n, with the deca at 0 — exactly as §17.1's table has it. The window
slides with the **whole part** of Σγ. Measured, four sums, every offset:

```
Σγ =  0    c0→deca   c1→sun    c2→star   c3→star′  c4→sun′
Σγ =  1    c0→sun    c1→star   c2→star′  c3→sun′   c4→deca
Σγ =  2    c0→star   c1→star′  c2→sun′   c3→deca   c4→sun
Σγ = -1    c0→sun′   c1→deca   c2→sun    c3→star   c4→star′
```

> **figure n = (c + Σγ) mod 5**, where c is the friend's offset, γ + c/5.

All of these are Penrose. The LI class is Σγ **mod 1**, so the integer part
changes nothing about the tiling's class and everything about where the window
sits — it is §17.6's **translation** progression, the 5-cycle, surfacing in the
labels. `reduce()` does not interfere: it subtracts a whole number from every
γⱼ at once, moving the window by 5 and the name by 0.

So a name pinned to an offset is right at Σγ = 0 and wrong at every other sum.
Jake was on a Σγ = 1 view, where the deca had moved to c = 4 and our `deca`
switch was drawing the sun. His reading of the five panels was exact:

```
color        green   indigo   blue     mint     yellow
we drew      sun     star     star′    sun′     deca   ← "interesting"
we labeled   deca    sun      star     star′    sun′
```

#### What was built

`friendCuts()` reads the window off the anchor friend, `n = (lo − 1) mod 5`,
and a switch for figure *n* builds the offset `(n − anchor) mod 5`. Each built
friend is then named off **its own** window rather than off the switch, so the
color follows the figure even if the one-per-offset progression ever failed.

The invariant, and the test: **γ + 1/5 in every component re-indexes the same
five tilings** — γ′ + c/5 = γ + (c+1)/5 — and raises Σγ by one. So every
figure keeps its identity and changes its offset, and a switch that names the
figure must draw the *identical* path before and after. It does; pinned to the
offset it draws its neighbor, which the test checks by reverting the mapping.

#### The colors, from Figure 7

Jake's reading of the paper's five panels, rotation corrected — his anchors:
*"my star and sun look like they are sitting on their bases. The diagrams sun
and star look like they're pointing to the right."*

| figure | deca | sun | star | star′ | sun′ |
| --- | --- | --- | --- | --- | --- |
| n | 0 | 1 | 2 | 3 | 4 |
| color | indigo | blue | mint | yellow | green |

`FRIEND_COLORS` is indexed by **figure**, not by offset. Which is also why the
paper's panels look rotated against ours: Reitebuch's five are *his* offsets at
a γ whose sum is ≡ 4 (mod 5) relative to ours, his colors pinned to his index
as ours were to ours. Keying both to the figure is what makes the two agree at
any γ.

#### The deca has to be jiggled — BUILT 2026-12-01

Jake, on the relabeled build: *"Your deca still doesn't look like a valid
tiling."* It wasn't one.

At a **uniform** γ exactly one friend has every phase on an integer, and by
§17.2 that one is the deca. There all five line families run through the
origin, and the decagon's ten rhombi land on the single point f(K) rather than
tiling it. Measured at γ = 0, the c = 0 friend:

```
130 tiles, 27 stacked positions   {2: 2, 3: 24, 10: 1}
the ten-deep one is the origin; its levels are 0,1,2,1 — below the window
```

So the center was drawn as a decagonal hole: the nearest material to the
origin sat **1.48 units** away. The other four friends are regular, at every
uniform γ — it is only ever the deca.

The resolution was already in the repo, as the `deca` preset's own note:
*"what Γ = 0 RESOLVES INTO under a mirror-symmetric nudge, γ1 = γ4 and
γ2 = γ3 with the total at zero"* — one Pe3 flanked by two Pe1, 5 thick + 5
thin, which is exactly what the 5-fold singularity holds. Jake: *"You have to
jiggle the grid stategically. Look at the reticulum preset."*

```
preset  (0, +1, −1, −1, +1) / 1000       130 tiles, 0 stacked
built   (−1, +1, 0, +1, −1) / 1000       the same, turned 144°
```

Mirror-symmetric for the figure it picks, and **summing to zero** for a second
reason that matters here: Σγ does not move, so neither does the index window,
and §17.8's naming survives the fix. A guard-style nudge would offset every
family differently and slide both.

**Which of the ten it picks is set by where the mirror axis sits** — and
cycling the vector by m turns the figure **m × 72° counterclockwise**,
measured exactly, every tile, for all four m. The preset's vector is mirror-
symmetric about family 0 and comes out pointing up; Figure 7's deca points
right. Jake, 2026-12-01: *"you should find a decagon that is 144 degrees
counterclockwise to the one you rendered… move it 36 * 4 steps and they
match."* So what is built is the preset **cycled by two**.

Turning it is safe: at a uniform γ the other four friends are five-fold
symmetric, so a 72° rotation leaves them exactly where they were and nothing
goes out of register with the weave — and a uniform γ is the only way a friend
is singular in the first place.

**Detected by the phases, not by the result.** The first version asked whether
the tiles came back stacked, and that misses the case Jake was actually
looking at: with γ's own **guard** on, the base has already been nudged a
thirty-thousandth off the integers, so the grid is technically regular and
nothing stacks — while the deca still comes out wrong, because the guard's
nudge is asymmetric and resolves the decagon into a figure whose center
vertices fall outside the 2–3 window. Measured, γ = 0 with the guard on:

```
guard off   axis 54°   nearest material 0.59      ← the jiggle fires
guard on    axis 90°   nearest material 1.48      ← it never fired
```

Jake, on the build that was supposed to have turned it: *"the first one is
what I currently see, the third one is what I want to see."* So the test is
now on the phases — every one within a hundredth of a whole number is the
deca — and that friend is **snapped to the singularity and resolved from
there**, which overrides whatever the guard did and gives the same figure
every time. Checked across γ = 0, 0.2, 0.4, 0.6, 0.8 uniform with the guard
both ways: axis 54° in all ten, nearest material 0.59.

The base tiling is untouched; this is the friends layer's own resolution.

#### Choosing the orientation — BUILT 2026-12-02

*"You sent me five orientations. I would like to be able to choose one. I
would like the default to be the pointing up (or right if axis) one. It may
actually make you life easier."*

And then, settling it: *"two cycles, the first up and down, the second fifths
(0-5). two buttons. starts at up and 0. This is the way we've always oriented
pieces in penrose mosaic."* Plus, correcting the tie-break: *"Never mind,
choose counterclockwise."*

The two cycles are **exactly the two turns the orbit has**, which is why the
convention fits the object: the fifth is m × 72° counterclockwise (cycling the
vector), and up/down is the remaining 180° (negating it). Ten settings, ten
configurations — nothing redundant and nothing unreachable. Measured through
the view: all ten draw, all ten are distinct, none leaves a hole.

Two `line-pick` buttons on the friends line, after `weave` — `up`/`down` and
`0`…`4`, each click advancing its own cycle. `decaFifth` is read mod 5, so a
link carrying anything out of range still draws.

**The default moved**, deliberately and on Jake's say-so: it is now **up, 0**,
the preset's own vector unturned. That is *not* the one that matches
Reitebuch's Figure 7 — that is **up, 2**, which is what shipped between
2026-12-01 and this change. Both are one button away.

Jake's note on the terminology, recorded because it will come up again: *"if
we happend to have vertical axis symmetry off, up will be right"* — the names
are about the convention the page is drawn under, not about screen pixels.

#### Ten configurations, five axes — CORRECTED 2026-12-02

This section first said *"only five orientations exist"*, which was wrong, and
it contradicted §17.2d's own D₁₀ orbit of **ten**. Jake caught it: *"You keep
saying there are 5 decagons… An inflation deflation turns the configuration
upside down… meaning that its current config is not 0, 72, 144, 216, 288 but
180 + 0, 180 + 72, etc. So there are technically 10."*

He is right, and the error was mine in kind: I measured the **mirror axis**,
which is a line and so lives mod 180°, and then reported it as if it were the
orientation. A figure and its half-turn share an axis and are not the same
figure. Measured, the decagon core alone — exactly 10 rhombi each:

```
all ten decagons distinct          0 duplicates among the 45 pairs
−cycle m  =  +cycle m turned 180°  exact, 0.000000, for all five m
```

So the ten turns are the ten multiples of 36°:

```
+ family   0°   72°  144°  216°  288°
− family 180°  252°  324°   36°  108°
```

What survives is the statement about **axes**: there are five of them, at the
odd multiples of 18°, each carrying two configurations end for end. The reason
is still upstream — `makeDirections` puts the grid directions at 90°, 162°,
234°, 306°, 18°, and the resolved deca's mirror axis always lies along one. So
**a horizontal axis is still not reachable**; the paper's figures point right
because its construction starts at 0°.

And the parenthetical disagreement is not one: *"I say it rotates 180°, you
say it flips horizontally."* For a figure that already has a mirror axis these
are the **same operation** — reflecting across the perpendicular is the
half-turn composed with the symmetry the figure already has. Both descriptions
name the same five pairs.

#### Deflation turns the deca over — MEASURED, and it closes the count

Jake's reason for raising it: *"An inflation deflation turns the configuration
upside down."* Run properly, he is right, exactly:

```
start    d1     d2     d3     d4
+c0  -> −c0 -> +c0 -> −c0 -> +c0     and the same from all ten starts: every
+c1  -> −c1 -> +c1 -> −c1 -> +c1     deca alternates between its two ends,
+c2  -> −c2 -> +c2 -> −c2 -> +c2     period two, the AXIS unmoved and only
 …                                   the end flipping. Inflation does the
−c4  -> +c4 -> −c4 -> +c4 -> −c4     same.
```

Which closes the argument for **ten** rather than five from the other side.
§17.2f has deflation permuting the friends by n ↦ −2n, which fixes the deca —
so it stays a deca, and the half-turn is the only thing left for deflation to
do to it. Were there only five configurations, deflation would have to be the
identity on the deca; instead it is an involution with **no fixed point** among
the ten. The half-turn is a real move in the D₁₀ orbit, which is Jake's point.

#### Three ways the measurement went wrong first

Kept because each would cost the same hour again:

1. **`x0, y0` on a rhomb is not its centroid.** It is the logical position —
   which is exactly why `crowd` uses it to detect stacked tiles, since it
   *collapses* at a singularity. Clustering on it put all ten of the decagon's
   rhombi within 0.002 of each other and made every configuration look alike.
   The geometry is the mean of `vertices`.
2. **Allowing a cyclic shift of the ring order makes all ten match.** The shift
   *is* the 36° turn being measured; a rotation-invariant signature answers a
   different question.
3. **Index-wise pairing of angle-sorted lists misaligns** whenever a
   configuration straddles 0°/360° — one start in ten came back unmatched for
   that reason alone. A nearest-neighbor bijection fixes it.

The signature that works: the ten tiles within 1.7 of the deca's center, keyed
on **their own mean**, as (angle, radius, thick). Five thick in every one, and
all ten distinct.

### 17.9 Hill and dale: the paper's height runs the other way (Jake, 2026-12-02) — BUILT 2026-12-03

Jake, having checked the weave: *"I checked many of the combinations, and they
are logically correct. Hooray! But I see that the paper is following a
different hill and dale convention. Apparently the height they define is the
opposite of ours. Effectively index 1 2 3 4 instead of 4 3 2 1. I'm not sure
why. There should be a checkbox to do that."*

#### What actually differs — one bit, and only one

Both constructions keep the two middle levels of a 1…4 window, and both settle
a crossing by interpolating vertex heights along the edges. The only
difference is **which of the two kept levels counts as up**: their s is our
5 − s.

And the keep-set is **symmetric** under that map — {2, 3} → {3, 2} — so
nothing geometric moves:

| | under s → 5 − s |
| --- | --- |
| chords, bands, joints | identical |
| the index window 1…4 | maps to itself |
| the figure's name, n = (lo − 1) mod 5 | unchanged |
| Figure 7's colors | unchanged |
| Figure 9 (weave off) | indistinguishable |
| **every crossing's verdict** | **flips** |

So it is not a different tiling or a different figure. It is the same weave
**seen from underneath** — literally what you get by turning the paper model
over. For a pair it gives the other of the two links; for all five, §17.7's
cyclic over-relation 0 → 2 → 4 → 1 → 3 → 0 runs backwards.

#### Why they might define it the other way

Not a mistake on either side — the Wieringa roof has **two** lifts and both
are honest. Ours is s ↦ RISE · s (§17.2g, measured: every edge grade 0.5);
negate it and you get the mirror roof, the dale to our hill, with exactly the
same faces. The index itself also flips with the de Bruijn convention: Kⱼ(x) =
⌈x·vⱼ + γⱼ⌉ against ⌊·⌋, or γ against −γ, either of which sends s to a
reflected s. So "which is right" is not a question with an answer, which is
precisely why Jake is right that it wants a **checkbox** rather than a fix.

#### What it would take

In the **weave**, almost nothing — two lines, because the sweep already
reduces everything to a height. That is the cheap half; the convention's other
readers (below) are the work.

1. invert `flip[i]` for every band, so each ramp runs from the other end;
2. swap the joint slab assignment — level 2 to the last slab, level 3 to the
   first.

Equivalently: define h′ = 5 − h once and leave the rest alone. Nothing else
is touched — not the geometry, not the names, not the colors, not the index
switches. The switch inverts the **over/under rule only**; which levels get
drawn stays exactly as the index checkboxes have it, so it composes with
§17.5's other windows without further thought.

#### As built — 2026-12-03

`setHeightFlip` on the γ set, and **`reverse hills and dales`** in the
reticulum's settings popup, next to `vertical-axis symmetry`. It carries no
geometry: the γ set holds it so the control and every reader can state one
answer, the way `symmetry` is held there and is likewise only a convention.

One negation does the work. The friends' `level` map is built from the index
in one place, and `flip`, `jointLevel` and the whole sweep read it — so
flipping it there turns the weave and its shading together. Which edges are
**drawn** is chosen from the raw index and does not move; the keep set {2, 3}
is symmetric under s ↦ 5 − s in any case. The tiles' own shading goes through
`rampT`, which negates.

Measured, and it is the three-and-one the section predicted:

```
the weave's over and under      reverses
the friends' shading            inverts — the same inks, rearranged
the tiles' height shading       inverts
the isoglosses                  DO NOT MOVE
```

The last is the one the test is really for. An isogloss is a contour, the set
where h = c, and under h ↦ 5 − c that is the same set of lines. A gotcha worth
recording: the tiles' shading is a `createLinearGradient`, and the SVG recorder
puts gradients in `<defs>` — so the tile layer's own bytes do not change when
the shading inverts, and a test that compares only the layer sees nothing.
Compare the defs too.

Still outstanding, and named in the table above: the roof lift and the 3D
pages read the height as well and have not been wired to this yet.

#### Where it goes — NOT the friends line (Jake, 2026-12-02)

The first draft of this section put the switch next to `weave`. Jake: *"Don't
add the hill and dale checkbox. This is a checkbox that should go on the
reticulum as a convention if done properly. This will have direct input in the
computation of height in the normal controls."*

Which is right, and it is the better reading of what the bit actually is. The
sign of the lift is not a property of the weave — the weave is just the first
place it became visible. It is a **convention of the construction**, and it
feeds everything downstream of `vertexIndex`:

| reads the height | affected |
| --- | --- |
| the roof lift, `RISE · s` (§17.2g) | yes — hill becomes dale |
| height shading in the normal controls | yes — it inverts |
| the weave's over/under (§17.7) | yes — every crossing flips |
| the 3D pages (§17.3) | yes |
| **isoglosses** | **no**, and provably — see below |

Jake's instinct on the last one — *"Not so much isoglosses"* — is exactly
right, and the reason is worth stating because it is a one-line proof. An
isogloss is a **contour**: the set where h = c. Under h ↦ 5 − h that set is
{5 − h = 5 − c}, which is *the same set of lines*. The contours do not move;
only their labels flip. So the switch inverts the shading and flips every
crossing, and leaves the isogloss lines exactly where they are.

So it belongs on the **reticulum**, with one definition flowing out to all of
them — rather than five switches that could disagree with each other.

**Exactly where**, settled 2026-12-03: in the reticulum's `settings` popup,
**next to `vertical-axis symmetry`**. Jake asked whether we had said so; we had
not — "the reticulum" was agreed and the spot was never named. It is the right
neighbor for a reason worth writing down, which is that the existing checkbox's
own tooltip already states the principle:

> *"A rotation of the whole frame: nothing about the tiling changes but its
> orientation."*

Hill and dale is the same kind of switch. One fixes where **up** is in the
plane, the other which way is **up** in height; neither moves a tile, and both
change every downstream reading. Two conventions, one popup. Not built; this is
the wishlist entry.

#### The height fold reaches the friends — SHADING BUILT 2026-12-02

*"the height fold isoglosses and shading should work on the friends too."*
Agreed, and the two are not the same size of job. **The shading is built**;
the isoglosses are not.

**Shading: nearly free, and it earns its keep.** The sweep already computes a
height for every slice of every band — the slab index *is* the height — so a
band can be shaded by its own lift with what is already in hand. It turns the
weave from a picture of over-and-under into a picture of the height field that
*decides* the over-and-under, which is the thing the section has been circling
since §17.7. And it gives the hill-and-dale switch the best self-check it could
have: one flip must invert the shading **and** reverse every crossing, two
visible consequences that have to agree.

One caution on the marks. A band's color says *which friend*; the shading says
*how high*. Two channels on one mark, so the shading modulates the friend's own
ink rather than replacing it — `shade()` applied to the ink, not a palette of
its own.

**As built.** The height fold's slider drives it, so at ramp 0 — the default —
nothing changes. `FRIEND_RAMP` is 0.7 against the tiles' 0.55, exaggerated
because the span is so much smaller: a tile's shading covers the whole index
window, a band's covers 2 to 3 and nothing else. A lone friend now sweeps too
whenever the ramp is up, since each slice is a different color even when
nothing is above or below it. Joints take the far end of the ramp rather than
their slab's middle, so a level-3 k-gon is the top of the ramp and not a slab's
worth short of it.

And asymmetrically by ink, which was Jake's own refinement: *"Treat yellow and
mint a bit different because of the basic brighness, dark can be darker, and
with indigo, grean and blue, light can be lighter."* Right, because lightening
yellow is wasted — it sits at 0.91 and has nowhere to go but white — while
darkening indigo at 0.27 only makes mud. So each ink swings into the room it
has:

```
          up    down        measured swing from the ink, at ramp 1
indigo   1.0    0.3         #3737b4   dark #2b2b8e   light #c3c3e9
blue     1.0    0.3         #4293e4   dark #3474b4   light #c6dff7
green    1.0    0.3         #2f8268   dark #256752   light #c1dad2
mint     0.45   0.65        #84dec0   dark #487969   light #abe8d4
yellow   0.25   0.8         #fcf084   dark #6f6a3a   light #fdf39a
```

**Isoglosses: yes, but they mean something slightly different on a friend, and
that is worth saying rather than leaving to be discovered.** On the base tiling
an isogloss is drawn per *tile*, clipped to the rhomb, and the roof face is a
plane — so the lines are the true contours of the lift. The friends have no
tiles drawn, only bands, and a band's height is the paper's rule: linear along
the chord and **constant across it**. Its contours are therefore perpendicular
to the chord — which is exactly where the sweep already cuts. The same function
on the edges, an approximation off them. Cheap to draw, and the fold should say
so.

**And a free consistency check**, once shading reaches the friends: the best
friend (§17.10) *is* the tiling on screen, so it must shade identically to the
base. Where it does not, something is wrong — which is already known to happen
on the singular set, for the reason below.

### 17.10 WISHLIST — the best friend (Jake, 2026-12-02)

Jake, checking the weave: *"Note that green (sun′) seems to be the master
link. The indexes that appears on that friend match."* And, naming it:
*"instead of master link, why not best friend?"* — so **best friend** it is,
which is also the better word: it is the friend you are standing on, not one
that commands the others.

#### Measured, and it has a formula

Exactly one friend is the tiling **actually on screen** — offset c = 0, γ
itself — so its figure is identical to what the plain `outlines` fold draws
and its levels are the index labels the page is already showing. Which friend
that is:

> **the best friend is n = Σγ mod 5**

Checked by comparing the drawn paths, the friends layer against the outline
layer, at Σγ = 0, 1, 2, 3, 4 and −1: the match is the predicted friend every
time and no other friend ever matches.

So green/sun′ being the best friend on Jake's page says his **Σγ ≡ 4
(mod 5)** — Σγ = −1 or 4. Nothing about the page is special; it rotates with
the sum, and it is the same 5-cycle as §17.6's translation and §17.8's naming.
The difference is that §17.8 deliberately stopped the *names* rotating, by
keying them to the window; the best friend still rotates, and that is correct
— it is a fact about which tiling you are standing on, not about what to call
it.

#### The wish

*"It gives me some idea's on ways to maybe switch the master link so the
reticulum for that page follows it."* The knob already exists in substance:
changing the best friend is a whole-number step of Σγ, which is exactly what the
reticulum's sum strip moves along. What is missing is saying so — a reticulum
control that steps Σγ by one and reports *which friend you are now standing
on*, so the page's own index labels and the chosen friend agree by
construction rather than by accident.

#### One wrinkle, measured

When the base γ is **on the singular set**, the best friend and the base
tiling do **not** agree: §17.7's jiggle resolves the deca, and the plain
outline layer draws the collapsed one. At a uniform γ the comparison above
finds no matching friend at all for that reason. Worth settling before this is
built. **Not** by resolving the base tiling, though: §17.4 closed that on
2026-12-03 — the singularity is a superposition of ten, none of them real, and
the base must not assert one. The disagreement is honest and the best friend's
definition has to accommodate it.

### 17.12 The ten decas: the partial resolutions, and which operations skip them — MEASURED (Jake, 2026-12-04)

Jake: *"One thing that we repeat over and over is the enumeration of the
exceptional singularity into ten decas. Especially in roof. This is group with
two orbits, there are also 'less than full' intermediate members that also
contain singularites. What are the operations that go through the orbits and
skip these less than full members."*

The enumeration is in three places by now — §17.2d, §17.7, and the roof's
`EXCEPTIONAL.md` §4. This is the one that answers the question, and the answer
turns out to be a **parity**.

#### The less-than-full members: exactly five, and codimension two

`regularity.ts` decides singularity exactly: triple (L, P, Q) is singular iff
γ_L ∈ ℤ **and** γ_P + γ_Q ∈ ℤ. So perturbing γ = 0 by a direction n, that
triple *survives* iff n_L = 0 and n_P + n_Q = 0 — **two** linear conditions,
not one.

Enumerated over every primitive Σn = 0 direction with components in [−2, 2]:
330 directions, of which **250 resolve completely and 80 do not**. And the
partial ones fall into exactly **five** strata, one per family:

```
family 0 stays:  n0 = 0,  n1+n4 = 0   (and n2+n3 = 0 follows)   triples 014, 023 survive
family 1 stays:  n1 = 0,  n0+n2 = 0                             triples 012, 134
family 2 stays:  n2 = 0,  n0+n4 = 0                             triples 024, 123
family 3 stays:  n3 = 0,  n0+n1 = 0                             triples 013, 234
family 4 stays:  n4 = 0,  n0+n3 = 0                             triples 034, 124
```

Never one surviving triple, never three — always **two**, and they are the two
triples whose lone member is that family. Within the class-preserving space
(Σn = 0, four-dimensional) each stratum is two conditions, so **codimension
two**. Which already says something: a codimension-2 set does not separate a
4-space, so the complement is connected and the ten are never walled off from
each other.

#### The group is ℤ/10, and the two orbits are a subgroup's

Jake's *"group with two orbits"* is the five-fold rotation on its own. The full
group is cyclic of order ten, generated by a **36° turn** — which in γ terms is

```
g(n) = −cycle(n, 3)          negate, then cycle by three
```

Walked ten times from the preset vector it visits all ten in order and closes:
`0 → 1 → 2 → … → 9 → 0`. The ten in turn order, where `+cm` is the preset
cycled by m and `−cm` its negation:

```
0:+c0  1:−c3  2:+c1  3:−c4  4:+c2  5:−c0  6:+c3  7:−c1  8:+c4  9:−c2
```

So g² is the 72° cycle and g⁵ is the half-turn, exactly the factorization
`EXCEPTIONAL.md` §4 found from the roof side — *"a 5-state rotation times a
2-state flip"*. The **two orbits are the two cosets of the ℤ/5 subgroup**: the
even turns and the odd turns.

#### The answer: even steps are free, odd steps are not

Taking the straight segment between two of the ten and asking whether it ever
meets a degenerate direction — all 45 pairs:

```
separation   straight path clean   blocked
 1 step   36°          0             10
 2 steps  72°         10              0
 3 steps 108°          0             10
 4 steps 144°         10              0
 5 steps 180°          0              5
```

**Perfect parity, no exceptions.** An even number of 36° steps — that is,
anything the 72° cycle can do — moves between two full resolutions without ever
touching a partial one. An odd number always meets one.

So the operations that *"go through the orbits and skip these less than full
members"* are the **even** ones: cycling, which is to say moving inside one of
Jake's two orbits. Within a coset of five you may slide freely.

Crossing between the two cosets is the odd case and is never free as a motion.
It is still free as an **operation**, which is the distinction worth keeping:
g, negation and deflation are *maps on the set of ten*, not paths through the
space, so they land on the far side without visiting anything in between. The
intermediates are only in the way if you insist on moving continuously.

And if you do insist: a detour always exists, since the strata are codimension
2. All 25 blocked pairs route around through an interior point — but **none of
them routes via another of the ten.** To get from one coset to the other
continuously you must leave the ten entirely.

#### What the two orbits are: the height convention

The half-turn is `s ↦ 5 − s`. Measured directly: compare the deca at +c0 at
point p against −c0 at −p, and the levels satisfy L + M = 5 in **208 of 208**
vertices, with the map `1→4, 2→3, 3→2, 4→1` and nothing else.

Which confirms `EXCEPTIONAL.md`'s *"(36°)⁵ equals the inverse roof, hills for
dales"* from the pentagrid side, and says what the two orbits **are**: not an
arbitrary bisection but **the two readings of the lift** — the hill and the
dale. §17.9's switch is exactly the coset swap, and the `up`/`down` button of
§17.7's chooser is the same bit a third time.

So the three things that looked separate are one: deflation's half-turn
(§17.7), the two cosets of five (§17.2d), and hills for dales (§17.9).

<sub>[&uarr; contents](#contents)</sub>

### 17.13 The terraces: shading them, and naming them (Jake, 2026-12-04)

Jake: *"Especially when height shading maxed, the triangle and pentagon shaped
areas at the nodes are visible. I think you just have to match the color at the
dark/light edge adjoining the node. What's a good name for that area, it's
troublesome, but interesting and it may deserve special treatment in the
future."*

#### Two attempts, and the second is the right one

**First**, matching the slab: the k-gon had been painted at the ramp's extreme
while the band slice beside it took the slab's middle. That is a real half-slab
mismatch — up to six levels of an 8-bit channel — and worth closing. But it was
not the complaint. Jake, on seeing it: *"perhaps we were premature in the last
change."* He was right. Matching the slab leaves the k-gon **flat**, and flat
is the thing that shows.

**Why flat is wrong, and what the height actually does.** Every chord at a
level-3 vertex runs 2 → 3. So leaving that vertex along *any* of them the
height falls at 1 per unit of distance — and therefore

```
h(p) = 3 − |p − v|          exact on the chords, isotropic between them
```

which is a **radial** gradient about the vertex, rounded by construction.
Jake's requirement, before I had the formula: *"gradient current pentagon
color to edge (preferred)… just so long as the center of the pentagon triangle
has no angles. (rounded)"*

**How far off flat was.** The rim sits 0.177 from the vertex — measured, and
exactly 0.177 for every pentagon, since a pentagon's five corners are
equidistant. That is better than **four slabs** of ramp. So a flat fill was far
too light at a level-3 vertex and far too dark at a level-2 one, which is Jake's
list exactly:

```
deca   light indigo pentagon   too light
sun    light blue    pentagon  too light
star   dark  mint              too dark
star′  dark  yellow  pentagon  too dark
sun′   light green   pentagon  too light
```

Every one of them is the extreme end of that ink's own swing — the three dark
inks lighten furthest and complained about light pentagons, the two bright inks
darken furthest and complained about dark ones.

**Two stops are exact**, not an approximation: `shade` is linear in t, u → t is
linear, and a terrace never crosses t = 0 since its rim reaches only 0.177 from
its own end. Center = the vertex's shade, rim = 0.177 of ramp back toward the
middle. 291 gradients on a five-friend patch, all with the focus on the center
— no off-center highlight — and all with the center further from mid-gray than
the rim.

At ramp 0 no gradient is built at all: one ink, so the terrace rides in the
bands' own path and costs nothing.

#### The shape is the vertex degree — which is why it deserves a name

A terrace is the k-gon closing a vertex where **k** bands meet, so its shape
*is* that vertex's degree, made visible. Degree 2 is a digon with no area — the
bands simply abut — so only k ≥ 3 draws. Counted:

```
Penrose, 2–3        78 terraces     triangles 54, pentagons 24
class ½, 2–3        77 terraces     triangles 49, SQUARES 17, pentagons 11
class ½, 2–3–4     223 terraces     3:109  4:73  5:30  6:5  8:3  10:3
```

Jake's *"triangle and pentagon shaped areas"* is the Penrose case exactly, and
it is **only** the Penrose case: on the class the reduced graph has degrees 3
and 5 and nothing else. Off it, squares appear at once, and under 2–3–4 the
nodes run to decagons.

So §17.5a's whole degree diagnostic — the thing that says why 2–3 strands and
2–3–4 tangles — is already drawn on the screen. **The node shapes are the
degree histogram.** That is the *"special treatment in the future"*: they are
not a cosmetic nuisance, they are the readout.

#### The name: TERRACE

Jake's, in two passes. First *plateau*, over my `boss`: *"We are drawing a
rhomb group edge. The place where three or five rhomb groups meet is a
plateau."* Then, a day later, **terrace** — *"It doesn't fit the low point
(basin was better)."*

He is right and it is worth writing down why, because it is the same mistake
`boss` made in the other direction. A **plateau is high ground by definition**,
and half of these are the low end of the ramp; naming them for the high half
would leave the low half needing a second word (*basin*), which is a worse
outcome than one word that covers both. A **terrace** is level ground at *any*
height, one step in a flight — and the figure is exactly a flight of them, two
levels deep. `boss` had the junction and missed the height; `plateau` had the
height and took a side; `terrace` has both and takes none.

Renamed throughout: `terraces`, `terraceVerts`, `terraceLevel`,
`cutTerracePath`, `terraceFill`. `node` stays free for the vertex itself,
which is a point and a different object. One word that the rename wrongly
swallowed and that is now back: a 144° **junction** is an angle between two
edges, not an object at all.

<sub>[&uarr; contents](#contents)</sub>

### 17.14 FOR DISCUSSION — the 1–2 and 3–4 lines, and a four-level gamut (Jake, 2026-12-04)

Jake: *"The main open item is the 1-2 and 3-4 lines. They will need their own
gradient. The nubs are potential continuations. I know we stretched the 2-3
shading gamut, but a seldom used 1-2 or 3-4 gamut would be nice to have for
completeness. The extremes could even be the lightest light (think penta
after-image lightness) or darkest dark color. but stay in the colors ramp. I
imagine the very top/bottom as being somewhat spherical rather than a point."*

Nothing built. Measurements and the choices they force, for discussion.

#### The nubs are not what I guessed

I assumed a nub pointed at a suppressed edge — that the terrace juts out where
a 1–2 or 3–4 line was dropped. **It does not.** Measured over every terrace
corner on a Penrose patch, sorted by the angular gap it sits in and by whether
an edge was suppressed inside that gap:

```
gap   72°, edge suppressed in it    35   mean corner distance 0.1766
gap   72°, no edge in it           139                        0.1766
gap  144°, edge suppressed in it   103                        0.1392
gap  144°, no edge in it             5                        0.1392
```

The corner distance depends **only on the gap angle**, to four decimals, and
not at all on suppression. And the wider gap gives the *nearer* corner, which
sounds backwards until you remember why: at 144° the two edges are chords of
the **same** circle, the arc simply continues, and the "corner" is only the
radial projection of the vertex. The far corners — the nubs, at 0.1766 — are
the 72° gaps.

So the terrace's shape is a function of what is **drawn**, full stop. Turning
on the 1–2 and 3–4 lines will not decorate the existing nubs; it will **rebuild
the terraces** with more sides, and the nubs as they stand today are not
reserved slots. They are still *potential continuations* in Jake's sense — 35
of the 174 nubs do have a suppressed edge inside them — but the geometry will
move when the lines arrive, and any design that reads the current nub positions
as anchors is building on sand.

#### What a four-level gamut has to decide

The ramp today maps one interval: level 2 → 3, over the full swing. Adding 1–2
and 3–4 means four levels and three intervals, and the question is how to
divide the range.

**It cannot simply be linear over 1…4.** That gives 2–3 the middle third, and
the middle third of a swing that was deliberately stretched is a large loss of
contrast on the band everyone actually looks at. Jake's framing — *"a seldom
used 1-2 or 3-4 gamut"* — says which way to resolve it: **2–3 keeps the
contrast; 1–2 and 3–4 take the headroom that is left.**

Concretely, something like

```
level   1        2            3        4
        |--------|------------|--------|
         15%         70%        15%        of the total swing
```

with the exact split to be chosen by eye. The shape of the decision is that
the function from level to shade is **piecewise linear with a knee at 2 and
3**, not a straight line.

#### Where the extremes should land — there is a number for this

*"The extremes could even be the lightest light (think penta after-image
lightness) or darkest dark color. but stay in the colors ramp."*

The afterimage is a good reference and it is unusually well-behaved as one.
Measured over the five inks:

```
ink      base      afterimage   luminance
indigo   #3737b4   #e8e299      0.272 -> 0.861
blue     #4293e4   #f8d8b4      0.518 -> 0.868
green    #2f8268   #f8d2e4      0.401 -> 0.876
mint     #84dec0   #f2d5e1      0.752 -> 0.875
yellow   #fcf084   #d7dbff      0.907 -> 0.870
```

Five inks of wildly different base luminance — 0.27 to 0.91 — land within
**0.015 of each other** at 0.87. That is what the afterimage formula is for,
and it gives level 4 a principled target: *the ink's own hue at luminance
0.87*. Note the afterimage itself is the **complementary hue**, so it is the
lightness being borrowed and not the color — which is exactly Jake's *"stay in
the colors ramp."* A matching dark target would want measuring the same way.

The payoff is that the five friends would reach the same lightness at level 4
and the same darkness at level 1, so height would read consistently across
colors instead of each ink running out of room at its own rate. That is a real
improvement over today, where the swing is still only a luminance BAND — three
of them, §17.15, which is better than the hand-tuned table it replaced but
still a stand-in for pinning the extremes properly.

#### Spherical, not conical — and what it costs

*"I imagine the very top/bottom as being somewhat spherical rather than a
point."*

Today's terrace dome is **conical**: h(p) = L − |p − v|, which is the honest
reading of the height field, since every chord leaving the vertex falls at 1
per unit. But a cone has a crease at its apex, and at the extreme levels — the
very top and the very bottom of the whole figure — that apex is the most
conspicuous point in the picture.

A spherical cap is the obvious alternative and the cost is known: the gradient
stops stop being exact. Two stops suffice today **because** the cone is linear
in distance and `shade` is linear in t; a sphere is not, so it needs a handful
of stops, and the SVG export carries them for every terrace. 291 gradients on a
five-friend patch becomes 291 × (stops) — worth measuring before committing.

Worth separating two questions that look like one:

1. **Which levels get a sphere?** Only 1 and 4, the true extremes, leaving 2
   and 3 conical and exact? Or all of them, for consistency?
2. **How much sphere?** A full hemisphere is a strong dome; a shallow cap is
   closer to today and cheaper in stops.

#### And one loose end, noted not fixed

*"I notice the nubs are not outlined. that's okay for now."* Correct, and
deliberate as far as it goes: the stroke pass draws **arcs only**, because a
terrace's sides are the ends of the bands meeting there and those are not
boundaries of anything. Where a terrace juts past the arcs, nothing outlines
it. It will want revisiting with the 1–2 and 3–4 lines, since those change
which sides are real boundaries.

<sub>[&uarr; contents](#contents)</sub>

### 17.15 Three friend palettes, and a derived swing — BUILT 2026-12-04

Jake: *"I want to add two new color schemes in addition to rietebach's,
christmas and patriotic."* Both handed over as hex, so no sampling was needed:

```
christmas   red #c62828   evergreen #146b3a   gold #d4af37   silver #c0c0c0   white #ffffff
patriotic   red #b22234   navy #003366        white #ffffff   sky #65b5e8      gold #d4af37
reitebuch   indigo        blue                mint            yellow           green
```

`friendPalette` on the friends line, defaulting to `reitebuch`. The order is by
FIGURE — deca, sun, star, star′, sun′ — the same indexing §17.8 settled, so a
palette change never moves which friend is which. Patriotic's order is the one
in the linked-rings render Jake sent with it, left to right.

#### What the palettes forced: the swing is derived now, not listed

The interesting part is not the tables. `FRIEND_SWING` was a hand-tuned entry
per ink, keyed by the five Reitebuch **names** — and a table keyed by
`"indigo"` has nothing whatever to say about `#c0c0c0`. Two new palettes made
that untenable.

It is now three bands on the ink's own luminance, and they reproduce every one
of the hand-tuned five **exactly**:

```
L < 0.60     up 1.00   down 0.30     indigo .272  green .401  blue .518
L < 0.85     up 0.45   down 0.65     mint .752
otherwise    up 0.25   down 0.80     yellow .907
```

So Jake's original instinct — *"dark can be darker, and with indigo, grean and
blue, light can be lighter"* — was luminance all along, with one honest
exception: he grouped **blue** (0.518) with the dark inks by eye, and 0.6 is
the cut that agrees with him. The new inks fall out without a decision:

```
xmas red .342  evergreen .296  flag red .310  navy .163   -> lighten freely
gold .676      silver .753     sky blue .639               -> darken instead
snow white 1.000                                           -> nowhere to go but down
```

This is the first half of §17.14's *"replace the hand-tuned FRIEND_SWING table
with something derived"*, arriving early because the palettes demanded it. The
second half — pinning the extremes to the afterimage's 0.87 — is still open.

#### White is the awkward member, and only in Figure 9

Both new palettes contain white, and it behaves in exactly two ways:

```
weave ON    24 white fills, 120 dark outlines   -> outlined, visible
weave OFF    1 white stroke,   0 dark outlines  -> white on a white page
```

With the weave on there is no problem: the band is filled white and outlined
`#141414`. With it off — Figure 9, outlines alone — a friend is stroked in its
own color, so the white friend is stroked white on white and **disappears**.

Left as it is, deliberately. Substituting a different color for white behind
Jake's back would be worse than the gap: the palette says white and the figure
should say white. The fold's tooltip warns, and if it wants solving the honest
fix is a page-background-aware outline in Figure 9, not a quiet recolor.

#### The 3D reference

Jake, with the palettes: *"I am also sending down some images for 3d
rendering."* The first is **five linked tori** — glossy, specular, on a near-
black ground, in red, navy, white, sky blue and gold.

Two things it is at once. It is **the patriotic palette rendered**, which is
where that palette's order comes from. And it is a target for §17.3's 3D page:
five rings, linked in a chain, each a solid of revolution with a hard specular
highlight. Worth noting what it implies that the 2D figure does not — a
material (gloss, not flat fill), a light, and a dark ground. Filed against
§17.3 rather than acted on.

<sub>[&uarr; contents](#contents)</sub>

### 17.16 The dots on their own switch (Jake, 2026-12-06)

Jake: *"When working off penrose, often the index arrows are different for two
adjacent tiles."* True, and measured — over the interior edges of a patch, the
two tiles disagree about up to a fifth of them off the class and never on it:

```
class        shared edges   agree        disagree about
0 (Penrose)       623        623  100%     —
1/4               601        555   92%     direction, 46
1/3               586        523   89%     direction, 63
1/2               529        435   82%     direction, 94
```

Always about **direction**, never about single versus double. On the Penrose
class the two readings coincide, so the shared midpoint is free and nobody
notices; off it two contradictory arrows land on one point.

#### What was built, and it is small

**`arrowDots`** — de Bruijn's dots on their own checkbox, beside the arrows
dropdown, instead of being one of its three alternatives. Nothing else.

That is Jake's own call after two attempts at something larger: *"I think we
should stop. Just make it so I can turn on the dots independently of the
arrows. Then I'll know everything I need… The dot's, together with the arrows,
will tell me everything I need to know."*

He is right, and the reason is worth keeping. `drawArrowDots` draws **one dot
per reading** from `dressingReadings` — so **one dot is a true AR tile**, its
reading forced, and **two dots is an ambiguous one**, both drawn at half
strength. The dots and the arrows answer different questions:

> the arrows say what a tile read; the dots say whether it had a choice.

The dropdown could only ever show one of them. Measured:

```
                tiles    one dot   two dots
Penrose          246       246         0
class 1/4        245        84       161
class 1/3        246        73       173
class 1/2        243        53       190
```

#### The two attempts that were reverted, and why they are recorded

Both were built and both thrown away — unpushed, so cleanly.

1. **Arrows pulled off the edge toward the tile's centroid.** Jake: *"No half
   arrows at the midpoints of the tiles."* The flaw is geometric and worth
   knowing: for a rhombus the vector from an edge midpoint to the centroid is
   **parallel to the other pair of edges**, not perpendicular to that edge. So
   on a thin rhomb the marks slid sideways instead of stepping off the line,
   and stopped reading as annotations of that edge at all.
2. **One chevron per tile at its extreme corner.** Defensible — a tile's whole
   reading really is the single bit `extremeCorner` returns — but it moves the
   mark away from the edge, which is where the comparison between two tiles
   happens.

What a third attempt would have been, from Jake's description: the same tick
marks **offset perpendicular** into the tile that claims them, so the two
readings of a shared edge sit either side of the line. The room is there — a
thin rhomb’s center is 0.294 from its own edge, so 0.10 off the line leaves
0.20 between the two sides. Not built.

#### A measurement worth keeping for §17.5

Taking a *good side* to mean one tile is a true AR and its neighbor is not:

```
shared edges      both true AR    one good side    both ambiguous
Penrose               449               0                0
class 1/4              78             151              220
class 1/3              65             137              249
class 1/2              50              99              297
```

At class ¼ that is the **commonest** case. With the dots on it is visible
directly — one dot facing two across an edge — which is what the pair of
switches buys.

Also measured, and it closes a guess: **two doubles never oppose each other.**
A double points into its tile's extreme corner, and two tiles cannot both
claim the edge's two ends. So *"double ticks in each direction"* does not
arise; the opposing pairs are single against single, or single against double.

<sub>[&uarr; contents](#contents)</sub>

### 17.17 Coloring off the class: the measurements to build on (Jake, 2026-12-06)

Jake: *"I am hoping to create coloring rules for the off penrose tilings…
Thin and thick rhombs already make nice patterns. I'm looking for something
more."* Three threads, all of them measurable, and measuring them changed two.

#### The Penrose clock

His main instrument: symmetric mode, the five γ equal and floating, the sum
pushed 000 → 999 and round again. *"it does it 5 times. At each zero… we get
the deca singularity, sun sun' star' star."* That is §18.3's cycle walked
continuously — the uniform γ from 0 to 1 takes Σγ from 0 to 5, and 200/400/
600/800 are the four Penrose friends with the deca at 000.

**His "the local changes are *very* conservative" is right, and harder than he
put it.** Sweeping that γ in 500 steps over a patch of ~234 tiles:

```
tiles replaced per step    mean 2.8    median 0    max 118
steps that changed nothing     474 of 500
```

**Nineteen steps in twenty do nothing at all.** The tiling is piecewise
constant in γ: it sits still, then reconfigures. Which is the case for a
snap-to-event control stated numerically, and the max — 118 tiles, half the
patch, at Σγ = 1.39 and *not* at an integer — says the big events are not the
Penrose moments.

Over the clock at radius 10, **all sixteen vertex environments appear**, split
exactly:

```
at the Penrose moments   D J K Q S T V       de Bruijn's seven, and only these
off-class only           L M R U W X Y Z *   the other nine
```

#### Each LI class has its own distribution — confirmed, with the numbers

Jake: *"I've read that statisticly, LI classes each have their own
distribution of vertices."* It is so. Percent of complete stars, radius 16:

```
class          D     Q     K     L     M     J     R     S     T     U     V
0 (Penrose) 37.9  15.3   8.9    .     .   23.5    .    5.6   3.5    .    5.3
1/8         28.2  15.4   9.1   9.6   8.2  14.8   0.3   6.1   3.6   0.3   3.6
1/5         24.7  15.4   8.3  13.1  11.5  11.4   1.3   7.1   2.7   0.5   3.1
1/4         22.5  16.4   7.8  15.5  12.0   9.6   1.7   8.2   2.1   0.5   1.3
1/3         20.3  17.2   7.1  17.8  12.3   8.2   2.8   9.4   1.1   0.8   0.1
2/5         19.8  17.8   6.4  18.2  11.8   8.0   3.7  10.3    .    0.9    .
1/2         18.7  17.4   8.3  19.4  12.0   6.7   3.3   9.6    .    2.1    .
```

The Penrose row is the check that the method is sound: measured against the
known φ⁻ᵏ densities it agrees to within 0.7% — D 37.90 vs 38.20, J 23.54 vs
23.61, T 3.46 vs 3.44.

Read down the columns and the rules are already there:

* **L and M are the off-class markers.** Exactly zero on the class, ~9% and 8%
  immediately at 1/8, rising to 19% and 12%. Nothing else is so clean a
  Penrose/not test, and together they are a fifth to a third of all vertices
  off the class. **This is the coloring rule to try first.**
* **T and V die out.** 3.5% and 5.3% on the class, gone entirely by 2/5.
  Their absence is as informative as L and M's presence.
* **D and J collapse together**, 61.4% of vertices on the class down to 25.4%
  at 1/2 — the largest single signal, and the reason an off-class tiling looks
  different before you name anything.
* **Q is nearly flat** at 15–18% across the whole range, and so is useless as a
  discriminator and useful as a ground.

#### The 3–4 terraces are the 2–3 terraces of the mirror class — MEASURED

Jake: *"there is a relation here to the terraces of the linked friends project
and potential teraces of the other LI classes. 2-3 teracesses and 3-4
teracesses (and thier respective apexes)."*

There is, and it is tighter than a relation. §17.5a measured that off the class
the window is **five** levels and the edges come in two kinds in equal numbers.
So there are two terrace systems. But the window 1…5 has a reflection, s ↦ 6 −
s, which fixes 3 and swaps 2 with 4 — so it **carries the 2–3 system onto the
3–4 system**. That reflection is a symmetry of the tiling only when the class
is its own mirror. Hence:

> **the 3–4 terraces of class c are the 2–3 terraces of class −c.**

Tested at three classes, edges and terrace-shape counts:

```
class 1/4  3-4   edges 437  terraces 135  {3:86, 4:32, 5:17}
class 3/4  2-3   edges 435  terraces 131  {3:81, 4:34, 5:16}
class 1/3  3-4   edges 467  terraces 150  {3:97, 4:34, 5:19}
class 2/3  2-3   edges 473  terraces 149  {3:96, 4:35, 5:18}
class 1/5  3-4   edges 410  terraces 119  {3:71, 4:31, 5:17}
class 4/5  2-3   edges 405  terraces 117  {3:68, 4:36, 5:13}
```

And the converse: the only self-mirror classes are **0 and 1/2**, and at 1/2
the two systems coincide as they must — 2–3 gives `{3:108, 4:34, 5:28}` and
3–4 gives `{3:108, 4:32, 5:28}`.

Class 0 is the exception that proves it: there the window is only **four**
wide, the reflection is s ↦ 5 − s which fixes the 2–3 pair and sends 3–4 to
1–2, so the 3–4 system is not the mirror of anything and degenerates — 304
edges against 623, and it carries **squares** (degree-4 terraces), which the
2–3 system on the class never does.

So "2–3 and 3–4 terraces of one tiling" is really **one tiling wearing the
terraces of two classes, c and −c**. Which is a better thing to color than two
unrelated systems, and it says what the second set of apexes means.

#### What is not measured

* **Islands of Penrose tiles.** Jake's term, and not yet pinned down — a patch
  all of whose vertices are in the seven is the obvious reading, and `veCensus`
  would find them, but it has not been asked.

#### The spoke, measured — Jake's description is exact

*"When we have a spoke, it's a line of necker cubes (skewbs) that will be
reversed. The tiling on either side does not change."*

Measured, and every clause of that holds. Moving **one** γ — one family of
lines translating, which is the phason picture — through 0.05 of travel at
radius 7 gives exactly **one** event:

```
15 tiles replaced, 15 returned
they fall into 5 clusters of exactly 3        five hexagons, five skewbs
thick/thin  5/10 before,  5/10 after          the census is untouched
rms distance from their own best-fit line     0.426, against a unit tile
the line runs at exactly 36.0°                a quasilattice direction
```

So the event really is **a line of skewbs reversing**, and nothing else in the
patch moves. That is the strongest form of the conservatism measured above: it
is not merely that few tiles change, it is that the ones that do are five
hexagons strung along a line, and they swap their readings without altering
what the patch is made of.

**Symmetric mode hides this**, which is worth knowing given the clock is the
instrument. There all five families translate at once, several spokes fire
together, and the changed set is spread over the whole patch — rms 4 to 6
rather than 0.4, and 36 events in a sweep rather than one at a time. To *see*
a spoke, move one γ.

Not chased: the spoke came out at 36°, which is perpendicular to v₃, while the
family that moved was 0. Whether that is a rule, a duality, or this event's
accident is unmeasured.

#### The far-off goal, written down

*"I want to see what we should replace the reversed necker sqewbs with."*
Nothing built, and Jake calls it far off. What exists to build on: §5.-1c's
`walls.ts` already names a wall's two completions and measured that **a wall
leaves K113 + K122** — one thin skewb and one thick — so the objects are
identified and the orbit is known. What is missing is a dressing for a
reversed one: the tiling either side can follow whatever coloring rule is in
force, including pentaplex, and only the spoke needs something new.

<sub>[&uarr; contents](#contents)</sub>

### 17.4 Open

- ~~Are the cartwheel's configurations ten?~~ §17.2d: ten, the D₁₀ orbit of a
  stabilizer-two figure, in two cosets of five, and all ten fit. What is still
  open is whether every resolution of Γ = 0 lies in that orbit.
- **The other LI classes** — §17.5, the direction after the 3D page.
- ~~The hill-and-dale switch~~ §17.9: **BUILT 2026-12-03** — `reverse hills and
  dales` in the reticulum settings, next to `vertical-axis symmetry`. The roof
  lift and the 3D pages still read the height and are not wired to it yet.
- **The best friend** — §17.10, on the wishlist: the friend on screen is
  n = Σγ mod 5, and a reticulum control could steer which one that is.
- ~~Resolve the base tiling's singularity too~~ **CLOSED 2026-12-03, as not
  wanted.** It had been listed as a blocker for two wishes: §17.7's jiggle
  resolves the deca in the friends layer only, so on the singular set the best
  friend disagrees with the tiling on screen (§17.10) and shades differently
  from it (§17.9). Doing it at the source would have fixed both. It was built
  and then reverted unpushed, because the premise is wrong.

  Why not: Jake: *"Resolving singularity with
  blocks is dead."* The exceptional singularity is not a tiling waiting to be
  repaired — it is a superposition of ten possibilities, *none of them real*.
  It carries a five-dimensional golden icosahedron with ten lines of
  three-dimensional alternating acute and oblate golden hexahedra, each with
  two possibilities. Correcting the base tiling would be asserting one of those
  as the truth. **The friends layer's answer is the right one and the only one:
  "pick one"** — a drawing choice, made where the drawing needs it, and never
  promoted to a fact about γ. See EXCEPTIONAL.md.

  Jake, on the chooser: *"Note that the 10 orientations of deca that we mapped
  in outline (deca [up] [0]) do provide a solution of sorts."* They do, and
  "of sorts" is the whole of it. **The singularity has no canonical
  resolution** — that is what the D₁₀ orbit of ten *means*, and §17.7 measured
  that deflation walks between two of them rather than fixing one. So
  "resolving the base tiling" cannot mean deriving the right answer; it can
  only mean **choosing**, and the choice is already built and already has a
  control. The item is therefore not a design problem but wiring: apply the
  same jiggle at the source and let the two buttons steer the whole figure
  instead of the friends layer alone.

  *"Of sorts"* is the right hedge, for one reason worth stating. The drawn
  tiling is then not quite the γ that was typed — it is γ plus a thousandth.
  But that trade is already being made, silently and worse: the **guard**
  perturbs by a thirty-thousandth, picks a resolution nobody asked for, and
  offers no way to see or change which. The chooser makes the same compromise
  deliberate and steerable. That is the argument for doing it.

  One thing in its favor, measured: a single mirror-symmetric jiggle clears the
  **whole** patch, not just the origin — at γ = 0, all 27 stacked positions
  (one ten deep, 24 triples) come back clean. So the resolution is consistent
  across every singular point at once, because it is one perturbation of γ and
  not a local repair.
- ~~The deca's orientation~~ §17.7: **BUILT** — two buttons, up/down and
  fifths, defaulting to up and 0.
- ~~Does deflation turn the deca over?~~ §17.7: **yes**, measured — a half-turn
  every step, from all ten starts, which also settles the count at ten.
- ~~Does the friend index survive deflation, and how?~~ §17.2f: n ↦ −2n mod 5,
  the cartwheel fixed and the other four in a 4-cycle.
- The pentagon-center characterization is settled: §17.2a measured that it is
  not cheaper and that our pentagons sit on the removed levels, and §17.2c
  closed the scale question from Lord's own construction. Nothing open.
- ~~Is the five-fold family visible on the reticulum?~~ §18.3: **yes, and it
  always was** — the symmetric reticulum's five stops are the five friends,
  measured, with the sixth the tiling you started from.

### 17.6 The three progressions, and what inflation actually does (Jake, 2026-11-30)

Jake: *"I get very mixed up by the actual level's 1/5, 2/5, 3/5, 4/5. There are
three progressions where they do a 4 cycle. inflation, deflation, translation
(the T's formula)."*

The mix-up has a cause, and it is not his: **two of the three are 4-cycles and
the third is a 5-cycle**, and they are easy to conflate because all three walk
the same four values.

```
inflation     n ↦  2n mod 5     (0) (1 2 4 3)      deca FIXED
deflation     n ↦ −2n mod 5     (0) (1 3 4 2)      deca FIXED
translation   n ↦  n+1 mod 5    (0 1 2 3 4)        deca IN THE CYCLE
```

Inflation and deflation are **the same 4-cycle walked in opposite directions**
— composing them gives the identity, since 2·(−2) = −4 ≡ 1 (mod 5) — and both
leave the deca where it is. Translation is the odd one: a 5-cycle that passes
*through* the deca. So the deca is special in two of the three progressions and
ordinary in the third, which is exactly the thing that will not sit still in
the head.

As the reticulum shows it, in Jake's own notation:

```
inflation    200 sun → 400 star  → 800 sun′  → 600 star′ → 200 sun
deflation    200 sun → 600 star′ → 800 sun′  → 400 star  → 200 sun
translation  200 sun → 400 star  → 600 star′ → 800 sun′  → 000 deca
```

#### The notation

Jake's, and it is worth keeping because it says everything in six characters:

> *"gamma: Number is c mod 1 * 1000. inflation: ℐ λ φ. f,e,d… = −1, −2, −3.
> etc. so ℐ=2, λ=−2, φ=0 is '2e0'"*

So `400(1f0)` is the uniform phase c = 0.4 at generation 1, normalization −1,
total 0 — and `m + q = t` always (§5.9's identity, the three boxes with one
floated). Letters for the negatives, which keeps the width fixed.

**And the float matters.** Jake: *"Note that inflations uses floating lambda."*
With λ floating, φ stays 0 and the picture does not change size as you step; the
tiling steps a generation and λ absorbs the scale. Driven the other way — λ held
at 0, φ floating — the same walk reads `000, 101, 202, 303, 404` and the
picture grows by φ each time. Same sequence of tilings, two different ways to
watch it, and the exponent row is where the choice lives.

#### What inflation actually does — and the plan had it half right

§4.3 and §12 both say *"deflation s ↦ −2s, inflation s ↦ 2s"*. The first is
exactly right. The second is right **only on the Penrose classes**, and the
difference is the thing to document.

Measured, both directions, on a generic γ at class 0.37:

```
start          0.100  0.200  0.300  0.400 −0.630    Σγ  0.3700   class 0.3700
after inflate −0.615  0.215  0.415 −0.515  0.315    Σγ −0.1850   class 0.8150
then deflate   0.100  0.200  0.300  0.400 −0.630    Σγ  0.3700   class 0.3700
```

Σγ went to **−Σγ/2**, not 2Σγ. And the round trip is exact in *both* orders —
`inflate` then `deflate` and `deflate` then `inflate` each return γ to the last
digit.

The reason is in `gamma.ts` and worth lifting out of the code comment, because
nothing in the plan says it:

```ts
next[j] = q[(j−1) % n] + q[(j+1) % n] − shift
shift   = penrose ? 0 : round(total / 2)
```

The bare map γⱼ ↦ γ_{j−1} + γ_{j+1} has row sum 2, so it doubles Σγ. The
**uniform shift** is what makes it an inverse: deflation is 2-to-1 on the class,
so an inflation undoing it has two preimages to choose from, and they differ by
half a turn. Off the Penrose class the shift picks one. On it the shift is
**zero** — `penrose = total % den === 0` — and inflation really is Σγ ↦ 2Σγ.

Which is why Jake's sequences are right: his are the uniform c = n/5 family,
every one of them Penrose, where the shift vanishes and the clean doubling
holds. The plan's one-liner was never wrong about the case it was written for;
it just never said which case that was.

One more consequence already in the code: at the classes where deflation has a
fixed point — Σγ ∈ {0, 1/3, 2/3}, the ones with 3Σγ ≡ 0 — the `round(total/2)`
choice can pick the preimage that *moves* the class, and there is a branch to
stop it. Jake found that one in October: *"1/3 is a very special class."*

#### Standing up and upside down

Jake: *"Note that right side up star and penta is the stand up version. star′
and penta′ is the upside down. (not on it's head)."* The prime is the
**mirror**, `c ↔ 1−c` — §4.3's pairing of 1/5 with 4/5 and 2/5 with 3/5, which
§17.2's measurement confirmed as a point reflection. Not a rotation about a
horizontal axis, which is what "on its head" would suggest and what a reader
coming from the roof pictures might assume.

### 17.5a Two questions about the friends, measured (Jake, 2026-12-03)

Jake, after taking the reticulum off the Penrose class: *"Each LI has 5
families just like the LI 0 penrose. The 23 edges don't behave well of course,
but I would like to research this."* And: *"When all edges are on do the edges
manage to not intersect each other?… Do these other non-penrose friends play
together nicely."*

#### All edges on: they do not avoid each other, and never did

Two different things were being asked, so both are measured.

**Within one friend, the edges never cross — 0 self-crossings, in every case
tried.** That is not luck and does not need checking again: a rhombus tiling's
edges meet only at vertices, by being a tiling.

**Across friends, with every index switched on, they cross constantly.** The
striking property from §17.7 — *neighbors never cross* — turns out to belong to
the **2–3 reduction**, not to the friends:

```
Penrose, crossings per pair      gap 1 (neighbors)      gap 2
  edges 2–3 only                       0                ~560–615
  every edge                        ~670–775            ~1225–1272
```

So the picture displays well because the **weave resolves** the crossings by
height, not because the edges miss each other. Reducing to 2–3 is what empties
the neighbor pairs; with the whole edge graph there are some seven hundred
crossings in a neighbor pair alone.

#### Off the Penrose class: yes, but only with the right filter

The five friends exist for every class, and the crossing structure survives
exactly — at Σγ = ½, neighbors still never cross and the gap-2 pairs still do,
~390–419 times. What does **not** survive is the weave, and that is the thing
to know:

```
                      bands   pairs overlapping   of them MIXED   triple samples
Penrose,  2–3          263         10 / 10           10 / 10           167
class ½,  2–3          235         10 / 10            7 / 10            22
class ½,  2–3–4        470         10 / 10           10 / 10          1715
```

Three of the ten pairs at class ½ are **not** mixed under the 2–3 filter: one
friend lies wholly over the other, so they do not interlock. That is Jake's
*"the 23 edges don't behave well."*

**2–3–4 is not the fix, though** — I proposed it and Jake looked at it:
*"234 shows too many false positives."* He is right, and the vertex degrees
say why. Counting kept edges at each kept vertex, well inside the patch:

```
                 edges  kept verts   degrees
Penrose  2–3      263       29       {2:15, 3:11, 5:3}
class ½  2–3      235       24       {1:1, 2:13, 3:7, 4:2, 5:1}
class ½  2–3–4    470       34       {2:3, 3:14, 4:10, 5:5, 6:1, 8:1}
```

**Penrose's reduction tops out at 3.** That is what makes it a tiling of
starfish, ivy leaves and hexagons rather than a tangle — and what makes the
cut-line joints small k-gons. Off-class, 2–3 leaves **dangling degree-1
vertices**, and 2–3–4 runs to degree **8**: eight bands into one point. The
mixing came back because more edges cross more often, which is not the same
thing as the figure being right.

#### So it is vertex analysis, and the question is sharper now

Jake: *"If there were a solution it would involve vertex analysis. A single
friend would never self intersect, but get two together they could work in
concert to avoid collisions."*

Which reframes it well. The per-level filter is a blunt instrument: it asks
only what number a vertex carries, never what is around it, and §11's vertex
environments are exactly the tool it is declining to use. Two questions worth
posing properly:

1. **Is there a vertex rule, off the Penrose class, whose reduction has
   bounded degree — ideally 3 — and no dangling ends?** The level filter does
   not, at five levels, in either direction (2–3 or 3–4 both leave degree-1
   vertices). A rule reading the vertex's *environment* might.
2. **Must the rule be per-friend at all?** Jake's point: one friend never
   self-intersects, but a *pair* might be selected in concert so that their
   kept edges avoid each other — a joint criterion rather than five
   independent ones. Nothing in §17.7 requires the five to be chosen
   separately; it only assumed they would be.

The edges do come in two kinds in equal numbers off-class, 2–3 and 3–4, 235
each at class ½ — which is the five-level structure and the ambiguous arrows
arriving in the cut lines. That part of §17.5 stands.

#### Why the level filter works on Penrose and cannot work off it — MEASURED

Jake sent the sixteen vertex environments — *"they vary with class"* — which
are already in the repo as `geometry/vertexenv.ts`, the same letters. Crossing
them against the index level a vertex sits at says exactly where the Penrose
rule's luck runs out. One patch each, so the counts are illustrative and the
*occupancy* is the point:

```
PENROSE          D 2,3   J 2,3   T 3   V 2,3  |  K 1,4   Q 1,4   |  S 1,2,4
class ½          D 2,3,4   J 3   L 3   U 3   Y 3  |  K 1,2,4,5   Q 1,2,4,5
                 M 2,4   R 2,4   S 2,4,5
class ¼          D 2,3   J 3   L 3   X 3   T 2  |  K 1,4   Q 1,2,4,5
                 M 2,4   S 1,2,4
```

**On Penrose the two descriptions coincide.** K and Q sit only at levels 1 and
4; D, J, T and V sit only at 2 and 3. So "keep levels 2–3" and "drop the K and
Q vertices" are the *same rule*, and Lord's starfish / ivy leaf / hexagon
comes out either way. That is why a filter that never looks at a vertex's
surroundings nevertheless produces a clean, degree-3 graph.

**Off the class they come apart.** At ½, K and Q turn up at levels 2 and 5 as
well, so no choice of levels isolates them; and the environments themselves
change — L, M, R, U, Y appear, T and V do not, and at ¼ it is X instead of Y.
Jake's *"they vary with class"*, measured. A level filter is then choosing
vertices by a number that no longer tracks what is actually standing there,
which is the whole of why 2–3 strands edges and 2–3–4 runs to degree 8.

So the search is well posed now: **find the rule in environment terms, where
Penrose's happens to be expressible both ways.** `PENROSE_CODES` is already
the seven; the off-class sets are measured above; `veCensus` counts them. The
question is which letters to drop so that what remains has bounded degree and
no dangling ends — and, per Jake, whether the choice has to be made one friend
at a time at all.

And, for the record, Jake on what the unreduced version looks like: *"the
class 500 with all the edges enabled looks like an awesome organic neural
network anyhow."*

<sub>[&uarr; contents](#contents)</sub>

### 17.5 The other LI classes: five levels and ambiguous arrows (Jake, 2026-11-29)

Jake: *"And then think about other LI classes, with 1-5 indexes and ambiguous
arraws."* Nothing built; this is the direction after the 3D page, and the first
measurements are here so the questions are the right ones.

**The friends survive the move, intact.** γ + 1/5 in every component adds 1 to
Σγ and so leaves **Σγ mod 1 alone** — the LI class is unchanged. So every class
has its own five friends, not just Penrose; and γ + 1 in every component is the
same tiling with every index five higher, so T₅ = T₀ still and the cycle still
closes. The interlock arithmetic is untouched: neighbors' windows still overlap
in all but their ends, and the heights still differ by exactly one.

**What does change is the window: five levels, not four.** Σγ = m + f with
f ∈ (0,1) puts the index sums in (Σγ, Σγ+5), which is five integers rather than
four. Measured on a ±8 patch:

```
class 0 (Penrose)   4 levels    1-2: 272   2-3: 519   3-4: 264
class 1/5           5 levels    1-2: 180   2-3: 509   3-4: 357   4-5:  11
class 1/2           5 levels    1-2:  58   2-3: 458   3-4: 473   4-5:  64
```

Two things to notice. The fifth level is **thin near Penrose and fat far from
it** — class 1/5 has eleven 4–5 edges and class 1/2 has sixty-four, which is a
measure of how far off the class you are, in the same spirit as §12's "how much
a tiling resembles its own deflation". And at class 1/2, the self-mirror class,
2–3 and 3–4 come out nearly equal (458 against 473) while at 1/5 they do not
(509 against 357) — so the two possible reductions are the *same* figure at 1/2
and genuinely different figures elsewhere.

**And this is where the arrows give out.** The AR rule reads the doubles off the
*extreme* corner — index 1 or the top — and a five-level patch has middle tiles
(2,3,4,3) with no extreme at all. `extremeCorner` already returns null for
those, and the proportion is not small:

```
class 0     0 of 498 rhombs ambiguous      996 doubles, 996 singles
class 1/5   322 of 499 (65%)               354 doubles, 354 singles
class 1/2   382 of 499 (77%)               234 doubles, 234 singles
```

So **Lord's definition has no unique answer off the Penrose class.** *"Delete
all the edges carrying double arrowheads"* presumes every edge knows whether it
carries one, and at class 1/2 three quarters of the tiles cannot say. §17.2c
measured the three characterizations agreeing exactly at class 0 — index pair,
arrow deletion, and the `outlines` fold — and this is where they must part
company.

#### 17.5a The taxonomy is five, and the new ones are the ambiguous tiles — MEASURED

Jake, 2026-11-30: *"The penrose class can be tiled with the three rhomb groups.
Star, boat, diamond. Perhaps there is a taxonomy for other classes. New vertex
groups. All patches reoccur. Are they finite in combo like star boat diamond"*

They are finite, and the answer to the second question is the answer to the
first.

**How to ask it.** The groups are not a separate construction: they are the
faces of the reduced tiling. Glue two rhombs together whenever the edge between
them is one of the deleted ones — the edges touching an extreme level — and the
connected components *are* the rhomb groups. On Penrose that reproduces the
known three exactly, which is the check that the method is right:

```
class 0,  590 rhombs     1t+2T × 12     3t+1T × 6     5t+0T × 4
class 0, 1610 rhombs     1t+2T × 81     3t+1T × 49    5t+0T × 18
```

diamond, boat, star, and **nothing else**, at either size.

**Off the class there are five.** The same three, plus two of size one:

```
class 1/2,  587 rhombs   0t+1T × 27    1t+0T × 51    1t+2T × 4    3t+1T × 2
class 1/2, 1610 rhombs   0t+1T × 165   1t+0T × 273   1t+2T × 17   3t+1T × 12   5t+0T × 5
class 1/5                0t+1T × 24    1t+0T × 43    1t+2T × 4    3t+1T × 2    5t+0T × 2
class 1/4                0t+1T × 27    1t+0T × 48    1t+2T × 4    3t+1T × 2    5t+0T × 1
```

A **lone thick** and a **lone thin** join star, boat and diamond. The list is
the same five for every class tried and does not grow with the patch — the
larger class-1/2 patch finds no sixth type, only better statistics (it picks up
the star the small one happened not to contain).

**And the new groups are exactly the ambiguous tiles.** This is the part worth
keeping:

```
class 1/2, inner r<6     singleton groups 78    rhombs with no extreme corner 78
class 1/2, inner r<13    singleton groups 438   rhombs with no extreme corner 438
class 0,   both sizes    singleton groups  0    rhombs with no extreme corner  0
```

Exact, both sizes, both ways. The reason is immediate once seen: a rhomb's
corners are (m, m+1, m+2, m+1), so at five levels the middle tile is (2,3,4,3)
— **all four of its edges are middle edges**, none is deleted, so it is glued to
nothing and stands alone. And (2,3,4,3) is precisely the tile with no extreme
corner, which is why its arrows cannot be read (§17.5). One fact, two faces:
*the tiles whose arrows are ambiguous are the tiles that are their own group.*

**Which also says what the reduced tiling looks like off the class.** At class
1/2 the singletons are 438 of 472 groups — **93%** — so the picture is mostly
loose rhombs with a scattering of the familiar three among them, not a tiling
by big clusters. Far from Penrose the classic groups are the exception.

Two things this does **not** settle. The types are counted by composition —
(thick, thin) — and two groups with the same counts could in principle differ in
arrangement; on Penrose the three are rigid, and off it nobody has checked.
And finiteness is measured on three classes at two sizes, not proved; the
repetitivity Jake names (*"All patches reoccur"*) is the reason to expect it,
since a finite local complexity bounds the groups too, but that is an argument
and not a measurement.

#### The questions, in order

1. **Which reduction is the analogue?** With levels 1–5 the middle is 3, and
   "the middle two" could be 2–3, or 3–4, or both. Keeping one pair leaves
   about 44% of the edges, as Penrose's 49% does; keeping both leaves about
   88%, which is a different kind of object. The mirror c ↔ 1−c swaps 2–3 with
   3–4, so the choice is a handedness — and at class 1/2 it is no choice at all.
2. **Does the index rule or the arrow rule generalize?** By the Penrose logic
   the doubles are the edges into the extremes, which at five levels means 1–2
   and 4–5 — deleting those leaves 2–3 **and** 3–4 together. That is a
   prediction, not a measurement, and the ambiguous tiles are exactly where it
   has to be checked.
3. ~~**Do the faces still have names?**~~ §17.5a: five types, not three — star,
   boat and diamond survive, joined by a lone thick and a lone thin, and the
   two new ones are exactly the tiles whose arrows are ambiguous. What is left
   open there is whether composition determines shape, and whether five is a
   theorem or only a measurement.
4. **Do the circular cuts still work?** They should, and for a cheap reason:
   §11.16's whole construction needs only that every selected edge is a **unit
   chord**, and every rhomb edge is one in every class. The decagon circles do
   not care about the index at all. So the cut lines are already general; it is
   only the *selection* that is in question.
5. **Does the roof still lift?** §17.2g's grade is a property of the five
   generators, not of the class, so yes — every edge still rises half a level
   per unit run, and every face is still a golden rhombus. What changes is that
   a five-level roof is taller: four risers instead of three.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 20. Snap to singularity (Jake, 2026-12-06) — BUILT; the DISPLAY is method-only, §20.16

Jake asked for it twice, a week apart, and the second time plainly:

> In the reticulum, changing the gammas result in phase shifts… I would like a
> setting on the reticulum that would jump to that setting while moving, and
> show the singularities in the current manner. (usually just pink hexagons).
> If we are staying in LI class 0.

> It's kind of the same principal where we jump to 1/3 and 2/3.

> So, can we put the snap to singularity in the reticulum?

The precedent he names is real: `ui/sumstrip.ts` has `THIRDS` and a `CATCH` of
0.006, a detent a dragging thumb can feel. But the thirds are *exact* — γ is
carried as rationals over a denominator divisible by three, so a third is a
whole numerator and the detent lands on it forever without drift. A singularity
is not, and that difference is the whole of this section.

### 20.1 The solve is exact, and linear

Three lines are concurrent when the 3×3 determinant vanishes, which for lines
`x·v_j = n_j − γ_j` is

    c_a·D_bc − c_b·D_ac + c_c·D_ab = 0,   c_j = n_j − γ_j,  D_xy = v_x × v_y.

A drag moves γ along a ray, γ(t) = γ + t·dir, so every `c_j` is affine in t and
so is the determinant. **One root, found by division — no search, no tolerance,
no iteration.** `nearestConcurrency` in `geometry/regularity.ts` does it by
sampling the same `solveIntersection` the scan uses, at t = 0 and t = 1, rather
than expanding the determinant by hand: two evaluations settle an affine
function, and sharing the solver means the two cannot disagree about where a
line is.

The direction matters and belongs to `view/controls.ts`, not to the model:
which offsets follow a dragged one is decided by the lock and the mode.
`dragDir` builds it — one axis up and the absorber down with the total held;
mirror mode carries the partner and charges both to γ₀; symmetric mode returns
null, since its moves are whole steps between the settings that keep the class
and there is no continuous path to solve along.

**The LI class is held for free.** With the total held the direction sums to
zero, so Σγ does not move and the class cannot. Jake's *"If we are staying in
LI class 0"* is not a constraint anyone had to impose — it falls out of which
offset absorbs the drag. With Σγ floating it drifts, which is what releasing
the total means everywhere else too.

### 20.2 Why the window is not optional

The roots lie on the rank-3 lattice generated by the three cross products,
whose ratios are irrational, so they are **dense**: with no bound on which
lines count there is always a root arbitrarily close and the drag would seize.
The visible rect is that bound, and it is the honest one — a concurrency off
screen shows nothing, so it is not a place to stop. Only crossings that land
inside it are offered.

That is also why the solver is installed from the view rather than living on
the γ set. The set owns the grid and the mode; only the view owns the window.
`gamma.ts` takes a `SnapProvider` and stays DOM-free.

Measured density, as the reach has to respect — **and the first figure here was
wrong.** I reported one root every ~0.0016 of a turn at radius 5. That counted
concurrency *points*, and the points are not the targets: the repeats of one
crossing all share a single γ. Enumerating distinct γ instead, over a 10×10
window, gives **17 in ±0.2 of a turn — a mean gap of 0.023**, about fifteen
times sparser than I said. Each one carries 11 points on average.

Which bears on two things. The reach of 0.05 is about two gaps, so it is doing
real work rather than never firing; and in thousandths mode the gap is ~23
clicks, so a fine wheel notch will essentially never land on a singularity by
itself. There is no `CATCH` — the nearest root in view always wins. Jake's
description of the result is better than "snap": *"We're not really snapping to
singularities, we're embracing them along the way."*

### 20.3 The blocker: the answer cannot be stored

The root lies in **Q(φ)**. γ is carried as exact rationals over 30000, and that
is not an implementation detail — it is what lets `singularTriples` *decide*
regularity instead of testing it. So:

```
exact crossing          t = 0.017794019398…
nearest γ can store     t = 0.0178              residual 6.0e-6
concurrencies reported, at the exact t           23
                        at the snapped t          0
```

Snapping to the nearest representable offset leaves the three lines up to
1/(2·30000) ≈ 1.7e-5 apart. `CONCURRENT_TOL` is 1e-9, so the view saw a tiny
triangle and not a crossing — **no pink hexagon.** Two ways out were put to
Jake: loosen the view's tolerance under snap, keeping γ exact; or let a snapped
γ leave the rational lattice, which would cost `exact()` and the link and
session round-trip. He chose the first.

So while snapping is on, `scanRegions` is called with `concurrentTol` 1e-4 and
`cluster` 3e-4. Both numbers are measured, and `tools/snap.test.mjs` pins them:

- **1e-4 reports every snap.** 300 of 300 random snaps, and separately 120 in
  the test's own sweep. The price is that about 3% of *unsnapped* positions
  also report one — which is honest, since those regions really are under 1e-4,
  and is only paid while you have asked to be shown near-concurrencies.
- **`cluster` needs 5×, and the first attempt at this number was wrong too.**
  It decides which families pass through a reported point, and on a sliver the
  perpendicular miss runs a small multiple of the inradius. I measured 3× as
  clean (0 of 2507) and it was not: a seeded sweep failed about one time in
  three. The cause was not the factor. `scanRegions` kept the **first** point
  of a cluster as its representative, so the census was measured from an
  arbitrary corner of the residual triangle — which is why 2× came out *worse*
  than 1×, a result that should have been the tell. Taking the cluster **mean**
  instead cancels the corners' offsets, and the progression becomes monotonic,
  as a tolerance should be. Over 1200 snaps and 15598 points:

  | factor | 1× | 2× | 3× | 4× | 5× | 6× |
  |---|---|---|---|---|---|---|
  | under-counted | 35 | 16 | 6 | 5 | **0** | 0 |

  Every point resolved at every factor; only the family census was at risk.
- **Everything resolves.** 1853 snapped concurrencies, 0 nulls, and all of them
  hexagons: 1145 K122 thick, 708 K113 thin. Which is exactly the "usually just
  pink hexagons" Jake expected, arrived at from the other end.

### 20.4 One root lights the patch

Worth knowing before using it: landing on a crossing is not one hexagon.
Quasiperiodicity fires a crossing's repeats together, so a single snap reported
19–23 concurrencies across a 10×10 window. The spoke and its images all appear
at once, which is the thing to look at — and is what makes this a usable
instrument for §17.17's coloring question rather than a curiosity.

### 20.5 What it is not

- **Not persisted.** A way of dragging, like which axis is selected and like
  `symmetric` and `mirror` beside it. A page comes up with it off.
- **Not on wheel notches.** A notch is a deliberate step onto a round offset,
  and `snapStep` exists to land it there. Only a drag is the continuous sweep
  the snap is for — which is why `ui/reticulum.ts` now reports *how* a move
  arrived, `"drag"` or `"notch"`, and stays a pure view that does not interpret
  it.
- **Not a change to the regularity verdict.** `singularTriples` is untouched
  and still exact. A local triple point is not a global singularity, so the
  meter goes on saying "regular, proved" — correctly. The loosened tolerance
  changes what the *scan* reports, which is what draws the 2k-gons, and nothing
  about what is proved.


### 20.6 The hexagon did not draw — the stacked set was quantized, not clustered

Jake, 2026-12-07: *"when I reach a singularity in the thousandths mode, I don't
see the spokes displayed. I understand that at that 'irrational' value, there
should be three rhombs affected."*

Right, and the fault was mine. `stackedCrossings()` found superposed rhombs by
counting those that shared a `toFixed(6)` key. Measured:

```
EXACT γ    rhombs 243   stacked keys 10   max pile 3
SNAPPED γ  rhombs 243   stacked keys  0   max pile 1
```

So on a snapped γ **nothing was stacked**, and everything gated on `isStacked`
— the suppressed fill, the suppressed arc, the pseudo edges that are the only
drawing of a superposition — behaved as if the grid were regular. The tiling
drew three overlapping rhombs where the hexagon belonged.

The residual is ~1.7e-5 and the key resolves 1e-6, so the three crossings land
in three different cells. But the deeper fault is that **a grid is not a
neighborhood**: two points a thousandth of a cell apart can still fall either
side of a boundary, so the old key would have been wrong eventually even
without the snap. It survived only because an exact concurrency agrees to six
decimals whichever way the rounding goes.

Now the cells are buckets of the coincidence tolerance and each point is
compared against the nine around it, which no pair within the tolerance can
escape. The tolerance follows the mode — `SNAP_TOL` under snap, 1e-6 otherwise
— and the keys put into the set are still each rhomb's own, so every caller
looks up exactly as before.

The same reasoning fixed `scanRegions`' representative; see the `cluster` row
in §20.3.

### 20.7 Telling the hexagons apart, and saying so in the sum text

Two asks from the same message, and one of them is a loan from the other
project.

**A₆ green, O₆ pink.** Both hexagons were `#e3a0cb`, split from the octagon and
decagon by family count — which cannot tell them apart, since both have three
families. The roof already had a convention, in Jake's own words in
`wieringa-roof/EXCEPTIONAL.md`:

> O₆ is the thick hex/Long/L. It projects 2 thicks and a thin on each side. It
> is filled with **pink** gas. A₆ is the thin hex/Short/S. It projects a thick
> and two thins on each side. It is filled with **green** gas. F₂₀ is filled
> with **Lavender (purple)** gas.

And the angle codes line up with it exactly: `122` is 2 thick + 1 thin, so
`122` **is** O₆, and `113` **is** A₆. A roof's skewb and a pentagrid's 2k-gon
are the same object seen from two sides, so the color follows `r.code` now and
the two projects can be read against each other. The green is matched to the
pink in weight (luma 190 against 185) rather than chosen for itself, so neither
hexagon reads as the more important one. The lavender was already right.

**The verdict is colored, and counted.** Jake: *"I would like to see a colored
indication in the sum text indicating that we have detected one."* The Penrose
heading is the only place the sum is written as text — `✓ Σγ≡0 · LI 0 · ✓
singular` — and it is already rewritten on every draw, so the flag costs no
plumbing and cannot go stale. It is a `.singular-flag` span taking
`var(--singular)`, the pink hexagon's own hue, lifted rather than reflected for
dark mode as §19.3 requires of a hue.

It carries the **count**, because the count varies and the variation is the
useful part: along one ray the configurations hold anywhere from 2 to 19
concurrencies (§20.8), and the rich ones are the ones worth stopping at. The
hover names the shapes by their A₆/O₆ names.

### 20.8 The catalog, and why the list has structure

*"If there is another singular configuration further on. Go to it. It may even
be prudent to make a list."*

There is, and a list is very feasible. Enumerated along one ray — dragging γ₁
with γ₄ absorbing, from (0.11, 0.23, 0.31, 0.17, −0.82), over a 10×10 window:

| t | triples | points | shapes |
|---|---|---|---|
| −0.1684597 | 012, 134 | 16 | 10 O₆, 6 A₆ |
| −0.1429298 | 013, 234 | 10 | 6 O₆, 4 A₆ |
| −0.1271515 | 034, 124 | 5 | 3 O₆, 2 A₆ |
| −0.1182395 | 024, 123 | 5 | 3 O₆, 2 A₆ |
| −0.0872017 | 013, 234 | 10 | 6 O₆, 4 A₆ |
| −0.0625114 | 024, 123 | 14 | 9 O₆, 5 A₆ |
| −0.0369815 | 034, 124 | 16 | 10 O₆, 6 A₆ |
| −0.0225617 | 012, 134 | 3 | 2 O₆, 1 A₆ |
| **0.0029682** | 013, 234 | **19** | 12 O₆, 7 A₆ |
| 0.0276585 | 024, 123 | 15 | 9 O₆, 6 A₆ |
| 0.0676083 | 012, 134 | 16 | 10 O₆, 6 A₆ |
| 0.0833866 | 024, 123 | 4 | 3 O₆, 1 A₆ |
| 0.0931382 | 013, 234 | 3 | 2 O₆, 1 A₆ |
| 0.1089165 | 034, 124 | 16 | 10 O₆, 6 A₆ |
| 0.1488662 | 013, 234 | 16 | 10 O₆, 6 A₆ |
| 0.1735565 | 024, 123 | 19 | 12 O₆, 7 A₆ |
| 0.1990864 | 034, 124 | 2 | 1 O₆, 1 A₆ |

Four facts worth having before building any navigation for this.

**1. Every one is a triple point — max k = 3 throughout.** Never four lines,
never five. A 4-line concurrency is codimension 2 and a ray misses it, so no
octagon or decagon is reachable by dragging one offset. The purple is
unreachable this way; it needs the sum, or two offsets at once.

**2. The triples come in pairs, and the pairing is exactly the lone family.**
012 with 134, 013 with 234, 034 with 124, 024 with 123. Reading §20's
`TRIPLES` table, each pair is the two triples sharing the same **L**: 012 and
134 both have L = 1, 013 and 234 both have L = 3, and so on. Both members fire
at the same γ because the condition that fires is the one on L.

**3. The L = 0 pair never appears, and provably cannot.** 014 and 023 are
missing from the whole list. 023 involves none of the moved families, so its
condition is constant along the ray. And 014's is too, which is prettier:
moving γ₁ by +δ and γ₄ by −δ changes its determinant by δ(D₀₄ + D₀₁), and
D₀₁ = sin 72° while D₀₄ = sin 288° = −sin 72°, so **ΔF = 0 exactly**. Dragging
γ₁ against γ₄ freezes two of the ten triples. A different absorber frees them
and freezes a different two — which is a reason to expose the lock as part of
the exploration rather than treat it as plumbing.

**4. The yield is lopsided, 2 points to 19.** Worth showing in any list, since
a configuration with two hexagons in the window is barely worth stopping at
and one with nineteen is the spoke and all its images at once. The two richest
here, both 19, are the two different lone families 3 and 2 — not obviously a
coincidence, and not checked.

#### Open, and for Jake

- **Σγ = 0 is a bad default.** Jake: *"The first sum is 0 which is unfortunate
  because it is so exceptional."* Agreed — the uniform γ at Σγ = 0 is the
  maximally singular point, the one the guard has to nudge off, so the page
  opens on the least generic grid there is. What it should open on instead is
  a decision, not a fix: a generic LI-class-0 γ loses the sun and star that the
  narrative pages are about.
- **How to represent them at all.** Still open, and the thing the colors above
  only start on. The roof's answer was glass solids filled with gas; a
  pentagrid has to say it in the plane.
- **Where a list would live, and whether it should navigate.** The
  measurements are here; the control is not designed. A next/previous pair on
  the reticulum is the obvious shape, with the point count beside each entry.


### 20.9 Two layout asks (Jake, 2026-12-07)

**The reticulum's buttons get a row of their own.** *"On reticulum, add third
(new) line at the bottom, move and center `presets` and `settings` button
there."* Each row now says one kind of thing: the modes you set on the γ vector,
then the three exponents, then the two catalogs. On the end of the mode row the
buttons also pushed its width around as the checkbox labels changed — adding
`snap` to that row is what made it visible — so a row of their own is steadier
as well as tidier. `.ret-bumps` is a `.ret-tools` with `justify-content:
center`, so its type and spacing cannot drift from the two rows above it.

**The moiré reticula cascade at the right edge instead of sitting abreast.**
*"place panel A to hug the right, B slightly underneath A, down the heading
height and to the left so you can read the `B γ` on it."* Two panels abreast
took the whole width and covered both canvases, which are the thing being
compared. Stacked at the right they cover one corner, and both bars stay
readable for two different reasons: A's because B starts a whole heading lower,
B's because it juts out to the left of A's edge.

One thing had to change underneath for this to be correct rather than
approximately right. `FloatingPanelOptions.x` and `.y` now take a **function**
as well as a number, resolved when the position is needed rather than at mount:

> "hug the right" is a fact about the viewport, not a number. An x captured at
> mount is wrong the moment the window is resized, and `resetPlace` — which is
> the button Jake was asking about — would then put the panel back somewhere it
> no longer belongs.

So the stored state starts as null and `place()` is the only thing that resolves
a start, which is what makes the function form work at all. `tools/floating.test.mjs`
pins it by widening the viewport between the mount and the reset, and the
cascade by the property rather than the constants: B clears A's heading by
exactly one heading, and B's left edge is left of A's.

The constants are named against their sources — `PANEL_W` 300 from
`lib/css/panel.css`, `BAR_H` 28 for one `.float-bar`, `CASCADE_X` 64 as enough
of B's bar to read "B · γ" on it.


### 20.10 Symmetric mode with the sum floating is a path, not a step

Jake, 2026-12-07:

> Reticulum set up. symmetry, snap, Sum floating. Not showing singularity.
> examples: gamma moving 40 * 5 to 41 * 5 Sum = 200. Expected singularity
> display. Just see tiles shifting. 65 to 66, 80 to 81, etc.

`dragDir` returned null for symmetric mode outright, so the snap was never
consulted and a drag there was an ordinary drag. The reasoning in §20.1 was
written for symmetric mode with the total **held**, where the offsets step
between the discrete settings that keep the class — a jump of 1/n, genuinely
not a path. With the total **floating** all n offsets move together
continuously, which is as good a ray as any, and the guard should never have
covered it. One word: `symmetric ? (sumFloat ? ones : null)`.

The roots are there. At γ = 40 thousandths the nearest is 0.33 of a thousandth
away, at **γ ≈ 40.3252**.

**Correction to what I first reported here.** I listed seven roots between 40
and 41. That came from a walk that stepped past each root and asked for the
nearest again — which keeps re-finding the same neighborhood from the other
side, so the list was one root seen seven ways. Enumerated properly there is
**exactly one root between 40 and 41, and none between 41 and 60**:

| window radius | roots in 40–41 | roots in 40–60 |
|---|---|---|
| 6.6 (the default view) | 1 | 1 |
| 5 | 1 | 1 |
| 3 | 1 | 1 |
| 2 | 0 | 0 |

So the uniform ray is **sparse, not dense** — the opposite of the general case
in §20.8, and for a reason: a uniform shift moves all n families along their
own normals at once, which is not a translation of the plane, and for most
triples the determinant barely moves at all. Few integers get crossed. Zoomed
in past radius 2 there is nothing to catch for stretches of twenty thousandths
and more, which is worth knowing before using the mode there.

**And every root is K113 — 30 points of thin hexagon, no O₆ at all.** Thirty
because the five-fold symmetry carries one crossing into its whole orbit. That
is a fact about the uniform ray worth keeping: off it the two hexagons come
mixed, roughly 3 O₆ to 2 A₆ (§20.8), and on it the thick one never appears.

Σγ moves n times as fast as any one offset here, so the uniform ray crosses LI
classes freely — at γ = 40.32 the sum is ≈ 201.6 thousandths, which is no
class in particular. That is what releasing the total means, and it is the
opposite extreme from the held case, where Σγ cannot move at all.


### 20.11 The notch is where the roses are — and Jake was right twice

Jake, 2026-12-07, on 21:47:25 locally:

> You're telling me there are too many separate events going on to stop and
> look at one root. I'm saying that all these intersections happen at the same
> settings… I can see them flipping on alternating hexes. I expect to see
> colored hexagons on those locations, I expect the sum (40 times 5 or
> whatever) to show a warning color indicating that it's stopping and smelling
> the roses, then, when I go forward, I expect either 41 * 5 in the sum or
> another (unlikely) singularity.

**He was right about the simultaneity, and I had argued the opposite.** I said
the window holds too many roots to stop at the one he was watching. It does not:
the measurement in §20.10 says there is **one** root between 40 and 41, and the
30 concurrency points it carries all belong to it. The intersections do all
happen at the same setting; the five-fold symmetry sees to it. What I had
offered as an explanation was a misreading of my own numbers.

**And he was testing with the wheel, which I had exempted from the snap.** That
was the actual fault. §20.5 said a notch is "a deliberate step onto a round
offset" and so should not be bent — true, and not a reason to pass through a
singularity. The rule wanted was already written in `ui/wheel.ts` for the
thirds:

> a detent is taken only when it falls strictly between where you are and where
> the plain step would have put you: sitting on one, the next notch leaves it.

So a notch now asks for the first root **in the direction of travel**, in a
window that opens just ahead of here and closes at the plain step. One-sided, by
the same `nearestConcurrency` the drag uses — the root nearest zero inside a
one-sided window IS the first root ahead, so no second mechanism was needed.
Nothing in the window and the notch lands where it meant to.

"Just ahead" is **one whole numerator**, not an epsilon. A γ parked on a
singularity is the nearest representable value to it, up to half a numerator
away, so a hairline window would rediscover the root underfoot and the wheel
would seize. Real gaps are a thousand numerators wide, so nothing is stepped
over.

**Two things followed that were not asked for but are the same bug.**

The fine notch was a plain increment, `cur + 1/1000`. That was right while γ was
always already on the thousandths grid — adding a thousandth kept it there. A
detent breaks the assumption: stop at 40.3333 and plain increments give 41.3333,
42.3333, off the grid forever. Jake asked for *41*, not 41.33. Both notches now
land on the next multiple of their unit, which on an on-grid value is the same
+unit it always was.

And the sum says so. `.ss-readout.singular` takes `var(--singular)` — the
hexagon's hue, bold, with the bed tinted behind it. Not the `warn` red beside
it, which means a push was refused; this means the opposite, that the wheel
found something and held. The strip **asks** rather than being told, because the
answer depends on γ and the window together and only the view sees both: the
view reports its count onto the set while drawing, and because the view
registers its γ listener before any control does, the number the strip reads is
the one just drawn.

The sequence, measured, from γ = 40 × 5:

| notch | γ (units) | Σγ | concurrencies |
|---|---|---|---|
| — | 40.0000 | 200.00 | 0 |
| 1 | **40.3333** | 201.67 | **10** |
| 2 | 41.0000 | **205.00** | 0 |
| 3 | 42.0000 | 210.00 | 0 |
| 4 | 43.0000 | 215.00 | 0 |

Which is what he said he expected, line for line.

**On "maybe you have to test this on Q(φ)".** Fair, and the answer is that the
solve already is exact — the root is found in Q(φ) by division, not searched for
(§20.1). What cannot be exact is *storing* it: 40.3252 is not representable over
30000 and becomes 40.3333, one third of a thousandth off. That is the whole of
§20.3 and the reason the display tolerance is loosened. The 10 concurrencies in
the table above are reported from the stored, rounded γ — so the chain holds end
to end, exact where it can be and measured where it cannot.


### 20.12 Holes in the tiling: the stacked set was derived twice

Jake, 2026-12-07, on the deployed snap:

> This is working beautifully, There are even octagons. There's a bug where the
> K-gons are not completely filled or drawn. black diagonals in some settings.
> rather consistent I believe. But the wonderful thing is I don't have to set
> scrolling to thousandths. I get a tour of all the phase flips just by
> wheeling.

Nothing was drawing black. Measured across every layer at a snapped γ, the only
fills are the two rhomb colors and the hexagons', and the only strokes are the
grid's five family colors and the edges' `#777`. The black was the **ground**,
seen through holes in the tiling.

**The count.** At one snapped γ: ten hexagons, which account for thirty rhombs,
and **fifty-two rhombs removed**. Twenty-two tiles taken out with nothing drawn
over them.

**The cause was deriving the same fact two ways.** A rhomb is suppressed so a
2k-gon can be drawn in its place, so the only honest test is whether there *is*
one. Instead `stackedCrossings` found piles by distance between crossings while
`scanRegions` found concurrencies by inradius, over different regions, and the
two could disagree in both directions:

- **More removed than covered — a hole.** `collectRhombs` works from a padded
  line-index range, the rect plus five lines each way so edge tiles come out
  whole, and returns rhombs generated well outside the grid rect the scan
  looks at. Piles out in that padding were suppressed and never replaced.
- **Fewer removed than covered — leftovers under the K-gon.** Clipping the
  clustering to the scanned rect fixed the holes and produced this at the
  rect's edge, where a concurrency is inside and one of its three crossings is
  a hair outside. 8 of 59 settings. The 2k-gon paints over them, but it does
  not take their edges or arcs with it.

So the clustering is gone and `stackedCrossings` reads the **reported
concurrencies**: a rhomb is stacked iff its crossing is within the coincidence
tolerance of one. Every removal then has a 2k-gon by construction, and a
2k-gon's own crossings sit within ~5e-5 of it — far inside the tolerance — so
none is missed. 0 holes in 24 seeded settings and 800-odd K-gons.

**What the merge tolerance is actually doing.** Worth recording, since §20.3
chose 5× on a guess that distinct concurrencies are far apart. They are, by a
wide margin: at one uniform-ray setting the raw degenerate points fall into
groups whose members are 1.2e-5 to 5.0e-5 apart — the corners of one residual
triangle — and the nearest *distinct* pair is **0.555**. Four orders of
magnitude of daylight. 5e-4 is safely inside it.

**Octagons.** Jake saw them and they are real: at that setting the census is 88
hexagons and 2 four-line points. §20.8's "every one is a triple point" was
measured on a single-offset drag and is true of that ray only — the uniform ray
brings four lines together often enough to meet, and a decagon turned up once
in the sweep.

**And the thing worth keeping from his message**, since it was not what the
feature was designed for: *"the wonderful thing is I don't have to set scrolling
to thousandths. I get a tour of all the phase flips just by wheeling."* The
notch detent of §20.11 makes the **coarse** wheel a tour as well — every
singularity between here and the next tenth is stopped at in turn. That is the
mode working better than specified, and it is the reason to leave the detent on
both notch sizes rather than only the fine one.


### 20.13 The blank triangle: the probe has to clear the residual

Jake, 2026-12-07, on 22:33:17 from Pages:

> I still see quite a few holes… White diagonal holes (light mode) on repeated
> green hexes. White isoceles triangle. Like a side was missed on. The hexagon
> leaving a blank triangle. Kind of rare

§20.12 fixed *which rhombs* get suppressed. This is the other half: the 2k-gon
drawn in their place was the wrong shape.

`resolveConcurrency` builds its outline by walking the 2k sectors around the
point, sampling each one at a fixed radius and reading the K-tuple there. At an
**exact** concurrency the three lines meet at a point, so any radius inside the
sector gives the same answer and the radius is arbitrary — `PROBE = 1e-4`,
chosen only to be small against the line spacing of 1.

At a **snapped** concurrency the lines miss each other by up to ~5e-5. A probe
at radius d sees that displacement as an angular error of about ε/d:

| probe | ε/d at ε = 5e-5 | against an 18° half-sector |
|---|---|---|
| 1e-4 | 0.5 rad = **29°** | crosses into the next sector |
| 1e-2 | 0.005 rad = **0.3°** | safe by a factor of sixty |

So the probe stepped over a line, read a K off by one in one family, and that
corner landed **one whole generator** away. Measured: **162 of 750 K-gons had a
corner off by exactly 1.0000**, and every single one was a `113`. That is why
Jake only ever saw it on the green hexes — the thin hexagon has the narrowest
sectors and so the least angular margin — and why a displaced corner reads as
a missing side with a triangle behind it.

The probe is now a parameter. The default stays 1e-4, so `growth.ts` and
anything else resolving an exactly singular γ keeps the tighter radius, which
is less likely to meet a fourth line on its way out; the view passes 100 ×
`SNAP_TOL` while snapping is on. Snapped outlines are then **bit-identical to
the exact ones** — 0 deformed of 750, worst corner error 0.00000.

#### Why there were two bugs and not one

Both are the same oversight in different places, and worth naming together: a
snapped γ is *near* a singularity, and every piece of machinery written for an
*exact* one has a tolerance hiding in it somewhere.

- `stackedCrossings` hid one in a `toFixed(6)` key (§20.6).
- `scanRegions` hid one in keeping the first point of a cluster (§20.3).
- The suppression and the scan hid one in using different regions (§20.12).
- `resolveConcurrency` hid one in a probe radius (§20.13).

Four of them, all invisible while γ was exact, all exposed the moment it was
only close. The pattern is worth remembering before adding anything else that
reads a concurrency.


### 20.14 `sync`: the two reticula as one (Jake, 2026-12-08) — BUILT

> Add a sync button on the header which will cause both reticulums to behave
> identically. When it's active, it will be active on both. It will allow
> viewing of different layers side by side and have them match.

A chip in each reticulum's title bar, beside `restore`. It is the deliberate exception
to §12's standing arrangement — *"the sides are otherwise independent, two free
reticula, each with its own Σγ"* — and not a retreat from it. With one γ on
both sides the moiré is gone **by construction**; what the pair becomes instead
is one tiling seen two ways. Put the grid on the left and the tiling on the
right, or the friends against the Ammann bars, and they line up, because they
are the same object.

**The whole γ state travels, not just the offsets.** `captureGamma` is the same
snapshot the session and the slot already carry, so symmetry, the lock, the
generation and the normalization all come along — they have to, since two sides
at different generations are a tiling and its *deflation*, which is the one
thing "identical" cannot mean. `snapping` goes with them too: it is how a
reticulum behaves, and behaving identically is what was asked for.

**The side you press is the side that wins.** Jake, correcting the first
attempt: *"I wanted the sync button to be on the reticulum and its action to be
to copy its setting onto the other. (to the right of restore)"* — which settles
both the place and the direction. I had put it on the canvas headers and made A
a standing authority; a control that sits on one particular reticulum has only
one honest reading, and pressing B's takes B's settings to A. After that the
two move together in both directions, and unsyncing lets them go.

Nothing in `view/controls.ts` had to change for the move. `FloatingPanel`
already exposes `barExtras` as a public slot — it is where
`mountFloatingReticulum` puts `restore` — so the page appends its own chip
after it and that is "to the right of restore".

Turning it on re-pairs the scales and puts B back in register, because adopting
A's generation moves λ and λ is what the two sides convert their views through.

**Two details worth their lines.** The mirror carries a reentrancy flag:
`restoreGamma` fires the far side's listeners and one of them is the mirror
pointing back, so without it the two hand γ to each other forever. And the
button keeps its word in both states, unlike `merge`. "merge" and "split" are
both things you can do, so naming the other state reads as an instruction;
"unsync" is not a word anyone wants, so this one says what it is and lights
when it is on — `.ret-sync.on`, in the accent, the same chip shape as
`restore` beside it. Both copies light together, which is the whole of *"when
it's active, it will be active on both"*.

**Not in the link.** `copy link` writes both γ, so a shared link reproduces the
picture exactly; what it does not carry is the button's state, so the recipient
gets two sides that happen to agree rather than two sides tied together. Worth
adding to the query beside `merge` if it ever matters.


### 20.15 Concurrency dots (Jake, 2026-12-08) — BUILT

> Grid intersection dots are all one color. Highlight them when the
> intersection dots are a singularity 3 or more.

A dot where three or more gridlines pass is not a crossing of the pair that
drew it — it is a singularity — so it is drawn as one: larger, opaque, ringed,
and **in the 2k-gon's own color**. Green for A₆, pink for O₆, lavender for the
octagon and the decagon, the decagon's mark larger again.

The color is the point rather than decoration. A dot on the grid then says
which figure the dual has at that point, which is the pentagrid and its tiling
agreeing about the same place — and it is exactly what §20.14's `sync` was
asked for: grid on one side, tiling on the other, reading the same thing. At
Σγ = 0 the census is 28 O₆, 14 A₆ and one lavender decagon, the five families
through the origin.

**Collected, then drawn once.** Every pair of the k families through a point
draws that point, so marking it where it is found would stack C(k,2)
translucent discs — six of them on a decagon, which would come out nearly
black and read as a different kind of mark. They go into a map keyed by screen
position and are drawn in one pass over the ordinary dots.

**Two things had to change behind it.**

`scanSmallRegions` bailed out unless the tiling, the meter or the loupe wanted
the scan — and the dots are often the only thing on, since a grid with dots
and nothing else is how you look at a pentagrid. `features.intersectionDots`
now counts as a reason to run it.

And `reportConcurrencies` sat *behind* `updatePenroseStatus`'s
`if (!penroseStatus) return`, so on any page without a Penrose section the
count the sum strip colors itself from was never refreshed. Found while
measuring the dots, fixed where it was: the count is reported before the
guard, since it is for whoever asks and not for the heading.

`Resolution.x,y` is in tiling coordinates and the dots are in grid
coordinates, so the 2k-gon cannot be looked up from the grid side.
`resolutionAt` is built alongside `currentResolutions`, keyed by the
concurrency's own grid position, rather than resolving everything twice.

### 20.16 On roof and grow: the seeking is there, the SHOWING is not (Jake, 2026-12-12) — BUILT

> I notice that the snap logic is not implemented on roof and grow's page.

He means the whole of §20 — the feature that seeks singularities *and displays
them*, *"usually just pink hexagons"*. The seeking is already on both pages.
The showing is not, and the showing is the half you can see.

**What is already wired.** Three pieces, each shared rather than copied:

- the `snap` checkbox. `mountFloatingReticulum` → `mountReticulum` builds it
  into `.ret-tools` beside `symmetry` and `mirror`, and roof.ts and grow.ts
  both call it. `foldSliders` folds only the γ slider bank, not the reticulum.
- the provider. `createGrowthView` builds a `createPentagrid` underneath
  itself, and that is what calls `setSnapProvider`. Measured: same γ, same
  direction, `snapAlong` returns `-0.017031789337586173` on a growth view and
  on a method view — the same root to every digit.
- the report. Growth's `redraw()` **is** `handle.redraw()`, the pentagrid's own
  draw, which runs `updatePenroseStatus()` and calls `reportConcurrencies`
  before its `if (!penroseStatus) return` guard — the guard §20.7 put the call
  in front of for exactly this reason. So the reticulum's `singular` dot has
  its feed.

**And the window follows the picture**, which is what I got wrong first. I had
said growth never touches the inner pentagrid's view, having grepped
`growth.ts` for `setView` and found none. The view is not pushed, it is
PULLED: `pentagrid.ts` hands the layers hook
`getView: () => ({ scale, x: viewX, y: viewY })`, closing over its own live
view, so the pentagrid's pan and zoom ARE the roof's. Measured, one γ and one
direction, moving the roof:

| the roof's view | the snap root |
|---|---|
| default, scale 60 | −0.017032 |
| zoomed in, 240 | −0.044690 |
| zoomed out, 20 | +0.005530 |
| panned to x = 40 | +0.008070 |

A grep for the writer is not a search for the reader. The lesson is the §21.3
one in another costume: I inferred the wiring from an adjacent fact instead of
measuring the thing itself.

**What is actually missing.** Every object §20 draws belongs to the pentagrid:
the K-region fills in O₆ pink and A₆ green (§20.7), the spokes, the
concurrency dots (§20.15), and the `✓ singular n` readout in the panel
heading. Roof and grow draw their own tiles from `currentRhombs()` through
their own camera, and have no panel at all. So a snap there moves γ exactly as
it does on method and the picture says nothing about it.

Roof's `2k-gons` and `resolve` are the nearest thing it has, and they are a
different drawing: `resolveConcurrency`'s chosen outline, which is the
singularity RESOLVED, where §20 shows the superposition itself in the shape's
own color. Both are worth having and neither substitutes.

So the work, when it comes, is a display job on the growth side — the fills
and the dots in growth's own projection — not a snap job. Nothing in
`geometry/` or in the provider needs to move.

**`collectRect` is left alone**, and Jake's rule for it is recorded here
because it belongs to the same conversation:

> You want the rule, use the rectangular boundary shape, any foreshortening
> will not change that original boundary. Moving and zooming will show what
> the patch would have been in perspective.

`growth.ts`'s `collectRect` does the opposite today: it widens the collected
region by 1/sin(elevation) and turns it by the azimuth — *"Undo both, then
take the axis-aligned bound"* — and then caps it, *"accept that the far edge
thins out rather than paying for the whole plane."* That cap is the rule being
violated rather than applied: under the rule the patch is the flat rectangle,
the tilt shows it in perspective, and the far edge simply runs out of tiles.
Changing it changes what the roof DRAWS, so it waits for its own go-ahead.
Jake, 2026-12-12: *"leave collectRect alone for now."*

#### 20.16a Step 1: the roof learns the two hexagons (2026-12-12) — BUILT

> start working on 20.16. This is all about displaying phase flips. phase flips
> are singularities. 2K-gons. It's also about non-penrose LI. These phase flips
> are the two hexagons, dodecagon, and now octagon because non-penrose LI. These
> are rhombic zonahedra as previously documented somewhere.
> […] More concerned with roof than grow.

**The documentation he means is §8.2**, Dietl's Lemma 6 ladder — the spine of
the unbuilt 3D section:

| the 2k-gon | k | π(C^k) | the solid |
|---|---|---|---|
| thick hexagon `122` | 3 | π(C₁³) | O₆, a golden rhombohedron |
| thin hexagon `113` | 3 | π(C₂³) | A₆, the other one |
| octagon `1112` | 4 | π(C⁴) | **B₁₂, Bilinski's rhombic dodecahedron** |
| decagon `11111` | 5 | π(C⁵) | **F₂₀, Fedorov's rhombic icosahedron** |

So the shapes are two hexagons, an octagon and a decagon, and the *solids* are
two rhombohedra, a dodecahedron and an icosahedron. **"Dodecagon" is almost
certainly B₁₂ named by its faces** — the octagon's solid — since at n = 5 there
is no dodecagon at all: a 12-gon needs k = 6, and k ≤ n. One word from Jake
settles it. §8.2 also has the rung above, K₃₀ the triacontahedron at k = 6,
which the pentagrid reaches only off n = 5.

And the octagon being *"now"* is right: on the Penrose class the common sights
are the hexagons and, at Γ = 0, the decagon. The octagon turns up off the
class — Jake, watching the snap: *"There are even octagons."*

**What was wrong, and it was one line.** `view/growth.ts`'s `2k-gons` layer
split on `families.length > 3`: pink for any hexagon, purple for the rest. Both
hexagons have **three families**, so the one thing a family count cannot say
was the one thing that had to be said. Its comment called that *"the split the
flat page uses"*, which had been stale since §20.7 taught the flat page to
follow the ANGLE CODE instead.

Measured at Γ = 0 in an 800×600 window, the roof now draws **34 O₆ pink, 18 A₆
green and one lavender decagon**. Before, those 52 hexagons were one pink.

**`view/singular.ts`**, a module of its own, keyed by angle code. The inks were
three literals in `view/pentagrid.ts` and growth carried its own coarser split,
which is one fact in two tables — the same shape of bug as the VE balls' color
earlier the same day, and the same cure `view/pool.ts` already is for the index
balls. The module holds hues only: the flat page fills a K-region solid, and
the roof needs a wash you can see the seated tiles through, so `singularWash`
takes the caller's alpha and a channel multiplier for the outline.

**A naming conflict I thought I had found here — there is none.** I read §8.2's
*"A6 = the acute (long, prolate) rhombohedron"* against the roof's *"O₆ is the
thick hex/Long/L"* and called them contradictory. They are not, and §20.16f
has the measurement that settles it: **`thick`/`thin` name the HEXAGON and
`acute`/`oblate` name the SOLID**, and the pairing crosses over — the thick
hexagon lifts to the oblate (smaller) rhombohedron. Everything in the tree was
already right.

**Still to do**, when he wants it:

- the **solid** itself in the shape's color. Its facets are family-colored by
  design — bands, crosses, the mixed face — so this is not a recolor: it wants
  a cue that does not fight that, probably the face outline or a halo.
- the **census** in the solid note, which is §20.7's `12×O₆, 7×A₆` tally. The
  note already names one shape (`res.name`); what it cannot say is how many of
  each are in view, which is what makes a snap worth stopping at.
- **grow**, which shares the layer and so already got the colors — the rest
  follows roof.

#### 20.16b Two bugs behind it, found by Jake looking (2026-12-12)

> It looks like it's seeking, but I don't see the red text indicator. Also I
> don't see the green hexes, and only on the 0,0,0,0,0 sum 000 page

Two separate faults, and the second explains the *"only on Γ = 0"* exactly.

**B1. The scan short-circuits on roof, so the count is always zero. FIXED.**

The red indicator is `.ss-readout.singular` — crimson `#c2185b` and bold on
the reticulum's sum, with the bed tinting pink. It reads
`set.snapping() && set.concurrencies() > 0`, and the count is reported by the
VIEW while it draws, from `updatePenroseStatus`.

But the scan that produces it is the expensive call in the file, so it
short-circuits when nothing would read the result: no loupe, no meter, no
`penrose-tiles`/`penrose-edges`, no intersection dots. **A growth view draws
its own tiles**, so the pentagrid's own tiles layer is off and all four tests
fail — the scan was skipped and `reportConcurrencies(0)` ran on a page where
the snap works perfectly.

Measured at Γ = 0, an 800×600 window: method reported **39** concurrencies and
roof reported **0**. With `needsScan: true` on the growth view's
`createPentagrid` call, roof reports 39 too.

The gate's test was right from inside and wrong from outside: *"nothing would
read the result"* could not see the page. The count is for whoever asks, and a
page is an asker a view has no way to notice, so the page declares it.

**B2. `stacksOf` quantizes where it has to cluster. FIXED — §20.16c.**

`view/growth.ts` groups the superposed rhombs by
`` `${r.x0.toFixed(6)},${r.y0.toFixed(6)}` `` — a 1e-6 string. The snap's root
lies in Q(φ) and is not representable over `den = 30000`, so a snapped
crossing's rhombs sit up to **1.7e-5** apart: seventeen cells. They land in
three different groups, `group.length < 2` throws them all out, and the roof
draws no 2k-gon at all. At Γ = 0 the crossing is exactly (0, 0), every key
agrees, and you see them — which is the whole of Jake's *"only on the
0,0,0,0,0 sum 000 page"*.

Measured, same view: at Γ = 0, **53 2k-gons drawn / 39 concurrencies scanned**;
at a snapped singularity, **0 drawn / 10 scanned**.

**This is §20.6 for the third time** — *"the hexagon did not draw: the stacked
set was quantized, not clustered"* — and §20.12 already found the cure:
**read the scan's list instead of deriving a second one.** A coarser
`toFixed(4)` is not the fix and §20.11 measured why: quantizing splits
whatever straddles a cell boundary, and a 3× tolerance failed one seeded sweep
in three.

**Why it was not fixed in the same pass.** growth identifies a stack by the
exact string of its crossing, and that string is load-bearing in five more
places: the seat map, `readingPlan`'s cache key and its site list,
`stackKeysOf`, `isOnStack`, `patchLevels`. The seat lookup matches a
concurrency's key against `byPoint`, which is keyed by the rhombs' own
`x0.toFixed(6)` — so handing `stacksOf` the scan's cluster MEANS breaks every
one of those matches, and the cascade that §5.-1a fixed rides on them.

The shape of the fix: the pentagrid already computes which rhombs are stacked,
from its own scan and at its own tolerance (`stackedCrossings`, which §20.12
made read the reported concurrencies). Expose that through the layers hook as
sites-with-members, let growth's `stacksOf` and `isOnStack` read it, and
canonicalize every key through one `keyOf(rhomb)` so the seat and plan maps
keep matching. One derivation, in the place that owns the tolerance.

That is a change to growth's identity scheme with the reading cascade standing
on it, so it waits for its own go-ahead rather than riding along with a
one-line gate fix.

#### 20.16c The keying: one clustering, in the place that owns the tolerance — BUILT

§20.16b's B2, fixed. `view/growth.ts` now reads the pentagrid's piles instead
of deriving its own.

**`PentagridParts.stackSites()`** is the new contract: for each singularity in
view, the scan's crossing (a cluster mean), its resolution, the rhombs piled
on it, and **one canonical key**. Three things a host drawing its own tiles
cannot get right alone, and growth had its own version of all three:

| what | growth had | the pentagrid has |
|---|---|---|
| the crossing | rhombs grouped by a 1e-6 string | the scan's clusters, at `coincidenceTol()` |
| the resolution | `resolveConcurrency(pg, c)`, default probe `1e-4` | the probe this γ needs, `100 × SNAP_TOL` under snap (§20.13) |
| the identity | each rhomb's own string | one key per pile, every member agreeing |

The key is the first member's own `toFixed(6)` string, so the FORMAT is the one
growth's maps already used and only the agreement changed. `keyOf(r)` maps a
rhomb to its pile's key, or to its own string when it is on no pile — so the
fifteen sites that keyed by crossing (the seat map, `readingPlan`'s cache key
and site list, `stackKeysOf`, `isOnStack`, `patchLevels`, the ribbon nodes, the
2k-gon and solid layers) all go through one function. `resolveConcurrency` is
no longer imported there at all.

**Measured**, one growth view, 800×600:

| | 2k-gons drawn | concurrencies scanned |
|---|---|---|
| Γ = 0, before | 53 | 39 |
| Γ = 0, after | 39 | 39 |
| snapped, before | **0** | 10 |
| snapped, after | **10** | 10 |

The snapped row is the bug Jake found. The Γ = 0 row is the cost, and it is
worth stating plainly.

**What it cost: the far field of a tilted roof.** Before, growth derived piles
over everything it had COLLECTED; now the authority is the scan, which works
from the flat grid rect (§20.12 chose that deliberately — the tiling rect is
6.25× the area since registration became permanent). Measured at Γ = 0 with
`lift: true`, where `collectRect` widens the region by 1/sin(elevation):
**81 drawn before, 39 after.** Those 42 were piles out in the camera widening
and in `collectRhombs`' own padding, beyond the flat visible rect. They are
now drawn as superposed rhombs with no 2k-gon over them, which is the
pre-§20.12 look, out at the edge.

**And that gap is exactly the `collectRect` question.** Under Jake's own rule —
*"use the rectangular boundary shape, any foreshortening will not change that
original boundary"* (§20.16) — the collected region IS the flat rect, the two
regions coincide, and nothing is lost. So this is a second argument for that
change rather than a reason to widen the scan. The alternative, a `scanRect`
hook letting a page scan what it collects, preserves a behavior the rule says
is wrong and pays §20.12's area cost to do it.

Left as it is, pending Jake.

#### 20.16d `collectRect` becomes a radius, with the camera out of it — BUILT

> commit it and go ahead with collectRect, Maybe collectRect should be
> dodecahedral and have an adjustable radius defaulting at well over the
> screen size. maybe twice the width.

**What it was.** `view/growth.ts` undid the camera to decide what to collect:
world-y widened by 1/sin(elevation), the box turned by the azimuth, the relief
added on — then capped at six times the base, *"accept that the far edge thins
out rather than paying for the whole plane."*

That cap is the tell. A region that grows without bound as the roof lies back
is the wrong region, not a region that needs a cap. And it moved under the
camera, so the same γ at the same zoom tiled differently depending on where
you stood — which is also why the concurrency scan, working from the flat
rect, could not agree with it (§20.16c's 81-against-39).

**What it is.** A radius about the view's center, in multiples of the
viewport's own half-width, with **nothing about the camera in it**. Square
rather than the viewport's aspect, so the region is at least as tall as it is
wide whatever shape the window is. `patchRadius`, default **2** — two
screen-widths across — clamped at the bottom to 1 so it can never starve the
viewport, and on a slider from 1 to 4 on both pages.

It is a field, so it comes with an attribute, a query parameter, a place in
the embed and a place in the baseline, and nothing had to be added to four
lists. Growth's state is 13 bool, 3 enum, **9** number.

**Measured**, roof at `grow: 1, fold: 1`, 800×600:

| radius | a redraw |
|---|---|
| 1 | 4.2 ms |
| 2 (default) | 12.5 ms |
| 3 | 22.9 ms |
| 4 | 39.4 ms |

Area, as it should be. 12.5 ms at the default is well inside an interaction
budget, and cheaper than the old tilted case, which went to six times the base
in each axis.

**The goldens were re-captured**, at `patchRadius: 1` — `tools/growcore.test.mjs`
pins exact SVG of a roof at azimuth 0.35 / elevation 0.95, and a different
patch is a different set of tiles. The LAW those rows exist to pin is
untouched. The radius is fixed in the test rather than inherited, because a
golden that moves when a default moves is a golden that gets regenerated
without being read.

**And one test was inverted**, which is the honest record of the change:
`"the collected region follows the camera, and costs nothing when flat"`
asserted the old behavior — tilting had to collect MORE. It now asserts the
rule: four camera positions, same patch, and the radius is the only thing that
changes it.

**Two pieces of Jake's design not built.**

- **Decagonal.** Jake said *"dodecahedral"* and then corrected it twice,
  2026-12-13: *"I used the word dodecagon instead of decagon for the range…
  [the decagon] is the more natural."* It is, and not only by symmetry.

  `collectRhombs` takes a `ViewRect`, so the boundary is the rect's corners.
  A regular polygon of the same inradius trims them: measured, against a
  square of half-width R —

  | region | area | against the square |
  |---|---|---|
  | square | 4R² | — |
  | decagon, inradius R | 3.2492R² | **18.8% less** |
  | dodecagon, inradius R | 3.2154R² | 19.6% less |
  | the disc | 3.1416R² | 21.5% less |

  So a 12-gon buys 0.8 of a percentage point over a 10-gon — nothing. What the
  DECAGON buys that no other polygon does is that **its ten edge normals are
  the pentagrid's own five directions and their opposites**, so the clip is

      |x·vⱼ| ≤ R   for j = 0..4

  — five dot products off the `directions` array already in hand, no new
  geometry at all. And the region is then invariant under the grid's own 36°
  rotation, where a square is invariant under 90° and a dodecagon under 30°,
  neither of which the pentagrid has. (My earlier "27%" compared the square
  with the inscribed DISC, which is not a region anything would collect.)

  Still wants `collectRhombs` to accept a radius, which is a `geometry/`
  change — and at n ≠ 5 the same rule gives a 2n-gon, which is the right
  generalization rather than a special case.
- **The scan still covers the flat rect only**, so §20.16c's far-field gap is
  not closed — it is now a bigger far field. 2k-gons appear where the scan
  looked and tiles are built well past it. Closing it wants a `scanRect` hook
  mirroring `collectRect`, and §20.12's area concern applies to whatever it is
  given.

#### 20.16e The growth pages' own starting point, and a way home — BUILT

> The defaults on grow are rather screwy. No way to reset (button?) I would
> like it to start with a sun preset and a (full)tile size of about a half
> inch. set grow to 10% and band to 10%

**The reset button was the real gap.** `addSetupButtons` has had four buttons
all along — setup, **reset**, link, svg — and the growth handle has had
`reset()` all along, which restores the pentagrid's baseline and then its own.
roof.ts and grow.ts were simply asking for three of the four. With
`session: "grow"` remembering the page across visits, a way home is not a
convenience: whatever you left it in is what you come back to, for good. Both
pages ask for all four now.

**The sun was already there.** Measured: the view's own default γ is five
fifths summing to 1 — the sun, and regular. Nothing had to be set for it; what
was missing was the button to get back to it.

**What did need setting**, and it is in each page's own markup — `roof.html`
is the one Jake meant, and `grow.html` got it first by mistake and he kept it
(*"the changes to grow were fine"*):

```html
<div class="viewport" id="roof-view"
     data-scale="48" data-grow="0.1" data-growth-band="0.1"></div>
```

In the markup rather than in the page script because §9.8's order puts
attributes after the config and **before the baseline is taken** — *"for a
widget the markup IS the page's setup"* — so these are the page's home and
`reset page` returns to exactly them.

**Roof is the harder case, and the order is what makes it work.**
`createGrowthView` sets `fold = 1, grow = 1, elevation = 0.95, azimuth = 0.35`
when `lift` is on — and the attributes are read AFTER that, deliberately:
*"`lift` is what the page asked for in code and the markup outranks it."* So
`data-grow="0.1"` beats the lift's 1, while `fold` stays at 1 where the markup
is silent, because a roof page that opens flat is a tiling page.

Verified on both pages, both directions: the three land, the lift's `fold`
survives, and after moving γ, the zoom, `grow`, `band` and `fold`, reset puts
all five back.

`data-scale` is pixels per tile EDGE, and a rhomb's edge is exactly one tiling
unit — measured, not assumed — so **48 is half an inch** at CSS's 96 px to the
inch. That is the finished tile's size whatever `grow` is doing on the way
there, which is what *"(full)tile size"* asks for. The diagonals then run about
0.67 and 0.81 of an inch on a thick rhomb; if Jake meant the tile's WIDTH
rather than its edge, that one number is what changes.

The two slider `value=` attributes moved with it on both pages, so the
pre-script paint matches what the sliders show a moment later.

**A third witness on the A₆/O₆ naming**, found while reading the lift block:
`view/growth.ts` carries `CELL_SHAPE = { "122": "oblate", "113": "acute" }`.
I read that as a third vote in a dispute. There was no dispute — §20.16f.


#### 20.16f A₆ and O₆: measured, and there was never a conflict (2026-12-12)

> The A6 is definitely the thin: […] The O6 is definitely the thick: […]

Two pictures, and they are right — and so was everything in the tree. I called
this a conflict twice (§20.16a, §20.16e) and it was a misreading both times.

**Two different pairs of words, about two different objects.**

- `thick` / `thin` name the **hexagon**, by what it is made of: `122` is two
  thick rhombs and one thin, `113` is one and two. That is Jake's *"the thick
  hex"*, and it is the 2D shadow.
- `acute` / `oblate` name the **solid** it lifts to: the two golden
  rhombohedra, whose volumes stand in the ratio φ.

**And the pairing crosses over**, which is the whole of why I misread it.
Measured, lifting each family's generator by the roof's own `RISE` and taking
the triple product:

| hexagon | code | | solid | volume |
|---|---|---|---|---|
| thick | `122` | O₆ | the **oblate** rhombohedron | 0.657164 |
| thin | `113` | A₆ | the **acute** rhombohedron | 1.063314 |

Ratio 1.618034 — φ to every digit shown, which is the golden rhombohedra's
own. Each code's five triples give the same volume to 2e-16, so the code names
a shape and not a position. **The thick hexagon is the small solid.**

So all four of these were already correct and none of them needed changing:
§8.2's ladder, `view/zono3d.ts`'s `SOLIDS` (which carries the same two volumes
measured under a different generator scaling), `app/golden.ts`'s `SAYS`, and
`view/growth.ts`'s `CELL_SHAPE`. The pentagrid's own colors never depended on
it — they follow the angle code — so nothing rendered wrongly at any point.

`tools/zono3.test.mjs` now pins the pairing, because getting it wrong twice is
enough.

**The one loose thread** is `EXCEPTIONAL.md`'s *"Long/L"* and *"Short/S"*
beside O₆ and A₆. If those describe the solid's elongation they are backwards
— O₆ is the squat one. If they are the Fibonacci L and S, or the hexagon's own
proportions, they are fine. One question for Jake, and no code either way.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 21. Stars: the st\* at each rhomb group, completed (Jake, 2026-12-08) — BUILT

> The figures at the center of the three rhomb groups are parts of stars
> surrounded by pentagons. The centers of these star parts lie on indexes. I
> want to trace the completed stars. **The sides of the stars match the
> pentagons in pentaplex.** […] There are two star shapes. pointed up and
> pointed down. […] This is a penrose class 0 only thing.

### 21.1 What it draws

One five-pointed star per rhomb group, centered on the group's own center.
What sits there is St5, St3 or St1 — a star with five points, three or one,
*"surrounded by pentagons"* — and this traces the whole star each is part of.
§11.17 had said it from the start: *"Every rhomb group has a matching
pentaplex st\* in its center."*

A second fold under the groups system beside `pentaplex`, face and edge:
`starsFace` and `starsEdge`, derived into the inventory from `TILE_DEFAULTS`
so attributes, query, session and reset carry them.

### 21.2 The size, taken off the real St5

Jake, after two wrong sizes: *"Let the star surrounded by pentagons in the
star rhomb group be your guide. That's the size I want."* So it is measured
off the figure itself rather than inferred from a pentagon's side. Taking the
base pentaplex's pentagons and reading the corners around a Pe5 center:

| | radius | directions |
|---|---|---|
| inner | **1/φ² = 0.38197** | 54 + 72k |
| tip | **1** | 18 + 72k |

Ratio φ², the pentagram. The radial profile is no use here — the gaps are
joined by corridors and the march escapes through them — so it is the
**corners** that answer.

```
tip     c + sign·vⱼ               radius 1
inner   c + sign·(vⱼ + vⱼ₊₁)/φ³   |vⱼ + vⱼ₊₁| = φ, so radius 1/φ²
```

**`sign` is `p1Pentagons`' own** — −1 at a minimum-index center, +1 at a
maximum — and that too is measured, not reasoned: a pentaplex corner sits at
`c + vⱼ` for all five at every `hi` center and at `c − vⱼ` for all five at
every `lo` one. A star points the way the P1 pentagon sharing its center does,
and **not** the way the group's rhomb edges leave, which is the opposite and
is what turned one build over. Jake: *"Your stars are upside down, each one."*

### 21.2a Why it is right, in one sentence

**The star is the pentagram of the P1 pentagon that shares the rhomb group's
center.** `p1Pentagons` puts a pentagon of circumradius 1 at every group
center with its corners at `c + sign·vⱼ`; the star's five tips are those same
five corners — 99 of 99, exactly, by construction now — and a pentagram drawn
on a pentagon of circumradius R has its inner vertices at R/φ², which is the
0.38197 measured off the tiling.

So every number in §21.2 follows from one fact rather than being three
separate measurements that happen to agree: the radius is 1 because the
pentagon's circumradius is 1, the inner radius is 1/φ² because that is what a
pentagram does, and the sign is `p1Pentagons`' because it IS `p1Pentagons`'
pentagon. The figure Jake wanted traced is the one you get by joining every
second corner of the P1 pentagon already sitting there.

**The check that settles everything at once.** Not that the star resembles the
St5 but that it **is** it: all ten of its vertices are corners of the
pentaplex pentagons that draw it. Measured — 5 tips and 5 inner vertices, on
real corners, for **Pe5, Pe3 and Pe1 alike**, every group in the patch. That
single assertion fails on both wrong sizes, on the wrong sign, and on all
three wrong anchors, and it is now the test.

Two orientations, which is *"pointed up and pointed down"*; measured, exactly
2. 119 stars on a generic Σγ = 1 patch, all at ratio φ², **0** at class 1/2.
Face takes the P1 ground and follows the palette; edges are `PENTA_EDGE`, the
pentaplex near-black.

### 21.3 Four wrong anchors, and what they cost

Kept because the pattern is the lesson.

1. **The rhomb groups with the wrong figure** — a star of five THICK rhombs,
   72° points, radius φ. Right centers, wrong shape and scale.
2. **The same, with only the ink fixed.** The measurement that seemed to
   confirm it — Pe5 has 5 spikes, Pe3 3, Pe1 1 — is true and beside the point:
   **every candidate reading predicts 5/3/1**, so it was no evidence at all.
3. **The base tiling's middle-index vertices.** A gap holds several of those,
   so this drew 150 overlapping pentagrams where there are ~119 stars — the
   web of edges in Jake's screenshot.
4. **The group pentaplex's own st\* gaps**, one generation up. Closer, and
   still not the thing: those are the gaps of the inflation, not the figures
   at the rhomb group centers.
5. **The right centers, turned over.** The turn was taken from the group's
   rhomb edges rather than from the pentagon sharing the center — the
   opposite — so every star was upside down.
6. **The right centers and turn, φ too small.** *"The sides of the stars
   match the pentagons in pentaplex"* has two readings, the base pentaplex's
   and the group's, and this took the wrong one.

**The lesson is in how 6 was finally settled.** Five attempts inferred the
figure from something adjacent — a group, a gap, a pentagon's side. The sixth
measured **the figure itself**, which had been sitting there the whole time:
the St5 in a star rhomb group, whose corners are pentaplex corners and can
simply be read off. Jake named it in one sentence and it took one measurement.
When a shape is hard to pin down, the question to ask is not "what is it like?"
but "where is an instance of it I can measure?"

**The centers were right in attempt 1**, and only the figure on them was
ever in question. Three rounds went on re-deriving them
because *"forget about groups"* was read as "the groups are the wrong anchor"
when it meant "do not clip to them or color by them". The size was the real
unknown throughout, and one sentence — *the sides match the pentagons in
pentaplex* — settled it in a single measurement.

**What would have caught it sooner.** A negative shape has no object to
measure, so the question "how big is it?" had no handle; the fix was to find
something adjacent that IS an object — the pentaplex pentagon — and take the
dimension off that. Jake: *"The problem was that the st\*'s were a negative
shape, a base or fill. The surrounding pentagons drew them."* When a figure is
defined by what surrounds it, measure the surroundings.


### 21.5 What is in the gaps — MEASURED

Jake: *"Examine the gaps and tell me what you see. I see spaces for
pentaflakes. pf5, pf3 and pf1. There's also a couple of double pentas and
some rhombs."*

Measured by building the planar arrangement of every star's edges, walking it
into faces, and billing each face's area. **The stars do not overlap each
other** — every face inside a star is inside exactly one — so the gaps are
genuine regions and not leftovers of a pile. On the sun, faces within r = 7:

| face | count | area | in pentagons | Jake's name |
|---|---|---|---|---|
| 20-gon | 5 | 5.4491 | **6.000** | **pf5** |
| 14-gon | 5 | 3.6327 | **4.000** | **pf3** |
| 8-gon | 15 | 1.8164 | **2.000** | **pf1** / double penta |
| 4-gon | 70 | 0.5020 | 1 thick rhomb | **rhombs** |

**Every gap is an exact whole number of pentagons**, and every face is
equilateral with side **0.7265** — the group pentaplex pentagon's side, the
same length as the stars' own edges. Nothing is left over and nothing is
fractional.

Two patterns fall out, and the second is the answer to what the pf names mean.

**The vertex count is 3k + 2 for k pentagons** — 8, 14, 20 for 2, 4, 6. Each
extra pentagon adds three sides.

**And the pentagon counts are 2, 4, 6 = n + 1 for n = 1, 3, 5.** A pentaflake
of n lobes is n lobes about one center, so **pf_n is n + 1 pentagons** — pf1
two, pf3 four, pf5 six. Which puts the gaps in exact parallel with the figures
that made them: the stars are St5, St3, St1 with **five, three and one
points**, and the gaps are pf5, pf3, pf1 with **five, three and one lobes**.
Jake read that off the picture; the arrangement says it in whole numbers.

The 8-gon is the one with two names — two pentagons is both pf1 and the
"double penta" — and it is also much the commonest of the three, 15 against 5
and 5 on this patch.

**Open.** Whether the 5/5/15/70 census is a constant of the class or a fact
about the sun's center; whether the pf\* are themselves tileable by the same
pentagon in only one way, as the St\* turned out to be (§14.2a); and whether
the pf\* and St\* together tile the plane exactly, which the whole-number areas
make worth asking.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 22. Pool balls: reading a non-Penrose class (Jake, 2026-12-09) — BUILT

> I need more clarity for non zero classes. As you know, they use index 1
> through 5, We have settings to look at outline 12, 23, 34, and 45. Add a
> mode to assign 5 colors to those outlines. You can borrow the pool ball
> colors for this purpose. I also want a setting to put any non-penrose VE
> pool ball on the non-penrose vertices. […] I'm particularly interested in 23
> and 34 outlines for obvious reasons.

Two instruments for the same job, sharing one palette — `POOL`, the solids 1–8
and the first stripe. One borrowing, one table, and a reader who knows the
balls can read either picture without a legend.

### 22.1 `outlinePairs` — four colors, and the count is the class

A rhomb edge always joins **consecutive** indexes, so there are four pairs and
not five: 12, 23, 34, 45. No 01, and no same-index edge. (Jake listed 01 and
withdrew it in the next message; the geometry agrees.)

| pair | ball | |
|---|---|---|
| 12 | 1 | yellow |
| **23** | **2** | **blue** |
| **34** | **3** | **red** |
| 45 | 4 | purple |

23 and 34 are the pair Jake named — §17.17's two terrace families, *3–4
terraces of class c = 2–3 terraces of class −c* — and blue against red is the
strongest contrast in the four.

The five index switches are unchanged; this only decides how the edges they
select are inked. Off, the one heavy near-black as before. The implementation
collects segments per pair and strokes once each, because a canvas path takes
a single color: four passes over the edges rather than four over the tiles.

**The number of colors that appears is itself a reading of the class.**
Measured with all five switches lit:

| | index levels | pairs drawn |
|---|---|---|
| class 0 | 4 | **3** — yellow, blue, red |
| class 1/2 | 5 | **4** — and purple |

### 22.2 `veBalls` — a ball on every non-Penrose vertex

`vertexenv.ts` classifies every whole vertex star as one of sixteen letters and
names seven of them Penrose — D, Q, K, J, S, T, V. The other nine are what only
a generalized tiling shows, and each gets a ball:

```
L 1   M 2   R 3   U 4   W 5   X 6   Y 7   Z 8   * 9
```

`*` is the ten-fold vertex — ten thin corners, the singularity's own
environment — and it takes ball 9, the stripe.

**On a class-0 patch this draws nothing**, which is the whole point of it as a
detective tool: anything that appears is off the class. Measured at class 1/2,
94 balls on one patch — **L 47, M 27, R 7, U 6, Y 4, \* 3** — six of the nine
present and three of them rare.

Rim and superposed stars are left bare. A vertex missing arms is evidence of
the patch edge, not of a rare environment, and `vertexStars` already draws that
distinction.

The letters were chosen for this, before there was anything to draw them on —
`vertexenv.ts`: *"`ST` is written `*`: it is the only two-character code in the
set, and a pool ball has room for one glyph."*

### 22.3 The vertex fold (Jake, 2026-12-11)

> We need a vertex fold where vertex style is. First dropdown is none, dot
> numbers, poolball, ve. second. Move the ve balls checkbox in misc to the
> vertex fold.

`VE balls` had gone into `misc` as an LI-class instrument, which is true of it
and not the most useful thing about it. Two controls about the same object in
two places is the thing worth fixing, so the `vertex style` row becomes a
**`vertex` fold** carrying both: the mark dropdown first, `VE balls` second.

The dropdown gains **`none`**. It is not the same as switching the layer off:
the layer also builds `dualVertices`, which is the vertex hover's pick list,
and the hover is a separate switch. So `none` skips the PAINTING and not the
walk — measured, 0 fills and 0 texts with the layer still live — and picking
it is the one choice that does not switch the layer on, since asking for no
mark and turning the layer on would be opposite things.

The two are independent by design: `VE balls` ignores the dropdown and needs
no layer switch, so `none` + balls draws the non-Penrose census on a bare
tiling. Which is the configuration the LI hunt actually wants, and the reason
the ball is not simply a sixth value of the dropdown — the dropdown marks
EVERY vertex one way, and the balls mark only the ones a Penrose patch cannot
produce.

Shut, the fold names what is not the default: `dot` is the default mark and
says nothing, `none` is a choice and shows.

**Where they live, as of 2026-12-11.** `pairs` in the outlines fold with the
switches it modifies; the mark and `VE balls` together in the `vertex` fold.
The row's key changed from `vertex style` to `vertex`, which `moire.ts` and
the panel's section list both name.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 23. The index window, and the one gauge freedom (Jake, 2026-12-11)

> What are the "raw" index ranges for penrose and non penrose. […] Is there
> another adjustment when sums get over 5? Technically a gammas range should
> have a width of 1. either [0..1) or [-1/2..1/2].

### 23.1 The window — MEASURED

ΣK = Σⱼ⌈x·vⱼ + γⱼ⌉, and the five unit vectors sum to zero, so
Σ(x·vⱼ + γⱼ) = **Σγ** for every x. Each ceiling adds a fraction in [0,1),
giving

```
ΣK ∈ [Σγ, Σγ + 5)
```

Five integers sit in that half-open window either way. Off the class all five
occur; on it, de Bruijn's result is that the lowest never does.

| Σγ | raw | normalized |
|---|---|---|
| 0 | **1,2,3,4** | 1,2,3,4 |
| 1 | 2,3,4,5 | 1,2,3,4 |
| 2 | 3,4,5,6 | 1,2,3,4 |
| 3 | 4,5,6,7 | 1,2,3,4 |
| 1/2 | **1,2,3,4,5** | 1,2,3,4,5 |
| 3/2 | 2,3,4,5,6 | 1,2,3,4,5 |

Raw starts at **⌊Σγ⌋ + 1** in every row. **The width is the invariant** — 4 on
the class, 5 off it — which is why `indexRange()` normalizes and the code
tests `levels` rather than the numbers. Note Σγ = 0 and Σγ = ½ share a bottom
end: the fifth level appears on TOP, there is no 0, and the extra level is the
only tell.

`vertexIndex`'s comment said *"Always 1..4"*, true only at Σγ = 0; corrected
2026-12-11.

### 23.2 The gauge freedom is the UNIFORM shift, and only that

Jake's instinct that γ wants a width-1 window is right about the class and
wrong about the offsets, and the difference is worth stating exactly.

**Adding 1 to every γⱼ changes nothing.** Every Kⱼ rises by 1, so
f(K) = ΣKⱼvⱼ moves by Σvⱼ = **0**. Measured: γ and γ + 𝟙 and γ + 2·𝟙 give
**bit-identical** tilings, 338 tiles each, with the raw indices at 1..4, 6..9
and 11..14. Σγ moves by 5 per step and nothing else does.

**Adding 1 to one γⱼ changes everything.** That Kⱼ alone rises, so f moves by
vⱼ — a translation. Measured: a different tiling, 337 tiles against 338.

So reducing each offset mod 1 would NOT be a no-op; only the common part is
free. γⱼ is deliberately carried **unwrapped** for a second reason too — the
reticulum shows the signed representative in [−½, +½) as a display transform
so that dragging through the boundary stays continuous in the state while the
picture wraps.

### 23.3 `reduce()` — where the adjustment is, and where it is not

`reduce()` subtracts `k = round(Σq / n·den)` from all five, pulling Σγ back
toward 0 along exactly the gauge direction above. It is called from
**`deflate` and `inflate` and nowhere else.**

That is where it is needed: deflation's eigenvalue on the all-ones vector is
−2, so Σγ doubles every step. Unreduced it ran 0.2 → −0.4 → −0.8 → 1.6 →
−3.2 → −6.4 → −12.8 with Σγ = −64, outside the band of line indices
`collectRhombs` searches — 488 tiles at the start, 2 at the end. Every one of
those γ is the same tiling as its reduced form; the mathematics was fine and
the numbers were not.

**Setting γ directly is not reduced**, so Σγ = 5 stays 5 and its raw indices
read 6..9. Nothing downstream breaks, because everything normalizes by `lo`.

Jake, 2026-12-11: *"Don't change it, just document that."* Noted, and the
reason to leave it is concrete: calling `reduce()` from `settle()` would
renumber the indices under anyone who had deliberately set a large Σγ, and the
raw number is occasionally the thing being looked at.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 24. The index window: derived, not measured (Jake, 2026-12-11) — BUILT

> While moving and zooming in a non-penrose screen, the indexes jump and the
> height shading changes. This is obviously caused by some local penrose
> detection. […] Should there be a single height ramp brightnesswise? 1 to 5
> […] testing at `171 * 5` (symmetric). At certain positions and zooms patch
> displays penrose (1 to 4 visible) and it shifts to off-penrose (2 to 5
> visible)

### 24.1 It was sampling, not detection

`indexRange()` measured `lo` and `hi` off the **visible rhombs**, and three
things keyed on the answer: `shown = raw − lo + 1` (the labels),
`levels = hi − lo + 1` (the Penrose test and so the dressing policy), and
`rampT`'s denominator (the shading).

**The fifth level never disappears off the class.** Its density decays
continuously to zero as Σγ approaches an integer — measured on a radius-40
patch:

| Σγ | lowest level's share |
|---|---|
| 0.500 | 3–4% |
| 0.800 | 0.52% |
| 0.850 | 0.38% |
| **0.855** — Jake's 171×5 | **0.174%** |
| 0.950 | 0.023% |

0.174% is **one vertex in 574**, so at his γ:

| window half-width | 3 | 5 | 8 | 12 | 18 | 26 | 40 |
|---|---|---|---|---|---|---|---|
| raw | 2..5 | 2..5 | 2..5 | 2..5 | 1..5 | 1..5 | 1..5 |
| levels | 4 | 4 | 4 | 4 | 5 | 5 | 5 |

One rare vertex entering view dropped `lo` from 2 to 1, which relabeled every
vertex on screen, flipped `levels` 4→5 and with it the dressing policy, and
moved the ramp denominator 3→4. **Measuring a tail is a sampling question,
not a property of the tiling** — and 171×5 is near the worst case for it: far
enough from 1.0 that the level exists, close enough that it is rare.

Worth recording against §23, which said the class decides the width: it does
not, in any way a patch can see. The width is 4 or 5 *in the limit*, and near
an integer the limit is approached so slowly that no screen-sized window
reaches it.

### 24.2 Derived from Σγ

```
lo = ⌊Σγ⌋ + 1            on the class and off it alike
hi = lo + 3 on Penrose, lo + 4 otherwise
```

`Math.round` rather than `Math.floor` when `penroseCondition` passes, so a Σγ
of 1 − 1e-12 is not read as 0. No reduction is needed for Σγ > 5: `lo` tracks
the actual offsets and everything normalizes by it, so Σγ = 6 and Σγ = 1 give
the same labels (§23.2). Off the pentagrid there is no such theory, so n ≠ 5
still measures.

**What this looks like in use.** At 0.855 the visible label SET still changes
as the rare level comes and goes — {2,3,4,5} in a small window, {1,2,3,4,5}
in a large one — but **no vertex changes its number**, which is what was
actually wrong. The old normalization renumbered the whole patch to start at
1; now 5 is always 5.

### 24.3 One absolute ramp

`rampT` was `((index − lo)/(hi − lo) − ½)·2`: 2/3 of the range per level on a
Penrose patch and 2/4 off it, so the same index was a different gray
depending on the class — and on whether that rare vertex was on screen.

Now **−1 at `lo` and +1 at `lo + 4`**, the five-level window, whether or not
the patch uses all of it:

```
rampT = (index − lo − 2) / 2
```

A Penrose patch runs `lo … lo+3` and so reaches only **+½**. It genuinely
lacks the top band and now looks like it. What is gained: a gray means one
height everywhere — across classes, across moiré's two canvases under `sync`
(§20.14), and in agreement with `vertexHeight`, which is `RISE · vertexIndex`
and has always been absolute. The 2D shading and the 3D roof had disagreed
about whether height is absolute; they no longer do.

The cost is contrast on Penrose patches, which now use four fifths of the
range instead of all of it. Jake chose it knowing that: *"A plus the absolute
ramp."*

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 25. The moiré bar: recenter for the pair, and a stale word (Jake, 2026-12-11)

> Move the recenter button to the top bar next to the copy-link button. Why
> does top bar say "deflate A again"

### 25.1 "deflate A again" was a leftover

It dated from the retired link (§12.9, 2026-11-15). B used to be held at **"A
deflated k times"** with a stepper, so *again* meant one step past what B was
already showing. The link went, the sides became independent, and the word
stopped referring to anything.

What the note reports is the deflation map on A's class alone — **s ↦ −2s mod
1**, since every row of the deflation matrix sums to −2 — and B is not
involved. It now reads `A deflated → class …`.

Worth keeping as a case: the readout was correct the whole time and only its
*preposition* was wrong, which is the kind of thing no test catches and no
measurement surfaces. It took someone reading the page.

### 25.2 One recenter, for the pair

`recenter` was built in the shared View panel row, so moiré had **two** — one
per canvas. But the two canvases being in register is the page's whole
invariant, so recentring one side and leaving the other is never what is
wanted.

So: one button on the bar beside `copy link`, and `recenterButton: false` on
both sides so the panels do not offer a second, narrower answer to the same
question. Every other page keeps its own in the View row; the flag defaults
to true.

**`handle.recenter()` is a method rather than the caller doing
`setView({ ...getView(), x: 0, y: 0 })`, and the difference is the point:**
`setView` deliberately does NOT notify, so two linked instances cannot bounce
updates at each other. `recenter` does notify, so moiré's `onViewChange`
relays it through `convertView` and B lands on the same world point at its
own λ. One call, both canvases, still in register — measured.

The pan only, at whatever scale each side is at. That is what separates it
from double-clicking a canvas, and it is the useful half: having zoomed in
and wandered, you want to come home without losing the magnification.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 26. The grid and view sections fold (Jake, 2026-12-11)

> Fold the GRID onto it's own line. […] Do the same with the view and it's
> settings.

Between them they are the panel's whole top half, and the rows not usually
being changed once the Penrose side grew a fold per dressing. Shut, each is
one line. The view fold takes its `settings` row — the buttons, the export,
the reticulum's own settings — down with it.

**The summary IS the heading**, carrying `panel-section-title` so the
uppercase styling and the rule above it do not care whether a section folds.
And it names whichever switches are up — `grid · gridlines K-labels ammann`,
`view · axes center` —
which is the same bargain the dressing folds make: folding may hide a control
but it must not hide what is drawn.

`SECTIONS` entries take an optional `fold: { on }`. **`Penrose` does not get
one** and should not: it carries `penroseStatus`, which is the one readout
that must never be behind a click — whether Σγ meets de Bruijn's condition,
which LI class that is, and whether anything in view is singular — and its
rows already fold individually. A test asserts which sections fold, so a
third is a decision rather than a drift.

**One test had to change, and the reason is a recurring one.** "Exposing a
subset of rows takes its section heading with it" read the heading as
`section.children[0]`, which is now the `<details>`. Found by class instead —
the same lesson `tools/floating.test.mjs` already carries in its own helper:
*"By class, not by position. Counting children broke the moment the bar grew
a third child."*

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 27. GENERAL and Penrose MLD: the panel split (Jake, 2026-12-11) — DONE

> I want to create two sections, a general section that applies to all LI
> classes […] Then a Penrose MLD section that deals with finer orientation
> (arrows) Pentaplex for tiles and groups, kites, next-gen. I'll start with a
> blank GENERAL fold and add stuff in piece by piece.

### 27.1 The criterion

**The arcs draw both; the arrows choose.**

`rhombArcs` reads `r.j`, `r.k` and vertices 0 and 2 — no index, no `lo`, no
`extremeCorner`. It anchors an arc at each of the two candidate corners and
draws them both, so it needs no patch and works at any class and any n.
`extremeCorner` is the choosing: which of v0 and v2 is at a patch extreme. On
the class every tile has exactly one; off it the middle (2,3,4,3) tiles have
none, and `off Penrose` draws both candidates at half alpha instead.

So the line is not "uses the index" — almost everything does — it is
**whether it has to pick one of the two**. That also says how Jake's coming
arrow tiles generalize: by not picking, which is what `arrowDots` already
does.

### 27.2 What goes where

**GENERAL** — the class display moves here, since it is a statement about γ
and not about any Penrose figure.

| group | holds | note |
|---|---|---|
| objects | vertices, edges, faces, the three hovers | |
| **height / elevation** | face shade, isoglosses, **arcs** | Jake's grouping; arcs qualify outright |
| **color** | thick/thin, **Kowalewski + bands together** | *"the two dimensional colors of bands make 10 colors that can be remapped"* |
| edges | bold, **circular cut**, the outline filter | *"Make edges as agnostic as possible"* |
| vertex | mark dropdown, VE balls | already folded |
| **singularities** | pseudo edges, the four k-gons | *"will be expanded, reference work in roof. That is by no means the solution."* |
| misc | ammann, face edges | |

**PENROSE MLD**

| group | holds |
|---|---|
| — | `off Penrose`, at the top: the license to draw these off the class |
| orientation | arrows, dots — *until* the LI arrow tiles land |
| tiles | pentaplex, next-rhomb, kites |
| **groups** | the catchall for the larger entities: the group coloring, group pentaplex, big-rhombs, stars, group inlay |
| friends | deca, sun, star, star′, sun′, weave |

**`system` stops being a classification.** Jake: *"Get rid of system as a
classification."* Its three members disperse — thick/thin and Kowalewski into
GENERAL's color group, `groups` into MLD's groups catchall — and the fold
itself goes. It was a 2026-11-21 construction (*"make dropdown
system/kowalewski a fold"*) that stopped earning its name once `pair` was
retired and `groups` turned out to be the only Penrose-only member.

### 27.3 The outlines, which are the awkward part

Jake: *"The special outline edges are awkward right now. 1) it can be a
filter, it assigns agnostic edge colorings."*

Read as two things rather than one, it stops being awkward:

1. **A filter** — which edges to draw, selected by the index pair their ends
   join (12, 23, 34, 45). Agnostic: every class has indexes, and §22 already
   colors by pair.
2. **An edge treatment** — heavy, or the circular cut, or a pair coloring.
   Agnostic too, and the same kind of thing as `bold`.

So the fold splits along that seam: the filter and its coloring belong with
the edges in GENERAL, and only the **friends** — which ride in the same fold
today for historical reasons — go to MLD.

### 27.4 Order of execution

Each step ships on its own and reverts on its own.

1. ~~Blank `GENERAL` section, folded, between `grid` and `Penrose`. Invisible
   until step 2, because `applyRowVisibility` hides an empty section.~~ **Done
   — §27.6.**
2. ~~The **class display** moves to GENERAL's heading. A section can only carry
   one `penroseStatus`.~~ **Done — §27.6.** Shipped together with step 1,
   since a blank section is invisible on its own.
3. ~~Whole rows that need no splitting: objects, hovers, face shade, vertex,
   singularities, band.~~ **Done — §27.7.** The hovers were already out: §28
   parked them in `settings` the same day.
4. ~~`misc` splits: ammann + face edges to GENERAL, `off Penrose` to the MLD
   header, curves to MLD.~~ **Done — §27.10.**
5. ~~`system` dissolves: thick/thin + Kowalewski join bands in GENERAL's color
   group; `groups` and its pentaplex and stars folds go to MLD's groups.~~
   **Done — §27.9.** Out of order, ahead of step 4: nothing in it depends on
   the `misc` split. Jake: *"What about the general thick/thin and kawalewski
   and bands."*
6. ~~`outlines` splits per §27.3.~~ **Done — §27.11.**
7. ~~`edge style` splits: bold + circular cut to GENERAL, arrows/dots to MLD.~~
   **Done — §27.12.**
8. ~~Rename `Penrose` → `Penrose MLD`.~~ **Done — §27.13.**

**What breaks, each time.** `SECTIONS` is the single source of order and
membership, but **row keys are public**: `moire.ts`'s `ROWS`, `split.ts`,
`exposeRows` and a dozen tests name rows by string. Steps 5–7 create new rows,
so those lists need the new names — the `vertex style` → `vertex` rename cost
four places last week.

### 27.5 Not yet decided

- **Remapping the ten band colors** is a feature, not a move; it should land
  after the regrouping rather than inside it.
- **The singularities expansion** is referenced to the roof work and is not
  designed here.
- **The index outlines off the pentagrid.** `drawOutlines` reads
  `vertexIndex(K) - lo + 1` and `indexRange()` answers at every n, so the
  filter and its pair coloring would work at n ≠ 5 — but the row offers five
  switches and an n-grid's window is n levels wide, so a heptagrid would
  reach five of its eight. How many switches, and whether `pairs` still means
  four colors, is a design question and not a move. Left gated at n = 5 by
  step 6; see §27.11.
- **The arrows will move twice** — to MLD now, to GENERAL when the LI arrow
  tiles for the phase flips and the W/X/Y/Z/M vertex types exist. Worth
  knowing before investing in their placement.

### 27.6 Steps 1 and 2, and the two things they cost

The section itself is three lines of `SECTIONS` — `title: "general"`,
`rows: []`, `status: true`, `fold` — and the title is lowercase because
`.panel-section-title` is `text-transform: uppercase`, so it reads GENERAL
beside VIEW and GRID without being spelled differently from them.

Two mechanisms had to give way, and both were load-bearing:

**An empty section is a heading over a gap — except when it isn't.**
`applyRowVisibility` hid any section whose rows were all hidden, and
`[].every(…)` is `true`, so a blank GENERAL was hidden the moment it was
built. The fix distinguishes the two cases by which they are: a section with
rows, all hidden, is a heading over a gap; a section that never had rows is a
heading that **is** the content. So the test is `rows.length > 0 &&
rows.every(hidden)`. `sectionPanel` needed the matching clause — a rowless
section builds in the main panel only, or `panelP` would build a second copy
and `penroseStatus` would point at the one nobody can see.

**The heading's name has to stay its own `textContent`.** The first attempt
put the name in a `<span class="panel-section-name">` so that `paint` — the
folded summary's repaint, which rewrites the text as switches go on and off —
could rewrite the name without disturbing the state span beside it. That
broke three tests at once, all reading `heading.textContent`, because the DOM
stub's `textContent` is a plain property and does not aggregate children: in
a real browser the headings read "GRID", in the tests they read "". The
answer is `relabel(el, text)` — write `textContent`, then re-append the state
span if it is no longer among the children. That is correct in both: the real
DOM drops children on a `textContent` write and the stub does not, and the
`indexOf` guard covers either.

A fourth test caught the span on a different axis: `surface.test.mjs` keeps
the set of classes the stylesheet styles nowhere, and `panel-section-name`
joined it. Worth noting that the test fired on the attempt that was already
wrong for another reason — it is checking that new classes are deliberate,
and the class was not.

### 27.7 Step 3, and the side a section is on

GENERAL now holds five rows, in §27.2's order:

| row | why it is agnostic |
|---|---|
| `objects` | vertices, edges and faces are read off K-tuples; no index, no `lo` |
| `face shade` | the height ramp is Σγ-relative — §24 made it one absolute ramp |
| `band` | the ten band colors; Kowalewski joins it at step 5 |
| `vertex` | the mark dropdown and the VE balls, which §22 built FOR the non-Penrose classes |
| `singularities` | the four k-gons, agnostic outright |

**The hovers did not move.** §27.2 lists the three hover rows under
`objects`, but §28 — the same day, after this plan was written — parked
`Hover` and `Penrose hover` inside the `settings` fold, so they are in no
section at all. Moving them to GENERAL would have resurrected two rows Jake
had just asked to hide. Step 3's list was written before step §28 existed;
the plan loses to the later instruction.

**`Penrose` → `objects`.** A correspondence row has no label of its own — it
is named by its section heading — so moving the row keyed `"Penrose"` into
GENERAL would have put a row called Penrose under the GENERAL heading, next
to a section still called Penrose. The key is public, so the rename touched
`moire.ts`'s `ROWS` and four assertions, which is the cost §27.4 predicted.

**Which side a section is on is a different question from which classes it
holds for.** `pSide()` read `SECTIONS[last].rows` — the right answer while
there was one Penrose section and the wrong one the moment §27 split it in
two. Steps 1–2 had pinned the rowless GENERAL to the main panel, which put
the class display on the LEFT of split.html, where it had never been. The
fix is an explicit `side: "P"` on both GENERAL and Penrose, because:

> the GENERAL/Penrose cut is about which LI classes a control holds for; the
> panel question is which PICTURE it changes.

Every GENERAL row dresses the dual, so every one of them belongs beside the
dual. `view` and `grid` have no `side` and stay left.

**GENERAL opens by default**, unlike `grid` and `view`. Those fold because
their rows are the ones not usually being changed (§26); GENERAL's are the
opposite, so the same reason says leave it up.

### 27.8 The stub's `<details>` were all open

Setting `det.open` outright — one line, so a section can declare its default
— turned one test red, and the reason is worth keeping. The DOM stub builds
elements from a Proxy that answers any unknown property with a fresh stub,
which is truthy, so `details.open` read as OPEN on an element nobody had
opened. Every fold-summary test was reading the open branch while a browser
showed the shut one: the panel order test expected `== grid` and a browser
has always rendered `GRID · GRIDLINES`.

`domstub.mjs` already carried the same fix for three properties — *"`disabled`
has to be a real false. Left to the Proxy it comes back as a stub, which is
truthy, so any test asking 'is this control enabled?' silently gets the wrong
answer."* `open` is now a real `false` beside them, and the order test strips
what is lit before comparing, since it is about order and membership.

### 27.9 Step 5: `system` dissolves into `color` and `for groups`

Jake, after step 3 landed: *"What about the general thick/thin and kawalewski
and bands."* The color group was a third built — `band` had moved and the
other two were still two of the three lines inside `system`, over in PENROSE.

**`system` is now `color`, in GENERAL**, holding the two agnostic systems and
the bands:

```
color · thick/thin 100%
  thick/thin   [face] [100]
  Kowalewski   [face] [100]
  bands        width ──── 0%   opacity ──── 100%
```

The bands keep two **sliders** where the others have a checkbox and a box,
because width is their switch: 0 is off, and above it the number asks
something the other two have no analog for — how much of the tile the ribbons
cover, as against how strongly they are painted. They also join the summary
on the same terms, named by width.

**`rhomb groups` went to `for groups`**, and the two figure folds that hung
under it came with it:

```
for groups · rhomb groups 40%
  rhomb groups [face] [40]
  inlay  stars  pentaplex  big-rhombs
```

The fold order is by generation: `inlay` and `stars` are this one, `pentaplex`
and `big-rhombs` the one above (§11.17/§11.18). The coloring leads the row
because every fold below it decorates the groups that fill shows you.

**The one rename this forced.** The moved group-inlay fold was called
`pentaplex`, and `for groups` already had a fold by that name for the
generation ABOVE. Two folds called pentaplex in one row is not a thing a row
can have, so it is `inlay` now — which is what §27.2 already called it when
it listed *"group pentaplex […] and group inlay"* as two things.

**Where it is declared.** `SYSTEMS` gained an `in` field — `"color"` or
`"groups"` — beside the `at` it already had, for the reason `at` is there:
*`in` and `at`, not a second list.* The loop body became a `systemLine(into,
sys)` function, since the three lines no longer go in one row, and one
builder means a line reads and syncs the same wherever it sits.

**The criterion, applied.** `thick/thin` is `at: "any"` and agnostic
outright. `Kowalewski` reads the rhomb's own axis (j, k) and nothing else —
agnostic as to LI CLASS, which is what §27.1 asks, though still `at: "five"`,
because there is no Kowalewski coloring on a heptagrid. `rhomb groups` goes
through `groupOf` → `findClusters`, which needs the class: it has to pick, so
it is MLD.

A side effect worth having: a heptagrid's `color` fold now offers thick/thin
AND bands in one place. Before step 5 it showed a `system` fold with one line
and a `band` row somewhere else.


### 27.10 Step 4: `misc` splits four ways

The row held four switches with nothing in common but having been left over,
and each went somewhere different.

| switch | to | why |
|---|---|---|
| `ammann` | GENERAL `misc` | the bars come out STRAIGHT exactly when the tiling is Penrose, so off the class they are a thing to look AT |
| `face edges` | GENERAL `misc` | outlines a face from the tile layer; pure geometry, no index read |
| `off Penrose` | a row at the head of PENROSE | it is the license for everything under it, not one more dressing |
| `curves` | `edge style` | arrows, dots and curves are three readings of one AR-pattern |

**`off Penrose` leads the section.** §27.2 gave it a group of its own before
the first, and that is what it got: a row with no label, directly under the
heading, the checkbox saying the name and the heading saying the rest. In
`misc` it was the one switch whose whole subject is what happens off the
class, sitting in a row that has just become LI-class agnostic — the worst
of both.

**`curves` went to `edge style`, not to a MLD `misc`.** §27.4 said only "to
MLD". Beside the arrows is where it belongs: the dropdown draws the
AR-pattern as chevrons, `dots` draws de Bruijn's figure 3, and `curves` fills
the pattern in. When step 7 splits `edge style`, the orientation half takes
all three.

**A gap closed on the way.** `misc` was built inside the `if (model.n === 5)`
block, so a heptagrid could not outline its faces — `face edges` reads no
index and never needed the gate. The GENERAL row is built outside it, with
`ammann` added only at n = 5, the same shape `edge style` already had for its
arrows dropdown. `rhombAmmann` works off `THICK_POINTS` and a rhomb's
thick/thin, which are pentagrid facts: agnostic means at any LI CLASS, not at
any n — the same distinction Kowalewski drew at step 5 (§27.9).

`onOf` and `dress` moved out of the n = 5 block with it. They are generic —
a label list and a checkbox — and were only in there because every caller
had been.


### 27.11 Step 6: `outlines` splits along the seam, and the friends get a row

§27.3 read the row as two things, and that is where it came apart. What
stayed, in GENERAL:

- **the filter** — five switches, one per index, deciding which edges are
  drawn at all. Every class has indexes.
- **its coloring** — `pairs`, the pool-ball colors by the index pair an edge
  joins (§22). Built FOR the non-Penrose classes.
- **the circular cut** — Jake: *"Circlular cut goes into the general edge
  section along with bold."* The cut line, its width box, its color and the
  fill/outline pair. It is an edge TREATMENT, the same kind of thing as
  `bold`, and bold joins it at step 7.

What left, to a `friends` row at the end of PENROSE: the five friend
switches, `weave`, the deca's two buttons and the palette.

**Reusing a control is not being one.** The friends had ridden in the
`outlines` fold precisely because they reuse it — the same index switches
decide what each friend keeps, and the same cut width shapes every band. That
is why the seam was hard to see. But the filter holds at every LI class and a
friend is one of Reitebuch's five figures, which exist only on the class.
Machinery shared across the two sections is the normal case from here on, not
an argument against the line.

**One thing dropped:** the `friends` label span inside the line. The fold
summary names the row now, so the span would have said it twice; the `deca`
span beside the two buttons stays, since it names them.

**Left undone, deliberately.** The row is still built inside the
`if (model.n === 5)` block, so a heptagrid has no `outlines` row — see
§27.5. GENERAL's claim is that a control holds at every LI CLASS, which the
filter does; whether it should also hold at every n is a separate question
with a real design decision in it (how many index switches, when the window
is n levels wide), and step 6 is a move.


### 27.12 Step 7: `edges` and `orientation`

The circular cut had already crossed at step 6, riding in `outlines`. What
was left to move was `bold` and — not in the step's own wording — `arcs`.

**GENERAL's `outlines` becomes `edges`**, which is the name §27.2 gave the
group. It holds, in order: `bold`, `arcs`, the five index switches, `pairs`,
and the circular-cut line. Jake: *"Circlular cut goes into the general edge
section along with bold. ... Make edges as agnostic as possible."*

**PENROSE's `edge style` becomes `orientation`**, holding the three readings
of the AR-pattern: the arrows dropdown, `dots`, and the `curves` that arrived
from `misc` at step 4. §27.2's name, and §27.1's criterion exactly — these
are the controls that CHOOSE. It leads the Penrose dressings, after
`off Penrose`.

**`arcs` is in `edges`, not in the height fold.** §27.2 filed it under
height/elevation with the parenthetical *"(I believe they are index based)"*.
They are not: §27.1, written after that table, says `rhombArcs` reads `r.j`,
`r.k` and vertices 0 and 2 — no index, no `lo`, no `extremeCorner` — and is
the section's own example of a control that needs no patch. With the premise
gone there is no reason to file an edge decoration under height, so it sits
with the other edge treatments. One word overrules this.

**What `edges` being outside the n = 5 block buys.** `bold` and `arcs` were
built outside it and had to stay that way, so `edges` is built there and the
filter and cut are appended inside — which means a heptagrid now has an
`edges` row with bold and arcs in it, where before step 7 it had `edge
style` with the same two. No gain and no loss; the gain is that nothing was
lost, which is the thing a row rename can quietly cost.

`bold` also gained a `syncPanel()` call. It had none, because nothing read
it back — now the fold summary names it, and a click has to refresh that.


### 27.13 Step 8, and where the panel ended up

One string. `SECTIONS`'s last title, plus four assertions and four comments
that named it. MLD is the claim the name makes, and it is a stronger one than
"Penrose-only": every row under that heading is mutually locally derivable
with the tiling. §27.1 is the test that put each one there — whether it has
to PICK one of a tile's two candidate readings.

The panel, finished:

```
VIEW ▸                          GRID · gridlines ▸
GENERAL  ✓ Σγ≡0 · LI 0 · ✓ singular 19
  objects   face shade ▸   color ▸   edges ▸   vertex ▸   singularities   misc ▸
PENROSE MLD
  ☐ off Penrose
  orientation   pentaplex ▸  next-rhomb ▸  kites ▸  for groups ▸  friends ▸
```

Four sections where there were three, and the new line is the one the
project had been working without: what holds at every γ, against what only
class 0 has. The class display sits on the agnostic side because it is the
readout that says WHICH class you are in.

**What the eight steps actually cost.** Three row renames — `Penrose` →
`objects`, `system` → `color`, `outlines` → `edges`, `edge style` →
`orientation` — and every one of them was forced rather than chosen: a row
called Penrose under GENERAL, a classification that had stopped
classifying, a name that described half of what the row held. Row keys are
public, so each cost `moire.ts`'s `ROWS` and two to six assertions, which is
what §27.4 predicted.

**Three mechanisms had to change**, and each was load-bearing in a way the
plan did not see:

1. `applyRowVisibility` hid a section whose rows were all hidden, and
   `[].every(…)` is `true` (§27.6).
2. A heading's name had to stay its own `textContent`, because the DOM stub
   does not aggregate children (§27.6).
3. `pSide()` read "the last section's rows", which stopped being the right
   question the moment there were two dressing sections (§27.7).

**Two gaps closed on the way**, both by the move rather than by intent:
`face edges` had been trapped in the `n === 5` block though it reads no index
(§27.10), and a heptagrid's `color` fold now offers thick/thin and bands in
one place (§27.9).

**One left open**: the index filter at n ≠ 5 — see §27.5.

**And one bug found in the harness**: every `<details>` in the DOM stub read
as open, so every fold-summary test had been exercising the wrong branch
(§27.8).

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 28. The hover rows are hidden, not retired (Jake, 2026-12-11)

> Also, find a place to hide the hover settings. They havent been used for
> awhile and it might be useful to resurrect them later.

The two correspondence hover rows — grid-hover, which takes a grid element and
lights its Penrose counterpart, and Penrose-hover, which does the reverse —
move **inside `settings`**. Six switches, two panel lines, reclaimed.

**Hidden, not retired.** The features, the layers that read them, the pick
lists they drive and the hover readout are all untouched, so a page, an
attribute, a link or a session still reaches them, and the switches still work
where they now sit. What goes is their claim on the panel.

`settings` is the right place twice over: it is where *"set once, then
forgotten"* already lives, and it is where **`force regular`** was retired to
before them — the same bargain, recorded in that file since 2026-09-18.

They are **lifted** rather than rebuilt. They are correspondence rows, built
beside their object rows so the three columns line up, long before the
settings `<details>` exists; moving the elements afterwards is what
`sectionPanel` already does to every row. They gain a display label on the
way — in their old homes the section heading named them, and in here three
bare "hover" boxes twice would say nothing about which side lights which.

**To resurrect:** put `"Hover"` back in the grid section's rows and
`"Penrose hover"` back in Penrose's, and delete the lift block.

### 28.1 Two test helpers were attributing switches by position

Both broke, and both for the same reason as the heading in §26 — which is now
three times in two days, so it is worth naming as a pattern.

`panelSwitches` read a row's name from its `.panel-label` when no
`dataset.row` was in hand, and did not stop doing so once one WAS. The hover
rows kept their keys and gained a label, so every switch in them came back
attributed to `grid hover`. Fixed: a dataset name wins for its whole subtree.

Then both helpers let a row's name leak to the NEXT sibling. With a named row
now above the unnamed ones in `settings`, the compute-pad slider and `readout
follows pointer` joined Penrose hover. Fixed: a `.panel-row` is a scope, and
an unnamed one clears the name — which is what `panelRows`' own comment
already said it wanted (*"The collapsed settings have unlabeled rows; they
belong to no row"*).

The lesson each time: **find a thing by its key, not by what precedes it.**
`tools/floating.test.mjs` wrote it down first — *"By class, not by position.
Counting children broke the moment the bar grew a third child."*

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 29. Animating a phase flip (Jake, 2026-12-13) — the solid BUILT

> I would like to add animated transitions for phase flips. This was done by
> moving each tile in the singularity to it's correct position. Miki Imura
> made a video on facebook Penrose Kaleidescope which brought a penrose tiling
> through each class.

### 29.1 What a phase flip moves, measured

A tiling is piecewise constant in γ: `f(K) = Σ Kⱼvⱼ` depends on the K-tuples
and not on γ, so nothing moves until a singularity is crossed and then
everything local to it moves at once. So the motion is not in the geometry and
has to be chosen — and the zonohedron chooses it.

**A cell turn: three faces, each by ONE generator.** `ZonoFlip.changed` gives
each moving face a from-mask and a to-mask, and measured at every k the
pentagrid reaches, they differ in exactly one bit — the generator the face
does NOT span:

```
hexagon 122, cell [0,1,2]:
  face [0,1]  mask 0 → 4   generator 2
  face [0,2]  mask 2 → 0   generator 1   (cleared, so backwards)
  face [1,2]  mask 0 → 1   generator 0
```

Popcount 1 every time. So the motion is a pure **translation** and a
fractional step is a real frame rather than an invented path. Jake saw it
first: *"You are basically sliding the rhombs along the four faces of the
necker cube."* A face moving along generator c slides between the four side
faces that contain c, which is why it reads as a dent becoming a bump.

**Crossing the singularity: EVERY face, by k−2 generators.** Jake: *"Note that
there's an octagon too."* A cell turn is the atomic move; a crossing is the
whole surface turning over. Measured by taking the line-nudge that makes a
reading and negating it, which is what crossing does:

| | tiles that move | each by |
|---|---|---|
| hexagon | 3 of 3 | 1 generator |
| octagon | 6 of 6 | **2** |
| decagon | 10 of 10 | **3** |

The hexagon is the degenerate case where that is one edge-length, which is why
three-tiles-sliding looked like the whole story. Both facts are pinned in
`tools/zono3.test.mjs`.

**Mid-slide it neither tiles nor covers.** Rasterized on a hexagon:

| slide | covered | overlapped | bare |
|---|---|---|---|
| 0 | 2.4914 | 0 | 0 |
| 0.5 | 1.2457 | 1.2456 | 1.2442 |
| 1 | 2.4914 | 0 | 0 |

At the midpoint all three are exactly half the hexagon's 2.4899. That is the
gray blob and the pale gaps in Jake's stop-motion, and it is why the moving
tiles need alpha and the 2k-gon's own wash underneath — which the roof already
draws in the shape's color (§20.16a).

### 29.2 The solid, built — and why it needed no new geometry

Jake: *"This would work in 3d roof too."* It does, and for free.
`view/growth.ts`'s `at(mask, s, gs, t, gt)` already took **fractional** steps
along two generators, with

    z = fold · grow · RISE · (anchor.index + popcount(mask) + s + t)

— its own comment: *"z stays affine in those — every generator raises by RISE
— so a band across a face is as exact as the face is."* The slide is a third
such step. A half-slid rhomb sits half a RISE up, correct at any `fold`, and
the whole tween is one more term in a formula that was already there for the
bands.

`slide`, 0 to 1, on a slider beside `grow` and `fold` — a parameter before an
animation, because every continuous thing on that page is something you scrub,
and because a frame you can stop on is worth more than a frame that goes past.
The step divides 0.5, so **the middle is exactly reachable**: Jake, *"And allow
a freeze frame exactly in the middle."*

Verified, folded and flat: slide 0 and slide 1 land EXACTLY on the two
readings — compared against the destination quads `pairGhost` draws, 30 of 30
at a snapped singularity — 0.5 is a frame distinct from both, and returning to
0 leaves no residue.

**A standing wall does not slide**, and that is right rather than a gap. At
Γ = 0 under `paths: both` the cascade leaves some cells superposed — *"at a
wall it is not a choice, it is what the grid is doing"* — and a face not
seated at the turn's own mask has nowhere to slide from. Measured: 97 of 99
destinations reached under `both`, **117 of 117** under `high` or `low`.

### 29.3 Not built

- **The tiles.** `Seat` carries `{ at, index }`, and its comment says why the
  index is there: *"the HEIGHT is index-driven, not position-driven… scrolling
  through reading looks fine from straight on, but at angle rhombs do not have
  correct location."* A tween must move BOTH together — `at` by `u·v_m` and
  `index` by `u` — or it reproduces exactly that bug mid-slide, invisible flat
  and wrong from any angle.
- **Autoplay**, and the γ sweep that is Imura's video: walk γ to the next
  singularity (the snap solver already finds it), play the slide, continue.
  `view/zono3d.ts` already runs a `requestAnimationFrame` loop, so the
  machinery is not new.
- **All the singularities at once.** A snap lights 19–23 in view (§20.4) and
  firing them together is the kaleidoscope; one at a time is the study tool.
  Probably a switch.
- **The cascade reading** for the octagon and decagon: C(k,3) cell turns in
  sequence — 1, 4, 10 — rather than one simultaneous slide. Both are faithful;
  the cascade may be the better look on the decagon.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30. The phase flip as an animation: the brief (Jake, 2026-12-14) — PLANNED

§29 built the motion on the roof's solid and measured what moves. This is what
the animation is FOR, and it changes the target: not a scrub on a solid but a
transition that plays when the tiling reorganizes under an ordinary γ move.

### 30.1 What it is, and what it is not

> It is an animation that will generally occur on triplets of tiles […]
> The transitions will be an animation, an animation specifically directed at
> the tiles in the K-gon groups.

> The animations occur during changes in reticulum gammas that cause different
> tile configuration. First off, forget about the snap function and the
> singularities for now because they almost never occur normally (except gamma
> 0,0,0,0,0).

**The trigger is not the snap.** §20's snap exists to LAND on a singularity,
and a singularity is measure-zero: dragging γ normally you pass through them
and never sit on one. So the animation is driven by the ordinary move — γ
changes, the configuration changes, and the three tiles that changed play
their transition. The snap and the singular display are a different subject
and stay where they are.

**Triplets, overwhelmingly.** The hexagons are the common case:

| | frequency | |
|---|---|---|
| the two hexagons | the normal case | three tiles |
| octagon | rare | six tiles |
| decagon | exceptional — *"but obviously comes up all too often"* | ten tiles |

§29 measured why the counts differ: every tile of a 2k-gon moves, each by k−2
generators. Concentrate on the hexagons.

### 30.2 The two hexagons, named by the vertex at their center

> The well known thin hex group (with the green queen VE) and the thick hex
> group (with the pink deuce VE) […] The names Queen and Deuce are Q and D,
> DeBruins name for these VEs.

Checked against `geometry/vertexenv.ts`, and it is **forced** rather than
merely consistent. A hexagon dissected into three rhombs has one interior
vertex; the three wedges there are in units of 36° and must sum to 10, and a
thick rhomb can offer only 2 or 3 while a thin can offer only 1 or 4. Solving:

| hexagon | code | rhombs | the only wedge word | VE | ink |
|---|---|---|---|---|---|
| thick | `122` | 2 thick + 1 thin | **334** | **D**, deuce | pink, O₆ |
| thin | `113` | 1 thick + 2 thin | **244** | **Q**, queen | green, A₆ |

One word each, no other sum reaches 10. So the hexagon's shape, its ink, its
angle code, its rhomb content and its central VE are five names for one thing
— and `PENROSE_CODES` lists D and Q among the seven, with D the densest at
φ⁻² and Q at φ⁻⁴.

### 30.3 Riding the rails

> The transition will have three rhombs "riding the rails" if you will, to
> their new destination. The only control on the GENERAL singularites for is
> their animation speed.

- **One control: SPEED.** In GENERAL's `singularities` row (§27.2), and
  nothing else. Not a scrub, not a reading, not a pick.
- **Height need not be on.** *"the height of these rhombs indicated by their
  starting location shows a slope."* The index is carried whether or not the
  ramp is drawn, so the slope is there to be read.
- **They intersect on the way, and parts obscure each other, so transparency
  rules apply.** §29 measured how much: halfway through a hexagon's slide the
  three tiles cover exactly half their hexagon, overlap over half, and leave
  half bare — all three equal to within the raster. The overlap is not an
  artifact to be avoided; it is most of the picture.
- **The indexes change by one and agree at the destination.** *"Otherwise it
  wouldn't be a wieringa roof."* This is the invariant the animation must not
  break, and §29.3 already names the trap: `Seat` carries `{ at, index }`
  because *"the HEIGHT is index-driven, not position-driven"*, and a tween
  that moves the position without the index is invisible flat and wrong from
  any angle — the bug Jake found once already.

### 30.4 Within Penrose

> In cases where the transition remains penrose (Γ = 0 mod 1), The resulting
> arrow rhomb will still be a penrose, although the configuration of the arrow
> edges will also magically match the edges the new rhomb meets.

On the class the AR-pattern survives the flip: the arrows on the arriving
rhombs agree with the arrows on everything they land against. Nothing to
design — but it is the thing to ASSERT, because an animation that lands one
tile a step out would show up here first and nowhere else.

### 30.5 Leaving Penrose — the research case

> In cases where the gamma sum goes from 0 to 1, we open up index 5 and the
> arrow rules stop working, one reason is because of the ambiguity of which
> side of the rhomb is the extreme. This is an important research case.
> According to Socolar there is an arrow solution by creating two new types of
> rhombs where the green arrows are one side of the incline and red ones on
> the other. It a future task to experiment to find out the truth.

Two things already in the tree line up with this exactly:

- **The fifth index is §24's.** The window is `ΣK ∈ [Σγ, Σγ+5)`, width 4 on
  the class and 5 off it. Leaving class 0 opens level 5; that is the same
  fact, already derived.
- **The ambiguity is §27.1's criterion.** *"The arcs draw both; the arrows
  choose."* `extremeCorner` picks which of v0 and v2 is at a patch extreme; on
  the class every tile has exactly one, and off it the (2,3,4,3) middle tiles
  have none, which is why `off Penrose` draws both readings at half alpha.
  So "the arrow rules stop working" is not vague — it is `extremeCorner`
  returning null, in code, today.

**Socolar's proposal, as Jake reports it:** two new rhomb types, with the
green arrows on one side of the incline and the red on the other. Recorded as
a hypothesis to test, not as fact — neither the paper nor the construction has
been read here. The experiment is the point.

#### 30.5a The paper read, and Jake's construction checked against it

> Off penrose constructs the missing tile by creating an amalgam of the tile
> and it's reflection. Here is a better solution. […] You can see that I
> realized the arrow diagrams by switching and reflecting the NW and SE
> quadrants of the tiles. […] Please use arrow diagram in document as truth.
> Check my work to make sure it agrees. I make mistakes.... seldom.

**The document is Kléman & Pavlovitch 1986**, *Defects in aperiodic crystals*,
J. Physique Colloque C3, C3-229 — `jake/defects-aperiodic.pdf`. Fig. 2a gives
the old tiles T and t with their arrows, fig. 3a the new ones T′ and t′, and
fig. 4 the hexagon: **4a** a phason excitation, three old tiles flipping to
three old tiles, and **4b** a *structural* excitation, where the hexagon comes
back holding T′. That second figure is leaving Penrose, drawn. The text is
plain about the count: *"the dual … can be constructed with four tiles, two of
them being the 'old' ones T and t; the new ones, T' and t' have the sizes of
the old ones, but with different"* — and then the word this repo spells
`coloring` — *"rules"*, and the rules themselves
are in their ref. /13/, Pavlovitch & Kléman. **Socolar is an acknowledgement
and ref. /18/, a personal communication** — so §30.5's "according to Socolar"
is the right idea under the wrong name.

**Jake's construction.** Cut the rhomb on both diagonals and take one reading
in the NW and SE quadrants, the other in NE and SW. Because a rhomb is
centrally symmetric the second reading is the first turned through 180°, so
taking a quadrant from the other reading IS switching it with the one
opposite — the paper cut-outs needed a flip because paper has two sides.

**Measured off `rhombArrows`, against the figures:**

| tile | doubles meet at | singles meet at | document |
|---|---|---|---|
| T — thick, Penrose | 72°, in | 72°, **out** | fig. 2a ✓ |
| t — thin, Penrose | 144°, in | 144°, **in** | fig. 2a ✓ |
| T′ — thick, defect | **108°**, in | 108°, **in** | fig. 3a ✓ |
| t′ — thin, defect | **36°**, in | 36°, **out** | fig. 3a ✓ |

**It agrees, on both halves of the arrow word and for both shapes.** The rule
in one sentence: the new tile's doubles meet at the corner of the OTHER kind,
and the singles swap sense with them — so a defect thick behaves like a
Penrose thin and a defect thin like a Penrose thick. Jake's work is right.

**And there are FOUR tiles, not six.** Jake, 2026-12-17: *"There are only 4
tiles. The defect A and B are identical. just a rotation."* Measured:
swapping the other pair of quadrants gives `DDss` where the first gives
`ssDD`, and turning a rhomb through 180° carries edge *i* to edge *i+2* — the
same tile laid the other way up. The same holds for the two PENROSE readings,
`DssD` and `sDDs`, which makes `extremeCorner`'s choice between v0 and v2 a
choice of PLACEMENT and not of tile. T, t, T′, t′: the paper's own count, and
the page drew six until he said so.

That also says what the off-class "amalgam" really is. It is not two tiles
blended; it is ONE tile superposed on itself at two orientations — which is
why it reads as a blur and why picking a quadrant pair, as Jake does, picks a
definite placement instead.

**Two things the checking turned up.**

- **The thin's v0 is its 144° corner**, not its 36° one: the angle at v0 is
  the angle between the two edge vectors, which `cls` makes 72° on a thick and
  144° on a thin. The first draft of `defect.html` built the thin with 36° at
  v0 and drew its arrows at the wrong corner. `decor.ts` has said this in
  prose since it was written — *"a 72° corner of the thick rhomb, a 144° of
  the thin"* — and the page still got it wrong, which is what a figure to
  compare against is for.
- **The cyclic word does not distinguish them.** `ssDD` is `DssD` turned once,
  so as a bare sequence a defect reads like a Penrose tile; an early test
  asserted otherwise and was wrong. What separates them is which CORNER the
  adjacent doubles share, which is a geometric fact and not a combinatorial
  one.

**Built: `defect.html`**, the research page — the four tiles drawn with the
pentaplex and the arrows, the cut shown on both diagonals, the table above,
and the nine non-Penrose vertices down the right.

#### 30.5b The hexagon experiment — RUN, and the answer is yes

Jake's scenario, exactly: from the **sun**, all five offsets moving together,
Σγ floating; land ON each singularity the symmetric ray meets — with the
solver, since a step of 0.002 walks straight past them — and step a hair
beyond the third, which is a hexagon flip completed. There Σγ = **1.2579**,
off the class, and the index window is open to **five levels**.

The patch in a ±6 window: **333 tiles, 225 of them ambiguous** — no extreme
corner, so the arrow rule says nothing about them. Give every ambiguous tile
the four words it could wear (two Penrose placements, two defect ones), give
every tile that HAS an extreme its one Penrose word, and ask whether the 621
shared edges can all agree. Arc-consistency alone settles 331 of the 333;
backtracking finishes it; and then every one of the **621 shared edges agrees
in the finished tiling**.

> **So the four tiles do fit, and they are necessary.** 124 tiles have no
> Penrose option left — the patch cannot be arrowed with T and t alone — and
> 207 cannot be anything else.

| | count | share |
|---|---|---|
| T, t (old) | 121 + 88 = **209** | 62.8% |
| T′, t′ (new) | 80 + 44 = **124** | 37.2% |

**At the flip site itself** — and the first reading of this was taken in the
wrong coordinates, which is worth recording. `nearestConcurrency` answers in
the GRID, where three lines meet; the tiles and the hexagon live in the DUAL,
and `Resolution` carries its own `x, y` there. For the γ measured here the
two are **eight units apart**, so "the tiles nearest the flip" were ordinary
tiling eight units away. Centered properly, the hexagon holds:

| | its three tiles |
|---|---|
| before | **t, t, T** — all Penrose |
| after | **t′, T, t′** — two of the three are new |

Which is the paper's fig. 4b, *a local structural excitation of a hexagon*,
happening in our own tiling: old tiles in, new tiles out.

Pinned in `tools/hexexp.test.mjs`, which runs the scenario rather than
recording its answer. **The grid/dual confusion is the thing to watch** in
anything built on top of this: a concurrency's coordinates and its
resolution's are not in the same plane, and nothing in either type says so.

**What this does not settle.** One γ, one window, one patch — a consistent
arrowing here is not a proof that the four tiles suffice everywhere, and the
boundary tiles of a finite patch are unconstrained on their outer edges,
which makes the problem easier than the plane's. The honest claim is the
paper's claim survived its first real test, in the case Jake named.

#### 30.5c The nine vertices a generalized tiling adds

> Highlight non penrose vertices with their letter and index coded stripe
> (Yellow, b, r, p, o). On defect page right.

Sixteen vertex environments exist at n = 5 (`VE_CODE`) and a Penrose patch
shows seven (`PENROSE_CODES`: D, Q, K, J, S, T, V). The other **nine** — L,
M, R, U, W, X, Y, Z and the decagon `*` — are what a generalized tiling adds,
and they are what to look for when a hexagon flips off the class. They are
listed down the right of the page, each as its letter over a stripe in the
five index colors, which are `view/pool.ts`'s own: **1 yellow, 2 blue, 3 red,
4 purple, 5 orange**. The fifth is the one that only exists off the class, so
the stripe is where leaving Penrose shows.

The paper counts differently and the two are worth not confusing: it says
*"8 types of vertices"* for old tiles and *"28 new vertices when new tiles are
used, 5 of them having a mirror image"* — that is a census of vertex FIGURES
including which tiles meet there, where `VE_CODE` is a census of wedge WORDS.
Sixteen words, 28 figures; neither number is wrong.



### 30.6 A singularity is the transition stopped at its midpoint

> One of sticking points of this project was how to represent singularities.
> Right now we just make the K-gon green or pink. One satisfying solution is
> to show the singularity as a transition stuck in time. At the exact midpoint
> of the animation.

This is the best answer the project has had to a question it has carried for
months, and it is satisfying for a reason the measurement supplies: at the
midpoint the three tiles cover exactly half the hexagon, overlap over half,
and leave half bare. A singularity IS the superposition — it is the one γ
where the two dissections are equally true — and the midpoint frame is that
statement drawn rather than color-coded. The pink and green stay, as the ink
the figures are drawn in (§20.16a); what changes is that the K-gon stops being
a flat patch and becomes a photograph of a motion.

It also explains Jake's earlier request in §29: *"allow a freeze frame exactly
in the middle."* That was not a convenience. The midpoint is the singularity.

### 30.7 What this means for what is built

§29's roof `slide` is the right motion in the wrong place for this brief: it
is a manual scrub on the solid, inside the reading apparatus Jake calls
baggage — *"Grow has a lot of baggage, particularly that reading mode and with
all the combinations. Also the K-gons have more structure."*

The flat page needs none of it. A phase flip has exactly two ends, determined
by the lines and not chosen, so `resolve`, `paths`, `pick`, the cascade and
the walls are all beside the point — §29 measured the two ends directly by
negating the line-nudge. And the flat page already leaves a HOLE where each
2k-gon is (`if (stacked(r)) continue`), which is exactly the room the sliding
rhombs need. So the flat animation is additive and smaller than what §29
built: `stackSites()` gives the singularities, `zonohedronOf` gives the two
ends, and a layer draws the C(k,2) rhombs between them.

### 30.8 The three answers (Jake, 2026-12-14)

**Where: moiré.** Not roof. *"We are stopping roof. We will apply what we
learned on moire here. We have height on moire."* The flat sides of the moiré
page are plain pentagrids and carry the height ramp, so the slope §30.3 wants
is already drawable there; what they do not carry is the reading apparatus,
which §30.7 shows the flip does not need.

**The learning runs moiré → roof, not the other way.** Jake, clarifying,
2026-12-14: *"what we learn implementing moire will eventually apply to
roof."* So roof is paused rather than abandoned, and §29's slide on the solid
is a first sketch rather than the reference implementation — moiré is where
the thing gets designed, and the roof gets it back once it is understood. That
also settles what to do with §29: leave it, do not build on it.

**The trigger: the fault line, not the singularity.**

> Moving a gamma or group of gammas makes no drawable change in most cases. An
> increment of even 1 almost always goes from 1 side of the flip to the other
> and a whole series of tiles change. (a fault line). this will be animated.
> When using snap, we rest on the singularity. That's where we draw the three
> intersecting "necker planes".

So the two halves of §20 split cleanly by role, and neither is wasted:

| | what it is | what it draws |
|---|---|---|
| an ordinary γ step | crosses a whole chain of singularities at once | the ANIMATION |
| the snap | parks exactly on one | the still MIDPOINT figure |

**And de Bruijn names the fault line.** His figures 12 and 13 are the D and Q
hexagons with their AR-arrows, and the text beside them:

> The two AR-patterns produced by our singular pentagrid (with vertical
> singular line) are mirror twins. In the middle they have an infinite
> vertical chain of D's and Q's, either all as in figure 12, or all as in
> figure 13. […] Apart from the chain of D's and Q's, the AR-patterns are
> symmetric with respect to the vertical line.

An infinite chain of exactly the two hexagons §30.2 identifies, along the
singular line, with everything either side mirrored — and the two figures are
the two sides of the flip. That is the fault line, named in the source.

**Also**: *"In our transition (floating sum) the pentagons will rotate 180 (or
flip)."* With Σγ floating, the P1 pentagons turn over as well — a second
motion riding the same transition, not yet designed.

### 30.9 The midpoint figure, measured

> The three tiles will outline a sort of star. I want to see three planes
> intersecting plainly. And depth shaded according to their mid-heights. This
> applies to the animation too. Every edge of the hexagon will have a point of
> a rhomb touching it.

The last sentence is checkable, and it holds — **more strongly than stated.**
Taking the hexagon as the convex hull of its mask corners, so hexagon and
rhombs share one frame, and measuring the nearest rhomb corner to each of the
six edges:

```
thick hex 122 (D)   t = 0, 0.25, 0.5, 0.75, 1   →  0 0 0 0 0 0  at every t
thin  hex 113 (Q)   t = 0, 0.25, 0.5, 0.75, 1   →  0 0 0 0 0 0  at every t
```

Not only at the midpoint: **every edge of the hexagon is touched by a rhomb
point throughout the whole slide.** The motion is affine, so samples at both
ends and the middle settle it. The star never pulls away from the hull, which
is what makes the figure read as three planes cutting one solid rather than as
three tiles adrift inside an outline.

*(The first measurement of this said otherwise and was wrong: it built the
hexagon by walking its edge vectors from the origin, which lands it in a
different frame from the rhombs, and it had no control at t = 0 or t = 1. A
distance of 1.54 on a unit-edge hexagon should have been read as a broken
frame and was not. The control is the fix, and it is cheap.)*

**Depth shaded by mid-height — and measured, that cannot separate them.**
A face's level is `anchor.index + popcount(mask)`, so halfway it is the mean
of the two ends. Measured over a Γ = 0 patch, 97 sites:

```
per-site anchor.index   0, 1
distinct levels WITHIN a site   1
all distinct mid-levels across the whole patch   1.50
```

**One value, everywhere.** And it has to be: the flip exchanges a
rhombohedron's lower cap for its upper cap, so the midpoint is the solid's
EQUATOR, and every face passes through the same height by construction. The
mid-height is a true and useful fact — it says where the singularity sits in
the index window — but it is the one quantity that is constant across exactly
the thing it was meant to distinguish.

What does vary is the **starting** height, which is the other thing Jake
said: *"the height of these rhombs indicated by their starting location shows
a slope."* For a hexagon the three start masks have popcounts 0, 1, 0 and end
at 1, 0, 1 — two tones and a slope, and more for the octagon and decagon. So
the slope wants the start, and the mid-height wants to stay as the figure's
own level. Left as specified for now, with the finding recorded; the figure is
still legible because each plane is outlined.

### 30.10 Socolar's four tiles

Figure 8 of Socolar's paper on generalized Penrose tilings
(`lipn.univ-paris13.fr/~fernique/qc/socolar2.pdf`):

> The tile decorations required for producing all of the canonical projection
> tilings. Note that the left-hand tile of each shape is just a Penrose tile.

Four decorated tiles, **two per shape** — which is Jake's *"two new types of
rhombs"*, confirmed from the source. The pairs differ in their arrow
directions. Jake's reading of it, recorded as a hypothesis and not yet tested:
*"I'm guessing the double arrows are going to a quasi extreme."*

That would connect directly to §27.1 and §24: off the class, `extremeCorner`
returns null for the (2,3,4,3) middle tiles because neither corner is at a
patch extreme, and a "quasi extreme" is exactly the thing that would restore a
choice there. If the guess is right, the second tile of each pair is the one
whose double arrows point at the quasi-extreme — which would make Socolar's
four tiles an AR-pattern for the whole LI family rather than for class 0. The
experiment is to decorate off-class tiles both ways and see which matching
rule survives.

### 30.11 Open

- **The still frame at Γ = 0.** *"Gamma 0,0,0,0,0 may be guessable."*
- **Whether §29's roof slide stays** now that roof is stopped. It is tested
  and it is the 3-D reading of the same motion; it is also baggage.
- **The pentagon half-turn** under a floating sum (§30.8).
- **Reading Socolar's figure 8 properly**, which needs the paper rather than a
  screenshot.

### 30.12 The Socolar paper, read — for the LATER project

Jake, 2026-12-14: *"Fetch figure 8, but that's part of a different project
after this that will figure out decorations for non-penrose classes. The paper
made a strong claim which I'm skeptical of. Note the reference at the end of
the article."*

**Joshua E. S. Socolar, "Growth Rules For Quasicrystals"**, IBM Research
Division, T. J. Watson Research Center — pages 225–250 of its volume. A scan
with no text layer, which is why it reads badly.

**It uses this project's own notation.** Page 243:

> let Γ = Σγₙ. Clearly, the integer part of Γ is irrelevant. The fractional
> part of Γ distinguishes tilings in different local isomorphism classes:
> tilings that contain different sets of local environments. The Penrose
> tilings are the duals of pentagrids with Γ = 0.

Γ for Σγ, the integer part irrelevant, the fractional part the LI class,
Penrose at 0 — the same four statements the panel's class readout makes.

**Two claims, and they are not the same claim.** This is where to be careful,
and probably where the skepticism belongs:

> It can be shown that the only values of Γ corresponding to **restorable**
> tilings are **Γ = mτ**, where m is any integer and τ is the golden mean
> […] Curiously, the exact same set of Γ's is selected by the criterion that
> the tilings support a bounded-context inflation. [23]

> It can be shown that the four tiles shown in Figure 8 are **sufficient for
> composing** any projection tiling with Γ ≠ 0. [31]

*Composing* is not *forcing*. The second says the four decorated tiles can be
laid down to build any such tiling; the first says local rules only RESTORE
— force — at Γ = mτ. Both can hold at once, and a decoration that composes
without forcing is exactly what would look like a matching rule and not be
one. Worth separating before testing either.

**Figure 8's caption**, with the four tiles — two per shape:

> The tile decorations required for producing all of the canonical projection
> tilings. Note that the left-hand tile of each shape is just a Penrose tile.

Which is Jake's *"two new types of rhombs"*, confirmed from the source. His
reading of the arrows — *"I'm guessing the double arrows are going to a quasi
extreme"* — is still untested; the figure is a scan and the single/double
assignment is not legible enough at this resolution to settle it.

**The citations that matter.** The Figure 8 claim is credited to **[31] M.
Kleman and A. Pavlovitch, J. Phys. C3, Workshop on Aperiodic Crystals (1986)
229**, not to Socolar himself — so the sufficiency of the four tiles is a
borrowed result and that is where to chase it. The restorability claim is
**[23] K. Ingersent and P. J. Steinhardt, Phys. Rev. Lett. 64 (1990) 2034**.
And the last reference in the article, which is Jake's hard-to-read preprint:

> [34] J. E. S. Socolar and K. Benson, unpublished.

**A trap to avoid when testing this.** {mτ mod 1} is countable and therefore
measure zero, but it is also **dense** — so every class is arbitrarily close
to some mτ, and a numeric readout can never say whether a class is
restorable. Measured: the 0.055665 that was on screen on 2026-12-12 sits
6.3e-5 from m = −8, and 1/2, 1/3, 1/4 and 1/5 all sit within 4e-4 of some
|m| ≤ 341. None of that is evidence of anything. Restorability will have to
be decided from the construction, never from the number.

### 30.13 Kleman & Pavlovitch — reference [31] itself, and what it says

Jake put a draft of it in his own directory, 2026-12-14. It is **M. Kleman and
A. Pavlovitch, "Defects in Aperiodic Crystals", Journal de Physique, Colloque
C3, supplément au n° 7, Tome 47 (juillet 1986)** — which is exactly Socolar's
[31], the citation behind his Figure 8. A draft; the printed version is behind
a paywall, and the OCR is poor, so the quotes below are transcribed from a
scan and are not authoritative as wording. The original spells it
*coloring*; the quotes below carry this repo's spelling instead of the
source's, which is a deliberate normalization and the only change made to
them.

**The four tiles, at their source** (§30.12's claim, one link up the chain):

> An evident generalization of the above is to consider pentagrids with
> Σγⱼ ≠ integer. One can show that the dual […] can be constructed with four
> tiles, two of them being the 'old' ones T and t; the new ones, T' and t'
> have the sizes of the old ones, but with **different coloring rules** /13/.

Same sizes, different coloring — which is precisely Socolar's figure: two
shapes, two decorations each, the left of each pair the Penrose tile.

**And it is cited onward again.** `/13/` is **Pavlovitch A. and Kleman M.
(1986), submitted to J. Physics A**. So the chain is

    Socolar [31] → Kleman & Pavlovitch 1986 /13/ → Pavlovitch & Kleman, J. Phys. A

and **the claim is proved in neither document we hold.** That is a fair basis
for Jake's skepticism on its own: three papers deep, and each one states it as
established. Chasing it means the J. Phys. A paper.

**Islands and walls — which answers a question this project has carried.**

> Generalized Penrose tilings are given in fig. 3, for γ = 0.1 and γ = 0.5.
> They consist in **islands of old tiles separated by walls of new tiles**;
> these walls grow in size with γ. For γ = 0.5, there is an equal number of
> old and new tiles.

> The ratio of the concentrations (T+t)/(T'+t') depends only on the quantity
> γ = Σγⱼ and **not on the individual** γⱼ.

The "islands of Penrose tiles" this project has wanted a definition for are
theirs, and they are the complement of the walls. The second sentence is a
**quantitative, testable prediction**: one number, a function of Γ alone.

*A way to test it, flagged as MY hypothesis and not theirs:* a "new" tile is
one the Penrose coloring cannot decorate, and this code already has that
predicate — `extremeCorner` returns null exactly for the (2,3,4,3) middle
tiles, which is §27.1's criterion and why `off Penrose` draws both readings at
half alpha. If new ↔ no extreme corner, the fraction is measurable here
directly, and whether it depends on Γ alone is a sweep. If the measured curve
hits 1/2 at Γ = 0.5 and depends on nothing but Γ, that is their claim
confirmed from this side.

**The two hexagon excitations, named by them** — and they are §30.4 and §30.5:

| their figure | what it is | Γ |
|---|---|---|
| 4a | *"A local phason excitation of an hexagon"* | **constant**; the individual γⱼ move |
| 4b | *"A local structural excitation of an hexagon"* | **changes**, Γ → Γ + dγ |

So the project's "within Penrose" and "leaving Penrose" are the phason and the
structural excitation, distinguished in the literature and both drawn on a
hexagon — the same hexagon §30.2 identifies as D and Q.

**The fault line, derived rather than observed:**

> the coloring rules at the borders being not the same, this local excitation
> **must propagate** and the tiling will change step by step starting in the
> directions indicated […] the excited state **propagates to infinity** and to
> the whole tiling

Jake saw this on screen — *"a whole series of tiles change (a fault line)"* —
and de Bruijn's chain of D's and Q's (§30.8) is what it looks like at a
singular grid. Here is the reason: a hexagon cannot flip alone, because the
coloring at its border would not match its neighbors. The propagation is
forced by the matching rule, not by the drawing.

**A vertex count to reconcile, not yet reconciled.** They say Penrose tilings
*"display 8 types of vertices, described by de Bruijn; there are 28 new
vertices when new tiles are used, 5 of them having a mirror image"*. This
project counts **7** Penrose codes — `PENROSE_CODES`, "de Bruijn's own list
with S and S5 merged", so 8 unmerged agrees — and **16** codes in all, because
`VE_CODE` names undecorated wedge words while they are counting DECORATED
vertices. 28 against 16 is the decoration doing the splitting, which is worth
understanding before building anything on either number.

They thank *"Prof. Y. Gefen and Dr. J. Socolar for discussions"*, so the
citation chain back to §30.12 is tight rather than coincidental.


#### 30.14 Increment 1: the clock and the speed box — BUILT

The figure is now a function of a clock. `flipMs` is the one control §30.3
allows — *"The only control on the GENERAL singularites for is their
animation speed"* — a scrollable box, not a slider (Jake, 2026-12-14), beside
`necker` in the singularities row. **0 is the still frame**, held at exactly
the midpoint, so the speed doubles as the switch and there is no second one.

Above 0 every 2k-gon in view runs together, which is deliberate: a γ step
crosses a whole chain at once (de Bruijn's *"infinite vertical chain of D's
and Q's"*, §30.8) and the chain moving as one is the kaleidoscope.

The height moves with the slide — `popcount(a) + u·(popcount(b) − popcount(a))`
— so a face halfway along is half a RISE up. That is the slope Jake asked for
in §30.3, and it is also why the midpoint is one flat height (§30.9): at
u = ½ every face is at the solid's equator.

Two bugs found by Jake looking, both mine, both already-documented kinds:

- the figure was drawn inside `penrose-tiles`, whose `visible` wants faces or
  a dressing — so switching faces off switched the figure off with them. It
  has its own layer now.
- the concurrency scan short-circuited with faces, edges, dots and meter all
  off, so there was nothing to iterate. That is §20.16b's gate catching a new
  reader, two days after it caught the roof. `necker` is in the gate.

Neither was what Jake actually hit — he had faces on, and his build predated
the feature — but both were real.

#### 30.15 Increment 2: driving it from γ, and what stands in the way

Jake: *"if I change a gamma by and amount, even 100, each fault transition
should play in sequence."* And, on what happens meanwhile: **"The reticulum
could be locked out until animation catches up."** That is a better answer
than either option offered — not "cancel the queue" and not "let the model
lag", but *stop the input until the picture has caught up*, which keeps model
and drawing honest with each other at the cost of a pause the reader can see
the reason for.

**The obstacle, measured.** Replaying states the model has left means drawing
at an intermediate γ. `model.gamma` IS `gammaSet.model.gamma` and can be
swapped for a draw — but **two caches hash `gammaSet.exact()`**, the rhomb
cache and the scan key, and neither would notice. So a `withGamma` has to
extend both keys, which is the surgery increment 2 begins with.

**`withGamma` is built and verified.** Three cache keys take a `replayTag`
— the rhomb cache, the scan key and the K-region bitmap — and the index
window takes a `replaySum`, because §24 made it read the SET's exact sum on
purpose and a float sum is not the same question. Measured: sitting at γ_B,
replaying γ_A reproduces γ_A's drawing **exactly**, and γ_B is back
afterwards.

It swaps the MODEL BINDING rather than writing into `model.gamma`, which the
type forbids deliberately — the set owns those numbers — and which is the
same shape `withView` already uses for the viewport. One consequence
recorded in the code: `config.layers` is handed `model` once at build time,
so a host's own layers keep the set's model and would not follow a replay.
Nothing wants that today, since the replay is the flat page's.

**The enumeration works already.** The one-sided solver was verified in both
directions — `{lo: −0.001, hi: 0}` → −0.000526, `{lo: 0, hi: 0.05}` →
0.040325 — so "which roots does this γ move cross" is a loop over it.
Measured along one sum-held direction at one zoom, the gaps were 24–41
thousandths; that spacing is a function of the VISIBLE RECT, since only
triples in view count, so a cap and a measurement belong in the design.

#### 30.16 Two things found on the way

**A's reticulum is in front on arrival.** Jake: *"When I reload the b pops in
front. A should be in front by default anyway, especially if I don't change
it."* Measured: mounting does not raise, so **neither panel carried a
z-index at all** and DOM order decided — B is appended second and wins.
`FloatingPanel` now exposes `raise`, and moiré calls it for A after both
mount. `raise` and not `resetPlace`: the latter raises but also puts the
panel back where it started, which would discard a position the reader chose.

**The panels shared an id with the viewports they sit over.**
`createFloatingPanel` puts its `id` on the panel element, and moiré passed
`moire-a` — which `moire.html` already uses for the canvas div. Two elements,
one id. Harmless so far, because the only lookup runs before the panels
exist, but it is why the first test could not tell panel from canvas. They
are `moire-a-ret` and `moire-b-ret` now, which resets those two panels'
remembered positions once.

**And a test that proved nothing.** The first version of the raise test read
the live z-index inside `moire.test.mjs` and passed with the fix removed —
earlier tests in that file reset the panels, which raises A, so it was
reading state left behind rather than arrival. Replaced by a real unit test
of `raise` in `tools/ui.test.mjs`, which fails when the method is stubbed
out, plus a source check in the moiré file that says plainly what it is
asserting and why the live read cannot work there.


#### 30.17 Increment 2, and three corrections from Jake

**The design changed, and it was mine that was wrong.**

> I'm not exactly sure what the point of necker is. The default of zero is
> non-sensical. It should mean instantanouse. The half neckers should only
> appear when snap halts the gamma delta.

- **`necker` is gone as a switch.** The half figure is what a halted γ LOOKS
  like, not a mode. Where the grid rests on a singularity there is a figure
  and it draws; everywhere else `currentResolutions()` is empty and it draws
  nothing.
- **0 means instantaneous**, which is what a duration of nothing should mean.
  It briefly meant "the still frame", which put a mode inside a number.
- **Default 100.**
- The cycling clock from §30.14 is gone with it. It animated the wrong thing:
  standing still. The motion belongs to a γ MOVE.

**The animation.** On a γ change, the roots between the old γ and the new one
are enumerated in order and each gets a slide — *"each fault transition should
play in sequence."* Measured with a hand-cranked clock:

| | frames | elapsed |
|---|---|---|
| one fault | 7 | 112 ms |
| a sum-held move over several | 35 | 672 ms |
| a move crossing nothing | 0 | instant |

and the speed is linear in the box: 50 ms → 320, 100 → 560, 400 → 2000,
1000 → 5040 for one same move. The box itself is wired — found in the
`singularities` row, typing 600 sets the field, a wheel notch adds 50.

**A sliding tile is a tile.** Jake: *"it has colors in it. It should only
create the tiles that are already there."* The figure was drawn in the
2k-gon's own ink, which is the color of the REGION and not of what is moving
through it. It takes `classFill` of its own class now — thick or thin, like
every other rhomb.

**Two of my own errors, both found by measuring rather than reasoning:**

- the animation first called `gammaSet.snapAlong`, which answers **only while
  the snap MODE is on**. Snap is a way of dragging; whether a move crossed a
  singularity is a different question. It calls `nearestConcurrency` directly
  now, and queued nothing at all until it did.
- the first harness cleared the frame queue mid-flight, which left the view
  permanently `flipBusy` and then measured a move that was therefore skipped.
  The code was right and the probe was not.

**Still to build**, both Jake's:

- **The reticulum locked while it catches up** — his answer to the lag, and
  better than either option offered. Today a γ change arriving mid-animation
  just skips the animation, which is the wrong behavior.
- **A lookahead instead of a cap.** Rather than solving the whole move up
  front and capping at 24 faults, solve one root ahead and continue only if
  there is one: *"the solver could be delayed until the lookahead shows it's
  not needed."*


#### 30.18 The lock and the lookahead — BUILT

Both Jake's, and both better than what they replaced.

**The lookahead replaces a cap.** The first version enumerated every root in
the move up front and capped itself at two dozen, because the count rises
with the window — the solver only sees triples in view, so the same move over
a zoomed-out patch crosses far more. A cap is a number nobody can choose
correctly. Jake: *"the solver could be delayed until the lookahead shows it's
not needed."* So the walk asks for ONE root at a time, when it wants it, and
stops when there is nothing ahead. No cap is needed, and the common case — a
move that crosses nothing — costs exactly one solve and draws at once, as it
always did.

**The lock is reported, not enforced.** `reportAnimating` / `animating` on
the γ set, shaped like `reportConcurrencies`: only a view knows it is
animating, so the view pushes it, and like that one it deliberately does NOT
notify — a listener would call the draw that set it. `view/controls.ts` then
refuses in both input paths, the reticulum's `onChange` and the Σ strip's.

Jake's rule, and it is the right one: *"The reticulum could be locked out
until animation catches up."* The alternative on offer was to let model and
picture drift, or to cancel the motion half-played. Refusing the next move
keeps them honest about where they are going and disagreeing only about how
far along they are.

**Measured**, hand-cranked clock: the lock is false before a move, true the
instant one starts, still true partway through, and false again when it
settles; a move crossing nothing queues no frames and never sets it.

**What the tests prove, said plainly**, because one of them proves less than
it looks. The end-to-end behavior — sequence, lookahead, lock on and off — is
driven in `tools/containers.test.mjs` with a replaced `requestAnimationFrame`
and a 240×240 window, deliberately small: every animation frame is a full
redraw, and at the size of the other tests a few hundred frames take minutes.
The `tools/ui.test.mjs` one covers the flag's round trip, that it does not
notify, and that both call sites consult it — it does NOT drive a pointer. A
simulated drag that silently does nothing would assert nothing, which is what
the first attempt did.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 31. `faces`, and the sliding rhombs' treatment (Jake, 2026-12-15) — BUILT

> **`color` fold renamed to 'faces'**
> change name to faces. inside this 'faces' fold put or move these folds:
> Height, Bands, Thick and thin, \[vanilla, monochrome, thin tint\], opacity,
> own edges. Kawalewsky. opacity. Get rid of the general `opacity` slider

### 31.1 The regroup — BUILT

`color` is `faces`, and `face shade` is gone as a row: its `height` fold
moved in. The fold reads in Jake's order —

```
faces · thick/thin 100%
  ▸ height            isogloss, shading
    bands             width, opacity
    thick/thin        face, opacity
    Kowalewski        face, opacity
```

— which is a better name for the row than either half had. `color` described
three of the four lines and `face shade` described the ramp rather than what
the ramp is one of; `faces` is what they all are.

**The general `opacity` slider is gone**, as asked. The FIELD stays:
`tileStyle.opacity` is in the inventory, so an attribute, a link, a preset
and the baseline all name it, and the drawing still multiplies by it. What
went is the control, because each system already carries its own opacity and
the row was asking the same question twice.

**Two small structural consequences**, both of which a test caught:

- the height fold is `faces-fold` now, not `dress-fold`. The dressing folds
  flow together on one line when shut, and a test enumerates them by class;
  a line inside `faces` is not one of them.
- the band sliders' keys moved with the row, `color/width` → `faces/width`,
  which is the sort of thing only a test keyed by row name notices.

### 31.2 Three corrections, and the layout — BUILT

> Put faces at same level as edges and vertex. (no indent)
> singularities, at the same level is also a fold

Both were layout, and the cause was the same: `edges`, `vertex`, `misc` and
the dressings are **inline folds** that flow together on a line, while
`faces` was a full-width row of its own and `singularities` was a plain row
of switches. A row that takes the whole width among folds that share one
reads as a LEVEL rather than as a sibling. Both are inline folds now, and
the general section reads straight across:

```
objects   faces ▸   edges ▸   vertex ▸   singularities ▸   misc ▸
```

### 31.3 bg-tint — BUILT

> bg-tint in singularites is one scrollable text box, defaulted to off (0)
> meaning no tint to max (100%). It only affects the background (which is the
> color of the background) in the K-gon.

A `pct-box` beside the speed, 0 to 100, scrolling in fives. `tileStyle.bgTint`
scales the 2k-gon's own wash — the shape's ink, O₆ pink, A₆ green, lavender
for the big ones (§20.16a) — and nothing else.

**Default 0, which changes what the page shows out of the box.** A 2k-gon
was always painted at full strength with no way to turn it down; now it is
an outline over whatever is inside it until the tint is dialed up. That is
the ask, and it is what makes the sliding rhombs legible — a figure moving
across a solid patch of pink is a figure you cannot see.

Six tests had to ask for the ink, which is the honest signal that the
default really did change: they were counting K-gon fills and would have
passed for the wrong reason.

**A mistake worth recording**, because it passed silently: patching one of
those tests I wrote a second `tileStyle:` key in the same object literal.
The later one wins, so `bgTint` was dropped and the test failed for a reason
that looked like the feature. A duplicate key in an object literal is not an
error anywhere in this toolchain.

### 31.4 Thick and thin: three palettes, and their own edges — BUILT

> Thick and thin, \[vanilla, monochrome, thin tint\], opacity, own edges.
> […] vanilla is the current. Monochrome is white with gray thins. Thin
> tint is thick white with tinted thins. thin tint will follow light/dark
> mode rules.

`typeMode`, a dropdown on the thick/thin line, and `typeEdges` beside it.
Measured:

| mode | thick | thin |
|---|---|---|
| vanilla | `#e8c170` | `#7eb8da` |
| monochrome | `#ffffff` | `#b8b8b8` |
| thin tint | `#ffffff` | `#7eb8da` |

**The two new modes go through `ink`, and vanilla does not.** `ink` reflects
a color's luma and keeps its tint, so in dark mode monochrome measures
`#000000` / `#474747` and thin tint `#000000` with its thin untouched.
Vanilla is left exactly as it was: the old pair's behavior was not what was
asked about, and changing it would be a change nobody requested.

**White reflecting to black is right, not a bug.** A monochrome tile is the
ground in either theme — invisible on white paper, invisible on a dark one —
and is read by its edges. Which is precisely why `own edges` belongs in the
same sentence as the palettes: it is what makes monochrome legible at all.
`own edges` strokes each face in a darkened shade of its OWN fill, which is
what distinguishes it from `misc`'s `face edges`, outlining in one flat ink
whatever the face is doing.

**A test that nearly tested light twice.** Switching the stub to dark by
spreading into `document.documentElement.dataset` does not stick — the stub's
`dataset` is a Proxy — so the dark-mode half passed by measuring light again.
`tools/theme.test.mjs` already had the answer: replace `documentElement`
wholesale, which is what the test does now.

### 31.5 The sliding rhombs' treatment — BUILT

> Use the current edge treatment for the sliding rhombs. faces listed as
> opaque should remain opaque hide parts of faces covered by others. Use the
> bg-tint is the k-gon background color, dark-mode compatible. default to
> off. color default false. […] If bands are on, show treatment on sliding
> rhomb.

Four changes in `drawNecker`, each of them the page's own treatment in place
of a hardcoded one:

| was | is |
|---|---|
| `classFill(cls)` | `typeFill(cls)` — so the palettes of §31.4 reach it |
| `globalAlpha = opacity * 0.5` | `globalAlpha = opacity` |
| `"#999"` at 1px | `ink(boldEdges ? "#222" : "#777")` at 2px/1px |
| no bands | `drawBands` on a synthetic rhomb when `band > 0` |

**Opaque means opaque.** The halved alpha was there to show the overlap — at
a hexagon's midpoint the three faces cover half the figure and double-cover
the rest — but that is Jake's call and not the drawing's: *"faces listed as
opaque should remain opaque hide parts of faces covered by others."* The
overlap now reads as occlusion, in the order the faces are drawn, and
transparency is still available by turning the opacity down.

The quad is built in TILING coordinates first and converted on the way out,
because `drawBands` wants the corners in the frame the band geometry is
written in; it used to be assembled straight into screen space.

### 31.6 Ending or beginning on a singularity — BUILT

> When creating a singularity, animate from normal and animate to the half
> way point. The same in the other direction. […] Ending or beginning on a
> singularity in short.

The midpoint IS the singularity (§30.6), so these are not a flourish: a jump
ONTO one throws away the half of the motion that explains it, and a jump OFF
one starts the figure over from a place it was not standing.

**The walk is a list of legs**, each with a γ to draw from and the phases to
run between. An interior crossing is `0 → 1`; a landing is `0 → ½` and then
the walk stops; a departure is `½ → 1` and is always the first leg. The
duration scales with the distance travelled, so a half takes half the time
and the motion reads at one speed throughout — measured at `flipMs = 50` on a
16 ms clock: a whole slide takes 5 ticks, a half takes 3.

**Holding needs no state.** `flipSettle` leaves the phase at ½ and draws the
TRUE γ — and after a landing the true γ is the singular one, so the held
picture is what the settle draws anyway. Measured: the last frame of a
landing and the figure that stands afterwards are the same polygons, and the
first frame of the next move is that same figure again.

**Why the ends are decided by the SCAN and not by a solver root.** The first
version asked the solver for a root exactly at the end of the move. γ is
quantized — thousandths on the reticulum, 1/30000 underneath — so a γ that
snaps onto a singularity lands a hair to one side of it and the root falls
just outside the move. Measured: 2e-5 past the end, which the window
`{lo: 1e-9, hi: span}` excluded, so the move found NO fault at all and drew
with no animation whatsoever. The honest question is the one the drawing
asks: does the scan find a resolvable concurrency at this γ? If it does, the
2k-gons are on screen, and that is what "on a singularity" means.

- the DESTINATION is asked through `singularNow()`, with no γ swap, so the
  scan key is the one the imminent draw will use and the work is shared
- the START is free: it is the previous move's destination, and
  `shownSingular` carries the answer forward. Null — measure it — only when
  the last change went down a path that did not measure
- `FLIP_END_TOL = 1e-4` keeps a root within a few quanta of either end from
  playing as a crossing of its own. It is the same event as the landing or
  the departure, and at that distance nothing on screen could tell them apart

### 31.8 Which way the slide runs — BUILT

> When flipping back and forth on a point. for example preset star between
> 440 and 441, one of the animations is correct and the other runs the wrong
> way. It just runs the same one again. […] Gamma 4 in my test.

Reproduced exactly, and the reproduction is the test: capture the sliding
rhombs frame by frame for 440 → 441 and again for 441 → 440. The first frame
of the reverse was the first frame of the forward move, where it should have
been its LAST.

**Why.** `flipEnds` is cached per FAMILY SET — at most 16 answers at n = 5 —
and it picks its two ends canonically: the first reading that has a nudge
whose negation is another reading. Nothing in it knows which way γ went, so
both directions interpolated `a → b`.

**The fix is one question asked of the move.** The reading at γ just before
the crossing is `readingOf(−dir)` and the one just after is `readingOf(+dir)`,
both restricted to the families that meet — and `nudge` compares signs, so
only the direction matters and the magnitude drops out. Reverse the move and
the two swap. Measured: the reverse now starts on the forward move's last
frame and ends on its first, exactly, because the phases are the same numbers
and only the ends they interpolate have traded places.

**Two things it fixes beyond the complaint.**

- At an OCTAGON the pair the move passes between need not be the canonical
  pair at all — eight readings, and `flipEnds` names two of them. The ±dir
  question names the right two by construction.
- A 2k-gon the move does NOT cross — standing at the same γ, which Γ = 0 and
  the star have several of — used to slide along with the ones that do.
  `readingOf` returns the same reading both ways (or none) for it, and it now
  holds at the midpoint instead.

`flipDir` is null when nothing is moving, which is when the canonical ends
are the right ones: a figure standing at a singularity has no direction and
no reason to prefer either reading.

### 31.7 `color default false` — WITHDRAWN

Jake, 2026-12-15: *"The `color default false` was just a repetition.
disregard."* One switch described twice, as the second reading of it had it.
`bg-tint` is the whole of that line.

### 31.9 The lock, and the ways out of it — BUILT

> Something's gone wrong. Was working, but did reset page and reticulum not
> functioning. […] It's working now. I don't know what was jammed.

Nothing was jammed: the lock was simply held. A γ move replays every fault it
crosses with the dials refused for the duration (§30.18), and the count rises
with the SPAN and with the AREA on screen. Measured on moire, one jump of
0.57 in γ₄: **308 frames, five seconds** of a dead reticulum. Zoom out and it
is worse — at scale 12 a 0.24 step is 161 frames where at scale 60 it is 28.

Four changes, in the order they matter:

1. **`reset page` does not walk.** It is a JUMP home, and it is the button you
   press when something is wrong, so it must not queue behind the thing that
   is wrong. It now cancels a walk in flight as well — which makes it the way
   out of a lock, not another one.
2. **Nor does any γ the view is HANDED** — an embed's attribute, a link's
   query, the session's memory of the last visit. None is a move through
   γ-space; they are where the picture starts. Without this a page that
   arrives with a γ of its own spends its first seconds sliding to it with
   the dials locked. `withoutFlip` names the distinction in one place.
3. **A frame that throws no longer welds the lock on.** Nothing reschedules
   after a throw, so one bad frame meant dead dials for the life of the page.
   `flipCancel` is now the single way a walk ends, and the tick's `catch`
   calls it before rethrowing — the error still belongs in the console.
4. **A refused dial snaps back.** The reticulum moves its own handle and asks
   afterwards, so refusing without a re-render left it showing a γ the model
   never took, with no later event to put it right.

Presets still animate — Jake, 2026-12-14: *"It runs when I change a
preset.(might be neat)"* — because that IS a γ move, and he asked for long
moves to play in sequence: *"if I change a gamma by and amount, even 100,
each fault transition should play in sequence."*

### 31.10 The header's busy chip, and per-triangle occlusion — BUILT

> Need a busy indicator on the reticulum header with a cancel button.

A pulsing dot, the word *flipping*, and a ✕, in the panel bar's `barExtras`
beside `restore` and `sync` — hidden unless a walk is playing, so the header
answers the question a refused dial raises: locked, or broken?

Two new channels on the γ set, and both are deliberately NOT the γ listeners,
which are the draw:

| channel | who calls it | who answers |
|---|---|---|
| `onAnimating` | the set, when the flag flips | the header, to show or hide |
| `onStopRequest` / `stopAnimating` | the ✕ | every view, by dropping its walk |

Waking the draw from a flag the draw sets is the loop `reportAnimating`
exists to avoid, which is why `onAnimating` is a list of its own. Every view
registers a stopper rather than one provider replacing another: two views can
share one γ, and both are behind the same lock.

**And the sliding rhombs are cut into triangles.**

> The occlusions on the for "golden rhombs" are not working correctly.
> splitting each rhomb into four right triangles (diagonally). Draw the
> triangles from back to front. (I know they're not golden rhombs, but they
> have depth)

Painter's order by whole rhomb cannot be right. A rhomb is a tilted
parallelogram in the lift — a vertex's height is the popcount of its mask, so
the four corners stand at +0, +1, +2, +1 above the base and the center at +1
— so one end of it is nearer than the other, and two overlapping rhombs
INTERLEAVE: each covers part of the other. Cut on both diagonals and the four
pieces sort independently, which is as near as a painter gets to a depth
buffer.

- a shard's depth is the mean height of its three corners, so the two at the
  low end of a rhomb fall behind the two at the high end
- the sign comes from `heightFlip`, not from the index: hills for dales turns
  the whole convention over (§17.9), and the order has to turn with it
- only ONE side of each triangle is a rhomb edge — the two cuts are not
  stroked, or every tile would wear a cross
- the cut is a seam between two fills, and antialiasing leaves a hairline
  along it; stroking each triangle in its own fill covers that before the
  edge treatment goes on top
- bands clip to the SHARD, so a band is occluded exactly as its tile is

Measured: every filled path has three corners, they come in fours sharing the
rhomb's center, and turning `heightFlip` over reorders the same triangles
without moving one of them — which is what makes it a depth order rather than
a face order.

### 31.11 Where the arrows and the arcs are — the label, not the row

> I'm looking for the PENROSE edge treatments. The arrows and arcs. Can't
> find them on the panels.

Both were there. The word was not.

| treatment | section | row | control |
|---|---|---|---|
| arcs | general | `edges` | `arcs`, beside `bold` |
| arrows | Penrose MLD | `orientation` | a dropdown: none / arrows / colored arrows / dots |
| dots | Penrose MLD | `orientation` | its own checkbox, beside the dropdown |
| curves | Penrose MLD | `orientation` | `curves` |

The arrows row is the one that could not be found, and the reason is plain
once written down: its label column read **orientation**, and the control
under it is an unlabeled dropdown reading **none**. Nothing visible on the
panel said *arrows* until it was opened — and a row's label is the only thing
a reader can search. `row()` has carried a `display` apart from its key since
it was written, so the row now reads **AR Orientation** — Jake named it:
*"It should say AR Orientation for the arrow rhomb concept"* — while staying
keyed `orientation`, which is how every `exposeRows` list, test and PLAN
section addresses it.

**Why the two are in different sections at all** — §27.1, and it is not an
accident worth undoing: *"the arcs draw both; the arrows choose."* The arcs
are the same curve on every tile and hold at any LI class, so they are
GENERAL; the arrows PICK one of a tile's two readings, which only the Penrose
class forces, so they are MLD. §27.5 still says both move to GENERAL once the
arrow tiles for the LI phase flips exist, since those generalize by not
picking.

### 31.12 A sliding tile is a tile — the whole pipeline

> For the animation, where possible, but especially with pentaplex inlay: use
> the rhomb result after inlay application to the thin and thick rhombs. Note
> that thick-thin edges may be on or off. In other words, depend on the final
> canvas output.

`drawNecker` was painting the sliding rhombs itself — a fill, maybe a band, an
edge — which meant a growing list of treatments it had to remember to copy and
a picture that was never quite the canvas's. It no longer paints them at all.

**Each sliding face is built as a real `Rhomb` and handed to `drawRhombs`**,
the same pass every other tile goes through: the active systems, own edges,
the pentaplex inlay and its lenses, the group inlays, kites, next-gen, the
curves, the bands, ammann, the isogloss and the outlines. Whatever the canvas
is doing, a sliding tile does.

What makes that possible is the K-tuple. A vertex's mask is one step per
generator, which is the de Bruijn correspondence itself, so `zonogonAnchor`
now returns the base corner's whole `K` alongside its index and a face's four
corners follow by adding 1 per generator in each corner's mask. The rhomb is
the seat the tile is **leaving** — `a`, which has been the from-side since
§31.8 — so it carries honest dual vertices, and the ramp shades it by where it
came from, which is the slope Jake asked for in §30.9.

| field | where it comes from |
|---|---|
| `vertices` | the interpolated position, this frame |
| `kTuples` | the anchor's K plus one step per generator in each corner's mask |
| `cls`, `thick` | the separation of the two families |
| `j`, `k`, `nj`, `nk` | the families, and their lines out of the K-tuple |
| `x0`, `y0` | the concurrency it is sliding across |

**The shard is now the CLIP, not the fill.** `drawRhombs` traces the whole
rhomb, so clipping it to one triangle gives that quarter of the finished tile
— dressings, inlay and outline included — and the two diagonal cuts are never
stroked, because nothing ever traces them. Each clip is grown half a pixel
about its own centroid: two shards of one rhomb are the same picture, so an
overlap between them is invisible where the hairline a shared clip edge leaves
is not.

**Edges follow the page.** The outline is `drawRhombs` again with `fill:
false`, and only when `penroseEdges` is on. Measured at Γ = 0: one outline per
shard with the edge layer on, none with it off; the pentaplex inlay adds
five-cornered paths inside the sliding tiles where there were only quads; the
bands reach them too.

**What a sliding tile still does not wear**: the arrows, the dots and the arcs
(`penrose-decor`). They are a pass over the laid-out patch rather than a
per-tile drawing, and a tile in transit has no settled reading for an arrow to
point at — which is the §30.12 question about what the matching rules even
mean mid-flip, and not a thing to fake here.

### 31.13 The tile turns over — what flips is the identity

> Oh no. The tile doesn't just translate, it should also flip on the axis
> perpendicular to the direction!

Right, and worth saying exactly why the old measurement missed it. A rhomb is
**centrally symmetric**, so its quad cannot tell a translation from a turn:
`tools/zono3.test.mjs` reads the move as a pure translation and is correct
about every point of the outline while saying nothing whatever about
orientation. Nothing in the figure COULD show the difference until a tile
carried a decoration — which is why this surfaced the day the pentaplex inlay
reached the sliding rhombs (§31.12).

**What actually turns over is the K-tuple.** Crossing the singularity takes
every corner one step in the third family, so the tile's levels go from
(1,2,3,2) to (2,3,4,3) — a different dressing, and off the class the
AMBIGUOUS one, which draws both readings at half strength (§17, Jake: *"in
those spots draw both"*). Measured at star with γ₄ 440 → 441, the inlay on
and `off Penrose` on: at the end of the slide one tile drew **seven** inlay
pentagons where the settled canvas draws **three** — its own three and the
other reading's four.

Not a rigid motion, then: no rotation or mirror of the drawn pentagons takes
one picture to the other, and the measurement says so — 0 of 4 under a 180°
turn, 0 of 4 under either diagonal mirror.

**The turn happens at the midpoint.** The tile carries the seat it is leaving
while it is on that side, and the seat it is arriving at once past it — `a`
and `b`, which have been the from and to sides since §31.8, so it follows the
direction of travel without being told. The midpoint IS the singularity
(§30.6), the one instant at which the two readings are equally true, so it is
the only honest place for the change — and the tile stays opaque through it,
which a cross-fade between the two identities could not do.

**Measured after**: every path the sliding tiles draw at u = 0 is on the
canvas the move is leaving (480 of 480), every path at u = 1 is on the canvas
it arrives at (384 of 384), and the two canvases differ enough for that to
mean something — the u = 0 figure matches the arriving canvas only 176 of 480.
Compare polygons as SETS of corners: the same pentagon is traced from
different corners by the two passes, and comparing the walk order counts
identical pictures as different.

### 31.14 Four ways to animate the turn — PARKED, for choosing

> 1. The rhomb would get thinner and thinner until it hit the center and
> expanded reversed. 2. Rhomb would double image the mirror increasing
> intensity of the goal side and decreasing intensity of the start side. 3 The
> rhomb would rotate 90 degrees while it traveled to the center and complete
> it's rotation when it reached the goal. There's also the folded rug
> simulation where we pull the two corners down the rail. this would involve
> distortion. Just documen it. Any ideas?

Nothing is built for these. What follows is the catalog, what each costs, and
the one fact that turns out to free the choice.

**The frame to see them all in.** The two placements are the same
parallelogram in two places, so an animation is a PATH between them through
the affine maps. The straight line through translation is what is built.
Jake's four are other paths:

| # | path | determinant on the way | midpoint figure |
|---|---|---|---|
| 1 | squash to a line and reopen | +1 → **0** → −1 | three segments, no area |
| 2 | two ghosts, intensity traded | +1 throughout (two copies) | both at half strength |
| 3 | turn through 90° to 180° | +1 throughout | the rhomb across its own seat |
| 4 | folded rug: corners pulled down the rail | not affine at all | a buckled quad |

**The freeing fact, from §31.13.** The end states are NOT related by any rigid
motion of the picture — measured, 0 of 4 pentagons land under a 180° turn and
0 of 4 under either diagonal mirror. The arriving tile is the OTHER READING,
and the identity switch at the midpoint is what makes the slide land on the
canvas. So none of these four is forced by the geometry and none of them is
wrong by it either: the path is an **aesthetic** choice over a correct
skeleton. Which also means any of them can be had without touching the ends.

Two hard constraints they all inherit:

- **the ends are settled** (§31.12, §31.13): at u = 0 every path drawn must be
  on the canvas being left, at u = 1 on the canvas being arrived at. The test
  measures exactly that, and it does not care what happens between.
- **the midpoint is a picture you PARK on.** A snap halts γ on the
  singularity and the held figure is the transition stopped at ½ (§30.6), so
  whatever the midpoint looks like is what a halted grid looks like. That is
  the column to read the table by.

**On each.**

**1 — squash and reopen.** This is the honest one: a path from a map to its
MIRROR must pass through determinant zero, so the tile really does go
edge-on. It is also the physical Necker flip — the face tipping about the
hinge it shares in the rhombohedron — and if it is computed that way (rotate
the face in 3D about the hinge edge, then project) it stays an exact
parallelogram throughout, so the existing quad machinery draws it with no new
geometry. Its cost is the midpoint: three tiles of zero area is a poor thing
to park on. Fixable by not parking there — hold the figure at, say, u = 0.4 —
but that is an admission that the midpoint is the one phase this treatment
cannot show.

**2 — two ghosts.** Already the page's own idiom: where a tile is ambiguous
off the class it draws BOTH readings at half strength (Jake, §17: *"in those
spots draw both"*), and mid-flip is exactly such a place. Cheapest to build —
the shard loop runs `drawRhombs` twice with the two identities and the alphas
traded — and the midpoint is the best of the four: the two dissections at half
each, which IS what a singularity is. Its cost is the one Jake already ruled
on in §31.5: *"faces listed as opaque should remain opaque."* Two half-alpha
copies are not opaque. Worth asking whether that rule was about the three
tiles hiding each other (which the shard order now handles) rather than about
a tile and its own ghost.

**3 — turn through 180°.** Orientation-PRESERVING, so it never degenerates and
never needs a distortion: 90° at the center, 180° on arrival, where central
symmetry puts the rhomb back on a legal seat. The midpoint is legible — a
rhomb lying across its own hexagon. Its cost is that it says something false:
the arriving tile is not the departing one turned, and a viewer who believes
the animation will read the dressing as having been carried round when it was
in fact exchanged. Mitigated by turning the tile and switching the identity at
the midpoint anyway, where the turn hides the switch.

**4 — the folded rug.** The only non-affine one, and the only one that needs
new drawing machinery — except that the machinery is already there. The shard
loop (§31.12) clips per triangle and draws the whole tile inside the clip, so
giving each shard its own `setTransform` makes the drawing **piecewise
affine** at no structural cost, and subdividing further than four is just a
loop bound. That is the same trick that would animate a rug, a fold, or any
warp: the dressings come along for free because each shard paints the real
tile through the real pipeline.

**Ideas of my own.**

- **5 — the hinge, honestly.** #1 computed from the lift rather than drawn as
  a squash: the face rotates about its hinge edge of the rhombohedron through
  180°, and what the plane sees is the projection. It costs the same as #1,
  and it is TRUE — the thing on screen is the solid turning. It also answers
  "which axis?", which #1 leaves to taste: the hinge is a real edge, and it is
  perpendicular to the travel only for some faces.
- **6 — the flip propagates.** Use the shards as a wave: the low end of the
  tile goes first and the high end follows, so the turn travels across the
  tile instead of happening to all of it at once. Pure shear, cheap, and it
  gives the midpoint something to look at — half the tile arrived, half not.
- **7 — move the frame, fade the dressing.** Keep the faces opaque and the
  motion a translation (what is built), and fade only the DRESSING out of the
  leaving reading and into the arriving one. It separates the two things that
  are happening — a tile moves, a reading changes — instead of conflating
  them into one gesture, and it keeps §31.5's rule intact.
- **8 — do nothing in between, and say so.** The midpoint is the only state
  with a claim to truth; the in-between is a courtesy to the eye. A treatment
  that goes from-reading → held midpoint figure → to-reading, with the
  slides only as a hint, would be defensible and is nearly what the half
  slides of §31.6 already do.

**9 — the Pentaplex route, Jake's own.**

> For Pentaplex, I'm thinking of simply transforming the white and orange
> pentagons and translating them to their new position. The blue area's can
> just be "base" blue. The pentagon just needs to be reflected, but there is
> the pentagon->decagon-pentagon. pentagon->decagram->reflected pentagon.
> pentagon, rotate 36, pentagon. Add that to the list.

A change of REGISTER, not another path: animate the P1 objects rather than the
tiles that carry them. Measured at star, γ₄ 440 → 441, inlay on and `off
Penrose` on — every pentagon the flip changes, before against after:

| measured | value |
|---|---|
| size | identical, to the last digit — r = 4.58 px at scale 12 |
| shape | a regular pentagon throughout: nothing grows, shrinks or bends |
| step | 7.42 px = **1/φ** of a tiling unit (one of them 2.83 px = **φ⁻³**) |
| phase | exactly **+36°** |
| phases in the whole figure | two, 18° and 54° — which differ by 36° |

So Jake's description is exact: a pentagon **translates a short step and turns
36°**, and 36° is the whole of its change, because the P1 pentagons stand in
only two orientations and a flip takes one to the other. The sites march along
a line across the patch — the fault line, *"a whole series of tiles change"* —
each with its own pentagon stepping and turning.

**And 36° IS the reflection.** A regular pentagon's rotation symmetry is 72°,
so a half turn is 180° ≡ 36° (mod 72°): the point reflection and the 36°
rotation are the same map on a pentagon. That is why this route escapes the
problem #1 has. A rhomb's mirror forces determinant zero and an edge-on
instant; a pentagon's does not, because the pentagon is mirror-symmetric
itself. **The Pentaplex figure can be flipped rigidly, and the rhomb cannot.**

Jake's three ways from a pentagon to its 36° turn, and what each is:

| route | what it is |
|---|---|
| pentagon → **decagon** → pentagon | their INTERSECTION: the two pentagons overlap in a regular decagon, so it grows into the common part and shrinks out of it |
| pentagon → **decagram** → reflected pentagon | their UNION: overlaid they make the ten-pointed star, so it grows into the envelope and retracts |
| pentagon, **rotate 36**, pentagon | the rigid one — nothing degenerates and nothing grows |

The first two are duals of one another, which is the pleasing part: one route
is the overlap of start and end, the other is their envelope, and the third is
the motion that needs neither.

**Why 52 go and only 17 arrive.** Not per-tile shares — the count of traced
pentagons is the same in both pentaplex modes. It is the AMBIGUITY: the
leaving side is in the (2,3,4,3) band and draws both readings at half
strength, the arriving side draws one at full. The same fact §31.13 measured
as seven pentagons where the canvas wants three.

**As an OVERLAY, which is where this wants to live.**

> It might be interesting to do this with an overlay instead of an inlay.

`pentaOverlay` already exists and is the DEFAULT; the inlay is the other
setting, and the only difference between them is one clip — as an inlay each
pentagon is trimmed to the tile that reported it, as an overlay it is traced
whole and deduplicated by center. Which is exactly the difference between a
pentagon that is a piece of a tile and a pentagon that is an OBJECT.

- **Rigid body, nothing to re-clip.** A whole pentagon steps 1/φ and turns
  36°, and that is the entire animation. As an inlay the same motion needs
  each moving share re-trimmed to a moving tile every frame, which fights the
  rigid motion rather than expressing it.
- **It leaves the tile pipeline.** §31.12's shard clip would CUT an overlay
  pentagon wherever it reaches past its tile, so the pentagon pass has to run
  outside the shard loop as its own unclipped pass. That is the structural
  cost, and also the prize: the P1 figure becomes a layer of its own, animated
  as objects, over tiles that need not animate at all.
- **It sidesteps §31.13 entirely.** The identity turn exists because a TILE's
  dressing is read from its K-tuple. A pentagon that is its own object is
  paired by position and phase instead — the 1/φ step and the 36° turn
  identify which becomes which without ambiguity — so nothing has to switch at
  the midpoint.
- **The blue is ground**, as Jake says: not drawn per tile at all, just the
  base the pentagons sit on.

`pentaPieces` already hands the pentagons back as objects with a center, a
kind and an alpha, so the collection exists. What does not exist is the
pairing across the flip, and that is the one thing the measurement above
supplies.

**The trip, and the ground it crosses.**

> The leaving pentagon would match the old partners overlay pentagon.
> transforming during the trip, it would arrive perfectly in it's new shape.
> There is also a *real* unused background hexagon (kgon) which is set to the
> system background color. It may look good to have the pentagon travel whole
> in this area (the transforming pentagon). But that's an esthetic I would
> like to test. maybe the dressing could claim it's own base/background for
> the kgon to use. Keep in mind the dressing edges, probably no biggie.

The ends are the same criterion as §31.13, said for pentagons: leave matching
the pentagon that was there, arrive matching the one that will be. The
pairing above is what makes that checkable rather than hopeful.

**The hexagon really is empty.** The stacked rhombs are filtered out of the
tile pass (`isStacked`), and `bgTint` defaults to 0, so a 2k-gon today is an
outline over the page's own ground and nothing else — §31.3 put the tint on a
dial and left it off. That is the room Jake means, and it is the only place in
the picture with nothing in it.

Three things to decide by looking, not by argument:

1. **Whole across the gap.** The overlay clips nothing, so a pentagon crossing
   the 2k-gon whole costs nothing to draw. What has to be decided is the
   order: the pentagon over the k-gon's tint, or under it.
2. **The dressing claims the ground.** `p1Ground()` is already one function —
   the blue, with the palette switch honored — so filling the 2k-gon with it
   while the P1 dressing is on is a one-line claim. Then the pentagon travels
   over the same blue it stands on at both ends and the trip reads as
   continuous, where today it crosses a hole. Worth having as the dressing's
   OWN answer to `bg-tint` rather than a second dial: the k-gon asks whatever
   dressing is on what color it should be, and the system background is only
   the answer when nothing is on.
3. **The dressing edges.** `pentaEdge` strokes each pentagon and the 2k-gon's
   own outline is a 1px `#777`, so a traveling outline has nothing to collide
   with inside the gap — Jake's *"probably no biggie"*, with one thing to
   watch: with `bold` on, the pentagon's edge is the heavier of the two and
   will read as the stronger figure in there.

**And what the midpoint would look like.** The two legal phases are 18° and
54°. A pentagon parked halfway through its trip stands at **36°** — not a
phase the tiling ever has, exactly between the two it does. So a halted
singularity would show a pentagon in the one orientation that belongs to
neither reading, sitting in the empty hexagon: a marker for "neither side",
which is what the held figure means (§30.6). That is an argument for the
pentagon traveling whole, and the thing most worth looking at first.

**If asked to pick**: #7 under the hood with #5 as the display option. #7 is
the one that cannot lie and cannot break the ends; #5 is the one worth looking
at, and it is the only candidate that is a measurement of the solid rather
than a drawing of an idea. The two combine — the dressing fades, the quad
tips — and the shard transform in #4 is the mechanism either way, so building
that first makes all of 1, 3, 4, 5 and 6 cheap. #9 is the exception and the
strongest candidate of the lot where the Pentaplex is on: it needs none of
that machinery, it is rigid where the rhomb's flip cannot be, and the
measurement has already settled both the step and the angle.

### 31.15 The chosen path: pentagon → star → pentagon, one outline — BUILT

> I think I'm opting for the non-rotation transform. up pentagon to down
> pentagon with an outer decagram shape (20 sides) of their composite in the
> middle or a decagram(10 sides) mid point. Never and intersecting double
> edge.

So: no rotation, no squash, no ghosting. The pentagon MORPHS — up pentagon to
down pentagon through a ten-pointed figure — and at every instant it is ONE
simple closed outline. *"Never an intersecting double edge"* is the governing
rule: two overlapping pentagons with their crossing edges showing is exactly
what this must not be, so the two are never drawn as two. The boundary is
computed and drawn once.

**One naming note.** The simple ten-sided figure is the **decagon** — the
intersection of the two pentagons. A decagram proper, {10/3}, is the
self-intersecting star polygon, which Jake's own rule forbids; what he is
describing by "decagram" is the outer boundary of the composite, and that is
the 20-sided figure he names first.

**The geometry, measured and exact** (circumradius R, the two pentagons 36°
apart about one center):

| quantity | value |
|---|---|
| pentagon apothem | cos 36° = **0.80902** R |
| where an up edge crosses a down edge — the valleys | cos 36° / cos 18° = **0.85065** R |
| tip to valley on the composite | 1 / 0.85065 = **1.17557** = 2 sin 36° |
| the valleys, joined | a REGULAR decagon, side 0.52573 R |
| its apothem | 0.80902 R — **the same as the pentagon's** |
| area of the decagon | 2/√5 = **0.8944** of a pentagon |
| area of the composite star | 2 − 2/√5 = **1.1056** of a pentagon |

The last two are each other: the intersection loses exactly what the union
gains, since |A∩B| + |A∪B| = 2|pentagon|. So Jake's two candidate midpoints
sit symmetrically either side of the pentagon's own area, one 10.6% under and
one 10.6% over. Nothing in the morph has to breathe more than that.

**And both are one knob.** Draw the figure as a **20-gon**: ten TIPS at the
ten corner directions — five belonging to the up pentagon at radius A, five
to the down at radius B, alternating — and ten VALLEYS fixed at 0.85065 R
between them. Then

- (A, B) = (R, 0.80902 R) **is** the up pentagon: the retracted down tips and
  the valleys all land on its edges, exactly (measured: every one at the
  apothem, 0.809017).
- (A, B) = (0.80902 R, R) is the down pentagon, the same way.
- at the midpoint A = B = m, and m is the knob: **m = R** gives the 20-sided
  composite star, **m = 0.80902 R** gives the 10-sided decagon — the tips
  pulled in flush with its edges, since the decagon's apothem is the
  pentagon's.

So the two designs Jake is choosing between are the two ends of a single
parameter, and he can look at both on a slider instead of picking blind.
Everything between them is simple too: one closed outline whose vertex angles
are strictly increasing, so no edge can ever cross another, whatever A and B
are.

**What this already satisfies.** The ends are exact, not approximate, so
§31.13's rule — leave matching the canvas you left, arrive matching the one
you arrive at — holds by construction rather than by test. (Built as §31.16.) And no rotation
means no orientation question at all: the figure never turns, it turns INSIDE
OUT, which is what "up pentagon to down pentagon" means.

**One thing measured, one thing not.** Along the fault measured (star, γ₄ 440
→ 441) every paired pentagon keeps its KIND: the ink is `#e46c0a` before and
after, pair for pair, so no color has to cross-fade during the trip. That
sample was all orange, though — whether a white Pe3 ever pairs with an orange
Pe1 across a flip is not settled by it, and if one does, the morph needs a
color fade along with the shape.

### 31.16 The morph, built

`drawPentaMorph`, a pass of its own in the necker layer, outside the shard
loop and unclipped — which is what an OVERLAY means and why it cannot live
inside the loop: a pentagon reaches past its tile and a shard clip would cut
it.

**The ends are the canvas, by construction.** `pentaPieces` is asked for the
pentagons of the two SEATINGS — every face at its leaving placement carrying
its leaving K-tuples, and again at its arriving ones — so what is drawn at
u = 0 and u = 1 is the same call the tile pass makes, not an imitation of it.
Measured, with the inlay and `off Penrose` on: **138 of 138** paths at the
first frame are on the canvas the move is leaving, **120 of 120** at the last
are on the canvas it arrives at, and the two canvases differ enough to mean
it — the u = 0 figure matches the arriving canvas 32 of 138.

**The midpoint, measured at both ends of the knob** (the clock set so a tick
lands exactly on u = ½):

| `morph` | tip : valley | corners | what it is |
|---|---|---|---|
| 100 | 1.17557 = 2 sin 36° | 20 | the composite star — their union |
| 50 | 1.0633 | 20 | a shallower star |
| 0 | 1.0515 = 1/cos 18° | **10** | the decagon — their intersection |

At 0 the tips land on the apothem, which is the decagon's own, so they are
collinear with its edges and the outline reads as ten corners again. Exactly
what §31.15 predicted from the geometry, to six decimals.

**Three things the building taught.**

1. **Not every pentagon turns.** Some of a 2k-gon's pentagons survive the flip
   unturned — the same phase either side, at most translated — and handing
   those to the 20-gon makes a six-pointed artifact out of a shape that was
   never going to change. Measured: 18 of 66 at the first frame, every one a
   pair whose two phases agreed. They interpolate corner to corner instead,
   which is the pentagon exactly at both ends. The test for a turn is the
   phase difference mod 72°, and 36° is far enough from 0 that no threshold is
   delicate.
2. **The tile pass must be told to leave them alone.** `drawRhombs` draws the
   penta pieces per tile, so with the morph running the same pentagons were
   drawn twice — once whole, once cut by the shard clips. `pentaFace` and
   `pentaEdge` are switched off around the shard loop and restored in a
   `finally`.
3. **Round last.** A test compared the morph's outline against the canvas by
   rounding coordinates to 0.1 px and then dropping collinear vertices. At
   that rounding the noise is ±0.05 px against segments a pixel long, so a
   cross product that should be 1e-16 comes out 0.06 and every collinear
   vertex survives: the figure measured 78% right when it was exactly right.
   Collinearity is a question about the real numbers.

**Where the control is**: the `phase flip` fold inside the **pentaplex**
section — see §31.17, which replaced the 0-to-100 box this shipped with.

**What is not built**: `pentaShape`'s curved variants — innie and outie — are
traced straight while morphing, since what a bent edge should do mid-turn is
its own question. (The k-gon claiming the dressing's ground followed in
§31.17.)

### 31.17 The phase-flip fold — BUILT

> The pentaplex section should have a phase-flip fold. checkbox: claim
> ground: choice decagon or degagram.

Both of its controls are about one moment — what the dressing does while a
pentagon crosses a flip — and neither is touched once set, which is what a
fold is for. It is the pentaplex section's third line, and shut it names
what is in force: *phase flip · ground decagram*.

**`claim ground`**, the §31.14 idea built. A 2k-gon is the one empty place in
the picture — its superposed rhombs are filtered out of the tile pass — so a
pentagon crossing it travels over the page's own background. With this on the
2k-gon is painted `p1Ground()`, the same blue the pentagons stand on
everywhere else, and `bgTint` still lies over the top of it, being a tint.
Gated on the P1 FACE, which is the switch that lays that blue on a tile:
claiming a ground the rest of the patch has not got would be a hole of the
opposite kind. Measured: nothing painted with the box off, `#0000ff` with it
on, nothing again with the face off.

**`morph`**, the box of §31.16, moved into the fold. It was briefly the two
NAMES as a dropdown — decagram and decagon, those being the two shapes that
have names — and Jake asked for the box back the same day (§31.18). The ends
are the named shapes; the middle is a shallower star:

| `morph` | tips at | corners | what it is |
|---|---|---|---|
| 100 | R | 20 | their union, the ten-pointed star — the decagram |
| 0 | R cos 36° | 10 | their intersection — the decagon |

Shut, the fold names the end it is at — *phase flip · ground decagram* — and
says `morph 45` where it is at neither.

### 31.18 The box, back

> Not paying attention. me restore morph box

Restored, inside the `phase flip` fold where §31.17 put the dropdown. The
two-way choice was faithful to the words — *"choice decagon or degagram"* —
and wrong about the thing: the named shapes are the ENDS of a continuum the
drawing computes anyway, and a box offers both the names and everything
between for the same room on the panel. The dropdown lasted one build.

`morphShape` the enum is gone again and `morphStar` the number is back, so
the inventory reads 45 bool, 8 enum, 12 number on `tileStyle` — 112 fields,
`claimGround` being the day's net addition.

**The rule this is an instance of**: a control that names the two interesting
values of a continuous quantity is worse than one that reaches them *and* the
values between, unless the between is meaningless. Here it is not — 50 is a
shallow star nobody had seen until the box was built, which is how both named
shapes came to be measured in the first place (§31.16).

### 31.19 The animation's own fold, and three gates that forgot the dressings

> In singularity show an animation fold with a checkmark(on/off kill switch
> default off) and the speeds scrollable 10ms,30ms,100ms, 300ms, 1s, 3s,10s.
> default 300ms
>
> Animation not occuring when faces checkmark is off. There are still faces
> technically. And edges count.

**The fold**, inside `singularities` where a phase flip lives. §30.3 said the
speed was the only control a singularity gets — *"The only control on the
GENERAL singularites for is their animation speed"* — and that still holds:
the switch is not a second control of the figure, it is whether the figure
MOVES.

- **`on`, off by default.** A γ move with it off lands where it lands and
  draws once, which is what every page did before §30.15 and what a reader
  who has not asked to watch a transition should get.
- **Turning it off is the cancel**, and it lives in `setTileStyle` rather
  than on the checkbox, so every way of turning it off works the same: the
  panel, an attribute, a query, the session, a host's own call. A walk in
  flight is dropped where it stands.
- **Seven speeds, Jake's ladder**: 10 ms, 30 ms, 100 ms, 300 ms, 1 s, 3 s,
  10 s, default 300 ms. Each is about three times the last, which is how a
  duration reads — the difference between 300 ms and 1 s is a difference,
  where the difference between 300 and 350 is nothing. The box is TEXT and
  read-only, because `1s` is not a number; scrolling or clicking steps the
  ladder.

**And the gates.** Jake is right twice over — *"There are still faces
technically. And edges count."* The tiles layer raises itself for a dressing
(`visible` there is `penroseTiles || dressed()`), so with faces and edges off
and the pentaplex on there IS a picture. Three gates in a row asked only
about faces and edges:

| gate | what it decided | what it did |
|---|---|---|
| `necker` layer's `visible` | whether the figure draws | hid it |
| the arming condition | whether a move animates | drew once, instantly |
| **the SCAN's `tilingNeedsIt`** | whether there are any resolutions at all | left the figure EMPTY |

The third is the one that mattered. With the scan skipped, `currentResolutions()`
comes back empty, so even with the first two fixed the animation ran seven
frames and drew nothing — measured exactly that way before the third fix.
This is §20.16b's mistake for the third time, and the lesson is the same each
time: a gate that lists its readers goes stale the moment something new reads
it. Measured after: with faces and edges both off and the pentaplex on, a
move across a fault arms and the figure draws 444 calls.

**A note on the fix that did not land.** Two of these edits were written in a
script that asserted its way to a failure before writing the file, so the
first attempt silently applied none of them — the panel grew its switch while
the gate kept ignoring it, which measured as "the switch does nothing". Worth
remembering: a batch edit that asserts must be checked by reading the file
back, not by the exit line.

**And a measurement trap, which cost more than the bug.** Running more than one
test suite at a time makes every one of them crawl, and the numbers that come
out are not about the code. Measured: `tools/baseline.test.mjs` read **400 s**
while another suite was running and **7.7 s** alone — at the same commit. A
full suite read **43 minutes** under the same conditions. Before believing any
timing, check that nothing else is running; before believing a REGRESSION,
measure the old commit too. A worktree at the old commit is the cheap way —
`git worktree add`, build, time — and it needs no stash.

### 31.20 The panel told the truth about four of its controls

> After page reset. Turning on Penrose->pentaples->edge and/or face does not
> turn them on. toggling them succeeds though.
>
> Page reset doesn't seem actually be resetting the page to known defaults.
> For example I see penteplex edge and face left on. Off penrose too.
>
> Reticulums status is ambiguous after page reset.
>
> On reticulum there is a flipping indicator. *It is always blinking* even.
> What is the cancellation procedure? Press the button? Press the X?
> Cancellation procedure should just skip to the end state, turning off
> animation for just that instant.

Four reports, three bugs, and the first two are one bug seen from both sides.

**`reset page` was resetting.** The STATE went home; the BOXES did not. A box
built from a plain value never reads that value again, so after a reset it
showed whatever it showed before — and a box showing the opposite of the
state sets it to what it already is on the first click and changes it on the
second. That is the whole of *"toggling them succeeds though"*.

Measured, the gap was not two controls but **seventeen**: nine from `dress()`
— pentaFace, pentaEdge, nextgenFace, nextgenEdge, nextPenta, kitesFace,
kitesEdge, ammann, curves — plus `off Penrose`, `overlay`, `bold`, `face
edges`, `isogloss`, and the `band`, `band opacity` and `shading` sliders, none
of which had a read-back at all. Every other switch in the panel had one
because `featureToggle` registers it centrally; the tileStyle ones were left
to each caller, and most callers did not.

**So the read-back belongs to the constructor.** `checkbox` and `slider` now
take their value as a plain number or boolean OR as a thunk, and a thunk
registers the sync itself:

```ts
checkbox(pRow, "overlay", () => tileStyle.pentaOverlay, (v) => { … })
```

Nothing depends on a caller remembering, and whatever moves the state — a
reset, an attribute, a query, the session, a host's own call — the panel
follows. Measured after: of every switch the test can name, none disagrees
with the state a reset put back, and a slider no longer shows a value the
reset threw away.

**The flipping indicator was always on.** `.ret-busy` is styled
`display: inline-flex`, and an author `display` beats the UA's own
`[hidden] { display: none }` — so the chip sat in the bar forever, pulsing at
a reader with nothing to cancel. Which answers the other two: the reticulum's
status was *ambiguous* because the status was a lie, and the ✕ *"doesn't seem
to work"* (§31.17) because there was usually nothing for it to do. Three other
classes in `lib/css/reticulum.css` carry the companion `[hidden]` rule and
`site.css` has a comment about the trap; this is the fourth time it has bitten,
so there is now a test that reads the CSS for it.

**The cancellation procedure is the ✕, and it already does what Jake asks.**
`stopAnimating` drops the walk and draws γ exactly as it already is — *"skip
to the end state"* — and leaves the setting alone, so the next move animates
again. The titles now say so, in those words, and name where the permanent
switch lives (§31.19).

### 31.21 The ground state, and a bare B — BUILT

> I'm not sure what reset-panels does but their ground state should be: sun
> with gamma 0 floating. Also reset page does that too.
>
> Make a change to panel B default. No edges of faces. This works because it
> reminds users to merge panels if they want to use larger screen.
>
> *(and, correcting a first reading)* I said sun with gamma_0 floating.

**γ₀ is the floater**, not the released total: the index computed from the
other four to hold Σγ, which is where every preset in the catalog leaves it.
Measured — the sun in, γ₀ holding, γ₃ to 0.25: γ₀ goes to 0.15 and the sum
stays at 1. All three entry points land there now: the page at load, `reset γ
panels`, and `reset page`.

**Under it, a bug of long standing.** A page's own `gamma:` was being mangled
at startup. The set begins with the last index holding the total, so a
straight `setValues` rewrote that entry to whatever the stored sum was —
moiré asked for the sun and came up with **(0.2, 0.2, 0.2, 0.2, −0.8)**, which
is not the sun and not any class anybody chose. The lock comes off first now,
the way a preset does, and γ₀ takes the slack after. `split.html` passes its
own γ too and is unaffected: its sum is zero, so γ₀ recomputes to the 0.07 it
wrote.

**B arrives bare**, no faces and no edges. An empty second canvas is a
question, and the merge button on its own header is the answer.

### 31.22a The boundary ladder may inform the morph — NOTE

> Make a note that the circle/bisectors/18 and 26 ladder value may also inform
> the 'morph' treatment.

`pentaBoundary` already offers four ways to draw the line between two P1
colors: the **circle** (the pentagon's own circumscribed arc, 72°), the
**bisector** (the wedge construction, falling back to the circle where the
wedges cannot be had), **bend18** and **bend36** — two straight legs meeting
over the chord at 18° or 36°, which is the arc's tangent angle and half of it.

§31.22 took `bend18` for the flip's midpoint because it matches the shape
already on the page. The note Jake wants recorded is that the OTHER three are
candidates for the same job: the midpoint decagon could be drawn with true
72° arcs (circle), with the wedge boundary (bisector), or with the deeper 36°
bend — and whichever the reader has chosen for the pentagons is an argument
for using it on the figure they turn into. That would make the midpoint shape
follow `pentaBoundary` rather than naming its own angle, which is one field
fewer and one agreement more. Not built: the taper to a straight end would
have to be worked out for an arc, where for a bend it is one multiplication.

### 31.23 The panel, organized — BUILT

> faces visually confusing. It should be boxed, top left header faces with
> summary and folds and controls organized underneath.
>
> height only needs a shading switch, maybe a dropdown
>
> Thick/thin should have an opacity box (in general avoid sliders use percent
> here, but ladders can be good because they include can function and number)
>
> kowalewski should also have opacity.
>
> edges. separate related functions with light vertical bar. Like the 1 2 3 4
> 5 pair are related.
>
> penrose pentaplex: pallet classic, give group pentaplex it's own pallet. and
> add an opacity control on each.

**`faces` is a box.** Shut it still flows inline with the other folds, which
is §31.2's rule; open it takes its row back, draws a border, puts its name in
the top left over a rule, and stacks everything underneath at one column.

**Thick/thin and Kowalewski already had their opacity** — a scrollable percent
box each, beside the face switch, since §27.4 step 5. Nothing was missing but
the arrangement, which is what the box fixes.

**`height` is a dropdown**: off, light, full. The strength is still `ramp`,
the number it always was, with 0 for off — what changed is that a reader
wants the ramp on or off and occasionally gentle, not a hunt for 45%. A value
from anywhere else — an attribute, a link, a saved setup — reads as the
nearest of the three, and the shut fold names the stop rather than a percent.

**`edges` is three groups, with a hairline between them**: how every edge is
drawn (`bold`, `arcs`), which edges and in what color (the five indexes and
`pairs`), and the circular cut on its own line. A gap would have read as
nothing; `.group-bar` is one pixel of the rule color.

**Two pentaplex figures, two palettes, two strengths.** The group pentaplex
asks `groupPalette` where the tile's own figure asks `p1Palette`, and each has
its own opacity over the top of the general one. The two are one inflation
apart and are read against each other, which is the whole reason for drawing
both — sharing one palette made that comparison a matter of alpha. Measured:
with both on, moving the group to `patriotic` changes the inks on the canvas;
with the group off, it changes nothing.

**And a repeat of §31.20's lesson, caught by a test rather than by Jake.** The
two new opacity boxes took the bare `pct-box` class, which a test enumerates
to check the faces fold offers one opacity per system — it read five where it
wanted three. They carry a `fig-box` modifier now, the way `cut-box` and
`ms-box` do, and for exactly that reason.

### 30.5d The catalog: two Penrose → general transitions — BUILT

> Show me the hex and surrounding area. Keep the range modest. Show the
> before/singularity/and after. (images) Option to label indexes, label V3's.
> Arrows. […] Note the class where it occurs. Lowest algebraic term Q(φ) if
> possible. Do 1, or 5 at max. […] Do those two, phi^-2 and phi^-6, on the
> defect page.

Two entries on `defect.html`, each three panels — before, the singularity,
after — drawn by the page from the scenario rather than from stored pictures.
Switches for arrows, indexes and VE letters sit above them. The scenario is
Jake's: from the sun, all five offsets together with Σγ floating, landing ON
each singularity the symmetric ray meets, which takes the solver — the roots
are isolated and any step size walks past them.

**The classes are exact.** Every singularity along the symmetric ray has a
class in Q(φ), and the first eight came out as:

| # | class | in φ or √5 |
|---|---|---|
| 1 | 0.055728090 | **φ⁻⁶** = 9 − 4√5 |
| 2 | 0.180339887 | 5√5 − 11 |
| 3 | 0.257354214 | (43 − 19√5)/2 |
| 4 | 0.304951685 | 14√5 − 31 |
| 5 | 0.381966011 | **φ⁻²** = (3 − √5)/2 |
| 6 | 0.506577809 | (17√5 − 37)/2 |
| 7 | 0.583592135 | 14 − 6√5 |
| 8 | 0.708203932 | 3√5 − 6 = 3φ⁻³ |

The two tidiest are the two built: **φ⁻²** (entry 1) and **φ⁻⁶** (entry 2).

**Entry 1, class φ⁻².** A thin hexagon, code 113, families {0,1,3}. The
hexagon holds **t t T** before and **t′ T t′** after: two of its three tiles
come back new. The paper's fig. 4b, in our own tiling.

**Entry 2, class φ⁻⁶.** A thick hexagon, code 122. Before the flip the patch
shows only FOUR index levels and **not one tile is ambiguous** — the arrow
rule decides everything. After it, the fifth level is in the patch and 179
tiles lose their extreme at once.

**And that last fact is about the PATCH, not the flip.** The new level turned
out to come from a single vertex 5.6 units out, near the window's edge — not
from the hexagon. `extremeCorner` measures levels over the patch it is given,
so a patch that is small, or near the origin, can show four levels where the
plane has five: at φ⁻⁶ a radius-6 patch at the ORIGIN sees four levels and no
ambiguity at all, while the same radius around this flip, fifteen units out,
sees five. **Range means where as well as how big**, and the first version of
this note said the opposite until the level-6 vertices were actually located.

Checked at both entries: after the flip the nearest ambiguous tile is 0.50
from the hexagon's center — its own tiles. Pinned in `tools/defect.test.mjs`,
which recomputes both classes from the scenario and guards the grid/dual trap
with an assertion that the two points are more than a unit apart.

### 30.5e Why the outside changed: the symmetric ray flips everything at once

> I'm a little concerned. In entry 2, tiles outside of the phase-flip area
> (K-gon) appear to change. This is against my hypothesis. The outside tiles
> force the tiles that flip, not the other way around.
>
> *(hypothesis, very important)* None of the tiles outside of the flip area
> need to change in a given singularity.

Jake is right that something was wrong, and it is the SCENARIO, not his
hypothesis — which has not been tested yet at all.

**The symmetric ray is the worst possible probe for a single flip.** Moving
all five offsets together keeps the five-fold symmetry, so a singularity is
never one concurrency: measured at the first singular instant out of the sun,

| grid window | three-line concurrencies, all at that instant |
|---|---|
| ±6 | **66** |
| ±12 | 172 |
| ±20 | 316 |

They all flip together. Within 4 units of the hexagon the catalog draws, **32
crossings move** — about ten hexagons' worth — which is exactly the "outside
tiles changing" Jake saw. A generic (non-symmetric) ray has **6** at its first
singularity in the same window, so the symmetry is most of the effect.

Bisecting the γ interval settles that it is ONE instant and not several
events: every change falls within 1.4e-9 of t₀.

**So the hypothesis stands untested.** Testing it needs a γ path that crosses
ONE concurrency in the patch — a generic direction, or better, a direction
chosen to isolate a chosen triple. That is the next experiment.

**And three ways to say "the same tile", which disagree.** This cost two
wrong measurements before it was noticed:

| identity | changes when |
|---|---|
| vertex coordinates | γ moves at all — every vertex shifts |
| the four K-tuples | a line sweeps past, anywhere — relabeling, not retiling |
| **(j, k, n_j, n_k)** — the crossing | **never**: it is the γ-invariant name of a tile |

The crossing is the one to key on. Under it, the isolated step changes 5 tiles
and all five are at the window's edge, entering or leaving the collection.

### 30.5f How far out the fifth index lives

> I read your concern about the index 5. I could not find any in the local
> tiling around or after sun + 50-60. I did find some singularities real
> close. Make sure you didn't err. How far out?

Jake's check is right and the answer is a number. At class 0.058 — just past
the first singularity a ±6 window finds — the index levels present out to
radius 22 are 2, 3, 4, 5, 6, and **the nearest level-6 vertex is 17.94 tile
edges from the origin**. Just BEFORE that singularity, at class 0.0535, there
is no fifth level anywhere inside radius 22.

Measured across classes, the distance quantizes to even powers of φ:

| class | nearest vertex at the fifth level |
|---|---|
| 0.020 | none within 60 |
| 0.0557 | 46.98 = **φ⁸** |
| 0.100 | 17.94 = **φ⁶** |
| 0.250 | 6.85 = **φ⁴** |
| 0.382 | 2.62 = **φ²** |

So the rule of thumb is **radius ≈ 1/class, rounded up to a power of φ²**, and
Jake's *"Entry 2 < .0557 is Penrose"* is right in the only sense that can be
checked locally: at a small class the patch is Penrose out to a radius that
grows as the class shrinks, and the off-Penrose logic calls it off-class on
the strength of a number it cannot see evidence for yet.

**And the singularity count depends on the window**, which is why Jake finds
roots this project missed: out to t = 0.14 along the symmetric ray there are
**4** singularities visible in a ±6 grid window and **10** in a ±14 one. With
±14 the first root out of the sun is at class **0.00813**, not 0.0557 — so the
catalog's "first singularity" is only the first one a ±6 window can see, and
the entry says so now.

### 30.6a The patch, sized and frozen — BUILT

> when I'm on moire, I'm using a patch that varies when I size. A floating
> patch size setting on the reticulum that I can freeze so I can do close-ups
> without the patch moving.

Two controls in the reticulum's bar, wired by the page because the reticulum
knows about γ and nothing else:

- **a radius**, in tiling units about the view's center. **0 is auto** and the
  old behavior: the patch follows the view, so a zoom builds fewer tiles.
  Setting it says how much plane there is in the plane's own units, which is
  what a research measurement means by "a radius-6 patch".
- **a padlock.** Frozen, the rect in force at that moment is kept through any
  zoom or pan.

Measured, on the sun: auto gives 333 tiles wide and 92 zoomed in 4×; radius 8
gives 498 at both; frozen holds 333 through a 4× zoom AND a pan, and thawing
gives the view its patch back.

Why it matters beyond convenience: a close-up of a patch that is being
recollected at every zoom is not a close-up of the tiling you were counting.
Everything measured in §30.5 is "in a radius-R patch", and until now the only
way to hold R still was not to touch the view.

The capture happens in `setTileStyle`, like §31.19's kill switch, so every
route to the switch behaves the same. And the cache key drops the view terms
while frozen, or the same rect would be recollected on every zoom step.

**The wire, which was not there** — Jake, 2026-12-19: *"I don't see patch
size + freeze on the reticulum bar."* And he could not. `patchOf` was written
in `moire.ts`, `PatchControl` and the whole control were written in
`controls.ts`, the handle end was measured at 333/498/frozen-333 — and nobody
passed `patch:` to either `mountFloatingReticulum`. The control is built only
when the option is there, so the page shipped with no control at all. `tsc`
said nothing: an unused local is legal, and `--noUnusedLocals` is off (it would
report fourteen others).

The same shape as the panel switch no gate read (2026-12-16): both ends built,
the wire missing, and every test I wrote testing one end. So the test now
asserts on the BAR — `tools/moire.test.mjs`, "the patch control and the two
hops are on the reticulum bar" — and it fails against the build that shipped.

Two traps it found on the way:

1. **`getElementById` on a floating panel's id walks to nothing.** The stub
   only knows an id somebody asked for, and a panel sets its own id after
   `createElement`, so the call hands back a fresh blank stub — a test written
   that way passes whatever is true. Walk from `document.body`.
2. **The box read itself back only when it was the writer.** It was on
   `set.onChange`, which is γ, and a patch is not γ. A reset or the session
   left it reading the radius before last. The view now has
   `onStyleChange(cb)`, called from `syncPanel()` — the same channel that
   already exists for "the panel is a READING of the state", now open to a
   control the host owns on furniture the panel does not.

**The box reads out — and λ moves it** — Jake, 2026-12-19: *"Since 'patch'
size starts unfrozen, it should display the current computed radius of the
patch. Note that the 'I λ φ' control changes the scaling too. Unfreezing it
should adjust patch to fit screen coordinates. It is currently stuck at
zero."*

It was showing `collectRadius`, which is the SETTING — and the setting is 0
exactly when the patch is following the view, which is the state a reader most
wants the number for. So the box now shows what the patch *is*
(`getPatchRadius()`: half the longer span of whatever rect is in force), and
dims it while that is the view's answer rather than the reader's. Typing 0 —
or anything under half a unit — hands it back to the view; the reading itself
is never 0.

Measured: on arrival 7.5, zoomed 4× 2.5, frozen it holds 7.5 through the same
zoom, and **thawing goes back to 2.5** — "adjust patch to fit screen
coordinates", which is the half that looked stuck. A held radius is exact
rather than a rounding: the typed value is snapped onto the half-unit grid it
is read on.

**λ.** A view unit is λ world units, so the number is in units that CHANGE
SIZE. Inflating without allowing for that leaves a radius-8 patch covering φ
times the plane it covered, and — worse — leaves a frozen rect covering
something other than what was frozen, which is the one thing freezing
promises. Both are divided by k on an inflation now, exactly as the pan is.
Measured, world radius held to 1e-9: radius 8 at gen 0 → 4.944 at gen 1 →
3.056 at gen 2 → back to 8.000, all covering world 8; a rect frozen at world
7.667 stays at 7.667 across gens 1, 2 and back.

The read-back channel grew too. `styleWatchers` fire from `notifyView` and
`setView` as well as `syncPanel`, since the patch a host reports is a fact
about the view while it follows the view and zooming touches no style. Only
the watchers, not the rest of `syncPanel` — a pan would otherwise re-read
every row's visibility sixty times a second for nothing.

### 30.6b Step to a singularity, and forward off one — BUILT

> Improvement to snap function. After a singularity, go forward to next
> non-singularity. […] I'd like to implement that snap to/from singularity
> function.

Two buttons beside `snap`, both stepping along the UNIFORM direction — all
five offsets together, which is the sum axis and the ray §30.5's scenario
walks:

- **→✶** the next singularity ahead.
- **→○** half way to it, which from a singularity is forward into the gap and
  as far from either end of it as a γ can be. "The next non-singularity" with
  a definite destination rather than an epsilon nobody can choose.

Actions, not a mode: `probeAlong` asks the view's own solver without the snap
mode being on, where `snapAlong` keeps its gate because snapping is a way of
DRAGGING.

Three things the building turned up, each a measurement:

1. **The walk would not advance.** γ is quantized, so landing on a
   singularity lands a hair short of it — about 6e-5 in the class — and the
   next probe finds the same root under its own feet. A root within 1e-3 is
   now taken to be the one being stood on, and the question asked again past
   it.
2. **"Off" went backwards.** The first version took the midpoint of the gap
   using the root behind as well, which from a singularity is the gap you
   just left. Forward only.
3. **It stole the lock.** Moving five offsets together needs the total
   released; the lock is put back afterwards, because which index holds the
   total is the reader's setting.

Measured: from the sun, →✶ lands on class 0.0557, 0.1803, 0.3820 in turn —
§30.5d's table — each reporting concurrencies in view, and →○ lands on
0.1180, 0.2812, 0.5452, each reporting none.


### 30.6c The patch is a decagon, and the scan stops at it — BUILT

Three faults in one reading, Jake 2026-12-19:

> Oddly, singularities are being displayed outside the patch area. Oddly
> because the whole point was to ignore singularities outside the radius. […]
> I was hoping that you used a roughly dodeconal area rather than the screen
> rectangle as a boundary. […] the box does not hold the number. I hope the
> number is an integer, I can't tell. And color code the lock to show it is
> locked. It is too small to read.

**1. The scan read the window.** `scanSmallRegions` took `gridVisibleRect()`,
which is the screen; the tiles took `collectRect()`, which is the patch. So a
bounded patch reported — and drew, and snapped to, and stepped to —
concurrencies on plane it was not building. The grid rect is now the patch's
rect over `gridGain` whenever a radius is in force, and `nearestConcurrency`
reads the same bound, so snap and the §30.6b hops agree with the picture.

Measured at class 0.0557, the first singularity along the uniform ray, with
the window at ±6: auto reports **9** sites; radius 20 → 85, 12 → 25, 8 → 15,
6 → 5, 4 → **0**. Before, every one of those reported 9.

**2. The boundary is a decagon.** A radius is a statement about the plane, and
a piece of plane has no reason to be the shape of a window. The patch is the
regular 10-gon of **inradius r** about the view's center — inscribed in the
square of half-width r, so the trim never asks for plane the rect did not
collect — cut by the tile's CENTER, because a clipped rhomb is not a rhomb and
every count downstream is a count of tiles. Five normals do ten sides, by |·|.

Read off the canvas at r = 6: no tile center outside the decagon, and the
furthest is **6.045** from the middle — out past the inscribed circle, which is
what makes it a decagon and not a disc, and well inside the corner at
r/cos 18° = 6.307, because centers do not land in the very point of a corner.
Tile counts go as the area: 125 at r = 6 → 490 at r = 12.

Following the view it stays rectangular. There the point IS the window, and a
disc would leave the corners of the canvas empty.

**3. The box, and the hold.** Whole units now, which is what makes the number
readable in 34px — and a decimal in the box was also what broke typing into
it: the box is never empty (it reads out what the patch is), so a reader
appending to "7.5" gets 7.58. It selects on focus, so typing replaces. And the
padlock is gone: two states of a 12px gray blob, as Jake said, read as one. In
its place a chip that says `hold` outlined, or **`HELD`** filled amber, with
the radius box going amber with it.

### 30.6d The pentaplex on the catalog's tiles — BUILT

> Add a checkbox next to arrow, indexes, VE letter: pentaplex tile. default
> true. Show a correctly oriented pentaplex T,t and defective tile T′, t′
> painted in the rhombs on the two entries.

`df-cat-penta`, on by default. Each panel paints its tiles quadrant by
quadrant from `Opt.exts` — the same four readings the tile's ARROWS were built
from, carried on the option rather than re-derived, since deriving it twice is
how a decoration and its arrows come to disagree. Which is exactly how the
four tiles at the top of the page are drawn, so a tile in a panel and the same
tile in the figure are one picture and can be matched by eye.

What it shows that the letters alone do not: a defect's four quadrants do not
all take the same reading, so **its dressing is no Penrose tile's dressing** —
two distinct pentagon figures inside one rhomb, which is the construction made
visible. The tile letter keeps a white disc under it to stay readable over the
dressing.

Measured: six panel canvases, 640 filled paths with the dressing off and 4042
with it on.


### 30.6e A floor on the radius, the dressing's own ground, and the palette — BUILT

Jake, 2026-12-19, three corrections to §30.6c–d:

> Radius 4 is too small to be practical. The radius was partly for efficiency.
> Make minimum radius something like 10 or more. Does that make sense?
> The pentaplex tile on the drawn in the entry examples does not follow the
> T,T′,t,t′ in your illustration. It is missing the blue areas. I would also
> prefer outlines on the inner boundaries. Note that this is a prototype. An
> improved T′ will be designed in the future that follows the outside
> markings.
> Add a control on the page that will alternate classic and afterimage
> coloring

**The floor.** It does make sense, and the §30.6c measurement is the argument
for it: a radius-4 patch at class 0.0557 contains no singularity at all, and
barely an index window — so what it reports is a fact about the patch, not
about the tiling. `PATCH_MIN = 10`, and it is the CONTROL's floor, not the
view's: a test or a host that wants a four-unit patch can still ask for one
(and two of them do). Typing 4 holds 10; scrolling down out of the floor hands
the patch back to the view rather than sticking at a dead notch.

**The blue.** The panels were keeping their own cream-and-amber tinting under
the pentagons, so everything no pentagon covered came out the wrong color —
the four tiles at the top of the page put `P1_STAR`'s blue there. The panel's
ground is now the dressing's whenever the dressing is on, and the tint is what
distinguishes a defect when it is off. Both figures go through ONE painter now
(`paintPentagons`), which is also what keeps them from drifting apart again.

**The outlines.** Three flat fills met along edges no stroke marked, so where
one pentagon ended and the next began was a guess. Hairlines at 0.9 px, in dark
ink on classic and light on the negative. Measured: 5538 strokes across the six
panels.

**The palette.** `afterimage` is the view's own formula (`view/afterimage.ts`),
not a second table, so the page agrees with moiré's `p1Palette`. One state, two
boxes — the top row and the catalog row — because the figure and the panels are
the same tiles and a reader at either end should not have to scroll to change
the scheme. Measured, the three colors go #0000ff → #f1e07b, #e46c0a →
#b6e6ff, #ffff00 → #d9dbfe, and the tile letter and its disc invert with them.

T′ and t′ here are a PROTOTYPE, in Jake's words — an improved T′ that follows
the outside markings is still to be designed.


### 30.6f One page, one style — and a number you can read — BUILT

> I want the same outlines on the afterimage pentas(black). Why you changed
> the style on the arrows between diagram and entry is beyond me.
> classic/afterimage/none is a dropdown on both. Put the cut checkbox on entry
> too. and the rhomb outline deserve a checkbox (for entry).
> I did not see any changes in moires reticulim. I still can't see the numbers.

**The outlines are black in every palette.** The first version lightened them
on the negative, reasoning that a negative inverts; the lines are the DRAWING,
though, not part of the color scheme.

**The arrows.** No reason at all for the two styles — the panel had grown its
own chevron code with its own proportions, so one page drew one object two
ways. `chevron` is the figure's, and now it is both figures'. (The third time
on this page that something was derived twice and drifted: the dressing's
reading, the ground, and now the arrow.)

**`classic / afterimage / none`,** a dropdown in both rows on one state.
*none* paints no fill at all — the pentagons are their outlines on the plain
tile, which is the view a reader wants when the question is where the pentagon
boundaries fall. Measured: identical stroke counts across the three, the three
colors swapping under afterimage, and no pentagon fills at all under none.

**The cut and the rhomb outline** are switches on the entries now, the cut
drawn on the tiles that take two readings — the defects — exactly as the
figure draws it. Measured: 89 dashed runs, 166 strokes that go when the cut is
off, 132 when the rhomb outline is.

**And the number.** `input[type=number]` renders a stepper — permanently in
Safari, on hover in Chrome — and in a 34px box the arrows take half the width
and sit over the digits. Turned off (`appearance: textfield` plus the two
WebKit pseudo-elements), the box widened to 44px, the figure centered, and the
"following the view" reading dimmed to `--ink-soft` rather than `--ink-faint`,
because it still has to be read.

**The bar wraps now, too.** The panel is 300px and moiré's bar carries
restore, the busy chip, the patch, sync and the page's own two buttons: the row
overflowed and the last items were clipped against the panel's edge with no
sign that anything was missing. A taller bar is the right failure.


### 30.6g r: a floor under the field, and what hold is for — BUILT

> Behavior while not held should be almost the same as before ("the old way")
> except ("modified"): Always a minimum field. Field changes dynamicly with
> zooming in and out (I think old behavior was like that). Current radius. (We
> changed from `patch` to `r`) […] format of number box should be similar to
> the ℐ, λ, γ numbers (wider). When entering hold state, r (and region of
> tiles) stays fixed. When leaving hold state r is recomputed based on "the
> (modified) old way". The purpose of hold is to allow me to study a tile
> state while zooming in and out and translating the screen.

So the patch has exactly two states, and `r` reads out both:

- **free** — the old way: the patch is the window, and it follows the zoom.
  Modified by a FLOOR. Below `PATCH_MIN` the patch is the floor, because a
  patch smaller than that is smaller than the thing being studied: pan a little
  and the tiling under the lens is rebuilt from a different window.
- **held** — r and the region of tiles stay exactly where they were, through
  any zoom and any pan. Releasing recomputes r from the view by the rule above.

Measured, the whole cycle on a 600px canvas:

```
arrival              r = 10  (following)   zoom ×0.25  r = 28   ×0.5  r = 14
                                           zoom ×2     r = 10   ×4    r = 10
HOLD, zoomed in ×4   r = 10  HELD
  zoomed out + panned r = 10 HELD          ← the point of hold
release              r = 28  (following)   ← recomputed from the view
```

Three decisions the floor forced:

1. **The floor is a RECTANGLE, not a decagon.** "Almost the same as before"
   means the old shape; the decagon is what a radius the reader *held* means.
   Making the floor a decagon also broke four layers that collect their own
   rects and compare against the tiles — the dots, the big rhombs, the kites,
   the sliding rhomb — because a trimmed tile set has no tile under a figure
   drawn from an untrimmed one.
2. **It does not override a host's own rect.** `config.collectRect` is a page
   saying what it wants collected — the roof says `patchRadius: 1` and means
   it. A default is not an instruction, and this floor lifts the default only.
   (Caught by `tools/growcore.test.mjs`'s golden, which is exactly what that
   golden is for.)
3. **The scan bound follows the same rule**, so a free patch still reports the
   window's singularities and a held radius still bounds them (§30.6c).

And the control: the label is **`r`**, in the same serif as ℐ/λ/φ, and the box
is `.exp-box`'s format one notch wider — 12px tabular monospace, centered, a
hairline border, scrolled. Held, the number stops reading as a reading: the
italic "following the view" cue is for the free state only.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.7 Six entries, one sector, one patch size (Jake, 2026-12-20) — BUILT

> You don't have to prove 1. Make some more entries that are unique. Start with
> penrose to general, and do some of the general ones that are being used
> twice. Use a standard size patch for all demonstrations. general to general
> is allowed [if] the previous step was shown. remember that the patch has 5
> fold symmetry, so concentrate on one sector.

### 30.7a One sector, because the other four are the same picture turned

The symmetric ray keeps γ five-fold symmetric, so every singularity arrives as
an orbit of five or ten. At flip 1, a ±20 grid scan reports **321**
concurrencies; keeping one representative per orbit — those whose K-gon lies in
0° ≤ θ < 72° — leaves **26**, and those 26 are 26 different things. Measured,
the orbits at flip 1 run thin hexagon at 5.55, thin at 7.45, thin at 9.78, thin
at 14.17, thick at 14.52, thick at 14.84, thick at 15.35, thick at 16.60,
**octagon at 17.44**, and on out.

So an entry is named by its flip AND by how far out its K-gon sits, in the
standard sector — `siteAt(gamma, d)`, by radius rather than by rank, so widening
the scan cannot renumber the catalog.

### 30.7b The standard patch is ten, and the reason is a clash

Six was the old figure, and it is too small to answer with. Off the Penrose
class a patch that realizes only FOUR index levels has `extremeCorner` forcing
every one of its tiles as though the class were 0 — and then two forced
neighbors disagree and there is no arrowing at all. Measured at flip 1, just
past it, round the nearest site:

| patch | tiles | levels | forced | ambiguous | verdict |
|---|---|---|---|---|---|
| r = 4 | 178 | 4 | 178 | 0 | clash at (5.46, −0.65) |
| r = 6 | 329 | 4 | 329 | 0 | clash at (5.46, −0.65) |
| r = 8 | 489 | 5 | 189 | 300 | consistent |
| r = 10 | 745 | 5 | 277 | 468 | consistent |

And centered on the ORIGIN, even r = 8 sees four levels and clashes. This is the
sharp form of §30.5f's rule of thumb: the fifth level lives at radius ≈ 1/class,
and a patch that cannot reach it is not a resolved patch — it is a patch too
small to know it is off the class. **Ten** for every demonstration, which is
also `PATCH_MIN`, the floor §30.6g put under the app's own patch.

### 30.7c Two resolutions per shape, and the flip swaps them

Jake, 2026-12-18, asked: *"Are all resolutions of a given hexagon spoke in a
given singularity the same? Or at least a repeating sequence."* Measured over
the first six flips, in one sector:

- a **thin** hexagon holds {T, t, t} or {T, t′, t′}
- a **thick** hexagon holds {T, T, t} or {T′, T′, t}
- and crossing the singularity exchanges the pair

Two readings per shape and no third, across every site tested. Which of the two
you call the defect depends on which side you came from — entry 6 holds
t′ t′ T *before* its flip and T t t after — so "Penrose → general" is not a
direction, it is a pair of readings. That is what *being used twice* comes to.

### 30.7d The six

All at radius 10, all in sector 0. Entries 1 and 2 are the originals, kept as
the record they were asked to be, re-solved at the standard size.

| # | flip | class | K-gon | out at | holds |
|---|---|---|---|---|---|
| 1 | 5 | φ⁻² = 0.381966 | thin hexagon 113 | 14.60, 39° | T t t → t′ T t′ |
| 2 | 1 | φ⁻⁶ = 0.055728 | thick hexagon 122 | 15.35, 71° | T t T → T′ t T′ |
| 3 | 1 | φ⁻⁶ | thin hexagon 113 | 5.55, 54° | t t T → T t′ t′ |
| 4 | 5 | φ⁻² | **octagon 1112** | 2.12, 54° | T t T → **T T T** |
| 5 | 5 | φ⁻² | thick hexagon 122 | 4.55, 28° | t T T → T′ T′ t |
| 6 | 3 | (43 − 19√5)/2 = φ⁻³ + φ⁻⁸ = 0.257354 | thin hexagon 113 | 14.45, 9° | t′ t′ T → T t t |

Entries 2 and 3 are the **Penrose → general** pair: four levels and not one
ambiguous tile before, five levels and 432/727 (entry 2) or 468/745 (entry 3)
after. Entry 4 is the only K-gon in the catalog that resolves into three tiles
of one kind with no defect among them. Entries 4 and 5 sit at the same
singularity as entry 1 and show that one γ carries all three shapes at once.

### 30.7e The solver moved out of the page

`src/geometry/defects.ts`: the ray walk, `sectorSites`, `siteAt`, and the CSP.
A catalog whose entries are *chosen* by one copy of the solver and *drawn* by
another is a catalog that will disagree with itself — and §30.7's survey needed
to run the same solver from a script. The page keeps the drawing.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.8 The off-Penrose pentaplex, built from the arrows (Jake, 2026-12-20) — BUILT

> can you make an alternative off-penrose tile for pentaplex. One that will
> place the T′ and t′ tiles. Is it possible to make sure the arrow tiles line
> up.

### 30.8a The Penrose figure already IS an arrow-local rule

This is the finding everything else rests on, and it was measured, not assumed.
Taking `rhombPentagons` apart edge by edge on all four Penrose readings (thick
and thin, both extreme corners), the figure is exactly:

- **one Pe1 on each SINGLE edge**, centered 1/φ² along the edge from the vertex
  its arrow points at, with one corner pointing back down the edge away from
  that vertex;
- **nothing on a double edge** — the figure clears a double by 0.054;
- **one Pe3 inside a thick**, in the corner where the two doubles meet, tangent
  to both Pe1s (which is where 1/φ comes from: `2·PENTA_R·cos 36°`).

Not one clause of that mentions which tile it is. `arrowPentagons(r, arrows)`
builds it from a tile's arrow word alone and **reproduces `rhombPentagons`
identically** on all four Penrose readings — the anchor test.

### 30.8b So yes, they line up — on 8361 shared edges

Two statements, and together they are the rule:

1. nothing crosses a double edge, from either side;
2. on a single edge the figure meets the edge at the same parameters from both
   sides, so the two halves of a pentagon join with no step.

Measured on three of §30.7's patches, both sides of each flip — up to **363
defect tiles** in one patch — every shared edge agrees:

| patch | tiles | defects | shared edges | bare (doubles) | agreeing |
|---|---|---|---|---|---|
| entry 3, before | 746 | 0 | 1418 | 700 | **1418** |
| entry 3, after | 745 | 186 | 1415 | 696 | **1415** |
| entry 5, before | 736 | 287 | 1399 | 694 | **1399** |
| entry 5, after | 739 | 363 | 1403 | 701 | **1403** |
| entry 6, before | 713 | 258 | 1363 | 679 | **1363** |
| entry 6, after | 713 | 294 | 1363 | 679 | **1363** |

Half of every patch's shared edges are doubles and carry nothing at all, which
is the other half of the rule doing its work.

### 30.8c What the two defects cost

The rule places the pentagons; the tile has to live with where they land, and
the defects land differently:

- **T′** — its two singles both point into the 108° corner, so its Pe1 pair sits
  there tangent at 1/φ, whole and not overlapping. Its Pe3 is the piece that
  pays: tangency puts it **0.046 past its two double edges**, so it is clipped
  there and keeps 98% of a pentagon.
- **t′** — its singles point at OPPOSITE corners, which puts its two Pe1s 1/φ²
  apart where they need 1/φ to touch. What is drawn is their **union**, one
  piece: a cut would take back part of what the rule put across an edge and the
  neighbor, which knows only the edge, would draw its whole half and leave a
  step. The union contains both pentagons entire, so nothing is taken back; it
  is clipped at the two doubles like T′'s Pe3 and keeps 75% of the pair's area.

Clipping happens in the MODEL, not at the canvas, so the geometry says what is
true and the test can measure it along every edge.

### 30.8d On the page

`T′ figure: arrow-built | quadrant cut`, a dropdown in both switch rows on one
state, arrow-built by default. The quadrant cut of §30.6d stays as the
prototype it was called. Measured: 5470 filled paths across the six entries
arrow-built, 13096 with the prototype's four-quadrant clipping.

Not done, and worth knowing: the main tiling view's `offPenrose` still draws
both readings at half strength. Giving it this figure would mean solving the
arrow CSP for the patch it draws, which is a different order of cost — the page
here can afford it because its patches are fixed.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.9 What a flip changes, and how far out (Jake, 2026-12-20) — BUILT

> I'm still troubled by the fact that the third panel always shows tiles changed
> _outside_ the singularity area. Not so much the T → T′, but the actual shape
> T → t′.

Four measurements, and the hypothesis survives all four.

### 30.9a No tile changes shape. Ever.

A rhomb's shape is which two families crossed, and the crossing (j, k, nⱼ, nₖ)
is the one name of a tile that does not move when γ does — §30.5d's third
identity. Measured across three flips: **738 of 738** tiles matched by crossing
keep thick/thin, on both sides of every one. So **T → t′ cannot happen to a
tile**; what the panel shows is T → T′, a reading turning over.

(The only tiles that genuinely come and go are at the RIM of the solve patch, r
= 11.4 to 16.7 of a radius-10 square — its corners — where a flip elsewhere
shifts a K-tuple and a tile crosses the collection boundary. Eight gone, seven
new, all of them outside the drawn window.)

### 30.9b The readings that turn are local — 2.02, every time

Every tile that changes its reading lies within **2.02** of the center of some
K-gon of that γ. Not its own, necessarily: one of the others.

The control is the whole point of the measurement, because with 123 K-gons in
the patch "near a K-gon" could be true of everything:

| | median | 90th | max | beyond 2.0 | beyond 2.5 |
|---|---|---|---|---|---|
| tiles that CHANGED (flip 1) | 0.50 | 1.54 | **2.02** | 9.4% | 0.0% |
| all tiles (the control) | 1.62 | 2.81 | 4.91 | 42.0% | 18.0% |
| tiles that CHANGED (flip 5) | 0.50 | 1.31 | **2.02** | 5.3% | 0.0% |
| all tiles (the control) | 1.31 | 2.54 | 4.80 | 20.4% | 11.0% |

2.02 at all six entries, to the hundredth — which is a K-gon's own tiles (0.50)
plus one ring of neighbors. Jake's hypothesis, with that refinement: the K-gon's
tiles change, and so do the tiles that touch them, and nothing else does.

### 30.9c So why does the third panel look otherwise

Because the symmetric ray flips EVERY K-gon at once. At flip 1 a radius-10 patch
holds **123** of them; at flip 5, **141**. The far-away change is sitting on
somebody else's hexagon. A generic γ direction brings that down to 6–8 — and
most generic landings are UNSAT at radius 10, because their classes are tiny
(0.0197, 0.0310, 0.0344…) and §30.7b's four-level trap closes on them. The fifth
crossing of the direction (1, 0.37, −0.11, 0.05, 0.02)/|·| is solvable, at class
0.041981, with 6 sites in the window.

### 30.9d And the changes are forced, not the solver's whim

The arrow rule leaves hundreds of tiles ambiguous — 468 of 745 at entry 3 — and
arc consistency takes nearly all of it back: **4 to 15 tiles** of ~740 are still
free to choose once the neighbors have spoken. Which is why `prefer` (handing
the solver the previous panel's assignment to keep where it can) changes the
count not at all: there is almost nothing left to prefer. What differs between
two panels had to differ.

### 30.9e On the page

Three things, so the claim can be checked by eye instead of taken on trust:

- the **other K-gons** of that instant are drawn, faint and dashed, beside the
  entry's own;
- a `what changed` switch rings every tile whose reading turned, in the third
  panel;
- the data line reports the count, the free-after-propagation number, and *the
  furthest a changed tile sits from any K-gon* — 2.02 at every entry.

The measuring scan is grid ±14, not ±9: a patch of radius 10 about a center
fifteen units out reaches past 25, and a K-gon the scan misses makes a changed
tile look stranded when it is sitting on one. (That mistake was in the first
build of this section — it reported 11.73 for entry 2 — and the fix is what
makes 2.02 come out the same six times.)

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.10 r moves into the ℐ λ φ row (Jake, 2026-12-21) — REVERSED BY §30.12

> The hold button on the reticulum oversizes the header line for some reason,
> causing the reticulum body to shift.

Two causes, both mine, both from §30.6:

1. **The bar was made to wrap** (§30.6f) so that a title bar with too much in
   it could not clip its last item. What it did instead was grow a second row
   and push the body down — which is worse than clipping, and is the shift.
2. **The hold chip was the tallest thing in the row.** `height: 18px` plus its
   border against the 15px of the bar's other buttons.

(And the fix below is not the one that stood: §30.12 put `r` back in the bar
with the hold chip gone, which is what Jake meant. The diagnosis here — the
wrap, and the oversized chip — is still the diagnosis.)

The fix is not to shave a pixel off a chip in a bar it should never have been
in. `r` is the same kind of number as ℐ, λ and φ — a scrolled box with a
one-letter name — and Jake asked for that format back on the 19th (*"format of
number box should be similar to the ℐ, λ, γ numbers (wider)"*). So the control
is now the FOURTH TERM of that row, built by `mountReticulum` from a `patch`
option rather than bolted onto the floating panel's bar, and it wears
`exp-term` / `exp-sym` / `exp-box` for its format. What is left in
`lib/css/reticulum.css` is the width, the two states and the hold — sized to
the same 16px box as its neighbors, so the row cannot grow.

The bar goes back to one line and to what it carried before §30.6: restore, the
busy chip, sync. The two hops were never in it — they live in the body's tools
row, where `r` now is too.

Measured, on moiré: the control's ancestry is
`float-panel > float-body > reticulum-wrap > ret-tools ret-gen > exp-term
ret-patch`, the title bar holds `ret-restore, ret-busy, ret-sync`, and holding
still gives `HELD`, a disabled box and `collectFreeze: true`.
`tools/moire.test.mjs` now asserts both halves of that: in the ℐ λ φ row, and
NOT in the title bar.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.11 Goodbye defect.html, hello KP (Jake, 2026-12-21) — BUILT

> **goodbye defect.html** / Hello KP (or kp). We've been calling the new rhombs
> defects or defect. It is not a good name. I'm going to call the T′ and t′
> kp-rhombs or KP rhombs collectively after Kleman and Povlovitch. […] Rename
> the page kp-rhombs.html. Change the links. Add a link on the moire page. Use
> asterisk * for diagrams. It's one character and also resembles the object.

**The name.** They are not faults in a tiling, they are the other two members
of its alphabet — so "defect" was wrong from the start, and it is gone.
Everywhere: `defect.html` → `kp-rhombs.html`, `src/app/defect.ts` →
`src/app/kp-rhombs.ts`, `src/geometry/defects.ts` → `src/geometry/kp.ts`,
`tools/defect.test.mjs` → `tools/kp.test.mjs`, and in the model
`Opt.kind: "Penrose" | "KP"` with the signature letter `d` → `k`. The word
survives only in quotations and in the 1986 paper's own title, *Defects in
aperiodic crystals*, which is what that paper called them.

**The vocabulary**, as Jake set it, now a glossary at the top of the page:

- **Penrose VEs** — the eight classical vertex environments.
- **KP VEs** — the additional generalized vertex environments. X, Y, Z and ST
  are KP's own names, with T, U and V in the same catalog.
- **KP rhombs** — the primed decorated rhombs T′, t′.
- **Fractional LI classes** — those with Γ ≠ 0 (mod 1).
- **\*** — KP's **ST**, the ten-fold star vertex environment, as one character.

**The citation.** [19] Pavlovitch, A. & Kléman, M. (1987), *Generalised 2D
Penrose Tilings: Structural Properties*, J. Phys. A **20**, 687 — the
structural catalog, and where the generalized vertex environments are named.
The number [19] is Steinhardt et al.'s (PhysRevLett.120.247401), which is where
Jake attributes the credit, and the page links it.

**`*` is a VERTEX ENVIRONMENT**, not a diagram mark. Jake, 2026-12-21, after I
had read it the other way and put asterisks on the panel captions and the
reticulum's hop button: *"You misunderstand the context of '*'. I'm using all
the KP names except ST. I'm using * instead because it is a single character.
It is a VE. It has nothing to do with those reticulum buttons you added."*

So: the sixteen vertex environments carry KP's letters, and the one substitution
is their **ST** — the ten-fold star — written `*` here, because the other
fifteen are one character each and the glyph is a picture of the vertex. It was
already `"1111111111": "*"` in `geometry/vertexenv.ts`; what was missing was
the note saying whose names these are and why that one differs. The captions
and the hop button are back as they were.

**The links.** `src/site/nav.ts` carries "KP rhombs", so all eleven pages'
navs renamed at once; moiré's prose link renamed with it; and the page gets a
button of its own in moiré's top bar, beside `recenter` — measured there:
`reset γ panels | reset page | copy link | recenter | KP rhombs | …`.

One thing the rename turned up: the British spelling of "catalog" went in twice
while I was writing the glossary, and `tools/spelling.test.mjs` named both lines.
American throughout, as always — and the test cannot quote the word it is looking
for, which is why this sentence does not either.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.12 r IS the switch: float or fixed (Jake, 2026-12-21) — BUILT

> You took me too literally about r. It was fine where it was. I wanted hold to
> look like sync. color and size. and the r box to look and act like the
> inflation box. It is not an exponent. […] On second thought, r can replace the
> hold button. float (ghosted) or fixed (solid) default float of course.

So the control is back in the title bar — §30.10 moved it into the body to cure
a header that had grown a second row, and the row itself was the cure — and the
hold chip is **gone**. `r` is the switch:

- **float** (default) — the box is ghosted and dashed, the way the floated term
  of the ℐ λ φ row is, and for the same reason: the number is computed from the
  view and is a reading, not a setting. The patch follows the view, floor and
  all.
- **fixed** — click `r` and it lights in `sync`'s own accent, the box goes
  solid, and the patch stays where it was through any zoom and any pan. Click
  again to let it float.

The box has the inflation box's format and gesture — 12px tabular monospace,
4.6ch, centered, scrolled, whole numbers — without being `.exp-box` or living in
that row, because a radius is not an exponent. Typing or scrolling a number
fixes the patch at it; 0 lets it float again; `PATCH_MIN` is still the floor and
scrolling below it floats rather than sticking.

**One real bug this turned up:** fixed, the patch is the frozen RECT and
`collectRadius` was not consulted, so scrolling `r` moved a number and nothing
else. A radius written while the patch is fixed now resizes it about the center
it was fixed on — the same piece of plane, more or less of it. Measured, at one
place on moiré:

```
float            r = 10  ghosted   patch 10.0   735 tiles
fixed            r = 10  SOLID     patch 10.0   400
  r+1            r = 11  SOLID     patch 11.0   470
  r+6            r = 16  SOLID     patch 16.0  1020
  zoom ×4 + pan  r = 16  SOLID     patch 16.0  1020   ← held
typed 12         r = 12  SOLID     patch 12.0   565
float again      r = 10  ghosted   patch 10.0   719
```

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.13 Which way the KP doubles point (Jake, 2026-12-21) — BUILT

> How could you get this wrong? Here is a picture with the KP Rhombs in the
> middle. As you see, the penrose rhomb was cut into four parts and
> re-assembled. It doesn't match what's on the kp rhomb page. […] The double
> arrows point to the top and bottom edges. They both start at the right edge.
> Note that the quarter tiles rotate to get to their destinations.

Measured against the photograph, on a thick standing on its long diagonal (72°
at top and bottom, 108° left and right), quadrants {1,3} from the other
reading:

```
top-right:    DOUBLE  right → top
bottom-right: DOUBLE  right → bottom
top-left:     single  top   → left
bottom-left:  single  bottom→ left
```

Both doubles start at the right corner, one to the top and one to the bottom —
Jake's sentence exactly. So **the construction was right**: the quadrant swap,
and the 180° turn that carries a quarter to its destination, which is what
taking the other reading does to a centrally symmetric rhomb.

**What was wrong was the description.** The comparison table said T′'s doubles
meet at 108° *pointing in*, and t′'s at 36° *pointing in*. They point **out**.
A Penrose rhomb's doubles point INTO the corner they share; a KP rhomb's point
OUT of it, and that sense swap is half of what makes it a different rhomb. Both
rows are corrected, with the singles stated against the OTHER corner of the
same kind, and a note under the table reading the thick the way the cut-outs
lie.

**And a presentation bug that made it worse**: the page drew T′ with swap {0,2}
and t′ with {1,3} — the same construction, but the two rhombs ended up facing
opposite ways, so the figure looked like two different operations. Both are
{1,3} now, both with the doubles starting at the right corner, as in the
photograph.

`tools/kp.test.mjs` pins all of it: Penrose doubles in, KP doubles out, the
shared corner, the two heads (top and bottom), the singles' corner and sense,
and that the page's four cells use `none, 13, none, 13`.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.14 The curve marking, cut the same way (Jake, 2026-12-21) — BUILT

> Add penrose decoration: curve. make where pentaplex is a dropdown with none,
> pentaplex, curve. You only have to implement "quadrant cut". You know how to
> create curve from the penrose control. […] display the two penrose tiles too.

**`figure: none | pentaplex | curve`**, a dropdown in both switch rows where
the pentaplex checkbox was — one for the four rhombs at the top, one for the
catalog, each with its own state as the checkboxes had.

The curve marking is the tiling page's own `drawCurves`, which read it off
Wikipedia's "Rhombus Penrose tiling with arcs" and tested it on 781 shared
edges: a dark sector of radius 1/4 at the corner the DOUBLES meet, and at the
opposite corner a blue band of radii 3/4..1 on a thick or a blue sector of 1/4
on a thin. The ground is its own near-white rather than the pentaplex's blue.

What makes it drop straight into this page: **the curve marking takes the same
two readings the pentaplex does** — it is placed by the extreme corner, so
reading 2 is reading 0 turned through 180°. The cut construction therefore
carries over unchanged, and one loop over the four quadrants draws either
figure. Only the cut is implemented for it, as asked; `arrow-built` stays a
pentaplex-only option.

All four rhombs wear it — T and t beside T′ and t′ — which is the comparison
the page is for.

Measured on the four-rhomb figure: pentaplex fills 32 orange, 8 yellow, 4 blue
grounds; curve fills 16 dark, 16 blue, 4 near-white grounds (one dark and one
blue sector per quadrant, clipped); none fills 4 paper grounds and nothing
else.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.15 KP VEs, and a dot that says which level (Jake, 2026-12-21) — BUILT

> In general control under vertex, the VE balls checkbox: change name/naming to
> KP VEs. Under vertex, extra dot. Change what dot does, set dot to the
> poolball color (based on index of course) instead of just the red dot.

**`VE balls` → `KP VEs`** in the tiling view's vertex fold, in the fold's own
summary chip, and in the hover, which now says whose letters they are: L, M, R,
U, W, X, Y, Z and `*`, Kléman and Pavlovitch's, with their ST written `*`
(§30.11). The switch and its state are untouched; only the name was wrong.

**The dot takes the index's color.** `vertexMark: "dot"` painted `#c0392b` on
every vertex, which said nothing the vertex did not already say by being there.
It is now the pool ball's body color for that vertex's level — 1 yellow, 2
blue, 3 red, 4 purple, 5 orange, 0 the cue ball — with the ball's own rim
stroked round it, because index 1's yellow is invisible on paper without one.
So `dot` is `pool ball` with the ball too small to letter, and the two marks
agree.

Measured on the sun: 4 distinct fills across the patch, every one of them a
`POOL[i].body`, where the test used to assert a single red.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.16 The busy chip, twice (Jake, 2026-12-21) — BUILT

> During long animations, on Reticulum: Hit flipping once, set animation to 0
> (instant). Hit twice: skip to end.

Two presses because they are two different wants:

1. **once — instant.** Not a cancel: the transition still happens, it just
   stops costing a second of the reader's time, and the speed STAYS at instant,
   because somebody who says that once means it for the next move too. The chip
   changes its word to `instant` and its dot stops pulsing.
2. **twice — skip to the end**, which is the old ✕: drop the walk where it
   stands, draw γ as it already is, let the dials go.

Anywhere on the chip, not only the ✕ — the word is what you aim at when
something is taking too long. The count resets when the animation ends.

**`0` is a speed now.** The ladder reads `instant, 10ms, 30ms, 100ms, 300ms,
1s, 3s, 10s`, with 0 labeled *instant*, since that is where the first press
puts you and a setting you can be put in has to be a setting you can scroll to.
The gate `flipOn && flipMs > 0` already treated 0 as "do not animate", so
nothing downstream changed.

The plumbing mirrors the cancel's: `requestInstant` / `onInstantRequest` on the
γ set, with the view answering by writing `tileStyle.flipMs = 0`. It works
mid-flight because `flipTick` reads the speed fresh on every frame.

Measured, with a 3 s flip playing: one press drops the speed to 0 and the walk
lands **3 frames** later (~48 ms); the next move does not animate at all; and
`tools/ui.test.mjs` counts the two asks — first press `requestInstant` once and
`stopAnimating` never, second press `stopAnimating` once and no second instant.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.17 A singularity is three stops (Jake, 2026-12-22) — BUILT

> When in snap mode, when you hit the singularity, record the before during and
> after points and stop and display the before point pattern with the sum
> indicator green, scrolling forwards will then show the during (red) and after
> (green). then the scrolling will continue normally. The previous values will
> be reusable for scrolling back. This is until the next encounter.

§20.11 made a singularity ONE stop: the wheel landed on it and the next notch
left. But the interesting thing about a flip is the pair of tilings either side
of it, and those were a notch away in each direction with nothing marking them.
A notch that meets a root now arms a gate of three stops — **before, at,
after** — and walks them one wheel click at a time. The sum strip needs no new
code to say which is which: it already colors itself off the concurrency count,
so the three read green, red, green.

Measured, wheeling one dial from the sun with snapping on:

```
start        γ₀ 0.20000   0 concurrencies   green
forward 1    γ₀ 0.21460   0                 green     ← before
forward 2    γ₀ 0.21540   4                 RED       ← the singularity
forward 3    γ₀ 0.21620   0                 green     ← after
forward 4    γ₀ 0.22413   0                 green     ← the next encounter's before
back  1      γ₀ 0.21620   0                 green
back  2      γ₀ 0.21540   4                 RED
back  3      γ₀ 0.21460   0                 green
```

**The gap is 0.0005**, fifteen units of the denominator, and it is pinned on
both sides. Big enough that the stop reads regular: at ±5 units the scan still
reports the concurrency (the snap tolerance is deliberately loose so a
quantized landing still reads singular) and at ±10 it reports none. Small
enough that the notch out of the far stop still lands on the round offset it
was always going to — at 0.0008 the far stop sat past 41 and §20.11's
sequence went to 42 instead of Jake's 41 × 5.

**Backwards needs no memory.** The stops are less than a notch apart, so a step
back out of a gate re-finds the same root and re-arms with the stops in the
other order — which is "the previous values are reusable" without a stale gate
being carried anywhere.

Two bugs found while building it, both worth the note:

1. **The stops have to be quantized.** γ is carried as a rational over 30000,
   so a stop is stored as the nearest representable value and not the number
   asked for; comparing the two exactly made the gate drop itself on every
   notch, and the wheel seized on the root.
2. **The index advances by the gate's own direction, not the span's.** A gate
   armed on a backward notch has its stops in backward order; reading the span
   as the step walked straight out of it and re-armed on the same root — the
   wheel stuck again, this time one stop short.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.18 The travel moves into the settings popup (Jake, 2026-12-22) — BUILT

> Move them into the settings popup. You can put restore in there too. It is
> almost never used since moire is the only page I use.

Asked first whether `→✶` and `→○` were still worth keeping now that §30.17
stops at every singularity on the way. The assessment, measured:

- the gate only looks along the dial being wheeled; the hops walk the UNIFORM
  ray whatever is selected;
- the gate needs snap mode, the hops do not — `→✶` with snapping off lands on
  class 0.055667 in one press, and nothing else reaches it;
- `→○` has no equivalent at all: the gate's "after" stop is a hair past the
  root, where the midpoint of the gap is the furthest-from-singular point
  there is (0.118000, zero concurrencies).

So they keep their jobs, and what was wrong was where they sat. The tools row
is read while working — symmetric, mirror and snap are modes toggled
constantly — and two labeled buttons beside them cost that row its width for a
journey taken once a session. Both are in the **settings popup** now, under a
rule, with **`restore`** beside them: it carries a reticulum from page to page,
which on a one-page workflow is never.

The title bar keeps what is watched rather than pressed: the busy chip, `r`,
and `sync`.

One bug the move turned up: `restoreBtn` was appended twice — once to the
presets popup where it used to live, once to the settings row. A real DOM moves
a node on the second append and leaves no trace of the first, so only the test
stub, which keeps both, could see it. The dead append is gone.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.19 The KP page draws what moiré draws (Jake, 2026-12-22) — BUILT

> Can you make the entry pictures follow the standard used in moire. use
> colored arrows, pool balls and KP VE rendering for arrows, index, and ve
> letters respectively. Use order figure, T'figure (kp figure) colors. That
> control line should follow down the page, always being visible when
> scrolling down to other entries. The text on the page is profuse. please
> fold large sections between top and first diagram. Also between first
> diagram and entry section.

**One arrow for the whole project.** The colored arrow — green double, red
single, filled rather than stroked, the two differing in shape as well as
color — was buried inside `view/pentagrid.ts`. It is `view/arrows.ts` now, for
the reason `view/pool.ts` exists: the tiling view and the KP page draw the same
object, and drawing it twice is how they came to disagree in the first place
(§30.6f, and Jake's *"Why you changed the style on the arrows between diagram
and entry is beyond me"*). The page's own `chevron` is gone, and its DOUBLE and
SINGLE inks are now `ARROW_SHAPE`'s — so the four rhombs at the top lose the
black and pink of the cut-outs and read as the app does.

**The marks are the view's too.** `drawIndexMark` from `view/pool.ts`: the pool
ball for the index, and for a KP VE the same ball carrying the letter — which
is exactly what the tiling page's `ve` mark draws, `*` enlarged and dropped
like everywhere else. The page used to paint a flat disc with a number and a
green letter floating above the vertex.

Measured on the six entries: 1936 green arrows, 1936 red, 992 balls, and the
marks reading `3 2 4 1 5` for the indexes with `L M R` where a KP VE stands.

**The control line** is `figure · T′ figure · colors`, then the switches, and
it is **sticky**: it follows the page down so the controls are in reach at
every entry, with a ground and a rule of its own or the entries would read
through it.

**Two folds**, for the profusion: *What the construction is, and why there are
four rhombs* between the glossary and the first diagram, and *Checked against
the document, and the experiment it sets up* between the diagram and the
catalog. Shut by default, so the page opens on the four rhombs and the entries.


### 30.19a Once per edge

> Now that I can see the arrows, there are many apparent arrow arrows (double
> arrows) in the diagrams.

Two things in that, and they want different answers.

**Half of them are doubles, and that is the rule.** A Penrose rhomb carries two
doubles and two singles; a KP rhomb the same, moved to the other corner. So
half the edges of any patch are double, measured: 49% of the arrows the six
entries draw, and §30.8's count of 700 bare (double) edges out of 1418 shared
says the same thing from the other side. Nothing to fix — it only looks like a
lot now that a double is a shape and not two thin strokes.

**Each one was being drawn twice, and that was a fault.** Every interior edge
belongs to two tiles and each drew its own copy: in one panel's window, **212
arrows over 123 edges, 89 of them stacked**. The copies agree exactly — that is
the solver's whole job, and the test checks it — so the picture was the same
picture drawn twice, with the overlap reading heavier than a single arrow and
the double's big notched head heavier still. The panel keys on the edge now and
draws it once.


### 30.19b No letter under a decoration

> You shouldn't put the T t T′ t′ labels up when a decoration is shown. They
> are unnecessary.

Right, and worse than unnecessary: the letter rode a white disc punched
through the figure to stay readable over it, so the dressing it was labeling
had a hole in it. A dressed tile says which it is by its figure. The letter is
drawn only when `figure` is `none` now — measured: 968 letters with no
decoration, zero with the pentaplex or the curve, and the white disc is gone
with them.

(The thing that actually confused the arrows, in Jake's own words: *"The red
and green dotted lines (singularity boundaries) confused me."* The K-gon
outlines, not the arrows at all.)

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.20 The AR dot (Jake, 2026-12-22) — BUILT

> I have another simple dressing for the KP arrow tiles. Penrose (T,t) has a
> dot on the inside corner where two green (double) arrows converge (point).
> KP(T′ t′) has a *hollow* dot on the inside corner where two green (double)
> arrows diverge. At their tails. Add it as an independent checkbox for the
> top diagram and the entry diagrams.

One mark that names the rhomb. The two doubles always share a corner, and
which corner they share and which way they run IS the difference between a
Penrose rhomb and a KP one (§30.13) — so the dot says in one glyph what the
arrow word says in four:

| | doubles share | and they | dot |
|---|---|---|---|
| T | the 72° corner | converge | filled |
| t | the 144° corner | converge | filled |
| T′ | the other 108° | diverge | hollow |
| t′ | the other 36° | diverge | hollow |

Measured on all four, including that the two doubles agree about it — one
pointing in and the other out would make "converge" meaningless, and the test
checks both rather than reading one.

It sits on the corner's bisector, 0.3 of an edge in, at radius 0.055. Both
numbers are about the sharpest corner there is: at 36° the edge is 0.09 off
the bisector where the arrow's shaft takes 0.028, so the dot clears it. Drawn
in the double's own green, filled or as a ring — a ring rather than a white
middle, since a white middle would be a hole in whatever dressing is under it
(the mistake §30.19b just undid for the tile letters).

`AR dot` is its own checkbox in both rows, on by default. Measured over the
six entries: 960 dots, 728 filled and 232 hollow, and none at all with the
switch off.


### 30.20a Into the corner

> the dot should lay as close as possible to the corner while staying within
> the edges of it's tile. ideally it should lay almost tangent to the vertix
> pool ball. The solid dot of t is particularly badly placed, almost in the
> center. […] when the dot is showing, the T t T′ t label doesn't have to
> show. It defines the tile.

One distance could not serve four corners. A disc of radius R on the bisector
of a corner of angle θ is inside the tile from **R / sin(θ/2)** outward, and
that is a different number at every corner the four rhombs use:

| corner | where the dot can first sit | it used to sit at |
|---|---|---|
| 144° (t) | 0.070 | 0.300 — past the tile's own center, which is 0.309 out |
| 108° (T′) | 0.080 | 0.300 |
| 72° (T) | 0.106 | 0.300 |
| 36° (t′) | 0.190 | 0.300 |

So the thin's dot was nearly at its middle, exactly as Jake saw. It is
computed per corner now, with 0.012 of air, and clears its edges by 0.004 to
0.011 — snug, which is the point.

**Tangent to the ball where there is one.** A vertex mark is 9 device pixels,
which in a panel's tile units is 0.12, so the dot's distance is at least
`ballR + R`: it stands just off the ball rather than under it. Measured in the
entries, that is 0.187 at the obtuse corners and 0.190 at the 36° one, where
the edges were already pushing it that far.

**And the letter goes when the dot is up.** A dotted tile names itself —
filled or hollow, at the corner the doubles share — so `T t T′ t′` is drawn
only when neither a figure nor a dot is showing. Measured: 968 letters with
both off, none with either on.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.21 Classes in Q(φ), and twenty-four sites (Jake, 2026-12-22) — BUILT

> run some more representative entry tests. Put class in terms of phi (not
> sqrt 5) when possible. Use (a + bφ)/q (plus the decimal value of course).

**The alphabet.** Every class a singularity of the symmetric ray lands on is
in Z[φ] — the roots come out of the gridline geometry, which is sums of φ and
1 — so the honest name for one is a pair of integers. √5 says the same thing
worse: φ⁻⁶ is `9 − 4√5`, and it is `13 − 8φ`, and only the second lets the
next term be read off. `qphi(x)` searches (a + bφ)/q with the smallest parts
and returns null for anything outside the field, which is an answer and not a
failure. Every entry's data line carries it, before the decimal.

**The first eight flips, named:**

| flip | class | | flip | class | |
|---|---|---|---|---|---|
| 1 | 13 − 8φ | 0.055728090 | 5 | 2 − φ | 0.381966011 |
| 2 | −16 + 10φ | 0.180339887 | 6 | −27 + 17φ | 0.506577809 |
| 3 | 31 − 19φ | 0.257354214 | 7 | 20 − 12φ | 0.583592135 |
| 4 | −45 + 28φ | 0.304951685 | 8 | −9 + 6φ | 0.708203932 |

**Twenty-four sites.** §30.7c measured the pair rule on five; this is the
three nearest distinct sites of each of those eight flips, in the standard
sector, solved both sides. Every one of the 24 arrows cleanly, and:

- a **thin hexagon** holds {T,t,t} or {T,t′,t′}, a **thick** one {T,T,t} or
  {T′,T′,t}, and the octagon {T,T,t} or {T,T,T} — **no third reading
  anywhere**, now over 24 sites rather than 5;
- every site flips: the two sides never agree;
- **Penrose → general happens at flip 1 and nowhere later.** Its three nearest
  sites all read four levels and zero ambiguous before, five levels and ~450
  ambiguous after; from flip 2 on, both sides are general. Which is the §30.7b
  story again from the other end: the class grows, the fifth level comes
  inside the patch, and it never leaves.

### 30.21a Entries 7 and 8

Both of those are in the catalog now.

**Entry 7 — flip 8, 3.9 out, class −9 + 6φ = 0.708204.** The nearest K-gon of
the eighth singularity in this sector sits closer to the origin than the
first's did (5.55) or the third's (13.44). Near sites are not rarer at a large
class; they are surrounded by more that are already general — 525 of 716 tiles
ambiguous BEFORE the flip. A thin hexagon, T t t → T t′ t′: the same pair as
entries 1, 3 and 6, four flips later and at a quarter of the distance.

**Entry 8 — flip 7, 8.2 out, class 20 − 12φ = 0.583592.** t′ t′ T before and
T t t after, which is entry 6's direction at another class and another
distance. Two of them is the point: the direction is not a property of the ray
or of how far along it you are, but of which of the pair the hexagon is in when
you arrive. Its ambiguity goes DOWN across the flip, 566/745 → 544/744, which
none of the forward ones do.

The page builds all eight in 1.7 s.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.22 Can the four always tile it? (Jake, 2026-12-22) — MEASURED

> So far can you always tile with KP and penrose? Do you need to step through
> to do it or do you have an algorythm. can you go from class 0 to 1/2. How
> would you plan that?

### 30.22a Yes — whenever the patch can see what class it is in

64 solves: the first eight flips, the four nearest distinct sites of each, both
sides. **64 SAT, 0 UNSAT**, 60 of them on a five-level window.

Every failure ever recorded here has been a FOUR-level patch, and the generic
ray shows the rule cleanly, crossing by crossing:

| crossing | class | before | after |
|---|---|---|---|
| 1 | 0.019743 | 4 levels → SAT | 4 levels → **UNSAT** |
| 2 | 0.030977 | 4 → SAT | 4 → **UNSAT** |
| 3 | 0.034423 | 4 → **UNSAT** | 4 → **UNSAT** |
| 4 | 0.036965 | 4 → **UNSAT** | 5 → SAT |
| 5 | 0.041981 | 5 → SAT | 5 → SAT |
| 6 | 0.063695 | 4 → **UNSAT** | 5 → SAT |

So: **five levels ⇒ always satisfiable** (65 for 65). **Four levels ⇒
sometimes** — satisfiable while the patch is still combinatorially Penrose,
unsatisfiable once it has left the class but cannot see that it has, because
with four levels every tile is forced as though the class were 0 and there is
no freedom left to be consistent with. The cure is never a new tile; it is a
bigger patch (§30.7b: r = 6 UNSAT, r = 8 SAT, same site).

### 30.22b It is a search, but a small one

Arc consistency does nearly all of it: of those 64 patches, 39 had any tile
left free afterwards and the most ever free was **21 of ~740**. But **18 of
them had to backtrack** — undo a choice and take the other. So "propagate,
then pick anything" is NOT an algorithm for this; it is a search that almost
never has to look.

### 30.22c Class 0 → 1/2: five singularities, and no need to walk them

Class ½ is t = 0.5/√5 = 0.223607 along the symmetric ray from the sun, with
five singularities before it:

| | t | class |
|---|---|---|
| 1 | 0.0249 | 13 − 8φ |
| 2 | 0.0807 | −16 + 10φ |
| 3 | 0.1151 | 31 − 19φ |
| 4 | 0.1364 | −45 + 28φ |
| 5 | 0.1708 | 2 − φ |

**And the walk is not needed to get there.** Stepping it in forty solves, each
seeded with the last (866 ms), lands on *exactly* what one solve of the end γ
gives (37 ms): **743 tiles agreeing, 0 differing**, the same 354 KP rhombs, the
same 4 tiles left free. The arrowing is a function of γ.

So the plan, if the question is *how to get a class-½ tiling*: set γ and solve.
One call.

If the question is *how to watch the journey* — which is what the catalog is
for — the plan is different, and the symmetric ray is the wrong vehicle: it
flips 123 K-gons at once (§30.9c). A generic direction cuts that to 6–8, at the
cost of landing on tiny classes whose patches cannot see five levels, which is
§30.22a's trap. A practical route to ½ one flip at a time would want a
direction chosen so that each crossing is a single K-gon in the patch AND the
class is already big enough to open the fifth level — the two pull against each
other, and finding directions that satisfy both is the next measurement.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.23 How far out the fifth level is, and whether five levels always tile (Jake, 2026-12-22) — MEASURED

> You're level 5 concerns worries me. With a patch r 20 I see a level 5 at
> .056, a big jump around .180. Make sure you can tile level 5. 1/2 is full of
> them. (symmetric patch of 20, you can perhaps make a smaller circle with the
> center askew.

### 30.23a The distance is a staircase, and the steps are the singular classes

Measured: the nearest fifth-level vertex to the ORIGIN, by class.

| class | nearest 5th level |
|---|---|
| 13 − 8φ = 0.0557281 | **47.0** |
| 0.0560 … 0.1000 | **17.9** |
| −16 + 10φ = 0.1803399 … 0.2500 | **6.9** |
| 0.3820 … 0.5000 | **2.6** |

Not smooth in the class — a staircase, and each tread is **φ²** below the one
before (47.0 / 17.9 = 2.63, 17.9 / 6.9 = 2.59, 6.9 / 2.6 = 2.65; φ² = 2.618).
Jake's *"big jump around .180"* is the step at −16 + 10φ exactly, which is
flip 2's own class.

And the risers sit ON the singular classes: at 13 − 8φ exactly the fifth level
is 47 out, where a thousandth either side of it the figure is 17.9. §30.5f's
"17.94 at class 0.058" and this section's "47.0 at class 0.055728" are both
right; they are two treads of the same staircase, and the class between them
is where it steps.

So a radius-20 patch at the origin sees five levels from about class 0.056
up — which is what Jake sees — but NOT at 13 − 8φ itself, where it sees four.

### 30.23b Five levels always tiled. Four is the whole of the trouble

The same γ (class 13 − 8φ), the same radius 10, the patch walked outward:

| center | tiles | levels | |
|---|---|---|---|
| 0 | 743 | 4 | SAT — 0 ambiguous, it is still Penrose here |
| 20 | 715 | 4 | SAT — still Penrose |
| 30, 40, 44, 47, 50, 55, 60 | ~720 | 4 | **UNSAT** — off the class and blind to it |
| 47, radius 14 | 1279 | **5** | SAT, 113 KP |
| 47, radius 20 | 2426 | 5 | SAT, 183 KP |
| 47, radius 25 | 3660 | 5 | SAT, 245 KP |
| 0, radius 50 | **13 425** | 5 | SAT, 902 KP |

Moving the center does nothing by itself: *"a smaller circle with the center
askew"* only helps when the circle is actually wide enough to hold a
fifth-level vertex, which at this class takes radius 14 even sitting right on
top of one. What fixes it is the window, never the place.

### 30.23c Class ½ is full of them, and it tiles

A radius-20 patch at the origin, swept up the ray:

| class | tiles | levels | ambiguous | KP rhombs | free | ms |
|---|---|---|---|---|---|---|
| 0.0557 | 2429 | 4 | 0 | 0 | 0 | 67 |
| 0.1000 | 2425 | 5 | 1429 | 474 | 4 | 112 |
| 0.1803 | 2421 | 5 | 1461 | 524 | 8 | 108 |
| 0.2500 | 2419 | 5 | 1615 | 846 | 8 | 220 |
| 0.3000 | 2415 | 5 | 1701 | 980 | 8 | 250 |
| 0.3820 | 2417 | 5 | 1736 | 1056 | 14 | 209 |
| 0.4500 | 2415 | 5 | 1806 | 1202 | 16 | 177 |
| **0.5000** | 2411 | 5 | 1827 | **1216** | 16 | 176 |

Every one SAT. At class ½ **half the patch is KP rhombs** — 1216 of 2411 —
and the solve still comes back in 176 ms with sixteen tiles left free. The
worry was the right one to have; the answer is that the four tiles hold.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.24 KP, beside off Penrose (Jake, 2026-12-22) — BUILT

> Oh yes. Off penrose. Put a switch in next to it for KP. (We will move in the
> KP varients of the dressings later)

`offPenrose` draws the **amalgam** — a tile with no extreme corner gets both
readings at half strength, which is honest and is a blur. Measured over a
radius-10 patch at the origin: at class ¼, 506 of 739 tiles are drawn twice;
at class ½, 540 of 741. Jake's own word for it, from 2026-12-17: *"Off penrose
constructs the missing tile by creating an amalgam of the tile and it's
reflection. Here is a better solution."*

`kp`, beside it, is the better solution wired in. It runs the arrow CSP over
the patch in view — `solvePatch`, the KP page's own solver, now split out of
`solveArrows` so the view can hand it the rhombs it already has — and draws
what it decides.

**What it settles today**: the arrows. A solved tile is drawn once at full
strength, whichever kind it is, and a KP rhomb's word — which mixes two
readings edge by edge and cannot be asked for as a single `extAt` — can be
drawn at all for the first time outside the catalog. Measured at class ½ on a
600px canvas: the amalgam fills 5124 arrows at alphas {0.5, 1}; KP fills
**2964, all at alpha 1**. On the class, nothing changes: 2940 either way.

**What it leaves**: a KP-read tile's FACE dressings keep the amalgam until the
KP variants land, as asked. Drawing one of its two readings solid would be a
lie and drawing neither would be a hole.

**The cost**: one solve per γ and patch, cached beside the rhombs — 32 ms over
740 tiles. A cached redraw is 5.4 ms, the same as without it; a γ move with
KP on is 34 ms against 10 off, which is a dial drag at about 29 fps. Worth
watching if the patch grows: at radius 20 the solve is 176 ms.

**And it knows when it cannot help**: four levels means every tile is forced
and there is nothing to decide; an unsatisfiable patch is the four-level trap
of §30.23. In both cases the solve returns nothing and the amalgam stands.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.25 The faces wear the KP cut (Jake, 2026-12-23) — BUILT

> The control page Penrose faces need to define their kp faces. We have one
> for pentaplex and arc as well as arrow dots on rhomb faces.

§30.24 settled the arrows and left the faces on the amalgam. These are the
faces. A KP rhomb's figure is the **quadrant cut** — the rhomb cut on both
diagonals with two opposite quarters taken from the other reading, the
construction itself (§30.13) — and every dressing placed by an extreme corner
can wear it: draw the quarter's own reading, clipped to the quarter.

- **pentaplex** — the pieces come per quarter now, each carrying its quarter
  as a clip. They are no longer whole pentagons, so they are keyed by tile AND
  quarter and nothing deduplicates them against a neighbor's; the overlay/inlay
  distinction gives way to the quarter, which is what the piece is a piece of.
- **curves** — the sectors drawn a quarter at a time. `drawCurveReading` is
  the single-reading painter, lifted out so the amalgam path and the cut path
  cannot drift.
- **arrow dots** — §30.20's own rule, which was designed for exactly this: the
  two doubles always share a corner, and a KP rhomb's point OUT of it where a
  Penrose rhomb's point in. Filled where they converge, **hollow** where they
  diverge.

The test of all three is the ALPHA. The amalgam is the only thing in the view
that draws at half strength, so measured at class ½ over a 600px canvas:

| dressing | KP off | KP on |
|---|---|---|
| curves | alphas {0.5, 1}, 741 clips | alphas **{1}**, 2165 clips |
| pentaplex | alphas {0.5, 1}, 741 clips | alphas **{1}**, 8245 clips |
| arrow dots | alphas {0.5, 1}, 1281 filled | alphas **{1}**, 385 filled, 356 hollow |

356 hollow dots is 356 KP rhombs, which is what the solver reads in that
patch. Nothing in the picture is guessed at any more.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.26 The window belongs to the class, not the patch (Jake, 2026-12-23) — BUILT, and it corrects §30.22a

> It is interesting the relationship between KP and Off-penrose amalgam. I
> have them both set. I am seeing the amalgam replaced by the KP. In other
> cases (nearer to 0) I am seeing a lot of off-penrose amalgam. I am thinking
> that those should be classified as penrose, since they are no KP. Does that
> make sense. should the 'off-penrose' distinction be refined. Do we have a
> better way now?

Measured first, and what Jake saw is real: with both switches on, the amalgam
cleared at classes 0.01–0.0557 and 0.25–0.5 and **did not clear at all**
between 0.08 and 0.18 — 1804 half-strength fills, the same with `kp` on as
off.

### 30.26a Two definitions of "how many levels"

The VIEW takes the index window from the CLASS. `indexRange()` for n = 5 does
not measure anything: Σγ an integer means four levels, otherwise **five**,
because off the class the index takes five values *somewhere in the plane*.

The SOLVER measured it from the patch. Between classes 0.08 and 0.18 the
fifth level is 17.9 units out (§30.23a) and a radius-10 patch reaches about
15, so the solver saw four levels, forced every tile as though the class were
0, found two forced neighbors disagreeing, and gave up — returning nothing,
so the amalgam stood.

De Bruijn's rule is about the plane: a tile's extreme corner is where the
index is extreme *in the tiling*, not in the window you happen to be looking
through. The view was right and the solver was wrong. `solvePatch` takes a
`window` now and the view passes its own.

Measured, the same three patches, before and after:

| class | patch | measured window | with the class's |
|---|---|---|---|
| 0.100 | r 10 at the origin | **UNSAT** | SAT, 162 KP |
| 0.150 | r 10 at the origin | **UNSAT** | SAT, 162 KP |
| 0.0557 | r 10, 47 units out | **UNSAT** | SAT, 78 KP |
| 0.500 | r 10 at the origin | SAT, 356 KP | SAT, 356 KP |

And in the view, the amalgam is now gone at every class from 0.01 to 0.5, at
both patch sizes — zero half-strength fills with `kp` on.

### 30.26b What this corrects

**§30.22a said "five levels ⇒ always satisfiable, four levels ⇒ sometimes".**
That is still true as stated — but the four-level cases were never a fact
about the tiles. They were a fact about *measuring the window from the patch*.
Given the class's window, every patch that failed now solves, and I have not
been able to produce an unsatisfiable one at all. The "four-level trap" was my
own instrument, not the tiling's.

§30.23b's table of UNSATs at centers 30 to 60 is the same artifact, and
§30.7b's "radius 6 has no arrowing" likewise. The catalog still measures the
patch's own window on purpose — what a patch REALIZES is a real thing to
report, and it is what makes entry 3's before-side read as Penrose — but it
is a measurement, not the rule.

### 30.26c Does the distinction want refining?

Jake's instinct — *"those should be classified as penrose, since they are no
KP"* — is right about the tiles and understated about the cause. Those tiles
were not Penrose and not KP: nothing had been decided about them at all,
because the solver had abandoned the whole patch. Now that it does not, class
0.1 over a radius-10 patch comes back with **162 KP rhombs** and the rest
Penrose, every one of them solid.

So there are three states, and only the first two have ever been seen:

1. **on the class** — four levels, every tile forced, no KP rhomb possible;
2. **off it** — five levels, the solver decides, some tiles are KP;
3. **undecidable** — the amalgam, which is now a fallback that has not fired
   since the window was fixed.

Which means `off Penrose` and `KP` could fold into one switch, with the
amalgam kept only as the thing that appears if state 3 ever happens. They are
left as two for now because seeing the amalgam replaced is how a reader learns
what the KP rhombs are doing.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.27 There is one correct answer (Jake, 2026-12-23) — MEASURED

> Confusing. Our goal is to classify every tile in every class within reason
> as a KP tile or a Penrose. There is only one correct answer, or our
> hypothesis is wrong.

Right, and that is a testable claim, not a hope. A solver that finds *an*
arrowing proves nothing about classification; what matters is whether any
tile could have gone the other way. So: take the solved patch, and for every
tile pin each of the other three readings in turn and re-solve the whole
thing. If it still arrows, that tile was never determined.

| class | r | tiles | KP | tiles that could be anything else |
|---|---|---|---|---|
| 0.0557 | 6 | 333 | 0 | **0** |
| 0.08 | 6 | 333 | 82 | **0** |
| 0.10 | 6 | 333 | 82 | **0** |
| 0.18 | 6 | 333 | 82 | **0** |
| 0.25 | 6 | 333 | 124 | 2 |
| 0.30 | 6 | 333 | 124 | 2 |
| 0.45 | 6 | 333 | 162 | 2 |
| 0.50 | 6 | 333 | 162 | 2 |
| 0.50 | 8 | 502 | 248 | **0** |
| 0.50 | 10 | 741 | 356 | **0** |

The only loose tiles anywhere are two at radius 6, both **7.76 units out** —
in the corners of the square, past its nominal radius, with their neighbors
outside the patch. They are gone at radius 8 and at radius 10. The freedom is
the patch's edge, not the tiling's.

**So the hypothesis stands: every tile is a Penrose rhomb or a KP rhomb, it
is determined which, and the solver finds the one answer.** Not "a consistent
assignment" — *the* assignment.

Two things worth keeping in view:

- The uniqueness is relative to the class's index window (§30.26). Measured
  from the patch instead, the question does not even get asked, because small
  patches force everything and contradict themselves.
- The KP share climbs with the class and in steps: 0 of 333 at 0.0557, 82 at
  0.08–0.18, 124 at 0.25–0.30, 162 at 0.45–0.50 — 0%, 25%, 37%, 49%. Half the
  plane at class ½, and the risers look like §30.23a's staircase again.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>

## 30.28 KP subtype (Jake, 2026-12-23) — BUILT

> Good riddance, but KP tiles are a WIP and may have several candidates. Leave
> the amalgam as a candidate, a subtype. call it prototype sub-type. The
> quadrant cut (aka crosscut) is another subtype. I would like to see crosscut
> sub-types for each of these. In general, these subtype can be put in a
> dropdown in the dressings fold under KP subtype. You mentioned next-gen,
> kites, ammann and stars. rendering of line and face colors will follow the
> dressing they are in.

Three things, and the third is the one that mattered.

**The name.** The quadrant cut is the **crosscut** from here on — §30.25's
"quadrant cut" survives in the prose as a gloss, nothing more.

**The dropdown.** `tileStyle.kpSubtype`, beside the `KP` switch in the
`off Penrose` row, `crosscut` by default:

- **crosscut** — the construction (§30.13): the rhomb cut on both diagonals,
  two opposite quarters taken from the other reading, each quarter's figure
  clipped to its quarter.
- **prototype** — the amalgam, both readings at half strength, which is what
  there was before there was a decision to draw. Kept as a *candidate*, not as
  a fallback: the KP rhombs are a work in progress and the crosscut is one
  guess at their figure, not the last one.

Only KP rhombs are affected. A tile the solver reads as Penrose has one
reading and wears it either way, so the dropdown never touches the 51% of the
patch that is ordinary Penrose at class ½.

**Every index-placed dressing, not just three.** §30.25 cut pentaplex, curves
and the arrow dots by hand, each reaching into `kpExts()` on its own. That left
next-gen, kites and ammann on the amalgam, and — worse — meant a sixth dressing
would need a seventh hand-wiring. The five figures placed by an extreme corner
now go through one helper:

```ts
eachReading(tc, rhomb, sv, lo, levels, (extAt) => /* the figure, one reading */);
```

`dressings()` answers with one reading, or two at half strength, or four
quarters, and `eachReading` applies the alpha and the quadrant clip. `kpExts()`
is gone; nothing reaches past the subtype any more. Measured at class ½ over a
600px canvas, watching the alpha (only the amalgam draws at half strength) and
the clips (only the crosscut cuts quarters):

| dressing | crosscut | prototype |
|---|---|---|
| pentaplex | alphas {1}, 4493 clips | alphas {0.5, 1}, 741 clips |
| curves | alphas {1}, 2165 clips | alphas {0.5, 1}, 741 clips |
| next-gen | alphas {1}, 2165 clips | alphas {0.5, 1}, 741 clips |
| kites | alphas {1}, 2165 clips | alphas {0.5, 1}, 741 clips |
| ammann | alphas {1}, 2165 clips | alphas {0.5, 1}, 741 clips |

741 clips is one per tile — the tile's own clip, with no quarters in it.

Two things the subtype does **not** govern, and should not:

- **the arrows** and the **AR dots**. Those are the decision itself, not a
  figure for it: a KP rhomb's word is its doubles pointing out of the shared
  corner (§30.13), and the dot is filled where they converge and hollow where
  they diverge (§30.20). There is no second candidate to offer.
- **stars** (`drawGroupStars`) returns early unless the class is Penrose, so
  it never sees a KP rhomb and has no variant to define. It is on the list
  Jake named; this is why it is not in the table.

<!-- plantoc:back -->
<sub>[&uarr; contents](#contents)</sub>
