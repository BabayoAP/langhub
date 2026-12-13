# LangHub

All-in-one Chinese, Japanese and Korean learning in the browser. Script trainers, SRS flashcards,
sentence building and graded reading share one deck and one daily goal. No account; progress stays in localStorage.

```
npm install
npm run dev        # http://localhost:5173
npm run verify     # typecheck + tests + build
```

- PRD, research and audit: `docs/`
- Add a language: create `src/packs/<id>/info.ts` (name, badge, credits) and `index.ts` exporting a `LanguagePack` that spreads it, then add it to `src/packs/index.ts` and `src/packs/all.ts`.
- Japanese stroke data: `npm run fetch:kanjivg` regenerates `src/packs/ja/strokes.json` from KanjiVG (CC BY-SA 3.0).
- Audio: recorded clips in `public/audio` (made on a Mac by `node scripts/gen-audio.mjs`; re-run it after adding content), with the browser's text-to-speech for anything not recorded yet.
- Live site: https://babayoap.github.io/langhub/ (deployed by GitHub Actions on every push to main).
