# Away report: LangHub, 2026-12-07
_Branch `away/2026-12-07` from `main` · afternoon → evening · Notes: "continue braindump langhub through audit, build acceleration, then build the MVP; ideas: yes; no deadman; no shutdown; keep building; save questions for later; pick recommended/default options"_

## What got done
- **Braindump finished:** the research audit (competitors, learner complaints, 13 verified libraries with license checks) and the Build Acceleration plan are written. Verdict: Build. No app covers both languages with script + tones + SRS + reading. In `docs/` and `C:\Users\Bobo\braindumps\langhub\`.
- **Project created:** Vite + React + TypeScript + Tailwind, private repo `BabayoAP/langhub`, `npm run verify` = typecheck + tests + build.
- **Core engine** (`367c1f9`): token format with readings (pinyin/furigana) + Traditional forms, FSRS scheduling (ts-fsrs), gentle streak with freeze days, storage layer with JSON export/import, lesson generator. Unit-tested.
- **Content packs** (`367c1f9`): Chinese (56 hanzi with parts, pinyin chart, tone drills, 88 words, 7 grammar points, 4 stories), Japanese (71+71 kana, 47 kanji, 77 words, 6 grammar points, 4 stories), Korean preview stub. Japanese stroke order comes from KanjiVG (193 characters). A test checks that every word in every sentence can be looked up.
- **The app** (`b94af96`): dashboard with language switch, daily goal ring, streak, and a "Start today" session that chains reviews → new words → script lesson → grammar or reading; script trainer (character grid shaded by mastery, details with stroke animation, parts, audio, example words); Duolingo-style lessons (intro, tap-to-match, hear-and-pick, choice, missed questions come back); flashcard review with FSRS intervals and keyboard shortcuts; sentence builder with tiles; reader with tap-to-look-up and save-to-deck, furigana/pinyin toggle and translations; tone trainer (singles and pairs with contour drawings); pinyin sound chart; settings (goal, new cards/day, Simplified/Traditional, speech speed, export/import, credits). Checked in a headless browser: 26 screenshots across zh/ja/ko and mobile, no console errors, progress saved.
- **Japanese write-it quiz** (`86a12c6`): trace each stroke in order; direction and shape are checked, and 3 misses show a hint. Browser test: a wrong stroke was rejected and tracing the real strokes completed the character.

## What didn't get done
- **Deploy:** not allowed during /away. See D1.
- **Hearing the audio:** headless browsers have no voices, so audio playback is untested by ear. See D4.

## Tests and checks
- Baseline at start: new project, nothing to fail.
- At the end: `npm run verify` passes (43 tests, typecheck, build). Two bugs found and fixed along the way: the parser hung on a reading containing a space (root cause: unclosed bracket after splitting; fixed in the data and made the parser safe), and furigana on mixed kanji/kana words rendered inline.
- Not checked by hand: audio, real touch drawing on a phone (simulated with mouse events).

## PRD and backlog
- Added to PRD: 5 (F8 production drills, F9 listening mode, F10 review load guard, F11 bring your own text, F12 offline PWA), all marked proposed. Why 5: the MVP is done and the roadmap was empty, so these form the next milestone; each answers a complaint from the research.
- Added to backlog: 10 (Korean full pack, recorded audio, pitch accent, handwriting recognition, shadowing, dictionary import, Anki import, sync, AI tutor, story units).

## Audit
Not due (new project).

## Decisions waiting for you
5, see DECISIONS_NEEDED.md. Most important: D1, merge to main and deploy.

## How to review
`git log --oneline main..away/2026-12-07` · run it: `npm install && npm run dev` · merge when happy: `git checkout main && git merge away/2026-12-07`

## TL;DR
The LangHub MVP is built: one app for Chinese and Japanese with script trainers (stroke order, tones, kana/kanji), FSRS flashcards, a sentence builder and a reader that feeds the deck, all saved locally. All checks pass and the branch is pushed. Open questions: merge and deploy it, approve the proposed M2 features, and have someone check the language content.
