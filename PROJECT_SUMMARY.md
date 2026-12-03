# Recipe Studio: project summary and handoff

Use this file to pick the work up again later, whether with Claude or on your own. Last updated 2 Dec 2026.

## What it is

A small static web app for browsing recipes, planning meals on chosen dates and generating a shopping list. No build step, no backend, no dependencies. It started as a recipe viewer with 8 recipes, a cook mode and photo upload, has been extended in three rounds and, in round 4, split from one HTML file into four files.

- Live artifact: https://claude.ai/artifact/K5MisJnF2AzT8cSHp5hRLY (this is the **pre-split single-file version**; a hosted artifact is one HTML file, so it does not pick up the split and would need to be republished as a single file if you want it kept in step)
- Repo files: `index.html`, `styles.css`, `app.js`, `recipes.json`, `ingredients.json` (new in round 7), `README.md`, `PROJECT_SUMMARY.md`
- **Running it:** recipes and the ingredient catalogue are loaded with `fetch("recipes.json")` and `fetch("ingredients.json")`, so the app must be served over HTTP (for example `python3 -m http.server` in the project folder, then open http://localhost:8000). Double-clicking `index.html` (a `file://` address) no longer works; the page then shows a short message saying so.

## What has been done

**Round 1: product enhancement**
- Light/Dark theme toggle (saved, follows the system until chosen).
- Homepage with a popular-dishes collage, category buttons and a recipe gallery with Quick view.
- Filters that combine: recipe name, ingredients (comma separated), category, calories per person.
- Recipe page with "Change recipe image" and a preview before saving.
- Meal Calendar: pick only the dates you want, assign recipe, meal type and number of people (1 to 12).
- Shopping List built from the calendar: scaled to servings, duplicates combined, tap an ingredient to see which recipes use it, "Have it", manual items, editable quantities.

**Round 2: ingredient standardisation and shopping list grouping**
- "Garlic" is "garlic cloves" everywhere (a whole head is 10 cloves). "Yellow onions" are "brown onions".
- The shopping list merges duplicates by canonical name and is grouped by supermarket category (12 categories, requested order, blank line between categories). "Copy as text" exports it.

**Round 9: meal planning and information architecture review ("Prompt 3AA v2")**
- **Review result in one line:** the structure you described was already in place from round 6 (the ten categories in the requested order, meal types kept apart from categories, the planner rules, delete / Clear Day / Clear Week, Clear Shopping List) and round 8 filled it with recipes. **No migration was needed.** This round reviewed it at 57 recipes, found the places where finding a recipe had become hard, and fixed the low-risk ones. Recipes, ingredient quantities, the shopping-list logic and the visual design were not touched; `styles.css` and `index.html` are unchanged.
- **1. Changes implemented** (all in `app.js`; no data changes)
  - **Counts on the category chips and the Category dropdown** (for example "Soups (6)", "Main Courses (23)"). Counts are for the whole library and do not change with other filters.
  - **A "Meal type" filter on the home page** (Any, Breakfast, Lunch, Dinner, Snack, Dessert, with counts). It is separate from Category, uses the same rule as the planner (`slotsOf`), and combines with every other filter (for example Dinner + Pasta & Noodles gives 5). "Clear filters" resets it. Foundations and Bread & Dough have no meal type, so they only appear under Category.
  - **Foundations now sort after the meals** in the gallery (12 building blocks at the end), so they no longer sit among the dinners. They are still included in "all recipes", still found by search, and still shown when the Foundations category is chosen.
  - **Planner recipe list fixed.** Every pasta dish is also in Main Courses, so the old list put them all under "Main Courses" and the "Pasta & Noodles" group never appeared. Each recipe is now grouped under its own first category that belongs to the chosen meal type, and each group is A to Z. Dinner now shows Main Courses, Pasta & Noodles and Starters (27 options); Lunch shows Soups, Salads & Bowls and Sandwiches (17).
  - **The planner label "Meal" became "Meal type"**, and every recipe page has one new line under the title: "Category: Sandwiches · Meal type (planner): Lunch" (or "Not planned directly; it is used as part of other meals" for a building block). This keeps the two ideas visibly apart.
  - **Already present, re-tested with 57 recipes and left alone:** delete one planned meal (🗑), Clear Day, Clear Week (confirmation, Monday to Sunday), and Clear Shopping List (confirmation; it also clears the meal plan, because the list is built from the plan; round 6 assumption 1 still stands).
- **Category versus meal type, as the data works now:** a **category** is what a recipe is (`cats` in `recipes.json`, for example Sandwiches). A **meal type** is where the planner offers it (Breakfast, Lunch, Dinner, Snack, Dessert), worked out by `slotsOf(r)` from the `SLOTS` table (which categories feed which meal type) plus an optional `slots` list on a recipe. Nothing stores a meal type on a recipe unless it needs an exception. Current meal types: Breakfast 3, Lunch 17, Dinner 27, Snack 1 (Garlic-rubbed baguette toasts, through `slots`), Dessert 4.
- **Planner rules checked against your list:** Breakfast shows Breakfast recipes only. Lunch shows soups, salads and bowls, and sandwiches. Dinner shows main courses, pasta and noodles, and starters. Snack shows snack recipes only. Dessert shows desserts only. A sandwich cannot be added as Dinner (refused). The mix is deliberate in a few places: recipes in two categories appear in both meal types (for example the Mexican chicken bowl is a main course and a bowl, so it can be Lunch or Dinner).
- **Validated** (before and after, side by side, on all 57 recipes): the 260-line shopping list, copy-as-text, all 57 recipe pages (apart from the new line), all 57 Quick views are identical; counts match the data; each meal type filter returns the right recipes; Foundations sort last; the planner dropdown has no duplicates and is A to Z; add, refused add, delete, Clear Day, Clear Week (including Cancel, and the next Monday being left alone) and Clear Shopping List (including Cancel) all work; no runtime errors.
- **Where discovery gets hard as the library grows (review findings):**
  1. **Main Courses is the large category** (23 of 57) and has no sub-structure. The "Also tagged" filter only offers Quick Meals, Healthy, Meat and Seafood.
  2. **The gallery draws every card at once** (57 now). Fine to about 100; after that it needs paging or "show more".
  3. **The planner dropdown is a long list** (27 for Dinner). Grouping and A to Z help; a search box in the planner would be the next step.
  4. **Ingredient search ignores aliases** (searching "yellow onion" finds nothing; recipes say "brown onion").
  5. **Foundations live in the same gallery as meals.** Sorting them last helps; a separate "Building blocks" section would be cleaner at 30+.
  6. **Meal type "light meals" and Snack are thin:** only one recipe has a `slots` exception.
- **2. Recommendations not implemented** (each is a separate, small decision for you):
  - Add main-ingredient tags (Chicken, Beef, Fish, Vegetarian, Pasta, and so on) to `tags` so Main Courses can be narrowed; the "Also tagged" dropdown already reads `TAGS`.
  - Add a planner search box and a "recently planned" shortcut.
  - Add a sort control (name, time, calories, protein) and a "show more" button once the library passes about 100.
  - Make ingredient search use the aliases (`AL` / catalogue `aliases`).
  - Choose Lunch light meals and Snacks on purpose by adding `"slots":["Lunch"]` or `["Snack"]` to individual recipes (candidates: small starters such as the scallops for Lunch; baked or toasted bread items for Snack). Not done because it means editing recipe data.
  - Show Foundations as their own "Building blocks" row on the home page.
  - The Breakfast rule: Brussels sprout salad and Cuckoo’s nest bowl are Breakfast **and** Salads & Bowls (round 6 decision), so they can also be planned for Lunch. If Breakfast recipes must appear only under Breakfast, remove Salads & Bowls from those two recipes.
- **3. Architecture improvements:** one definition each for categories (`CATS`), meal types (`MT`), and the rule linking them (`SLOTS` + `slots`); small helpers `catN`, `isFound`, `typeLine` hold the new counts, ordering and recipe-page line, so no rule is written twice. A new category or meal type is a one-line change plus the `SLOTS` entry. Every filter (category, meal type, tag, diet, calories, text) goes through the same `gal()` function.
- **4. Future Smart Pantry readiness** (architecture only; nothing built): `ingredients.json` already has `pantryItem`, `storeDepartment`, `shelfLifeDays` and `defaultUnit` for all 260 ingredients (136 are `pantryItem: true`, 5 have no shelf life, 34 distinct categories). Review and recommendations:
  1. **Keep the current names** (`storeDepartment`, `shelfLifeDays`). They are more precise than `department` and `shelfLife` and nothing reads the shorter names.
  2. **`pantryItem` is a good first flag** (it separates cupboard staples from items bought for a recipe). Before building a pantry, decide whether a staple means "always assume I have it" or "track how much I have"; a three-value field (staple, tracked, none) may be better than true/false. Do not change it until then.
  3. **Move the conversion tables into the catalogue** when the pantry needs them: `PCW`, `TBG`, `TSG` and `TBM` in `app.js` would become per-ingredient fields (grams per piece, grams per tablespoon, grams per teaspoon, millilitres per tablespoon), with `defaultUnit` as the unit a pantry quantity is kept in. This is the one change a pantry really needs, because quantities from recipes in tsp, tbsp, g and pieces must be comparable.
  4. **Add a `storage` field** (cupboard, fridge, freezer) so `shelfLifeDays` can be shown correctly and expiry hints make sense.
  5. **Make `category` a fixed list** (there are 34 free-text values today); the pantry and price features will want to group on it.
  6. **Make the catalogue the single home of aliases** (today `AL` in `app.js` applies them and the catalogue repeats them; `auditCatalogue()` keeps them equal).
  7. **Pantry data belongs in the browser, not the catalogue:** a new `localStorage` key keyed by catalogue `id` (round 7 proposed `rs-pantry`), so recipes and the catalogue stay read-only.
- **5. Future Store Mapping readiness:** `storeDepartment` is already one of the ten fixed departments (`DEPTS`), and `groupByDept()` already groups any list in that order. For store mapping: add a `stores.json` listing each store's department order (so shopping mode follows that store's aisles), optional per-ingredient aisle overrides keyed by catalogue `id`, and products with pack size and unit keyed by `id` (see "Future extension contracts" in round 7). The catalogue should stay store-neutral. Household has no entries yet and no recipe needs one; add them when manual items are mapped. Departments Fish & Seafood (5) and Frozen (3) are small; keep them separate, since stores lay them out differently.
- **Assumptions and gaps to confirm:** (1) The Meal type dropdown on the home page lists Snack and Dessert even though Snack has one recipe. (2) The recipe-page line appears on every recipe, including the original 18. (3) Counts are whole-library counts, not "matching the current filters". (4) Foundations still appear in "all recipes", only sorted last; hiding them from that view was considered and rejected because relationship links and search lead to them.

