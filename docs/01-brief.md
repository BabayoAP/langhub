# LangHub: brief
_Date: 2026-12-07 · Source: 00-braindump.md · Gate: PASS (5/6)_

**Goal:** One web app that replaces the stack of separate tools (Duolingo-style script drills, an Anki-style SRS, grammar drills, a reader) for learning Mandarin and Japanese. [stated]
**Users:** The user, learning Chinese first and Japanese second (Korean third), from beginner to intermediate. [stated: "my own language learning app"]. Other learners later, since it's a long-term product. [inferred]
**Problem:** Learners juggle fragmented tools, get little context, rigid grammar drills and punitive streaks. [stated, as examples to verify in research]
**Core action:** Do a short daily study session (script practice → SRS review → sentence/reading in context) in one place, for the selected language. [inferred from the "centralized workspace" + "daily goal" + "core study loop"]
**Ship mode:** hosted web app. Personal first, maybe sold later [inferred from "long-term product"], so licenses are judged as if it might be sold.
**Size:** long-term product, but the MVP has to ship quickly. [stated 2026-12-07]

## Features (ranked by emphasis in the dump)
1. Script trainers modeled on Duolingo's script section [stated] (mentioned 3×)
   - JA: Hiragana, Katakana, Kanji; stroke order, radicals, audio, furigana toggle
   - ZH: Pinyin, 4 tones + neutral tone drills, Hanzi recognition, Simplified/Traditional toggle
   - Exercise types: tap-to-match, audio-to-character, stroke/radical breakdown
2. Unified dashboard: language toggle, daily goal tracker, navigation [stated] (2×)
3. Vocabulary SRS [stated] (2×)
4. Grammar / sentence building [stated] (2×)
5. Contextual reading [stated] (2×)
6. Modular language design: Korean and others plug in without refactoring [stated] (2×)
7. Pre-populated beginner-to-intermediate content for zh + ja [stated]
8. Duolingo-level polish; encouraging, not clinical or cluttered [stated]
9. Non-punitive streaks [stated as a pain point → inferred as a feature]

## Constraints
- Web stack, React/Next.js + Tailwind + localStorage given as an example [stated, preference not a decision]
- Zero-setup testing: works with no account or server [stated]
- MVP out fast [stated]

## Non-goals
- Korean in Phase 1 [stated]
- Accounts / cloud sync in the MVP [inferred from "local storage"]

## Open questions / contradictions
- Vite vs Next.js: left open at intake. Defaulting to Vite (fastest MVP, same as CRUX/Slipwave); see PRD assumptions.
- Will it be sold? This decides how much the CC BY-SA dictionary/stroke data matters.
- Audio: real recordings vs browser text-to-speech (TTS). TTS is free but voice quality varies by OS.

## Suggestions (not from the user)
- Use FSRS instead of SM-2 for scheduling (Anki's current default).
- A single "Today" session button that chains the modules, so the daily loop takes one tap.
- Export/import progress as JSON, since localStorage is the only store.

## Gate scores
Goal 2 · User 2 · Core action 1 (several modules compete; "daily session" inferred as the unifier) = 5/6
