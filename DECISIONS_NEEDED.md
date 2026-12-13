# Decisions needed: LangHub
_Write your answer under each entry, then run /away again. Answered entries get applied first and moved to "Resolved"._

## Open

### D3 · Get the content checked by a native speaker? · when you get to it
**Context:** All Chinese/Japanese/Korean content (≈150-185 words per language, 93 grammar points incl. 32 Korean with example sentences and "common mistakes" since grammar v2, 42 stories (14 per language), tone pairs, character breakdowns) hasn't been checked by a native speaker. Tests check structure (every word resolves, readings present), not accuracy. Mnemonic "parts" are simplified folk breakdowns, not etymology.
**Options:** (a) ask a teacher/native speaker to skim `src/packs/zh/content.ts`, `src/packs/ja/content.ts` (b) trust it and fix as you spot issues
**What I did meanwhile:** double-checked readings while writing; avoided ambiguous Simplified→Traditional characters (发, 后, 里).
**Your answer:**

### D8 · Cloud sync: which backend? · when you get to it
**Context:** You approved the backlog (2026-12-09). Everything else in it is built; cloud sync is the one item that needs a hosted service under your account: a database plus sign-in, so progress follows you across devices. LangHub is a static site with no server.
**Options:** (a) Supabase free tier: you create a project and give me its URL + anon key; I add magic-link sign-in and sync the progress JSON (last-write-wins per field, merge on login) (b) skip it: Settings → Export/Import already moves progress by file (c) something else you already use
**What I did meanwhile:** nothing; the rest of the backlog (Anki, reminders, handwriting) is built and live.
**Your answer:**

## Resolved

### D9 · Keep the new work (Numbers, Counting things, faster load, Write from memory)? · when you get to it
**Context:** You said "keep building" with the approved backlog done and only D3/D8 open. I took the default: one self-contained feature that needs no decision from you. **Numbers** (Practice → Numbers, F17 in the PRD): prices, clock times, dates and big numbers for Chinese, Japanese and Korean, heard (type the figure) or read (pick how it's said). Readings come from rules (零, 两, さんびゃく, よじ, ついたち, 유월 …), not hand-written lists. It is on branch `numbers`, not merged. On top of it, branch `counters` adds **Counting things** (F18): counters and measure words (三只猫, さんぼん, 고양이 세 마리), where the wrong options use the wrong counter. On top of that, branch `faster-load` (F19) makes the first visit about 45% smaller by loading screens and languages when they are first opened; nothing looks different. On top of that, branch `write-memory` adds **Write from memory** (F20): see a character's sound and meaning, draw it, and the app checks the drawing (zh and ja).
**Options:** (a) keep all four: merge `write-memory` (it includes the other three) into main (b) keep Numbers only: merge `numbers` (c) drop the practice but keep the faster load (I'd rebase it onto main) (d) change something (say what)
**What I did meanwhile:** nothing else; main is unchanged.
**Your answer:** (a) keep all four. Merged into main on 2026-12-12 and deployed.

### D1 · Merge the MVP into main and deploy? · important
**Context:** The whole MVP lives on `away/2026-12-07`. `main` has only the scaffold and docs. Nothing is deployed (the away rules forbid deploys).
**Options:** (a) merge to main and deploy as a static site on Vercel (free; `npm run build` → `dist/`) (b) merge only, keep running it locally (c) review first
**What I did meanwhile:** nothing. Branch pushed to GitHub. To try it: `npm install && npm run dev`.
**Your answer:** Done by you on main (2026-12-08): everything merged, GitHub Pages deploy workflow, live at https://babayoap.github.io/langhub/.

### D4 · Audio: stay on browser text-to-speech? · when you get to it
**Context:** Audio uses the OS voices. Headless testing had no voices, so I couldn't hear it. On Windows, quality depends on installed voices; Edge's "Natural" online voices are much better. The app shows a notice when a language has no voice.
**Options:** (a) keep TTS, install zh-CN + ja-JP voices (Settings → Time & language → Speech) (b) look into a recorded or licensed audio set (cost/licensing) (c) a cloud TTS API later (paid)
**What I did meanwhile:** TTS with a "no voice" warning and a speed slider (default 0.85×).
**Your answer:** Done by you on main (2026-12-08): pre-rendered macOS voice clips in public/audio, TTS fallback.

### D6 · Approve the proposed M3 (F13–F16)? · important
**Context:** M2 is finished. `docs/02-prd.md` now has "Next milestone (M3): proposed": Korean pack v1, sentence (cloze) cards from any text, progress stats, and "report a mistake" on content (helps with D3).
**Options:** (a) approve all (b) approve some (list the IDs) (c) something else first (e.g. merge + deploy, D1)
**What I did meanwhile:** nothing built; marked "needs review".
**Your answer:** Inferred (2026-12-08): you merged m3 into main, so M3 is kept.

### D7 · Keep dark mode and shadowing? · when you get to it
**Context:** You said "continue building" once the other session finished M2. With no approved milestone left, I took the default: the two buildable items from the PRD's own nice-to-have list. **Dark mode** (Settings → Appearance: Auto/Light/Dark) and **Shadowing** (Practice → Shadowing: hear a line, record yourself, play both, self-rate). Both are on `away/2026-12-08`, built on top of `m2`.
**Options:** (a) keep both (b) drop one (c) change something (say what)
**What I did meanwhile:** kept both. The recording uses the microphone only while you press Record and is never saved. Shadowing has no automatic scoring (browser voices can't be captured to compare against; see BACKLOG).
**Your answer:** Inferred (2026-12-08): you merged both into main, so both are kept.

### D2 · Approve the proposed M2 (F8–F12)? · important
**Context:** `docs/02-prd.md` now has "Next milestone (M2): proposed": production drills (typing answers), listening mode, review load guard, bring-your-own-text, offline PWA. Each comes from a learner complaint in the research.
**Options:** (a) approve all (b) approve some (list the IDs) (c) swap in Korean (see BACKLOG) first
**What I did meanwhile:** nothing built; they're marked "needs review".
**Your answer:** (b) F9, F10, F11, F12 (2026-12-08). **Applied:** all four built on branch `m2`; F8 left out.

### D5 · Dictionary data license for "bring your own text" (F11) · when you get to it
**Context:** Looking up arbitrary text needs CC-CEDICT / JMdict, both CC BY-SA (share-alike). That's fine for personal use; if sold, the dictionary data (not your code) must stay share-alike, with attribution.
**Options:** (a) OK, use them (b) only hand-made content for now
**What I did meanwhile:** nothing; F11 is only proposed.
**Your answer:** Implied by approving F11 (2026-12-08). **Applied:** CC-CEDICT + JMdict (common words) bundled as `public/dict/*.tsv`, credited in Settings → About and under each pasted text. If LangHub is ever sold, those two files stay CC BY-SA; the app code does not.