**Round 8: recipe import, standardisation and relationships ("Prompt 3C")**
- **What was added:** 39 recipes (indices 18 to 56) built from `recipe_list_and_prompt_creation_request_1_dec_26.docx`, bringing the app to **57 recipes**. The Dutch source was translated into English. Nothing was pasted in: every recipe was rewritten into the Recipe Studio format, with the source quantities, techniques, times, nutritional intent and "improvements" kept. The sections of the document that repeat earlier rounds (the garlic centre-shoot tip, the tomato paste tip, dietary filters, category moves) were not re-done; those already exist in the app.
- **How the required fields map onto the existing format** (the recipe format itself did not change, so new recipes read exactly like the old ones): Title = `title`; Hero description = `sub`; Category = `cats`; Meal type = worked out from `cats` (plus optional `slots`); Filters = `tags` and `diet` (High Protein and Quick Meals are added automatically); Servings = `base`; Preparation time = `active` (hands-on); Cooking time = `total`; Estimated calories and protein = `kcal` and `pr`; Ingredients = `ing` (grouped); Method = `st` (grouped, with timers); Notes = `hack`; Chef tips = the automatic garlic and tomato paste tips plus a "Why this version" and technique notes in `hack`. The format has no separate "cooking time" field; `total` includes the cooking.
- **The 39 recipes**
  - *High-protein dinners (18 to 29, mostly Main Courses; a few are also in Soups, Pasta & Noodles or Salads & Bowls, see the inventory):* Korean-style crispy oven chicken; Herb-crusted chicken with pearl couscous; Celeriac steak with crispy prosciutto; Prawn laksa; Cod with herb oil and celeriac mash; Protein butter chicken; Spiced beef and bulgur; Wholegrain orzo with beef and lentils; Sticky chicken with cauliflower and broccoli rice; Mexican pulled chicken bowl; Korean beef with brown rice; Aubergine fatteh.
  - *More dinners and salads (30 to 35):* Loaded sweet potato; Wholegrain bulgur salad; Pearl barley steak salad; and the three "makeovers" (Tex-Mex sloppy joe, Pearl couscous with crispy chickpeas, Tjap tjoy with chicken). The makeovers keep the "Original: x kcal" and the upgrade target in their notes.
  - *Sandwiches (Sandwiches category):* Le Poulet, Le Brie, Le Bocconcini & Serrano, Winterkoning, Scampi & Kip. Each makes 2 sandwiches (the source gave amounts for one; they are doubled so the recipe opens at 2 servings).
  - *Bread & Dough, also Foundations:* French baguette, Olive oil ciabatta rolls, Country sourdough (the "cheat’s" yoghurt and vinegar version), Fresh egg pasta dough. The bread freezing and re-crisping guide is in each bread’s notes.
  - *Foundations:* Basil pesto, Cooking dried chickpeas, black beans and black lentils, Garlic herb croutons, Pangrattato, Ricotta and lemon filling, Ragù fiorentino, Butter and sage sauce, Cherry tomato sauce.
  - *Other:* Garlic-rubbed baguette toasts (Starters, Bread & Dough, and the Snack slot), Ricotta ravioli with cherry tomato sauce, Ricotta tortellini with butter and sage, Pappardelle with ragù fiorentino (all Pasta & Noodles and Main Courses).
- **Recipe relationships:** stored in the existing `uses` field ("Made with" on the recipe, "Used in" on the foundation, worked out in both directions and never stored twice). No new data structure was needed. Relationships now in the data:
  | Foundation | Used in |
  | --- | --- |
  | French baguette | Le Poulet, Le Brie, Winterkoning, Garlic-rubbed baguette toasts, Pangrattato |
  | Olive oil ciabatta rolls | Le Bocconcini & Serrano, Garlic herb croutons |
  | Country sourdough | Winterkoning (heartier option), Scampi & Kip, Garlic herb croutons |
  | Basil pesto | Le Bocconcini & Serrano, Scampi & Kip |
  | Fresh egg pasta dough | Ricotta ravioli, Ricotta tortellini, Pappardelle |
  | Ricotta and lemon filling | Ricotta ravioli, Ricotta tortellini |
  | Cherry tomato sauce | Ricotta ravioli |
  | Butter and sage sauce | Ricotta tortellini |
  | Ragù fiorentino | Pappardelle |
  | Cooking dried chickpeas, black beans and black lentils | Orzo with beef and lentils, Mexican chicken bowl, Aubergine fatteh, Loaded sweet potato, Couscous with crispy chickpeas |
  A recipe that is "made with" a foundation still lists the real ingredients itself (for example "crusty baguette" or "basil pesto"), so the shopping list is correct whether you bake the bread or buy it. Foundation ingredients are still not folded into the shopping list automatically.
