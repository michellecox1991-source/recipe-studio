# AGENT.md — Recipe Studio

## What this is
A dependency-free static web app for browsing recipes, planning meals on chosen dates, and auto-building a shopping list. No build step, no backend, no framework — plain HTML/CSS/JS.

## Files
- `index.html` — page shell (`.wrap`, `#tabs`, `#app`, `#cook`, script tag).
- `app.js` — all behaviour (~320 lines, heavily condensed style).
- `styles.css` — all styles, layered theme overrides on CSS custom properties.
- `recipes.json` — 57 recipes. Fields per recipe: `id, title, tab, sub, cats[], tags[], diet[], slots[]?, uses[]?, base, active, total, kcal, pr, emoji?, hack[], ing[], st[]`. Ingredient: `{n,a,u,s,g,e?,t?,sn?}`. Step: `[group, text, minutes?]`; `{ingId}` placeholders in text are filled by `fill()`.
- `ingredients.json` — optional ingredient catalogue (260 entries: `id, ingredientName, aliases, category, storeDepartment, defaultUnit, pantryItem, shelfLifeDays`).

## Run / verify
- Must be served over HTTP (`fetch` of JSON): `python3 -m http.server` in this folder → http://localhost:8000. `file://` shows an error message by design.
- No test suite, no lint config. Verify by opening the app and clicking through: home gallery + filters, recipe page, cook mode (`#cook`), calendar, shopping list.

## Architecture notes (read before editing)
- **Render pipeline:** `render` is reassigned twice (`render0` chain). Final `render` draws the recipe page; `draw()` routes `S.view` ∈ `home | shop | cal | recipe`. Global state `S`, `plan`, `shop`, `phm` persisted in `localStorage` (`rs-plan`, `rs-shop`, `rs-theme`, `rsph:*`).
- **Events:** delegated `click`/`change`/`input` listeners on `document`, driven by `data-*` attributes (`data-act`, `data-open`, `data-nav`, `data-f`, `data-ps`, …). Add new interactions the same way — no per-element listeners.
- **Scaling engine:** `amt(i, n, base)` rounds to cooking-friendly amounts; `s:"s"` ingredients (seasonings) scale gentler. Shopping list canonicalises names via `canon()` + `AL` alias table and folds units (PCW/TBG/TBM/TSG tables).
- **Categories vs meal types are distinct:** `CATS` (what a recipe is), `MT`/`SLOTS`/`slotsOf()` (where the planner offers it). Don't merge them.
- **Styling:** single coherent theme ("Editorial Culinary Workspace", see `DESIGN.md` — user-pinned from a supplied reference file): parchment/espresso tokens, terracotta + sage accents, Fraunces display + Plus Jakarta Sans UI, pill controls, soft-shadowed cards. Both `prefers-color-scheme` and manual `data-theme` supported; dark tokens are defined in both places and must stay in sync.
- **Modal** `#md`, cook mode `#cook`, and toast-free inline messages already exist — reuse them.

## Conventions
- Ultra-compact JS (single-letter helpers, minimal whitespace). Match density in nearby code, but prefer clarity for new features.
- Escape user-derived strings with `esc()` when injecting HTML.
- Keep everything in the existing files; no new files without reason, no dependencies.
- PROJECT_SUMMARY.md has full history, data contracts, and future-feature notes (Smart Pantry, Store Mapping) — consult it before touching data shapes.
