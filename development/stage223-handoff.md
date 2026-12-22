# おうちレシピ 第223段階 / V46 — 2026-12-22 JST

- App commit: d5592d0c9b199f74a2fceebf13fe36ede358ef10
- index.html SHA-256: f97317125e83ebd4f7c7c359583842200b30febc05e8295e49b928ee5f5b55e8
- Actions run 50985456802: success.
- 1254 recipes, 901 linked (71.9%), 353 missing, 913 offline artwork files. All 8 sixth-sheet illustrations adopted. 48 received, 46 linked, 2 held.
- Verified all 48 previews in Chrome; preserved prior mappings and recipe/ingredient/nutrition/equipment/settings/alias data. Test results: development/stage223-artwork-import.json and stage223-artwork-browser.json.
- User requested a complete preplanned production list to replace repeatedly waiting on each eight-item import. The authoritative list uses exact current recipe IDs and ingredients with original priority ordering. development/stage223-remaining-artwork-manifest.json maps 353 recipes (351 new, 2 held remakes) to sheets 7–51 and 1-based positions; development/stage223-gemini-production-list.txt is the user-ready text. Last sheet contains one recipe. The two held remakes are explicitly marked. Do not reorder or regenerate the list during subsequent batch intake; validate every received sheet against the manifest and do not repeat already received positions. New batches can be imported together, with validation and one commit. For remakes keep old held illustrations excluded.
- Real iPhone, live AI, suspended notifications and public page deployment unverified. Handoff commit intended to trigger Pages update; verify separately.
