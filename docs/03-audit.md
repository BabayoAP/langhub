# LangHub: resource audit
_Checked 2026-12-07 with scripts/resource_check.py + web search · Ship mode: hosted web app (personal now, maybe sold later)_
> License classes are automated flags to guide reuse, not legal advice. Read the actual LICENSE before copying code into a commercial product.

## Competitors (from App Store / review pages found 2026-12-07; feature claims are the vendors' own)
| Product | What it does | Pricing | Covers MVP? | Gap we'd fill |
|---|---|---|---|---|
| LingQ | Reader with word tracking + its own SRS, zh + ja | Subscription (tiers) | ~40%: reader + SRS, no script/tone trainer found | Script + tone drills, Duolingo-style lessons |
| Chinese Guru (iPad) | Stroke writing, tones, SRS, graded reading | Free + IAP | ~70% for zh only | Japanese; web; one deck across modules |
| Tenjin Reader | Reader, SRS, sentences, vocab, kanji | — | ~50% for ja only | Chinese, tones |
| ChineseSkill | Lessons, tone training, SRS | Free + IAP | ~45% zh only, no reader | Japanese, reader |
| Duolingo | Gamified lessons, script tabs | Free + Super | ~35%; known plateau, recognition-heavy | SRS, real reading, context |

No product covers ≥80% of the MVP for both languages → **Gate 2 not triggered.**

Learner complaints confirmed (r/LearnJapanese threads, WaniKani forum, Clozemaster/Migaku blogs; Chinese-specific threads not found in this search):
- Duolingo plateaus around beginner level; recognition over recall; long streaks with little reading ability.
- Vocabulary is learned without context and forgotten → cards should pair word + sentence + audio.
- Anki review burnout ("insufferable chore"), "stop adding everything to Anki" → cap new cards/day, add from reading.
- Learners combine 2–3 tools (WaniKani + Bunpro + Anki/jpdb) → the fragmentation LangHub targets.

## F2/F3 stroke order + characters
| Candidate | Fit | Why | License | Health | Popularity | Mode | Pick? |
|---|---|---|---|---|---|---|---|
| hanzi-writer | 3 | Stroke animation + writing quiz API for Chinese characters | MIT · permissive | slowing | 33.8k dl/wk | dependency | ✅ zh |
| hanzi-writer-data (Make Me a Hanzi) | 3 | The stroke data hanzi-writer loads (CDN by default) | ⚠ Arphic PL (graphics) + LGPL (dictionary), read in COPYING | stale | 30k dl/wk | service (CDN) | ✅ zh, with attribution |
| KanjiVG | 3 | Japanese stroke-order SVGs for kana + kanji (stroke order differs from Chinese) | ⚠ CC BY-SA 3.0 (COPYING) | active | 1.4k stars | fork/copy subset | ✅ ja |
| skishore/makemeahanzi | 2 | Source of the above; also radical decomposition | ⚠ Arphic + LGPL | slowing | 2.8k stars | reference | radicals hand-authored instead |

## F3 pinyin / variants
| Candidate | Fit | Why | License | Health | Popularity | Mode | Pick? |
|---|---|---|---|---|---|---|---|
| pinyin-pro | 2 | Hanzi → pinyin with tones; content is hand-annotated, so only needed for user text later | MIT | active | 755k dl/wk | dependency (later) | later |
| opencc-js | 2 | Simplified ↔ Traditional conversion; PRD stores both forms instead | MIT AND Apache-2.0 | active | 936k dl/wk | dependency (later) | later |

## F2 kana / furigana
| Candidate | Fit | Why | License | Health | Popularity | Mode | Pick? |
|---|---|---|---|---|---|---|---|
| wanakana | 2 | Romaji ↔ kana conversion; useful for typed answers | MIT | active | 192k dl/wk | dependency | ✅ (romaji input) |
| kuroshiro | 1 | Auto-furigana for arbitrary text; MVP content is hand-annotated | MIT | active | 52k dl/wk | later | later |

## F4 SRS
| Candidate | Fit | Why | License | Health | Popularity | Mode | Pick? |
|---|---|---|---|---|---|---|---|
| ts-fsrs | 3 | FSRS scheduler in TS, the algorithm Anki uses | MIT | active | 445k dl/wk | dependency | ✅ |

## Commodity
- F1 dashboard, F5 tiles, F6 reader UI: build: commodity (React + Tailwind).
- Audio: browser Web Speech API (`speechSynthesis`), no dependency.
- F7 storage: localStorage behind an adapter, no dependency.

