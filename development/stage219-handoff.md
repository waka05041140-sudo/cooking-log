# おうちレシピ 第219段階 / V42 — 2026-12-22 JST

- App commit: 636b8c0df4b64be3c71eb05c5080849f8f5211a4
- index.html SHA-256: b5e709330b779ed6f93dc344d21fe1e00feebf3d9418e12f17b425f2889d8386
- Actions run: 50969455139 (success)
- Base: 第218段階 V41

## Changes
- Sort empty lots individually rather than sorting positive lots with the same ingredient name to the top. Precompute sort keys; retain category/name/unit ordering. Within the same ingredient/unit and zero status, order by expiry then purchase date, missing dates last.
- Use parseConfirmedQuantity to distinguish confirmed-zero quantities from unknown quantities.
- Inventory keyword search normalizes spelling/kana and recognizes exact ingredient aliases, preserving partial name matching.
- My-recipe availability filter uses the same ingredient equivalence rules. The filter applies to My recipes, not all built-in recipes; labels clarify this.
- Safely pass exact quoted/special-character ingredient IDs, names, and units from data attributes to selection and five inventory controls.
- No changes to recipe, nutrition, foodFacts, equipment, settings, artwork or alias data (hash and reverse-patch checks passed). Device user data not touched.

## Verification
All 25 isolated Chrome DOM tests passed with no errors, using temporary fixtures:
- development/stage219-inventory-verification.json: 5 new tests; ordering, unknown/zero, alias/partial search, My-recipe filter, quoted IDs and action arguments.
- development/stage219-shopping-regression.json: 5 regression tests.
- development/stage219-cooking-stock-regression.json: 8 regression tests.
- development/stage219-backup-regression.json: 7 regression tests.
These are browser tests, not physical iPhone tests.

## Remaining
- 855/1254 recipes have assigned artwork (68.2%); 399 still lack artwork. 865 image files exist but this is not the number of linked recipes. No new art added this stage. First batch of 16 requests recorded; the exact second batch is still unresolved; no guessed third batch.
- Chefmi actual model inference remains unverified; stage217 GPU preflight is implemented, actual software-GPU model response timed out.
- Physical iPhone operation and notification when the app is suspended/locked remain unverified.
- Catalog includes 1254 recipes, but automatic checks are not a complete manual culinary review.
- This regular handoff commit triggers GitHub Pages deployment; confirm deployment and public version separately.
