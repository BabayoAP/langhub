# LangHub backlog

Ideas not yet in the PRD. Each: pitch · why uncertain · what would make it confident.
Sources for research-backed items: r/LearnJapanese threads and WaniKani forum (via 03-audit.md), Clozemaster/Migaku blogs (vendor), App Store listings for LingQ, Chinese Guru, ChineseSkill, Tenjin.

- **Korean full pack** _(moved to the PRD as proposed M3 F13, 2026-12-08)_ (Hangul trainer with syllable-block builder, batchim, ~80 words, 4 readings). · Priority 3 language; F7 already proves it plugs in. · Confident once zh/ja M2 lands; mostly content work.
- **Recorded native audio** instead of browser TTS. · Costs money or needs a licensed open dataset; TTS quality varies by OS. · Spike: test Windows/Edge "natural" voices for tones; look for CC-licensed syllable sets.
- **Pitch-accent marks for Japanese.** · Niche for beginners; needs accent data (license check). · Confident if the user wants speaking accuracy early.
- _(built 2026-12-09 for the course's characters: Library → Draw to look up; see PRD)_ **Free handwriting recognition** (draw any character, get it recognized). · The trace quiz covers learning; full recognition needs a model or service. · Confident if writing becomes a focus.
- **Shadowing with mic recording** (record yourself, compare with the TTS waveform). · Browser mic permissions plus a weak comparison signal. · Spike with MediaRecorder; check whether playback alone is useful.
- **Dictionary import (CC-CEDICT, JMdict)** for lookups beyond hand-made content. · CC BY-SA share-alike terms, plus bundle size (~10 MB). · Decide alongside F11; lazy-load it per language.
- _(built 2026-12-09: Settings → Anki; export as Anki text, import .apkg incl. the zstd format, or text exports)_ **Anki deck import/export (.apkg)**. · Popular request, but .apkg is SQLite in a zip: heavy. · Confident if the user has existing decks to bring over.
- _(approved 2026-12-09; needs a backend under your account, see D8)_ **Cloud sync + accounts** (Supabase). · Personal use works with export/import; only needed for multiple devices or selling. · Confident when a second device is in daily use.
- _(not wanted, 2026-12-09)_ **AI tutor / conversation practice.** · Cost per use, and accuracy for beginners. · Confident if it's ever sold; the Claude API fits this.
- _(built 2026-12-08 without locking, branch `story-grammar`; see PRD)_ **Story-based units** (readings that unlock after their grammar point). · Ties F5 and F6 together, but locks content. · Test whether gating feels motivating or restrictive.

Added by /away 2026-12-08:
- _(built 2026-12-09 without a server: calendar .ics + notification while open; true push still needs a server)_ **Study reminders** (PWA notification at a chosen time). · Reliable web push needs a server (or the app open); local-only scheduling is flaky on phones. · Confident if the app gets deployed and a push service is acceptable.
- _(pitch overlay built 2026-12-08 on `shadow-pitch`, no score; see PRD)_ **Automatic pronunciation feedback for shadowing** (pitch contour of your recording vs. the target tones). · Browser TTS audio can't be captured to compare against; would need recorded model audio (see D4). · Confident once real audio exists; Praat-style pitch tracking runs in the browser.
- **Cloze vs. word-card choice per card.** · A LingQ forum user found cloze reviews too slow at high volume. · Decide after F14 is used for a few weeks.

Added 2026-12-08 (shadow-pitch):
- _(spiked 2026-12-09: not shippable, 37-51% per syllable across voices; see docs/spikes/tone-scoring.md)_ **Per-syllable tone scoring** (split the recording into syllables, classify each tone's shape). · A whole-sentence contour distance was tested and could not separate right from wrong sentences; syllable timing needs forced alignment. · Spike: energy-based syllable segmentation on the recorded clips, check it finds the right syllable count on 20 lines.
