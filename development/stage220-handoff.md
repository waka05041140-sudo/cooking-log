# おうちレシピ 第220段階 / V43 — 2026-12-22 JST

- App commit: ffcdc4735a36670690ad97718847faf42d9913bf
- index.html SHA-256: 22a30cb57f8c4e4ad637432a6520474eb3e738436a8832874a24904a98c29f6f
- GitHub Actions: run 50983413514, success.
- 1,254 recipes retained; 878 linked (70.0%), 376 missing. 889 offline artwork files.
- User's three 4×2 Gemini WebP originals were received. The 24 images were losslessly cropped into 352×352 cells without redrawing; 23 auto-linked by exact recipe title, 1 received and held (シュウマイ, looks like green peas on top, not part of recipe). All 24 Chrome preview decodes passed. The previous 855 mappings, catalog, ingredient and nutrition facts, settings, equipment and alias checks were unchanged.
- Corrected local request manager to reflect three actual sheets of eight. Next candidate draft has eight and excludes all 24 received IDs; old device-local additional request history is read and deduplicated without silently writing it. Repeated identical sheet delivery is not a new batch.
- Detailed exact recipe IDs, source and crop hashes, ingredients, and tests: development/stage220-artwork-import.json and development/stage220-artwork-browser.json.
- The prior stage182 CSV and stage219 handoff are historical, not current counts. For prospective manual Gemini batch, continue the previous unreceived six titles (パエリア, 味噌ラーメン, 魚の煮付け, 豚しゃぶサラダ, 鶏団子スープ, 五目炊き込みご飯) and add えのきと卵のスープ, 牛肉とピーマンの炒め物. These are proposals only; do not mark requested until actually sent. ビビンバ and キーマカレー were already delivered on sheet 3; do not re-request.
- Real iPhone, real Chefmi model inference, app suspension notification remain unverified. This is not a full manual culinary review or whole-app completion.
- This regular handoff commit should trigger Pages; public deployment must be checked separately.