# DESIGN.md — Editorial Culinary Workspace

User-pinned direction (replaced "The Pantry Index" on 2026-12-14; guideline reference: `recipe_studio_editorial_culinary_workspace.html`). Warm parchment surfaces, espresso ink, terracotta + sage accents; an editorial kitchen workspace, not a catalog.

## Tokens
- Light: `--bg:#faf8f5` parchment · `--card:#fff` · `--subtle:#f2ede4` · `--ink:#1f1c18` · `--ink2:#5c554b` · `--mut:#8c8377` · `--acc:#c4552d` terracotta (+hover `#a8431f`, +soft `#fdf1ec`) · `--sage:#2e5a4c` (+soft `#eaf2ef`) · `--line:#e6dfD3` / `--line2:#d1c7b7`
- Dark: `--bg:#1c1915` · `--card:#262019` · `--subtle:#2e2720` · `--ink:#f0eae0` · `--acc:#e0703f` · `--sage:#7fa893` · borders `#3d352c`/`#4a4036`. Both `prefers-color-scheme` and `data-theme` blocks must stay in sync.
- Type: `--serif` Fraunces (headings, step text, `.brand`, `.cat`) · `--sans` Plus Jakarta Sans (all UI). `tabular-nums` on figures.

## Rules
- Sticky glass header (`.hd`, backdrop blur). Nav `.nv` is a segmented pill control — active tab = white pill with small shadow. Brand carries a terracotta "Kitchen Edition" `.btag` pill.
- Buttons are pills: `.go` terracotta with colored shadow + 1px hover lift; `.alt` bordered secondary. `.sm` sizes down.
- Cards `.rc`/`.card`: white, 1px `--line` border, `radius 20px`, `--sh` shadow; hover lifts 4px to `--sh2`. Category `.tg` = sage soft pill.
- Filter chips `.cc` are pills; active = ink-filled. `.fb` is a white rounded bar.
- Callouts (`.hk li`, `.note`) use the reference's sage/terracotta 4px left spine on `--subtle` — pinned aesthetic, intentional.
- `.meta` strip and `.por` serving scaler are segmented controls (subtle bg, pill); `.pb` active = terracotta.
- Step numbers `.sl` = large Fraunces terracotta figures; `.tm` timer chips = soft terracotta.
- Shopping `.si` rows are soft cards; custom checkboxes fill sage with a drawn checkmark (no accent-color).
- Calendar `.dy`: subtle borders, selected = terracotta, today = sage outline.
- Cook mode `#cook`: parchment ground, large Fraunces steps, sage group labels, ingredient callouts in soft terracotta.
- Modal: white, radius 20, `--shm`, blurred backdrop.
- Emoji only as dish thumbnails (`.tl .em`) — content placeholders, never chrome.
- Motion: `160ms`/`260ms` cubic-bezier(.2,0,0,1); hover lifts; reduced-motion kills all.
- Print: header/nav/dock hidden, card unbordered.