## Raw script output
| Resource | Exists | License | Class | Last activity | Health | Popularity | Flags |
|---|---|---|---|---|---|---|---|
| [chanind/hanzi-writer](https://github.com/chanind/hanzi-writer) | yes | MIT | permissive | 2025-12-31 | slowing | 5,096 stars |  |
| [open-spaced-repetition/ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | yes | MIT | permissive | 2026-12-07 | active | 911 stars |  |
| [zh-lx/pinyin-pro](https://github.com/zh-lx/pinyin-pro) | yes | MIT | permissive | 2026-10-10 | active | 4,785 stars |  |
| [KanjiVG/kanjivg](https://github.com/KanjiVG/kanjivg) | yes | NOASSERTION (Other) | unknown | 2026-11-28 | active | 1,422 stars |  |
| [skishore/makemeahanzi](https://github.com/skishore/makemeahanzi) | yes | NOASSERTION (Other) | unknown | 2026-03-08 | slowing | 2,786 stars |  |
| [hanzi-writer](https://www.npmjs.com/package/hanzi-writer) | yes | MIT | permissive | 2025-09-17 | slowing | 33,783 dl/wk | repo chanind/hanzi-writer: slowing, 5,096 stars |
| [ts-fsrs](https://www.npmjs.com/package/ts-fsrs) | yes | MIT | permissive | 2026-11-22 | active | 444,599 dl/wk | repo open-spaced-repetition/ts-fsrs: active, 911 stars |
| [pinyin-pro](https://www.npmjs.com/package/pinyin-pro) | yes | MIT | permissive | 2026-10-10 | active | 755,080 dl/wk | repo zh-lx/pinyin-pro: active, 4,785 stars |
| [hanzi-writer-data](https://www.npmjs.com/package/hanzi-writer-data) | yes | SEE LICENSE IN ARPHICPL.TXT | unknown | 2018-10-01 | stale | 30,321 dl/wk | repo has no LICENSE file (only package metadata claims a license) |
| [wanakana](https://www.npmjs.com/package/wanakana) | yes | MIT | permissive | 2026-06-29 | active | 191,912 dl/wk | |
| [opencc-js](https://www.npmjs.com/package/opencc-js) | yes | MIT AND Apache-2.0 | permissive | 2026-08-22 | active | 935,874 dl/wk | |
| [kuroshiro](https://www.npmjs.com/package/kuroshiro) | yes | MIT | permissive | 2026-10-05 | active | 51,596 dl/wk | |
| [WaniKani/WanaKana](https://github.com/WaniKani/WanaKana) | yes | MIT | permissive | 2026-06-29 | active | 948 stars |  |

Sources: App Store listings (LingQ, Chinese Guru, ChineseSkill, Toku Reader), tofugu.com Tenjin Reader entry, r/LearnJapanese threads (via reddit mirrors), community.wanikani.com, clozemaster.com and migaku.com blogs (vendor blogs, weigh accordingly).

## Repo audit, 2026-12-13
_After F17-F23. Checked: size, dependencies, unused files, duplicate code, recorded audio, docs._
- **Size.** 28 MB tracked: recorded audio 16 MB (2,275 clips), dictionaries 11 MB (needed for pasted texts), code 1.3 MB. Neither big folder is precached by the offline worker (`build/offline.ts`), so visitors only download what they use. Git history 20 MB packed. Nothing to remove.
- **Recorded audio.** 0 orphan clips (every file is still spoken somewhere). 416 strings have no clip yet (zh 59, ja 190, ko 167): the words added by F21-F23. Run `node scripts/gen-audio.mjs` on a Mac to record them; until then the device voice reads them.
- **Dependencies.** All 8 runtime dependencies are used; `npm audit` finds 0 vulnerabilities.
- **Duplicate code removed.** Hear the difference, Verb forms and Tone changes each had their own copy of shuffle, of the "every item before repeats" round picker and of the end screen. Now one `deal()` in `src/core/exercises.ts` (tested), one `DrillEnd` in `src/ui/DrillEnd.tsx`, and one seeded random for tests in `src/core/__fixtures__/rng.ts`. Net -70 lines.
- **Checks.** 285 tests pass, typecheck and build clean, lint at the same 12 style warnings as before (none new).
- **Docs.** README said Korean was a preview and audio was text-to-speech only; STATUS.md stopped at 2026-12-07. Both updated. AWAY_REPORT.md is a dated report from 2026-12-08 and is left as a record.
