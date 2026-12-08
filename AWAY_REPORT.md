# Away report: LangHub, 2026-12-08
_Branch `away/2026-12-08` from `m2` (1a7444b) · 00:40 armed, waited for the other session until 01:00 → ~01:45 · Notes: "another session is building out langhub right now, just wait until it finishes, then continue building, yes shutdown, yes ideas, no audit, yes deadman (3h), make sure shutdown works this time, save questions for later, otherwise take default as the answer for everything"_

## What got done
- **Waited for the other session.** It finished M2 on branch `m2` (F9 listening, F10 review load guard, F11 bring your own text, F12 offline/installable; F8 was left out by you). I branched from its last commit and built on top. Nothing of its work was changed.
- **Shutdown fix in place.** The keep-awake fix is merged and pushed in `claude-away` (29fec64), and it was running for this whole run, so Windows' 10-minute sleep can't freeze the shutdown again.
- **Dark mode** (`d73276d`): Settings → Appearance with Auto / Light / Dark (Auto follows the device). One dark palette covers every screen; the page starts dark with no white flash; stroke-order panels stay on white paper so the strokes stay readable. Checked with screenshots of Today, Script, Tones, Settings, the kana detail panel, and light mode (unchanged).
- **Shadowing** (`3dc2b23`): Practice → Shadowing. Hear a line you've met, record yourself, play your take and the model back, then rate "Close enough" / "Not yet". Text can be hidden to shadow by ear. The recording stays in memory only and is never saved. Checked end to end in a browser with a fake microphone, in both themes: record → stop → playback → rate through all 6 lines → done screen, no errors.
- **Proposed M3** (`920679f`): see below.

## What didn't get done
- **Handwriting recognition and pitch accent** (the other nice-to-haves): they need a recognition model or accent data with a license check, so I didn't start them. They're in BACKLOG.md.
- **M3:** only proposed, not built, until you approve it (D6).

## Tests and checks
- Baseline at start: `npm run verify` passed (79 tests).
- At the end: passes (84 tests, typecheck, build). New tests: theme choice and old saves getting "Auto"; shadowing line picker; recording-format pick.
- Not checked by hand: a real microphone and real voices (headless browser has neither); dark mode on a phone.

## PRD and backlog
- Added to PRD: 4, as proposed M3 (F13 Korean pack v1, F14 sentence/cloze cards, F15 progress stats, F16 report-a-mistake). Why this many: M2 is done and the roadmap was empty, so one milestone's worth.
- Marked built in the PRD nice-to-haves: dark mode, shadowing (and PWA, built as F12).
- Added to backlog: 3 (study reminders, automatic pronunciation feedback for shadowing, cloze-vs-word card choice).

## Audit
Skipped: the notes said "no audit".

## Decisions waiting for you
5, see DECISIONS_NEEDED.md. Most important: D1 merge + deploy, and D6 approve M3.

## How to review
`git log --oneline m2..away/2026-12-08` · try it: `npm run dev`, then Settings → Appearance and Practice → Shadowing · merge when happy: `git checkout m2 && git merge away/2026-12-08`

## TL;DR
After the other session finished M2, I added dark mode and a shadowing (record-and-compare) practice mode, both tested in a browser, and proposed M3 (Korean, sentence cards, stats, report-a-mistake). The big open questions are still merge + deploy (D1) and approving M3 (D6). Branch `away/2026-12-08` is pushed and passes all 84 tests.