- **Code and data changes** (small; nothing else in the app changed): optional ingredient field `sn` (step name, see the format notes); the shopping list folds tsp/tbsp/ml lines of one ingredient together and has a few more unit conversions; category rules for the new ingredients (see "Normalisation rules"); `ingredients.json` grew from 151 to **260 entries** (109 new, same fields, same departments). No new `localStorage` keys. `styles.css` and `index.html` are unchanged.
- **Validated** (same side-by-side headless-DOM method as before): with the original 18 recipes and the new `app.js`, all 18 recipe pages, 18 Quick views, the home page and the 151-line shopping list are **identical** to before (the new code is only active when a recipe uses it). With all 57 recipes: every page and Quick view opens with no leftover placeholders or "undefined", cook mode opens for the 39 new recipes, relationships show in both directions, the garlic tip and tomato paste tip appear and every tomato paste recipe fries the paste, foundations never appear in the meal planner, a plan of all 57 recipes builds a 260-line shopping list with no ingredient split across units and every line has catalogue data, the catalogue audit is clean (all 804 recipe ingredients resolve), no coriander or Dutch words remain, and the dietary labels were cross-checked against the ingredient lists. The recipe file layout was checked by re-writing the original 18 recipes with the same writer: byte-identical.
- **Assumptions and gaps to confirm (all editable in `recipes.json`):**
  1. The "Better version for Prompt 3C" text you sent contained only the two added sections, not the full prompt, so I worked from the document plus those two sections.
  2. **Sloppy joe, pearl couscous and tjap tjoy (the three makeovers)** were documented only as changes, with no full ingredient list. Amounts the source did not give (onion, pepper, chipotle, honey, corn, lime, buns, chickpeas, broccolini, garlic, ginger, sauce, and so on) are estimates, flagged `e` and mentioned in each recipe’s notes. Their calories and protein are the targets from the source.
  3. **Pasta pairings are my choice:** the source listed the dough, filling and three sauces but not which goes with which. I paired ravioli with cherry tomato sauce, tortellini with butter and sage, and pappardelle with ragù fiorentino. The ricotta filling and the sauce quantities were not in the source and are estimates; the boiling time for the pasta is added.
  4. **Herb-crusted chicken:** the source title said "herb and nut crust" but the method uses breadcrumbs or oats and no nuts; I titled it herb-crusted.
  5. **Not added:** Le Parisien and L’Auvergnat are named in the bread pairing table but no recipe was supplied. Le Parisien is mentioned in the baguette notes only.
  6. **Changed from the source:** in the sticky chicken the tomato paste is fried for 30 seconds before the liquids go in, as you asked for tomato paste everywhere. Spoon and weight measures were converted for the shopping list (tomato paste 50 g = 3 tbsp, 70 g = 4 tbsp; Parmesan about 5 g per tbsp; yoghurt about 15 g per tbsp; ginger in grams, with the spoon amount kept in the name). Ras el hanout, garam masala and berbere-style blends are written out as loose spices, with no coriander.
  7. **Dietary labels** follow the existing rules. Soba noodles are treated as containing gluten (many do), so the laksa is not labelled gluten-free. The sandwiches contain bread so none is gluten-free; Scampi & Kip is lactose-free (its only dairy is aged Parmesan in the pesto).
  8. **Meal types:** garlic toasts also have the Snack slot; croutons, pangrattato and the sauces are Foundations only, so they are browsable but not plannable. Breads and pasta dough are Bread & Dough and Foundations, so they are not plannable either.

**Round 7: Smart Shopping foundations ("Prompt 3B"; architecture only, no visible change)**
- **Goal:** prepare Recipe Studio to grow from Meal Planning into Meal Planning + Smart Pantry + Shopping Assistant. Nothing was built for pantry inventory, suggested purchases, shopping mode, store compatibility, basket cost or price comparison, and there is no retailer integration or price scraping. The UI, the recipes and the shopping list are unchanged.
- **New file `ingredients.json`: the ingredient catalogue.** One entry for each of the 151 canonical ingredient names the shopping list produces (the names `canon()` returns). Fields per entry:
  - `id`: stable slug (for example `brown-onions`). **This is the key future data must use** (pantry, stores, prices); never the display name. Never change or reuse an `id` once other data may refer to it.
  - `ingredientName`: the canonical lowercase name, exactly what `canon()` returns.
  - `aliases`: other names that mean the same thing (for example `yellow onions`, `garlic`). Copied from `AL`; see "Aliases" below.
  - `category`: what kind of food it is (free text; see the list below). Finer than the department.
  - `storeDepartment`: one of the 10 shopping departments below.
  - `defaultUnit`: the unit a shopping list or a price should use: `g`, `ml`, `pc`, `tsp`, `tbsp`, `sprig`, `bunch`, `slice` or `packs`.
  - `pantryItem`: `true` for a staple you normally keep in the cupboard (oils, flour, sugar, spices, stock, condiments), `false` for something bought fresh for a recipe. Brown onions are `false`; olive oil is `true`. 79 of the 151 are `true`.
  - `shelfLifeDays`: rough days it keeps once bought, as an integer, or `null` when it does not meaningfully expire (salt) or is unknown. These are estimates for future use-by hints, not food-safety guidance.
- **Ten shopping departments** (constant `DEPTS` in `app.js`, in this order): Produce, Meat & Poultry, Fish & Seafood, Dairy, Bakery, Dry Goods, Frozen, Condiments, Herbs & Spices, Household. Catalogue counts: Dry Goods 49, Herbs & Spices 32, Produce 31, Condiments 13, Meat & Poultry 9, Dairy 9, Bakery 4, Frozen 2, Fish & Seafood 2, Household 0 (no recipe ingredient is a household item yet; manual items and future items can use it).
- **Categories in use** (`category` is free text, not enforced): Vegetable, Fruit, Meat, Poultry, Seafood, Dairy, Egg, Bakery, Frozen fruit, Pastry, Flour & baking, Sweetener, Chocolate & cocoa, Nut & seed, Grain & legume, Oil & vinegar, Biscuit, Baking flavour, Fried topping, Stock, Canned & jarred, Beverage, Alcohol, Pickle & preserve, Sauce & paste, Fresh herb, Dried herb, Spice, Spice blend, Salt.
- **New code in `app.js`** (one block right after `scat`, plus a small change to the loader and one line in `start()`):
  - `DEPTS`, `L2D` (maps the 12 existing shopping-list categories to departments, used only as a fallback), `ING` (the catalogue array), `ING_IX` (name and alias index), `setCatalogue(array)`.
  - `ingredientInfo(name)`: returns the catalogue entry for any ingredient name: recipe text with prep notes ("garlic cloves, from 1 whole head, unpeeled"), an alias ("Yellow onions"), a shopping-list name or a manual item. For a name that is not in the catalogue it returns a safe object with `inferred: true`, the department taken from the old category rules, `pantryItem: false` and null for the rest, so nothing breaks when a new ingredient has no entry yet.
  - `deptOf(name)`, and `groupByDept(list, nameOf)`: groups any list by department in `DEPTS` order, leaving empty departments out. With the default `nameOf` it takes the entries `lines()` returns. **Nothing calls it yet**; it is the building block for shopping mode.
  - `auditCatalogue()`: returns `{missing, duplicateIds, badDepartments, aliasMismatch}`; all four empty means the catalogue is healthy. `start()` runs it and writes a console warning only if something is wrong. Tap water is exempt (the shopping list never includes it). You can also call `auditCatalogue()` in the browser console.
  - Loader: `recipes.json` and `ingredients.json` are fetched together. **`ingredients.json` is optional**: if it is missing or broken the app starts normally, the shopping list is unchanged, `ingredientInfo` returns inferred results and the console says so. If `recipes.json` fails, the old "Could not load recipes.json" message still shows.
- **What was deliberately not changed:** `recipes.json` (no recipe ingredient was edited or retyped; recipes are matched to the catalogue at run time by `canon()`), `lines()`, `canon`, `AL`, `PCW`, `TBG`, `TSG`, `TBM`, `SC`, `CR`, `scat`, the shopping list view, Copy as text, the calendar, saved data in `localStorage` and `styles.css`. The shopping list on screen is still grouped by the 12 categories in `SC`, not by the new departments.
- **Aliases:** `AL` in `app.js` is still the only place aliases are applied. The catalogue repeats them for reference (23 aliases across the entries) and `auditCatalogue()` reports any difference. To add an alias, add it to `AL` **and** to the entry's `aliases`.
- **Adding recipes now:** besides the `recipes.json` edit, if a recipe uses an ingredient with no catalogue entry, add one to `ingredients.json` (copy a similar line, new unique `id`, `ingredientName` equal to the name the shopping list shows in lower case). The console audit warning names anything missing.
- **Validated** (old and new version side by side in a headless DOM, same method as round 4): the shopping list for an 18-recipe plan (151 lines, structured data, Copy as text and the rendered Shopping list view) is **identical** to before; all 18 recipe pages, 18 Quick views and the home page are identical; no runtime errors. Catalogue checks: 151 entries with all 7 fields and correct types, unique ids, every department known, all 271 recipe ingredients resolve to an entry (tap water excepted), aliases agree with `AL`, all 151 shopping lines group into departments in the right order, the two examples from the brief behave as specified (Brown onion: Produce, `pantryItem` false; Olive oil: Dry Goods, `pantryItem` true), unknown items fall back safely, the audit flags a deleted entry, the app still runs with `ingredients.json` missing, and the `recipes.json` failure message still works.
- **Judgement calls to confirm** (all easy to change in `ingredients.json`): (1) The brief lists ten departments and none is Beverages or Alcohol, so wine, beer, spirits, sherry, Madeira and coffee sit in **Dry Goods** (their `category` is Alcohol or Beverage, so they are easy to move later). (2) Stocks are in Dry Goods; sauces, pastes, mustards, capers and cornichons are in Condiments. (3) Eggs are in Dairy. Kataifi pastry and roti paratha are in Bakery; puff pastry shells and frozen berries are in Frozen. (4) Dukkah is in Herbs & Spices. Fresh herbs are in Herbs & Spices with `pantryItem` false; dried spices and salt are `true`. (5) `pantryItem` is true for spirits and fortified wines, false for beer and wine. (6) Shelf lives are typical values I estimated. (7) Entries such as "balsamic vinegar or lemon juice" and "dry white wine or dry sherry" are kept as their own entries because they are separate lines on the shopping list today. (8) For ingredients whose recipes give only a text amount (black pepper, nutmeg, tabasco, truffle oil, sage, thyme, hazelnuts) I chose the `defaultUnit` myself. (9) The fallback in `ingredientInfo` cannot tell fish from meat (the old category is "Meat, Fish & Poultry"), so it says Meat & Poultry for an uncatalogued fish.

