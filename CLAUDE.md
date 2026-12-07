# LangHub

All-in-one Chinese + Japanese learning web app (Korean later). PRD: `docs/02-prd.md` (MVP F1–F7, approved 2026-12-07).

- Stack: Vite + React + TS + Tailwind v4, localStorage only, static deploy.
- **Verify:** `npm run verify` (typecheck + vitest + build).
- Languages are plug-in packs in `src/packs/<id>/`, registered in `src/packs/index.ts`. Core code must not import a specific pack.
- No TS enums (`erasableSyntaxOnly`).
- Stroke data: Japanese from KanjiVG (CC BY-SA 3.0, `scripts/fetch-kanjivg.mjs` → `src/packs/ja/strokes.json`); Chinese from hanzi-writer-data via CDN (Arphic + LGPL). Keep both credited in the About page.
