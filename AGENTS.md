# LangHub

Chinese + Japanese learning web app (Korean later). Vite + React + TS + Tailwind v4,
localStorage only, static deploy. PRD: `docs/02-prd.md`.

- **Verify:** `npm run verify` (typecheck + vitest + build).
- Languages are plug-in packs in `src/packs/<id>/`, registered in `src/packs/index.ts` (lazy) and
  `src/packs/all.ts` (all at once, for tests and scripts). Core code must not import a specific pack.
- New screens load lazily like the others (`lazyScreen` in `src/App.tsx`).
- No TS enums (`erasableSyntaxOnly`).
- The service worker (`build/offline.ts` → `sw.js`) only exists in production builds:
  `npm run build && npx vite preview`. Dictionaries in `public/dict/` are not precached.

## When you change X, also do Y

- Added kanji to ja content: re-run `scripts/fetch-kanjivg.mjs`.
- Added Japanese vocab: re-run `npm run fetch:accents`; kana-only words need a kanji spelling in
  the script's SPELLING map.
- Changed a number rule in a pack's `numbers.ts`: add a reading to `src/packs/numbers.test.ts`.
- Added a ja verb (`pos: 'verb'`) or a ko 다-word: give it a class in that pack's `verbs.ts` and
  its expected forms in `src/core/verbs.test.ts`. Mistakes must never include a correct
  alternative spelling.
- Added a zh tone-change word: add its expected said form to `src/core/toneChanges.test.ts`.
  Only two-syllable 3+3 pairs.
- Added words to a pack's `contrasts.ts`: re-run `scripts/gen-audio.mjs` on a Mac
  (`src/core/contrasts.test.ts` checks the one-sound difference).
- Changed a pack's `path.ts`: every `where` route and `scripts` id must exist in that pack
  (`src/packs/packs.test.ts`).
- Added a word: it needs a sentence. If no grammar point or story uses it, write one in the pack's `examples.ts`
  with course words only; if a grammar pattern uses it as a helper, add that to `HELPER_USES`
  (`src/core/examples.test.ts` checks both).
- Added a Practice drill: give it a key and a `questionFor` case in `src/core/slips.ts` and call `missed(key)`
  on a wrong answer, so its mistakes come back. Don't change existing keys: they are in people's saves.
- Data sources (CC-CEDICT, JMdict, KanjiVG, hanzi-writer-data, Kanjium) stay credited on the
  About page.

## Commits and credit

- Commits are authored as BabayoAP with Aaron's own email.
- No AI credit anywhere: no Co-Authored-By trailers and no "Generated with" lines in commits, PRs or files.