**Future extension contracts (proposed, not built).** These say where each planned feature plugs in so later work does not need to reshape the data. Names and shapes are suggestions to confirm when each feature is built. The rule for all of them: refer to an ingredient by its catalogue `id`.
| Feature | Will use | Proposed shape (not created) |
| --- | --- | --- |
| Pantry inventory | `id`, `pantryItem`, `defaultUnit`, `shelfLifeDays` | New `localStorage` key `rs-pantry`: `{ [id]: {qty, unit, boughtOn, useBy} }`. `pantryItem` tells which staples can be treated as always in stock. `useBy` can be estimated from `shelfLifeDays`. |
| Suggested purchases | `lines()`, `rs-pantry`, `pantryItem` | Shopping list minus what the pantry already covers, with staples shown as "check you have it". The existing "Have it" button is the manual version of this today. |
| Shopping mode | `groupByDept()`, `DEPTS` | Walk the list department by department using `groupByDept(lines())`. A store's own aisle order would later replace `DEPTS` order. |
| Store compatibility | `id`, `defaultUnit` | New file `stores.json`: stores with a department order and the ingredient `id`s they sell, with product name, pack size and pack unit. |
| Estimated basket cost / price comparison | `id`, `defaultUnit`, `stores.json` | Prices held per store and ingredient `id` with pack size, unit and the date they were read, kept **outside** `recipes.json` and `ingredients.json`. Convert with `defaultUnit` and the existing unit tables. Retailer data and any scraping are a separate, later decision. |
| Recipe-to-catalogue matching | `ingredientInfo()` | Works today by name. If a name is ever ambiguous, a recipe ingredient could get an optional `ref` holding a catalogue `id`; not needed yet. |

**Round 6: information architecture for growth (browse categories, meal slots, Foundations, clear buttons)**
- **Ten browse categories**, in this order: Breakfast, Soups, Salads & Bowls, Sandwiches, Starters, Main Courses, Pasta & Noodles, Bread & Dough, Desserts, Foundations. Defined once in `CATS` in `app.js`; each recipe lists one or more in `cats` in `recipes.json`. (Sandwiches, Bread & Dough and Foundations were empty in round 6; round 8 filled them.) The old category chips that were really attributes (Meat, Seafood, Healthy, Quick Meals, Vegetarian, Vegan) became **tags**: Vegetarian/Vegan feed the dietary filters and Meat, Seafood, Healthy and Quick Meals are filtered with a new "Also tagged" dropdown next to the Category dropdown. Old "Pasta" is now "Pasta & Noodles" and old "Salads" is "Salads & Bowls".
- **Category assignments:** Soups 0, 2, 3, 4, 14; Breakfast 5, 6, 7; Salads & Bowls 5, 7; Pasta & Noodles 1 (also Main Courses); Main Courses 1, 11, 12; Starters 15, 16, 17; Desserts 8, 9, 10, 13. Brussels sprout salad and Cuckoo’s nest bowl are in both Breakfast and Salads & Bowls.
- **Foundations (building-block recipes):** a Foundations category plus an optional `uses` field on a recipe, listing the `id`s of foundation recipes it uses. "Used in" is worked out from that, never stored twice. A recipe page shows "Made with" (its foundations) and a foundation's page shows "Used in" (the recipes that use it), as buttons that open the other recipe. Foundations and Bread & Dough are in no meal slot, so they never appear in the planner, and a foundation has no "Plan this meal" button. Round 6 built the structure; round 8 added the first foundation recipes and relationships.
- **Stable recipe ids:** every recipe now has an `id` slug. Saved meal plans store it as `rid`; at start-up `r` (the index) is recomputed from `rid`, so adding, inserting or reordering recipes no longer breaks saved plans. Plans saved before this change (no `rid`) are upgraded automatically from their old index; entries whose recipe no longer exists are dropped.
- **`TAG` and `EMO` removed from `app.js`:** category, tag and emoji data now live in `recipes.json` (`cats`, `tags`, `emoji`), so adding a recipe is a one-file change.
- **Meal planner slots** are now Breakfast, Lunch, Dinner, Snack, Dessert (`MT`). They are calendar slots, not browse categories. The recipe dropdown only offers eligible recipes: Breakfast shows Breakfast recipes; Lunch shows Soups, Salads & Bowls and Sandwiches (grouped by category); Dinner shows Main Courses, Pasta & Noodles and Starters (grouped); Dessert shows Desserts; Snack shows recipes marked for it (none yet, so it says "No snack recipes yet" and Add is disabled). The mapping is `SLOTS`; a recipe can also name slots itself with `slots` (for example `"slots":["Lunch"]` for a light meal, `"slots":["Snack"]`). "Plan this meal" on a recipe page picks the first slot the recipe fits.
- **Calendar:** each planned meal has a 🗑 button (with an accessible label) that removes only that meal; **Clear Day** empties the selected date; **Clear Week** empties the selected date's Monday to Sunday week after a confirmation that shows how many meals will go. Both buttons are disabled when there is nothing to clear.
- **Shopping list:** a **Clear Shopping List** button with a confirmation. Because the list is built from the meal plan, it also removes all planned meals, manual items, ticks and quantity changes (see assumptions below).
- **Validated** with the old and new versions side by side in a headless DOM, plus targeted checks: the 10 categories and each one's recipes, tag filters, dietary filters and combinations, all 18 recipes open, every slot's recipe list, add/delete/Clear Day/Clear Week (including a week that crosses a month end and the neighbouring Sunday and Monday being left alone), ineligible recipes refused, saved-plan migration (legacy plan, dangling entry, reversed `recipes.json`), Foundations and "Used in" with test data, the `slots` field, and the shopping list for an 18-recipe plan (151 lines plus copy-as-text) identical to before. All 18 recipe pages, 18 Quick views, emoji tiles and Chef’s Tips are identical to the previous version.

**Round 5: core improvements (filters, categories, tips, ingredient names)**
- **Dietary filters:** a new "Dietary" chip row on the home page with six multi-select filters: Vegetarian, Vegan, Gluten-Free, Dairy-Free, Lactose-Free, High Protein. They combine with AND (a recipe must match every selected filter) and with the existing name, ingredient, category and calorie filters. The gallery and count update on each click, "Clear filters" resets them, and they only affect the gallery, never the meal plan or shopping list.
- **Category moves:** Brussels sprout & cauliflower salad and Cuckoo’s nest bowl now sit in Breakfast (and no longer in Main Courses); Seared scallops and Steak tartare now sit in Starters (and no longer in Main Courses). The gallery card label is the first category, so the moved recipes now show "Breakfast" or "Starters". In round 6 the category lists moved into `recipes.json` and Salads became Salads & Bowls; Brussels sprout salad still has both Breakfast and Salads & Bowls.
- **Chef’s Tips:** the recipe page automatically shows a "Chef’s Tip" box above the Instructions for any recipe with garlic cloves (10 recipes: indices 0, 1, 2, 3, 4, 6, 7, 12, 14, 15) and for any recipe with tomato paste (only Vogelnestjes, which gets both tips). Nothing is tagged per recipe; the tips are matched from ingredient names, so new recipes get them automatically.
- **Ingredient standardisation:** the aliases for garlic → garlic cloves, yellow onion(s) → brown onions and onion(s) → brown onions were already in `AL` and were left exactly as they were. The one display name that still bypassed them, "large onions, thinly sliced" in the butternut soup, is now "large brown onions, thinly sliced". The shopping list output is identical.
- **Validated** (old vs new version in a headless DOM, plus targeted checks): shopping list for an 18-recipe plan identical to before (151 lines, including with three dietary filters switched on); every filter and several combinations return the expected recipes; categories are as listed above and the other 13 recipes are unchanged; tips appear on exactly the right recipes with the exact wording; recipe pages, the calendar and the aliases are otherwise unchanged. The dietary tags were also cross-checked against an independent keyword scan of the ingredients.

