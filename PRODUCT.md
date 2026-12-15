# PRODUCT.md — Recipe Studio

## What it is
A dependency-free static web app for browsing a personal recipe library, planning meals on chosen dates, and auto-generating a shopping list. Plain HTML/CSS/JS, no backend; all state in `localStorage`. Single-user, personal tool — runs locally or on GitHub Pages.

## Who uses it and where
One home cook (the repo owner). Used in the kitchen on a phone or laptop: browsing what to cook, planning the week's dinners, ticking off a shopping list at the supermarket, and following steps while cooking (cook mode keeps the screen awake, big text, step timers).

## What it must prove
- 57 recipes are browsable and findable (categories, meal type, dietary/tag/calorie/text/ingredient filters).
- Portions rescale correctly (2–10 people) with cooking-friendly rounding.
- Meal planning → shopping list works end-to-end (dedupe, unit folding, "have it", manual items, copy as text).
- Cook mode is readable at arm's length with wet hands.

## Constraints / facts that must stay true
- No build step, no dependencies, no framework. Files: `index.html`, `styles.css`, `app.js`, `recipes.json`, `ingredients.json`.
- Categories (`CATS`) ≠ meal types (`MT`/`SLOTS`) — distinct concepts kept visibly apart.
- Recipes are factual data; no invented claims. Photo upload stays local (localStorage).
- Dark + light themes; system preference respected until user picks.
- Print stylesheet for the recipe card.
- Must be served over HTTP; `file://` shows a friendly error.

## Brand commitments
- Name: "Recipe Studio". No logo assets. Recipe photos are user-supplied; emoji fallbacks are content, not chrome.
