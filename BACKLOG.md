# LangHub backlog

Ideas not yet in the PRD. Each: pitch · why uncertain · what would make it confident.
Sources for research-backed items: r/LearnJapanese threads and WaniKani forum (via 03-audit.md), Clozemaster/Migaku blogs (vendor), App Store listings for LingQ, Chinese Guru, ChineseSkill, Tenjin.

- **Korean full pack** (Hangul trainer with syllable-block builder, batchim, ~80 words, 4 readings). · Priority 3 language; F7 already proves it plugs in. · Confident once zh/ja M2 lands; mostly content work.
- **Recorded native audio** instead of browser TTS. · Costs money or needs a licensed open dataset; TTS quality varies by OS. · Spike: test Windows/Edge "natural" voices for tones; look for CC-licensed syllable sets.
- **Pitch-accent marks for Japanese.** · Niche for beginners; needs accent data (license check). · Confident if the user wants speaking accuracy early.
- **Free handwriting recognition** (draw any character, get it recognized). · The trace quiz covers learning; full recognition needs a model or service. · Confident if writing becomes a focus.
- **Shadowing with mic recording** (record yourself, compare with the TTS waveform). · Browser mic permissions plus a weak comparison signal. · Spike with MediaRecorder; check whether playback alone is useful.
- **Dictionary import (CC-CEDICT, JMdict)** for lookups beyond hand-made content. · CC BY-SA share-alike terms, plus bundle size (~10 MB). · Decide alongside F11; lazy-load it per language.
- **Anki deck import/export (.apkg)**. · Popular request, but .apkg is SQLite in a zip: heavy. · Confident if the user has existing decks to bring over.
- **Cloud sync + accounts** (Supabase). · Personal use works with export/import; only needed for multiple devices or selling. · Confident when a second device is in daily use.
- **AI tutor / conversation practice.** · Cost per use, and accuracy for beginners. · Confident if it's ever sold; the Claude API fits this.
- **Story-based units** (readings that unlock after their grammar point). · Ties F5 and F6 together, but locks content. · Test whether gating feels motivating or restrictive.