**Round 4: split into maintainable files (no behaviour change)**
- `index.html` (markup only), `styles.css` (the former `<style>` block, unchanged), `app.js` (the former two `<script>` blocks, in the same order) and `recipes.json` (all recipe data).
- `recipes.json` is exactly the data the old code built: 18 recipes, 271 ingredients, 130 steps. It was generated by running the old data code and checked with a deep-equality comparison, so nothing was retyped by hand.
- Code changes in `app.js` were limited to: `const R=[...]` became `let R=[]`; the old data lines (`I()` helper, `R.push` calls, `.hack`/`.tab` assignments, `NU` kcal/protein patch) were removed; three statements that used to run at load time (the first `render0()` call, the `R.forEach` that builds `cats`, and the Init block) now sit in `start()`, which runs once `recipes.json` has loaded. Everything else is untouched, including the shopping list, aliases, categories and filters.
- Verified by running the old single file and the new four-file version side by side in a headless DOM (jsdom) and comparing output: home page, 9 filter combinations (name, ingredients, the Desserts, Starters, Quick Meals, Seafood and Vegetarian categories, two calorie bands, and combined filters), all 18 recipe pages at 4 serving sizes, Quick view for all recipes, cook mode steps, a full 18-recipe meal plan's shopping list (151 lines, structured data and copy-as-text), the shopping list view after marking an item "Have it", overriding a quantity and adding a manual item, the calendar, the theme toggle and the saved `localStorage` values. All identical, no runtime errors. Also confirmed the app loads over real HTTP and shows the message when `recipes.json` cannot be fetched.

**Round 3: ten new recipes (indices 8 to 17)**
- Added: Juanita’s carrot cake; Petit-Beurre cake; Berry crumble; Belgian beef stew (stoofvlees); Vol-au-vent with chicken à la reine; Ultimate brownies; Jerusalem artichoke soup; Seared scallops with Jerusalem artichoke puree; Steak tartare; Salmon tartare with avocado.
- Coriander / cilantro is now removed from the recipe data itself (the earlier runtime strip was deleted).
- No cups appeared in the supplied recipes, so no cup conversions were needed. All new quantities are metric (g, ml) or spoon measures (tsp, tbsp) and counts (pieces, sprigs, slices, packs).
- No duplicate recipes existed, so nothing was merged.
- New "Starters" category chip (Salmon tartare is tagged Starters).
- Recipes whose raw-food status is flagged show a warning banner on the recipe page and a "Food safety" first step.

## Recipe inventory (exact `R[i].title`, generated from the code)

| i | Title | Short name (`tab`) | Base servings | Hands-on / total | kcal / protein (g) per person | Browse categories · tags |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Roasted chicken, cauliflower & parsnip soup | Chicken soup | 6 | 3 h 15 min / 5 h 30 min | 700 / 55 | Soups · Meat, Healthy |
| 1 | Vogelnestjes with creamy tomato sauce | Vogelnestjes | 4 | 40 min / 1 h 10 min | 1050 / 50 | Pasta & Noodles, Main Courses · Meat |
| 2 | Roasted butternut, parsnip & caramelised onion soup | Butternut & parsnip | 4 | 40 min / 1 h 40 min | 450 / 7 | Soups · Vegetarian, Healthy |
| 3 | Creamy caramelised fennel, onion & parsnip soup | Fennel & onion | 4 | 30 min / 1 h 5 min | 370 / 10 | Soups · Vegetarian |
| 4 | French onion soup | French onion | 6 | 40 min / 2 h 10 min | 470 / 17 | Soups · Meat |
| 5 | Brussels sprout & cauliflower salad with freekeh | Brussels & cauliflower | 4 | 40 min / 1 h 10 min | 550 / 17 | Breakfast, Salads & Bowls · Vegetarian, Healthy |
| 6 | Chilli scramble with mushroom & eggplant XO | Chilli scramble | 2 | 40 min / 55 min | 900 / 30 | Breakfast · Vegetarian, Quick Meals |
| 7 | Cuckoo’s nest bowl with wild grains, greens and poached egg | Cuckoo’s nest | 2 | 50 min / 1 h 20 min | 850 / 30 | Breakfast, Salads & Bowls · Vegetarian, Healthy |
| 8 | Juanita’s carrot cake | Carrot cake | 10 | 30 min / 3 h | 945 / 9 | Desserts · Vegetarian |
| 9 | Petit-Beurre cake | Petit-Beurre cake | 10 | 40 min / 1 h 40 min | 980 / 4 | Desserts · Vegetarian |
| 10 | Berry crumble | Berry crumble | 6 | 10 min / 40 min | 390 / 6 | Desserts · Vegetarian, Quick Meals |
| 11 | Belgian beef stew (stoofvlees) | Stoofvlees | 4 | 40 min / 3 h | 650 / 54 | Main Courses · Meat |
| 12 | Vol-au-vent with chicken à la reine | Vol-au-vent | 6 | 1 h 30 min / 3 h 30 min | 680 / 42 | Main Courses · Meat |
| 13 | Ultimate brownies | Brownies | 10 | 30 min / 1 h 40 min | 635 / 8 | Desserts · Vegetarian |
| 14 | Jerusalem artichoke soup | Jerusalem soup | 4 | 20 min / 50 min | 335 / 7 | Soups · Quick Meals |
| 15 | Seared scallops with Jerusalem artichoke puree | Scallops & puree | 4 | 25 min / 45 min | 390 / 23 | Starters · Seafood, Quick Meals |
| 16 | Steak tartare | Steak tartare | 2 | 20 min / 20 min | 520 / 35 | Starters · Meat, Quick Meals · **RAW FOOD** |
| 17 | Salmon tartare with avocado | Salmon tartare | 2 | 20 min / 30 min | 470 / 27 | Starters · Seafood, Healthy, Quick Meals · **RAW FOOD** |
| 18 | Korean-style crispy oven chicken with swicy chilli-ginger sauce and brown rice | Crispy Korean chicken | 2 | 30 min / 50 min | 600 / 45 | Main Courses · Meat, Healthy, Quick Meals |
| 19 | Herb-crusted chicken with wholegrain pearl couscous and roasted vegetables | Herb-crusted chicken | 2 | 30 min / 55 min | 640 / 45 | Main Courses · Meat, Healthy, Quick Meals |
| 20 | Celeriac steak with crispy prosciutto, eggs and light spinach-quark sauce | Celeriac steak | 2 | 35 min / 55 min | 500 / 40 | Main Courses · Meat, Healthy, Quick Meals |
| 21 | Spicy prawn laksa with wholegrain noodles, edamame and pak choi | Prawn laksa | 2 | 25 min / 40 min | 540 / 40 | Soups, Main Courses · Seafood, Healthy, Quick Meals |
| 22 | Cod with chilli-lemon herb oil, celeriac mash, asparagus and green beans | Cod with herb oil | 2 | 30 min / 50 min | 520 / 40 | Main Courses · Seafood, Healthy, Quick Meals |
| 23 | High-protein butter chicken curry with brown rice, cauliflower and mint-cucumber yoghurt | Butter chicken | 2 | 35 min / 55 min | 640 / 55 | Main Courses · Meat, Healthy, Quick Meals |
| 24 | Spiced beef strips with wholegrain bulgur, aubergine tomato sauce and dill yoghurt | Spiced beef & bulgur | 2 | 30 min / 45 min | 580 / 42 | Main Courses · Meat, Healthy, Quick Meals |
| 25 | Wholegrain orzo with lean beef mince, lentils and green vegetables | Orzo with beef & lentils | 2 | 30 min / 45 min | 680 / 42 | Pasta & Noodles, Main Courses · Meat, Healthy, Quick Meals |
| 26 | Sticky chicken with homemade chilli-ginger sauce, cauliflower rice and broccoli rice | Sticky chicken | 2 | 30 min / 45 min | 500 / 44 | Main Courses · Meat, Healthy, Quick Meals |
| 27 | Mexican pulled chicken bowl with black beans, extra vegetables and avocado-yoghurt sauce | Mexican chicken bowl | 2 | 25 min / 35 min | 600 / 40 | Main Courses, Salads & Bowls · Meat, Healthy, Quick Meals |
| 28 | Korean beef strips with brown rice, edamame and chilli-sesame vegetables | Korean beef & brown rice | 2 | 30 min / 45 min | 600 / 42 | Main Courses · Meat, Healthy, Quick Meals |
| 29 | Aubergine fatteh with black lentils, chickpeas and protein-rich tahini yoghurt | Aubergine fatteh | 2 | 35 min / 50 min | 620 / 28 | Main Courses · Vegetarian, Healthy, Quick Meals |
| 30 | Sweet potato with chickpeas, black lentils, chicken mince and spicy yoghurt sauce | Loaded sweet potato | 2 | 35 min / 50 min | 530 / 40 | Main Courses · Meat, Healthy, Quick Meals |
| 31 | Wholegrain bulgur salad with avocado, boiled egg and goat cheese | Bulgur salad | 2 | 25 min / 40 min | 620 / 28 | Salads & Bowls · Vegetarian, Healthy, Quick Meals |
| 32 | Wholegrain pearl barley salad with steak, broccoli and chilli herb oil | Barley steak salad | 2 | 30 min / 1 h | 560 / 44 | Salads & Bowls, Main Courses · Meat, Healthy, Quick Meals |
| 33 | Smokey Tex-Mex sloppy joe makeover with air-fried potatoes and creamy slaw | Tex-Mex sloppy joe | 2 | 35 min / 45 min | 560 / 46 | Main Courses, Sandwiches · Meat, Healthy, Quick Meals |
| 34 | Pearl couscous with crispy chickpeas, chicken and roasted vegetables | Couscous & crispy chickpeas | 2 | 30 min / 50 min | 580 / 42 | Main Courses · Meat, Healthy, Quick Meals |
| 35 | Tjap tjoy with chicken and broccolini | Tjap tjoy with chicken | 2 | 30 min / 40 min | 520 / 48 | Main Courses · Meat, Healthy, Quick Meals |
| 36 | Cooking dried chickpeas, black beans and black lentils | Cooking dried pulses | 2 | 20 min / 13 h | 175 / 11 | Foundations · Vegan, Healthy |
| 37 | Le Poulet: bag-poached dukkah chicken sandwich with yoghurt-tahini style dressing | Le Poulet | 2 | 20 min / 50 min | 500 / 48 | Sandwiches · Meat, Healthy, Quick Meals |
| 38 | Le Brie: ripe brie, fig and walnut baguette with balsamic onion chutney | Le Brie | 2 | 10 min / 15 min | 600 / 24 | Sandwiches · Vegetarian, Quick Meals |
| 39 | Le Bocconcini & Serrano: ciabatta with mozzarella, salted tomato, ham and basil pesto | Le Bocconcini & Serrano | 2 | 15 min / 15 min | 640 / 35 | Sandwiches · Meat, Quick Meals |
| 40 | Winterkoning: clean French bistro baguette with Brie, crisp bacon, apple and honey | Winterkoning | 2 | 15 min / 20 min | 545 / 29 | Sandwiches · Meat, Quick Meals |
| 41 | Scampi & Kip: lemon-garlic plancha chicken and scampi baguette with basil pesto | Scampi & Kip | 2 | 15 min / 20 min | 600 / 43 | Sandwiches · Meat, Seafood, Quick Meals |
| 42 | Easy home-kitchen French baguette (no-knead overnight) | French baguette | 4 | 20 min / 15 h 30 min | 345 / 12 | Bread & Dough, Foundations · Vegan |
| 43 | Olive oil ciabatta rolls (4-hour same-day recipe) | Ciabatta rolls | 4 | 25 min / 4 h | 420 / 12 | Bread & Dough, Foundations · Vegan |
| 44 | Rustic cheat’s sourdough loaf (Dutch oven method) | Cheat’s sourdough | 8 | 25 min / 11 h 40 min | 225 / 8 | Bread & Dough, Foundations · Vegetarian |
| 45 | 5-minute homemade green basil pesto | Basil pesto | 4 | 5 min / 5 min | 255 / 4 | Foundations · Vegetarian, Quick Meals |
| 46 | Mediterranean garlic-rubbed baguette toasts (crostini) | Garlic baguette toasts | 4 | 10 min / 20 min | 130 / 3 | Starters, Bread & Dough · Vegan, Quick Meals |
| 47 | Ultra-crunchy garlic and herb croutons (oven-roasted) | Garlic herb croutons | 4 | 10 min / 25 min | 125 / 3 | Foundations · Vegan, Quick Meals |
| 48 | Crispy breadcrumb topping (pangrattato) | Pangrattato | 4 | 10 min / 12 min | 70 / 2 | Foundations · Vegan, Quick Meals |
| 49 | Fresh egg pasta dough (grandmother’s recipe) | Fresh egg pasta dough | 2 | 15 min / 25 min | 355 / 15 | Bread & Dough, Foundations · Vegetarian, Quick Meals |
| 50 | Ricotta and lemon filling for ravioli and tortellini | Ricotta lemon filling | 2 | 5 min / 5 min | 195 / 13 | Foundations · Vegetarian, Quick Meals |
| 51 | Ragù fiorentino | Ragù fiorentino | 4 | 25 min / 1 h 40 min | 390 / 23 | Foundations · Meat |
| 52 | Butter and sage sauce | Butter & sage sauce | 2 | 5 min / 5 min | 220 / 4 | Foundations · Vegetarian, Quick Meals |
| 53 | Cherry tomato sauce | Cherry tomato sauce | 2 | 5 min / 10 min | 180 / 4 | Foundations · Vegetarian, Quick Meals |
| 54 | Ricotta ravioli with cherry tomato sauce | Ricotta ravioli | 2 | 50 min / 1 h 5 min | 700 / 28 | Pasta & Noodles, Main Courses · Vegetarian |
| 55 | Ricotta tortellini with butter and sage | Tortellini with butter & sage | 2 | 55 min / 1 h 10 min | 755 / 33 | Pasta & Noodles, Main Courses · Vegetarian |
| 56 | Pappardelle with ragù fiorentino | Pappardelle with ragù | 2 | 35 min / 1 h 50 min | 745 / 38 | Pasta & Noodles, Main Courses · Meat |

kcal and protein are estimates (for recipes 18 to 56 they are my estimates from the ingredient lists, except the three makeovers whose targets came from the source). Recipes 0 to 7 are unchanged apart from the category moves in rounds 5 and 6. The last column shows the `cats` (browse categories, the first is the label on the gallery card) then the `tags`, both stored in `recipes.json`; "Quick Meals" is added automatically for recipes of 60 minutes or less. The table above lists the recipes in `recipes.json` order, and each also has a stable `id` slug (see the code map).

## Notes on the newly added recipes

- **Desserts:** Juanita’s carrot cake (reduced-sweetness cream cheese frosting, 150 °C for about 90 minutes), Petit-Beurre cake (no-bake, coffee-dipped, best after 24 to 48 hours; optional liqueur in the coffee), Berry crumble (frozen berries, almond crumble, 200 °C), Ultimate brownies (browned butter, two bakes of 20 minutes at 180 °C).
- **Belgian beef stew (stoofvlees):** beef, onions, dark Belgian beer, Liège syrup and mustard bread, simmered 1½ to 3 hours.
- **Vol-au-vent with chicken à la reine:** kept as five stages (Broth, Puff pastry shells, Meatballs, Velouté sauce, Assembly).
- **Jerusalem artichoke soup** and **Seared scallops with Jerusalem artichoke puree** share the same main ingredient, so their quantities merge on the shopping list.
- **Steak tartare** and **Salmon tartare with avocado** are RAW FOOD recipes.

## How the dietary filters decide

- **Vegetarian:** recipe has the Vegetarian (or Vegan) tag. **Vegan:** recipe has the Vegan tag. No recipe is Vegan yet, so that filter shows "No recipes match" until one is added with `"Vegan"` in its `tags` in `recipes.json`.
- **Gluten-Free, Dairy-Free, Lactose-Free:** the `diet` field in `recipes.json`, judged by hand on the ingredients **as written**: the first-listed option where the recipe says "A or B", and optional items count. Wheat flour, bread, breadcrumbs, pasta, pastry, freekeh, biscuits, roti, soy sauce, beer and Worcestershire sauce count as gluten. Dairy means milk, cream, butter, cheese, labneh and so on. Lactose-Free also allows butter and long-aged hard cheese (Parmesan, Gruyère), and anything Dairy-Free counts as Lactose-Free.
- **High Protein:** `pr` is 25 g or more per person (change `HP` in `app.js`).
- Current results (57 recipes, after round 8): Vegetarian 26, Vegan 6, Gluten-Free 15, Dairy-Free 16, Lactose-Free 25, High Protein 33. Of these, recipes 18 to 56 account for 17, 6, 11, 14, 18 and 25.
- The tags describe the written ingredient lists only. The home page says so and tells people to check labels on stock, sauces, pastes and chocolate. When adding or editing a recipe, add or update its `diet` tags yourself.

## Ingredients that need special handling

- **Raw fish:** sushi-grade salmon (Salmon tartare). Buy from a trusted fishmonger, keep cold, serve immediately.
- **Raw beef and raw egg yolks:** beef tenderloin and egg yolks (Steak tartare). Same advice. Both tartares carry a warning that they are not suitable for pregnant women, young children, older people or anyone with a weakened immune system.
- **Truffle products:** truffle oil (soup garnish, scallops) and truffle mayonnaise (steak tartare). Specialty items; the oil is optional in the soup.
- **Alcohol:** dark Belgian beer (stoofvlees), Madeira (vol-au-vent), cognac (steak tartare, optional in the Petit-Beurre cake) and optional liqueurs or rum. They appear in the shopping list's Alcohol section.
- **Other specialty or fresh items:** Liège syrup (no substitute listed in the source), fresh sea scallops (pat dry), pancetta, ready-made puff pastry shells (Frozen Foods), Petit-Beurre biscuits (bought by the pack).

## Gaps, drafts and things to verify

- **Round 6 assumptions to confirm:** (1) Clear Shopping List also clears the meal plan, because the list is derived from it and cannot be emptied otherwise; it asks first. If you would rather keep the plan, the alternative is a separate "reset ticks and manual items" button. (2) Cuckoo’s nest bowl was also given Salads & Bowls (it is a bowl), so it can be planned for Lunch as well as Breakfast. (3) Vogelnestjes is Pasta & Noodles first, then Main Courses. (4) "Light meals" for Lunch and "Snack" are supported only through a recipe's `slots` field; no recipe uses it yet, so Snack is empty. (5) Clear Week means the Monday to Sunday week of the selected date, matching the calendar grid. (6) Old plans that already hold a recipe in a slot the new rules would not offer (for example a soup planned for Dinner) are kept as they are; the rules only limit what can be added.
- Clear Day, the 🗑 button and Clear Week have no undo. Clear Day and 🗑 act immediately; Clear Week and Clear Shopping List ask first.
- The gallery still renders every card at once (57 now). Category chips have counts since round 9. Pagination or "show more" would be the next step at about 100 recipes.
- Foundations are only browsable and linkable. Their ingredients are not yet folded into the shopping list of recipes that use them. There is an ingredient catalogue (round 7), but still no pantry inventory, price or store data; those are described under "Future extension contracts" and not built.

- **Round 5 judgement calls to confirm:** the `diet` tags, the Lactose-Free rule (butter and aged hard cheese allowed), the High Protein threshold of 25 g, and keeping Salads on the Brussels sprout salad. Seared scallops is tagged Gluten-Free on the assumption that the generic "stock" is gluten-free; Jerusalem artichoke soup is not tagged Vegetarian because its "stock" is not specified. Naming it vegetable stock would allow that tag.
- Searching the ingredient box for "yellow onion" finds nothing, because recipes say "brown onion"; the ingredient filter does not apply the aliases.
- Chef’s Tips show on the recipe page only, not in cook mode or Quick view.

- **Not added: the two duck recipes** (Duck breast with cauliflower & Jerusalem artichoke puree, and Duck confit & shiitake ravioli with truffle beurre fondue). The brief said to add them "exactly as documented", but the documents were not included, so nothing was invented. Send the source text and they can be added.
- **Methods that were drafted, not supplied:** the source gave no method for Jerusalem artichoke soup, Seared scallops, Steak tartare and Salmon tartare, and the Vol-au-vent method was only named by stage (the "supplied recipe methodology" was not attached). Those steps were written from the ingredient lists and standard technique. Check them against your own versions.
- **Estimated by me:** servings (`base`), hands-on and total times, kcal and protein, and the number of puff pastry shells (6). Whole-recipe baking amounts (cakes, brownies) are written for one cake or tray.
- **Added beyond the supplied lists:** "cold water" for the chicken broth, an egg yolk glaze for the shells (the list had one egg yolk), and optional garnishes written as optional ingredients.
- **Values kept as supplied but worth a second look:** 10 g bicarbonate of soda in the carrot cake and 10 g salt in the brownies are both high. Petit-Beurre is listed as "2 packs" with no weight, so it cannot be converted to metric.
- Scaling is linear. For cakes and brownies it is better to make whole batches than to scale to a few people.
- Still no Vegan recipes. Frozen Foods holds the berries and pastry shells; Beverages holds the coffee.
- The original brief's wider restructure (components, TypeScript, routing, database, API) is not done. Round 4 only split the single HTML file into `index.html`, `styles.css`, `app.js` and `recipes.json`. It is still plain JavaScript with `localStorage`.
- `README.md` was not part of the round 4 upload, so it was not updated. It should be changed to describe the four files and the need to run through a web server.
- Google Fonts are still loaded from the web by `index.html`, as before.
- `app.js` still contains the load-time patching style of the original (for example `render` is reassigned twice and `setPh` once). It is behaviour-preserving, so it was kept; tidy it when moving to modules.
- No automated tests in the repo. The round 4 comparison script (old vs new in jsdom) was throwaway and is not included. Titles, schema, placeholders, units and shopping aggregation were checked with a throwaway script (every step placeholder resolves, every ingredient has a valid unit, no coriander anywhere, no duplicate names with different units for the full 18-recipe plan).

## Code map

**Files**
- `index.html`: page shell (fonts, `#tabs`, `#app`, `#cook`), links `styles.css` and `app.js`.
- `styles.css`: all styles.
- `recipes.json`: all recipe data (one recipe object per entry, ingredients, steps and hacks one per line).
- `ingredients.json`: the ingredient catalogue (round 7): one entry per canonical ingredient, one per line. Optional at run time.
- `app.js`: all behaviour. It holds what used to be two `<script>` blocks (original app, then the v2 layer), followed by `start()` and the loader.

**recipes.json format**
- Array of 57 recipe objects. Fields: `title`, `tab`, `sub`, `base`, `active`, `total` (minutes), `kcal`, `pr`, `ing`, `st`, `hack` (required, the recipe page reads it), and optional `warn` (shown as a banner; used for raw-food recipes) and `diet` (round 5: array of `"gluten-free"`, `"dairy-free"`, `"lactose-free"`; leave it out when none apply).
- Ingredient: `{"id","n"(name),"a"(amount),"u"(unit),"s"(scaling),"g"(group),"e"(estimated, optional)}`. This replaces the old `I(id, name, amount, unit, scaling, group, estimated)` helper, which no longer exists. Scaling is `l` (linear), `s` (seasoning, scaled gently) or `t` (text quantity). `a` null means a text quantity such as "to taste". `e` is `1` for estimated amounts and is omitted otherwise. Round 8 adds an optional `sn` (short step name): when present, step text shows `sn` instead of the full `n`, so a step reads "Cut 260 g chicken breast fillet" rather than repeating the list note ("…, tenderloins cut into 2 cm pieces"). Recipes 0 to 17 do not use it and look exactly as before.
- Steps are `[group, text with {id} placeholders, optional timer minutes]`. Hacks are `"Heading.|text"` strings.
- Round 6 fields: `id` (stable slug, required, unique, lowercase letters, digits and hyphens), `cats` (one or more of `CATS`, first is the card label), `tags` (free labels such as Meat, Seafood, Healthy, Vegetarian, Vegan; Quick Meals is added at start-up), `emoji` (gallery tile), and optional `slots` (extra calendar slots) and `uses` (ids of foundation recipes used).
- **Adding a recipe is now one edit in `recipes.json`**: give it a new unique `id`, `cats`, `tags`, `emoji` and, where they apply, `diet`, `slots` and `uses`. Append it at the end.

**Script 1 part of `app.js`: original app**
- `amt()` formats amounts. Changed in round 3: grams under 10 round to 1 g and millilitres under 10 round to 2.5 ml (before, 3 g became 5 g and 2.5 ml became 5 ml).
- The recipe page is the last `render` assignment in the script 1 part.
- Round 4: the data section above no longer lives in the code. `R` is declared empty and filled from `recipes.json` by the loader at the end of `app.js`.

**Script 2 part of `app.js`: v2 layer**
- Constants: `MT` (calendar slots), `CATS` (the 10 browse categories), `TAGS` (options of the "Also tagged" dropdown), `SLOTS` (slot → feeding categories), `BANDS`. Helpers: `slotsOf(r)`, `eligible(slot)`, `RI` (id → index), `relHtml(r)` (Made with / Used in), `weekOf(date)` (Monday to Sunday), `recOpts(slot)` (grouped recipe dropdown). `TAG` and `EMO` no longer exist.
- Round 5 additions: `HP` (25 g protein per person for High Protein), `hasD`, `DIETS` (filter name → test on a recipe; the order of its keys is the order of the chips), `TIPS` (regex on the canonical ingredient name + tip text) and `tipsFor(r)`. `S.diet` holds the selected dietary filters. `gal()` applies them; the click handler toggles `[data-diet]` chips; `draw()` inserts the tip boxes before the Instructions heading; `.tip` in `styles.css` is a small spacing tweak on top of `.note`.
- State `S`, storage helpers, theme, modal, router `draw()` (adds the `warn` banner), `homeView`, `gal`, `quick`, `openR`, `shopView`, `shopTxt`, `calView`.
- Normalisation: `canon`, `AL` (aliases), `PCW` (grams per piece), `TBG` (grams per tbsp), `TSG` (grams per tsp), `TBM` (ml per tbsp), `SC` (category order), `CR` (category keyword rules), `scat`.
- Browse and meal-type helpers (round 9, after `eligible`): `catN`, `isFound`, `typeLine`; the home page has a Meal type filter (`S.mt`) and counts on categories; `recOpts` groups the planner list.
- Ingredient catalogue (round 7, right after `scat`): `DEPTS`, `L2D`, `ING`, `ING_IX`, `setCatalogue`, `ingStub`, `ingredientInfo`, `deptOf`, `groupByDept`, `auditCatalogue`. Details in the Round 7 section above.
- `lines()` builds the shopping list. A measured amount and a "to taste" entry of the same ingredient are now merged into one line.
- Start-up: `start()` runs `render0()`, adds the Quick Meals tag, builds the id index `RI`, upgrades saved plans to `rid`, creates the header and nav, adds the modal element, applies the theme, calls `draw()` and then runs the catalogue audit (console warning only if there is a problem). The loader after it fetches `recipes.json` and `ingredients.json` together (the second is optional), sets `R`, calls `setCatalogue()` and `start()`, and shows a message in `#app` if `recipes.json` cannot be loaded.
- Default servings: `openR` opens a recipe at its own `base` when that is 2, 4, 6, 8 or 10. This is new and changes Chilli scramble and Cuckoo’s nest bowl (base 2) from opening at 4 people to opening at 2.

## Normalisation rules in force

- "garlic" = "garlic cloves"; a garlic head = 10 cloves. "yellow onions" = "brown onions". 1 onion = 150 g. 1 tbsp butter = 14 g.
- New aliases: bay leaf = bay leaves, clove = cloves, leek = leeks, egg yolk(s) = eggs, white sugar = sugar, vegetable oil = neutral oil, extra-virgin olive oil = olive oil, fresh mushrooms = mushrooms, fennel bulb = fennel bulbs, onion/onions = brown onions, cooking cream = cream, rosemary = fresh rosemary sprigs, warm vegetable or chicken stock = vegetable or chicken stock, plus "unsalted butter" = butter, "raw egg" and "hard-boiled eggs" = eggs.
- New conversions used only on the shopping list: 1 carrot = 100 g, 1 parsnip = 150 g, 1 tbsp plain flour = 8 g, 1 tsp sugar = 4 g, 1 tbsp olive oil, neutral oil or soy sauce = 15 ml.
- Round 5 check: `canon` maps garlic, garlic clove, yellow onion(s), onion(s) and "large onions" to the standard names, and no recipe ingredient name uses the old wording any more.
- Tap water is left out of the shopping list.
- Round 8: if one ingredient is written in teaspoons, tablespoons and/or millilitres in different recipes, the shopping list folds them into one line (tsp to tbsp to ml). New conversions: 1 leek = 150 g, 1 pak choi = 200 g, 1 tbsp mustard = 15 g, 1 tsp mustard = 5 g, 1 tsp ground cinnamon = 2.6 g, 1 tsp sesame seeds = 3 g. Grated Parmesan is written in tablespoons (1 tbsp is about 5 g) and Greek yoghurt in grams (1 tbsp is about 15 g) so each lands on one shopping line. Tomato paste is written in tablespoons (about 17 g each).
- Round 8 also added category rules (placed first in `CR`) so the new ingredients land in sensible shopping-list categories instead of Miscellaneous; names that existed before are unaffected.
- Egg yolks count as whole eggs on the shopping list (the whites are spare).

## Data and storage (browser `localStorage`)

| Key | Contents |
| --- | --- |
| `rs-theme` | "light" or "dark" |
| `rs-plan` | Planned meals: `{id, d (YYYY-MM-DD), rid (recipe id, the real reference), r (recipe index, recomputed from rid at start-up), m (meal slot), p (people)}` |
| `rs-shop` | `{have, ov (quantity overrides), done (bought), man (manual items)}` |
| `rsph:<recipe title>` | Uploaded recipe image as a data URL |

Round 7 added no new `localStorage` keys; the catalogue is a static file. (`rs-pantry` is only a proposed name for a later feature.) Saved plans reference recipes by `id`, so `recipes.json` can be reordered or extended freely. **Never change or reuse a recipe `id`** once plans may refer to it (a plan whose id no longer exists is dropped). Photos are still keyed by title, so changing a title loses its photo.

## Suggested next steps

1. Send the two duck recipe sources and add them (they would now be indices 57 and 58). Give each a unique `id`, `cats`, `tags`, `emoji` and `diet` in `recipes.json`.
2. Check the drafted methods and estimated servings, times and nutrition against your own versions, and go through the round 8 list of assumptions to confirm.
3. Move the ingredient rules (`AL`, `PCW`, `TBG`, `TSG`, `TBM`, `CR`) next to the recipes, split `app.js` into modules, and consider a Vite + TypeScript project with tests for `lines()`, `canon` and `scat`.
4. Add photos (Round 1 limitation: none are bundled).
5. A shopping list date range ("this week") and a way to clear past meals.
6. Pick from the round 9 recommendations (main-ingredient tags, planner search, ingredient search through aliases, deliberate Lunch and Snack recipes).
7. Smart Pantry and Smart Shopping, one feature at a time, on top of the round 7 catalogue (see "Future extension contracts"). A sensible first step is shopping mode: group the existing list with `groupByDept(lines())`, then a pantry inventory that uses `pantryItem`.
8. Confirm or adjust the round 7 judgement calls above (departments for alcohol and coffee, shelf lives, `pantryItem` flags). Consider a Beverages department: add it to `DEPTS` and to `L2D`, then move the matching entries.

## How to continue with Claude

Attach `index.html`, `styles.css`, `app.js`, `recipes.json`, `ingredients.json` and this file and say what to change. Ask Claude to edit the existing files rather than rewrite them, so the recipe data and saved plans stay intact.
