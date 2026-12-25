# LangHub: PRD
_v1 · 2026-12-07 · Source: 01-brief.md · Status: approved 2026-12-07_

## 1. Problem & value
**Problem:** A self-taught Mandarin/Japanese learner needs separate tools for script drills, SRS flashcards, grammar and reading, and those tools don't share vocabulary or progress. Today they switch between Duolingo, Anki and readers, and streak mechanics punish missed days.
**Value proposition:** LangHub lets a learner do the whole daily loop (script → review → sentence → read) for Chinese or Japanese in one app, where every word met in reading or script practice feeds one SRS deck.
**Success looks like:**
- The user does a daily session 5+ days/week for a month without opening another app.
- A new language (Korean) can be added as a content pack plus one config file, with no core code changes.
- MVP live (deployed URL) within ~2 weeks.

## 2. Users
- **Primary:** the user: beginner→intermediate in Mandarin (priority 1) and Japanese (priority 2), studying on a laptop or phone browser.
- **Secondary (later):** other self-taught CJK learners, if it becomes a product.

## 3. Features
### MVP (max 7)
| ID | Feature | Acceptance criterion | Source |
|---|---|---|---|
| F1 | **Dashboard + Today session**: language toggle (zh/ja), daily XP goal ring, gentle streak with freeze days, module nav, one "Start today" button that chains due reviews + a script lesson + a reading | Given a fresh browser, when I open the app and press Start today, then I get a mixed session and the goal ring fills; switching language swaps all content and progress | stated (+ streak freeze inferred) |
| F2 | **Japanese script trainer**: Hiragana / Katakana / Kanji tabs; character grid with mastery shading; tap-to-match, audio-to-character, stroke-order animation + "write it" quiz, radical breakdown for kanji; furigana toggle | Given the Hiragana tab, when I finish a lesson of 5 kana, then their mastery updates on the grid and I can replay stroke order for each | stated |
| F3 | **Mandarin script & tone trainer**: Pinyin chart (initials × finals with audio), tone drills (hear → pick tone 1–4 + neutral, tone pairs), Hanzi recognition with stroke order + radicals; Simplified/Traditional toggle | Given the Tones tab, when I hear a syllable and pick a tone, then I get instant feedback with the tone contour drawn, and the toggle switches every Hanzi on screen | stated |
| F4 | **Unified vocab SRS** (FSRS scheduling): one deck per language; cards show word, reading (pinyin/furigana), meaning, example sentence, audio; any word can be added from F2/F5/F6 | Given 20 seeded cards, when I review and grade them, then next-due dates follow FSRS and the dashboard "due" count drops | stated (FSRS inferred) |
| F5 | **Sentence builder / grammar in context**: short grammar points (e.g. 了, 是…的, は vs が, て-form) each with an explanation + tap-the-tiles-in-order exercises and translate-choice | Given a grammar point, when I order the tiles correctly, then I get the sentence read aloud and the point's progress increases | stated |
| F6 | **Graded reader**: short beginner/intermediate passages per language; tap a word for reading + meaning + "add to SRS"; furigana / pinyin toggle; read-aloud | Given a passage, when I tap a word and add it, then it appears as a new card in F4 | stated |
| F7 | **Language-pack architecture + local persistence**: each language = a pack (scripts, vocab, grammar, readings, locale/TTS config) registered in one place; progress in localStorage behind a storage interface; JSON export/import | Given a stub `ko` pack with 5 items, when I register it, then it appears in the toggle and F4/F6 work for it with no core changes | stated (export inferred) |

### Next milestone (M2)
_Proposed by /away 2026-12-07. **F9–F12 approved by the user 2026-12-08 and built on branch `m2`**; F8 not chosen (grammar v2's typed drills cover part of it). Each answers a learner complaint from the 03-audit.md research._

Build notes (2026-12-08): F11 splits words with the browser's `Intl.Segmenter` plus a dictionary longest-match (no kuromoji/kuroshiro, ~12 MB saved) and a small Japanese deinflector; readings come from the dictionaries (CC-CEDICT, JMdict common words, both CC BY-SA 4.0), built by `npm run fetch:dict`. F12 uses a build-generated service worker (no plugin); the dictionaries are cached on first use, not at install.

| ID | Feature | Problem → value | Acceptance criterion |
|---|---|---|---|
| F8 | **Production drills** _(built 2026-12-13 on branch `recall-cards` as "recall cards": a second FSRS card per word, added when the word's card graduates (or on "I know this"), due the next day; meaning → type the word; zh checks tones only when tone numbers or marks are typed; Settings → Recall cards turns it off)_: reverse cards (English → type the word: romaji→kana via WanaKana, pinyin with tone numbers for zh) | Duolingo-style apps train recognition, not recall; learners plateau. Typing the answer builds active recall. | Given a card in the deck, when I see its English meaning and type `xue2sheng` (or `gakusei`), then it is accepted, marked correct and scheduled by FSRS as a separate "production" card |
| F9 | **Listening mode**: sentence builder and reader lines played audio-only (no English, text hidden until answered), plus a dictation drill | Common complaint: no listening practice at natural speed. | Given a grammar exercise in listening mode, when I hear the sentence and order the tiles, then the text and translation appear only after I check |
| F10 | **Review load guard**: daily review cap, "light day" button (reviews only, no new cards), leech flag for cards with ≥ 6 lapses | Anki review burnout is the top SRS complaint; a gentler load keeps the streak alive without punishment. | Given 200 due cards and a cap of 100, when I start reviews, then I see at most 100 (most overdue first) and the dashboard says how many are deferred |
| F11 | **Bring your own text**: paste any Chinese/Japanese text, auto-segment + readings (pinyin-pro / kuroshiro), tap to look up and save | Learners want to read what they like, in one app (fragmentation complaint; LingQ's core loop). | Given pasted text, when I open it in the reader, then each word is tappable with a reading, and words found in the dictionary can be saved to the deck |
| F12 | **Installable + offline (PWA)** | Studying on the go without network; the app already keeps everything local. | Given the app installed on a phone, when it is offline, then every module except Chinese stroke animation works |

### Grammar v2: built 2026-12-07 (branch `grammar-v2`)
_Asked for by the user: better grammar section, more material, cleaner UI keeping only Duolingo's good parts, and methods from trusted sources. Extends F1 and F5. Sources are listed in the app under "How it works" (`src/screens/Method.tsx`)._

| ID | Change | Based on | Acceptance criterion |
|---|---|---|---|
| G1 | **Grammar units**: 20 zh + 21 ja patterns (was 7 + 6) in 4 units each, with "can-do" goals, status chips, search | Graded syllabus (HSK 1–2 / JLPT N5 scope) | Grammar page lists units with progress; every point has ≥3 exercises, a unit and a known-good focus word (pack tests) |
| G2 | **Explain first, plus common mistakes**: each lesson opens with the explanation; points list the typical error and related points | Explicit instruction works (Norris & Ortega 2000); Duolingo's top complaint is unexplained grammar | Starting a lesson shows the pattern card before any question |
| G3 | **Recognition → production drills**: choose the missing word → build the sentence → type it (romaji→kana / pinyin, tones optional) + "which sentence is correct?" | Output hypothesis (Swain); retrieval practice | A lesson contains choose, build, type and fix drills; a missed drill comes back at the end |
| G4 | **Spaced, interleaved grammar review**: finished points get an FSRS card; reviews mix 2 drills per due point without naming the pattern; a miss = Again | Spacing + retrieval (Karpicke & Roediger 2008), interleaving (Rohrer & Taylor 2007), grammar flashcards (Serfaty & Serrano) | Finishing a lesson schedules the point; "Review (n)" shows when due; Today puts grammar review before new material |
| G5 | **Today = four strands**: card review → grammar review → new words → script → new pattern → best-coverage story, max 5 steps | Nation's four strands (2007) | `today.test.ts` |
| G6 | **Reading coverage**: each story shows % of its words in your deck (Comfortable ≥95% / Stretch / Challenging); Today picks the most comprehensible unread story | Hu & Nation (2000) 95–98% coverage | Story cards show the badge once the deck has words |
| G7 | **Navigation**: sidebar grouped Learn / Practice / Library; phone bar Today · Grammar · Cards · Read · More; new "How it works" page | Keep: short sessions, goal, streak with freezes, instant feedback, a path. Drop: hearts, leagues, unexplained grammar | All screens reachable on desktop and phone |

### Next milestone (M3): proposed
_Proposed by /away 2026-12-08, needs review. M2 is done and the roadmap was empty, so this is one milestone's worth (4 items). Sources: Migaku/Clozemaster/Mandarin Mosaic sentence-mining guides (vendor), LingQ forum, Korean batchim guides (cursa.app, Teuida, KoreanClass101)._

| ID | Feature | Problem → value | Acceptance criterion |
|---|---|---|---|
| F13 | **Korean pack v1** _(content built 2026-12-08 on `m3`: 5 Hangul sets incl. the 7 batchim sounds, 8 grammar points in 2 units, 85 words, 3 stories, sound chart with linking/nasalization. plus Practice → Syllable builder and Sound changes drills (linking, nasalization, tensing))_: Hangul trainer (letters → syllable-block builder), the 7 final sounds plus linking/nasalization drills with audio, ~80 words, 6 grammar points, 2 stories | Korean is the stated third language; F7 only proves a stub. Beginners trip on batchim (neutralized finals, linking 국물→[궁물]) and lean on romanization. | Given Korean selected, when I finish the first Hangul lesson, then I can build 가/각/국 from letters, hear each, and the stub-pack test is replaced by a full pack test (every word resolves) |
| F14 | **Sentence cards (cloze)** _(built 2026-12-08 on `m3` for stories; pasted texts share the reader, so they work too)_: in any story or pasted text, "Save sentence" on a tapped word makes a card with that word blanked; reviewed by FSRS with the rest of the deck | Words learned in context stick better than isolated words (the sentence-mining loop of Migaku/LingQ); F11 already gives the texts. | Given a pasted text, when I tap 才 and choose Save sentence, then a card shows the sentence with 才 blanked, accepts typed or chosen 才, and appears in Flashcards on its due date |
| F15 | **Progress stats** _(built 2026-12-08 on branch `m3`: forecast, 30-day retention, card maturity, reviews per day; "words known over time" and "time studied" dropped, no history is stored for them)_: review forecast (next 7 days), retention % (last 30 days), words known over time, time studied | Load guard (F10) caps reviews but the learner can't see what's coming; Anki's stats are a frequently used feature. | Given 30 days of reviews, when I open Stats, then the forecast matches the FSRS due dates and retention = correct / total reviews in the window |
| F16 | **"Report a mistake" on content** _(built 2026-12-08 on `m3`: 🚩 on story lines, grammar examples and word cards)_: flag any sentence, reading or meaning with a note; flags are kept locally and exported as a list | No zh/ja content has been checked by a native speaker yet (D3); a cheap way to collect fixes while studying or from a native-speaker reviewer. | Given a sentence in a lesson, when I flag it with a note, then it appears in Settings → Reported mistakes and in the JSON export |

### Content pass 2026-12-08 (run 2)
Vocabulary +62 words in zh and +66 in ja (family, colors, numbers 4-9, body, adjectives, common verbs). Unchecked by a native speaker (see D3).

Korean +50 words (family, colors, native numbers 4-10, body, places, adjectives, verbs), bringing ko to 135. Same caveat (D3).

### Korean content pass (2026-12-08, branch `ko-content`)
Korean grammar 8 → 22 points in 4 units, to match zh/ja: 도 (unit 1); past -았/었어요, 안, 하고 (unit 2); new unit 3 "Wants and abilities" (-고 싶어요, -(으)ㄹ 수 있어요, 못, -고 있어요, -(으)세요/주세요); new unit 4 "Connecting ideas" (-고, -지만, -아서/어서, -(으)ㄹ 거예요, -(으)ㄹ까요?). Each has ≥4 drills and a common-mistake card. +15 words, 3 new stories (주말, 약속, 한국어 공부), so ko has 6. Also fixed: Korean was shown and spoken without spaces between words (tokens were joined like Chinese/Japanese). Packs now have a `spaced` flag (ko) used by display, speech, cloze cards and the audio keys; the ko clips were re-rendered with spaces and the generator now prunes unused clips and retries a hung `say`. Unchecked by a native speaker (see D3).

### Story pass (2026-12-08, branch `stories-2`)
Chinese and Japanese had only 4 short stories each. +6 each (zh: 我的家, 你喜欢什么？, 下雨了, 去医院, 我去过北京, 学中文; ja: 私の家族, 雨の日, カフェで, 日曜日の約束, 日本語の勉強, 東京の一日), 2 per level, each built on the existing grammar points (有/也/都/呢/吧/了/正在/因为…所以/过/比/如果…就; ～ています/から/～ませんか/～ましょう/～たい/past adjectives). New words they needed: zh +9 (疼, 药, 北京, 好吃, 交, 还, 声调, 汉字, 故事), ja +14 (日曜日, 家族, ケーキ, 大丈夫, 漢字, 単語, 覚える, 来年, 先週, 東京, お寺, 昼, ホテル, 休む) plus glossary entries; ja accents refreshed (180/181). Recorded audio rendered for every new line. Unchecked by a native speaker (see D3).

### Grammar unit 5 (2026-12-09)
zh "Telling more": Verb + 得 complement, sentence-final 了 (change / not anymore), 快 … 了, …的时候, 从 … 到. ja "More patterns": から … まで, より, ～てもいいですか, ～たことがあります, 前に / 後で. Each with explanation, 2 examples, 3-4 exercises, a common mistake and recorded audio. Distractors were checked by hand so no "wrong" option is also grammatical (e.g. 東京に電車で行きます, 我们就到了 were dropped). New words: zh 时候, 从, 到, 点, 岁 (+得); ja 前, 後 (+まで, より, こと, もの). zh 25 points, ja 26. Korean got the same unit 5 the next run: -(으)면, 보다 (더), -아/어도 돼요?, -(으)ㄴ 적이 있어요, -기 전에 / -(으)ㄴ 후에 (ko 27 points; +전, 후 and glossary 더, 되다, 적). Unchecked by a native speaker (D3).

### Draw to look up (2026-12-09, approved with the backlog)
Library → Draw to look up (zh, ja). Draw a character; after each stroke the closest of the course's characters (script lessons + every character in your deck: ~345 ja, ~240 zh) appear, tap one for its reading and the words that contain it. No model: drawn strokes and reference strokes (KanjiVG paths for ja, now fetched for every kanji in the content; hanzi-writer-data medians from the CDN for zh) are scaled to a unit box and compared stroke by stroke, the better of in-order alignment (missing/extra strokes allowed) and an order-free nearest-stroke assignment, so wrong stroke order or direction is tolerated. Synthetic test (distorted reference strokes, every character): ja top-5 99% (top-1 92%; misses are look-alikes like ゆ/ゅ, ニ/二), 99% with strokes swapped and reversed; zh top-1 100%/99.6%. ~2 ms per lookup. Characters outside the course aren't recognized: that would need full stroke data for thousands of characters or a model.

### Study reminders (2026-12-09, approved with the backlog)
Settings → Daily reminder. No push server, so: (1) "Add to calendar" downloads an .ics with a daily event and an alert at the chosen time; calendars fire it with LangHub closed, on every device. (2) "Notify while open": a browser notification at that time if no XP was earned today (says how many cards are due), only while LangHub is open in a tab or the installed app; tapping it focuses/opens the app. Real web push with the app closed would need a push server (VAPID + a small backend).

### Anki import / export (2026-12-09, approved with the backlog)
Settings → Anki. Export: the deck (words with a card) as an Anki "notes in plain text" file with headers (#notetype:Basic, #deck:LangHub::<language>; Front = word, Back = reading · meaning · example). Import: .apkg/.colpkg (zip → collection.anki21b zstd / anki21 / anki2, read with sql.js), or Anki text/CSV exports. Each note's field in the target script is the word, the first Latin field the meaning; readings from the pack dictionary (CC-CEDICT/JMdict) or a kana/pinyin field. Course words get a card, others become your own words. sql.js (~700 KB wasm) loads only on import and isn't precached for offline. Tested end to end in Chromium with an old-format and a zstd-format package.

### Grammar unit 6 (2026-12-09)
zh "Going further": 越来越, 一 … 就, 还没 … 呢, 别, Verb 了 + duration (vs. time point). ja "Plain forms at work": ～ないでください (introduces the ない-form), ～と思います (plain forms), ～ながら, ～たほうがいい, ～つもり. ko "Going further": -지 마세요, -아/어야 돼요, -(으)려고 해요, -(으)면서, -(으)ㄹ게요. Distractors screened for accidental correctness (e.g. 更/很 for 越来越, 不/没 for 别, 가도 for 가야). zh 30 points, ja 31, ko 32, with audio. Unchecked by a native speaker (D3).

### Unit-6 stories (2026-12-09)
+2 intermediate stories per language on the unit-6 grammar: zh 晚了, 学做饭; ja 風邪, 歌と日本語; ko 감기, 아침 운동. New words: ja 風邪 (+お大事に, でも, まだ, だから); ko 감기, 약, 아프다, 달리다 (+같다). 14 stories per language. Unchecked by a native speaker (D3).

### Unit-5 stories (2026-12-09)
+2 intermediate stories per language built on the unit-5 grammar, so those points have "See it in a story" links: zh 从早到晚, 妹妹的生日; ja 旅行の話, 休みの日; ko 여행 이야기, 도서관에서. New words: zh 回, 生日, 唱; ja 京都, 去年, 日; ko 제주도, 작년, 따뜻하다, 도서관, 빌리다. 12 stories per language. Unchecked by a native speaker (D3).

### Korean stories 2 (2026-12-08)
Korean had 6 stories, all beginner. +4: 날씨 and 카페에서 (elementary), 서울 여행 and 생일 (intermediate), tagged with their grammar (past, -아서, 안, -지만, -(으)ㄹ 거예요, -세요/주세요, -(으)ㄹ까요, -고, -(으)ㄹ 수 있어요, -고 싶어요, 못, -고 있어요). +15 words (비, 케이크, 괜찮다, 서울, 시장, 떡볶이, 물어보다, 생일, 선물, 만들다, 꽃, 노래하다…), glossary entries, recorded audio. Each language now has 10 stories over three levels. Unchecked by a native speaker (D3).

### Story ↔ grammar links (2026-12-08, branch `story-grammar`)
The backlog's "story-based units" without the lock (gating was the uncertain part). Every story (26) is tagged with the 2–7 grammar points it features, hand-picked: matching on key words was too noisy (が as subject read as "likes", 在 as both "at" and "-ing"). A test checks each tag's key word really appears in its story. Story page: "Grammar in this story" chips, ✓ when learned, each opening its lesson. Story list: "N new grammar points" per card. Grammar page: "See it in a story" now lists only tagged stories (was every story containing the particle). Today session picks the next story by lowest level, then fewest unlearned grammar points, then most known words.

### Numbers (F17, 2026-12-11, merged 2026-12-12)
_Built after "keep building" with the approved backlog done; kept (D9)._ Practice → Numbers, for zh, ja and ko: six sets (1-99, 100-9,999, big numbers, prices, clock times, dates), each as **Hear it** (the figure is spoken, type it in digits: 7:30, 5/12, 12.5) and **Say it** (see ¥3,450 / 7:30 / May 12, pick how it is said from 4). Distractors are near misses (digits swapped or nudged, a place too many or too few, month and day swapped) so the structure has to be read, not guessed from length. Generated by rule in `src/packs/<id>/numbers.ts`, not hand-written lists: zh 零 for gaps, 两 before 千/万 and measure words, 十 vs 一十, 块/毛 prices, 点/分/半, 月/号; ja sound changes (さんびゃく, ろっぴゃく, はっぴゃく, さんぜん, はっせん, いっせんまん), よじ/しちじ/くじ, ふん/ぷん, しがつ/しちがつ/くがつ, the irregular days (ついたち … はつか), 4円 よえん; ko Sino-Korean for counting, money, minutes and dates, native hours (한 시 … 열두 시), 유월/시월, spacing by 만. Tables of known readings are tested (`src/packs/numbers.test.ts`). Audio is browser TTS (no recorded clips: the figures are random); Japanese is spoken from the kana so the voice can't misread 四時. Pinyin shows dictionary tones (一 sandhi isn't marked). Not checked by a native speaker (D3), though the rules are textbook ones.

### Counting things (F18, 2026-12-11, merged 2026-12-12)
_Kept with F17 (D9)._ A seventh Numbers set, **Counting things**, for all three languages: a picture and a count (3 cats 🐈, 25 years old 🎂). **Hear it**: the phrase is spoken, type how many. **Say it**: pick the phrase from 4, where the wrong ones are mostly the same thing and count with the wrong counter (三本猫 for 三只猫, 고양이 세 개 for 고양이 세 마리), so the counter has to be known, plus the right counter one or ten off. zh: 个, 本, 张, 只, 杯, 件, 辆, 瓶, 条 with a noun each, 两 for 2, Traditional given for the whole phrase (兩隻貓). ja: つ, 人, 本, 枚, 匹, 冊, 杯, 歳 with each reading 1-10 written out (ひとり, さんぼん, いっぴき, じゅっさい), since the sound changes are irregular. ko: native numbers shortened before a counter (한/두/세/네/스무), 개, 명, 마리, 권, 잔, 병, and 살 up to 99 (스물다섯 살). The hub shows a short list of counter tips. Not checked by a native speaker (D3).

### Faster first load (F19, 2026-12-11, merged 2026-12-12)
_Not a feature you see; kept with F17 (D9)._ The app was one 698 KB script (216 KB compressed) holding every screen and all three languages. Now the first visit loads React, the home screen and only the language being learned: 290 KB plus 72-93 KB for the language (about 116-122 KB compressed, roughly 45% less). Other screens and languages load the first time they are opened. The offline worker still caches every file after the first visit, so offline use is unchanged. A tab left open across a new deploy reloads itself once if a screen it asks for is gone; a screen that can't load shows "This page couldn't load" with a Try again button instead of a blank page.

### Write from memory (F20, 2026-12-12, merged 2026-12-12)
_Answers the nice-to-have "handwriting check beyond the stroke-order quiz"; kept with F17 (D9)._ Practice → Write from memory, for zh (Hanzi) and ja (Hiragana, Katakana, Kanji); hidden for Korean (no stroke data). A round is up to 10 characters you've learned in Script, the least practised first. Each shows the sound and meaning (kana: the romaji) with audio, no outline; you draw it on a blank grid and press Check. The drawing is right when, of all characters in that set, the asked one matches best (the Draw-to-look-up matcher, `src/core/handwriting.ts`), so lookalikes from other sets (へ/ヘ, 二/ニ, 口/ロ) don't count against you. After checking you see the character, what your drawing looked like if wrong, a stroke-count note (七 has 2 strokes; you drew 3) and, when wrong or drawn out of order, the stroke-order animation. "I wrote it right, count it" overrides the checker when it's wrong about your writing; "I don't remember, show me" gives up. +10 XP a round; Script mastery is not changed. In tests a lightly distorted copy of each kanji is accepted 93%+ of the time. Chinese stroke data comes from the same CDN as the animations, so the first round of Hanzi needs a connection.

### Hear the difference (F21, 2026-12-12, merged 2026-12-13)
_Built after "keep building" once F17-F20 were merged._ Practice → Hear the difference, for zh, ja and ko: sets of words that differ by one sound the ear tends to merge. A round plays one word of a group, you pick which it was, then can replay each word to compare; 🐢 plays it slower. 10 rounds, +10 XP, and the end screen lists the groups you missed with audio. Every group comes up before any repeats, never twice in a row, and which word plays is random.
- zh: zh ch sh vs z c s (是 / 四), -n vs -ng (心 / 星), b d g vs p t k (肚子 / 兔子). Words in a group share their tones, so the tone can't give the answer away.
- ja: long vs short vowels (おばさん / おばあさん), small っ (きて / きって), small ゃゅょ (びょういん / びよういん). Spoken as kana so the voice can't misread a kanji.
- ko: plain, tense and aspirated (불 / 뿔 / 풀, 달 / 딸 / 탈), ㅓ vs ㅗ (거기 / 고기).
Tests check the groups really are minimal pairs (zh same tones and one letter of pinyin apart; ko one jamo apart; ja one kana apart). New words have no recorded audio until `scripts/gen-audio.mjs` is re-run on a Mac; until then the device voice reads them, and how clearly it separates the pair depends on the voice. Unchecked by a native speaker (D3). Research note on How it works: Bradlow et al. (1997).

### Verb forms (F22, 2026-12-13, merged 2026-12-13)
_Built after "keep building" once F21 was merged._ Practice → Verb forms, for ja and ko; hidden for Chinese, whose verbs don't change. Every course verb, worked out by rule from its class like Numbers, so no form is typed by hand. A round shows a verb, its meaning and the form asked for, with 4 choices: the right form and the mistakes learners really make. After checking, one line explains the rule for that verb. 10 rounds per form or Mixed, +10 XP, and the end screen lists the verbs you missed with their rule.
- ja (22 verbs): ます, ません, ました, ない, て, た. Classes る-verb, う-verb, する, 来る (き/こ readings), 行く (行って), ある (ない). Mistakes: wrong class (食べります, 曲がます), wrong て-pattern (飲って, 行いて), wrong row for ない (買あない, あらない).
- ko (54 verbs and describing words): -아요/-어요, -았어요/-었어요, -고 싶어요 (action verbs), -(으)세요 (action verbs except 먹다/자다, which use 드세요/주무세요). Rules: vowel harmony, vowel shrinking (봐요, 마셔요, 줘요; 쉬어요 doesn't shrink), ㅡ dropping (써요, 바빠요), 하다 → 해요, ㅂ-irregular (더워요), ㄷ-irregular (들어요), ㄹ dropping before 세요 (사세요, 만드세요), 아니에요. Mistakes: swapped harmony (먹아요, 앉어요), unshrunk ㅏ (가아요), irregular ignored (덥어요, 듣어요), 으 in the wrong place (읽세요, 살으세요). Correct but bookish spellings (보아요, 하여요) are never offered as wrong. Korean forms show without romanization.
Tests list the expected forms for every verb and form, and check every course verb has a class. Recorded audio for the forms needs `scripts/gen-audio.mjs` re-run on a Mac. Unchecked by a native speaker (D3).

### Tone changes (F23, 2026-12-13, merged 2026-12-13)
_Built after "keep building" once F22 was merged; Chinese has no verb endings, so this is its rule-based drill._ Tones now has a Tone changes card listing the three rules, and a drill: a word with its written (dictionary) tones, pick how it is said from 2-3 choices, then hear it and read the rule for that word. 10 rounds, +10 XP, end screen lists the missed words with audio.
- 3rd + 3rd: the first becomes 2nd (你好 ní hǎo, 水果 shuí guǒ). Controls where nothing changes (老师, 很忙).
- 不: bú before a 4th tone (不是, 不客气), bù otherwise (不吃, 不好).
- 一: yí before a 4th tone (一个, 一样), yì before 1st-3rd (一天, 一起, 一点), yī as a number (第一, 十一, 一月, 一号).
41 two- and three-syllable words, each with its numbered pinyin; how it's said, the wrong choices and the explanation are worked out by rule, and a test lists the expected spoken form for every word. Wrong choices: no change, the change on the wrong syllable, or the wrong 一/不 tone. The voice reads the characters, so it says them with the changes. Three-in-a-row 3rd tones (我很好) are left out: how they split depends on phrasing.

### Timed re-read (F24, 2026-12-13, merged 2026-12-13)
_Built after "keep building" once F8 recall cards were merged. Fills Nation's fluency strand: easy, already-known material read under some time pressure. Timed repeated reading raised both reading rate and comprehension in Chang & Millett (2013, Reading in a Foreign Language 25(2), https://nflrc.hawaii.edu/rfl/item/276)._ A finished story shows "Timed re-read". Read the whole story at a comfortable pace and tap Done; the app shows characters per minute (kanji, kana, hanzi or Hangul syllables, no punctuation), then 3 checks: pick the English meaning of a line, the wrong choices being other lines of the same story. A run is saved only with 2 of 3 understood, so speed never beats meaning; the last 10 runs per story are kept and the start screen shows last, best and first. +5 XP. No tap-to-look-up while timed.

### Wider layout and learning path (F25, 2026-12-13)
_Asked by Aaron: pages sat in one narrow centered column, and How it works needed a numbered guide to using the app and the order to learn each language in._ Pages now use the width of the screen (up to 72rem) and card grids go to three columns on wide screens; Today and Stats split into two columns. Text-heavy pages (Settings, a grammar lesson, a story, My words) stay at a readable width, left-aligned. How it works is now five numbered sections: how to use LangHub each day, your path in the current language, how you progress, why it works (the existing principles), and what was kept and left out. The path is pack data (`path` on the pack, `src/packs/<id>/path.ts`), each stage with what to learn, links to where it lives, when to move on, and mastery bars for its script sets. Order: Japanese learns hiragana first with its sounds (each kana is one sound, so pronunciation comes with the script, not after), then katakana alongside first words, then kanji through known words as most courses do; Chinese starts with pinyin and tones before characters; Korean starts with basic Hangul and syllable blocks, then the rest of Hangul, then sound changes.

### Mistakes (F26, 2026-12-24, merged 2026-12-24)
_Practice drills showed what you missed at the end of a round and then forgot it, and the daily session never touched them._ An answer missed in Numbers, Verb forms, Tones, Tone changes, Hear the difference or Sound changes now comes back after 1 day, then 3, 7 and 16 days. Right each time and it is fixed; another miss starts it over. Practice → Mistakes lists what is waiting, when each comes back and how far along it is (✕ removes one). Up to 10 due a day are asked in Start today, right after the reviews, on top of the usual five steps; they count as reviews, so a light day keeps them. A round mixes drills, shows the rule after each answer and asks a miss once more at the end. Getting one right early (Practise early) doesn't move its date.
Fixed steps rather than FSRS: there is no "hard/easy" to grade, and a mistake should end, not become a card for life. Stored per language as `slips` (key = drill + item; the question is rebuilt from the pack with fresh options), so it is in Export/Import and an item later removed from a pack is skipped. Not covered: Flashcards, grammar and characters (own schedules), Write from memory (already asks the least practised first), Syllable builder and Listening.
Also: the end of Start today offers one Practice drill, a different one each day; the desktop sidebar scrolls when the window is shorter than the menu (Settings could be cut off); a verb rule no longer names its class twice.

### A sentence on every word card (F27, 2026-12-25, on branch `word-sentences`, not merged)
_F4 promises word + sentence + audio on a card, but only 13 of 194 Chinese, 14 of 187 Japanese and 13 of 173 Korean words had a sentence._ Every course word now has at least one, with the word highlighted. Most are borrowed from the course's own grammar points and stories, so the learner meets them again in Grammar and Read; the rest (31 Chinese, 43 Japanese, 43 Korean) were written for this, using course words only. **Unchecked by a native speaker (D3)**; the 🚩 on the card reports one.
Which sentence: the word's own hand-picked one first, then the one with the fewest words not yet in your deck, then the shortest. A card moves through its first three from review to review, so a word isn't learned as part of one fixed line. Shown on New words, Review and Recall cards, and exported to Anki. Left out: lines over 10 words, the "wrong" half of common mistakes, and lines that use the word as a helper (在 before a verb, 快…了, ～ている, ～たことがある, -고 있다, -ㄹ 수 있다; each pack lists its own in `helperUses`). A word saved from your own text keeps the line it was found in.
Audio: about six in ten of the sentences shown (with F28's words) have a recorded clip already; the rest use the device voice until `scripts/gen-audio.mjs` is run on a Mac.

### More everyday words (F28, 2026-12-25, on branch `word-sentences`, not merged)
_At 8 new words a day the course ran out after about 24 days, and it had no word for table, ticket, summer or why._ 208 more words, each with its own sentence: 70 Chinese (now 264), 71 Japanese (258), 67 Korean (240). Picked by gaps in daily topics: places in a room and a town, travel, food, seasons, days, family, work, clothes, and the question words how, why, when and how much. They come after the older words, so nobody's order changes. The 12 new Korean verbs and adjectives are in Verb forms; Japanese has pitch accents for all but お酒. **Unchecked by a native speaker (D3)**, and on the device voice until `scripts/gen-audio.mjs` is run on a Mac.

### Nice-to-have
- Handwriting input check for characters (draw and get graded), beyond the stroke-order quiz: **built 2026-12-12 as F20 Write from memory** (merged 2026-12-12)
- Listening-only mode / shadowing with mic recording: listening built as F9; **shadowing built 2026-12-08 by /away** (Practice → Shadowing: hear a line, record yourself, play both back, self-rate; recordings stay in memory, never saved; no automatic scoring). **Pitch overlay added 2026-12-08** (branch `shadow-pitch`): after recording, your pitch line is drawn over the recorded voice's (YIN pitch tracking in the browser, centred on each speaker's middle, stretched to the same length). No score: on real clips a whole-sentence distance couldn't tell the same sentence in another voice from a different sentence. Needs a recorded clip for the line (not Traditional zh / pasted text).
- PWA install + offline: built as F12
- Dark mode: **built 2026-12-08 by /away** (Settings → Appearance: Auto / Light / Dark; Auto follows the device)
- Pitch-accent marks for Japanese: **built 2026-12-08** (branch `pitch-accent`). Word cards and the story word popup draw a line over the high morae and a hook at the drop, with a faint が that shows whether a following particle is high (平板) or low (尾高); the type (平板/頭高/中高/尾高) is named under the reading, plus any second accent. Data: Kanjium (CC BY-SA 4.0, same share-alike terms as JMdict, see D5), filtered at build time to our 167 study words (166 found, いいえ has no entry and shows plain). Toggle in Settings. Not shown on grammar sentences or pasted texts (accent changes in phrases and conjugations; a phrase-level model is out of scope).

### Later / not now
- Korean pack (Hangul trainer) as the first proof of F7 beyond the stub
- Accounts + cloud sync (Supabase or similar), multi-device
- Import your own text / Anki decks; full dictionary lookup on arbitrary text (CC-CEDICT, JMdict)
- AI tutor / conversation practice, speech scoring
- Leaderboards / social

### Non-goals
- Korean content in the MVP (only the stub pack that proves F7)
- Punitive mechanics: no hearts/lives that block learning, no streak loss without a freeze buffer

## 4. Technical approach
- **Stack (suggested):** Vite + React + TypeScript + Tailwind, deployed as a static site (Vercel). Fastest path to a usable MVP and matches CRUX/Slipwave; the storage interface keeps a later move to a backend (or to Next.js) cheap.
- **Architecture sketch:**
  ```
  UI modules (Dashboard, Script, SRS, Grammar, Reader)
        │ use
  Core engines (session builder, FSRS scheduler, exercise generators, TTS service)
        │ read                         │ write
  Language packs (/packs/zh, /packs/ja, /packs/ko-stub)    Storage adapter (localStorage → later API)
  ```
- **Data:** `LanguagePack {id, locale, ttsLang, scripts[], vocab[], grammar[], readings[], features{tones?, furigana?, variants?}}`; `Progress {lang, cards: FSRS state per vocab id, charMastery, grammarProgress, xpByDay, streak}`. All local; packs are static JSON/TS.
- **External dependencies:** browser Web Speech API for audio (free; voice quality depends on OS); stroke-order data and an SRS library to be chosen in the audit. No paid services.

## 5. Edge cases & risks
| Risk / edge case | Impact | Mitigation or spike |
|---|---|---|
| Browser TTS lacks a zh-CN or ja-JP voice on some machines, or reads single tones wrongly | Audio exercises (F2, F3) break | **Spike 1:** test `speechSynthesis` voices on Windows Chrome/Edge + phone; fallback = pre-recorded tone audio for the ~400 pinyin syllables if a free-licensed set exists |
| Stroke-order data licenses (likely share-alike / LGPL-style) | Matters if sold | Audit flags it; keep data in a separate, attributable package |
| Japanese kanji stroke order needs different data from Chinese hanzi (same character, different strokes) | Wrong stroke order taught | Use a Japanese-specific source for ja; test 5 differing characters (e.g. 必, 右) |
| Hand-authoring enough content is slow | MVP delayed | Seed small: ~46+46 kana, 50 kanji, 100 hanzi, 150 vocab/lang, 6 grammar points, 4 readings/lang; packs grow later |
| localStorage wiped / 5 MB limit | Progress lost | JSON export/import (F7); store progress only, not content |
| Simplified/Traditional mapping is not 1:1 | Wrong characters shown | Store both forms per item in content instead of converting at runtime |

## 6. Assumptions to confirm
- [ ] Stack = Vite + React + TS + Tailwind (you left the stack question open; Next.js is the alternative if accounts come soon)
- [ ] Core action = one daily "Today" session that chains the modules
- [ ] Audio = free browser TTS for the MVP, not recorded audio
- [ ] Scheduler = FSRS (not SM-2)
- [ ] Streak = gentle, with freeze days; no hearts/lives
- [ ] Might be sold later → share-alike/copyleft data gets flagged in the audit
- [ ] MVP content volume as listed in the risks table is enough
- [ ] Korean ships only as a stub pack in the MVP

## 7. Open questions
- Recorded audio worth paying for later?
- Mobile: is a responsive web/PWA enough, or is a native app planned?

<!-- Stage 4 appends "## 8. Build Acceleration" below this line -->

## 8. Build Acceleration
_From 03-audit.md, checked 2026-12-07. License flags are not legal advice._

### Verdict: Build
Apps exist that cover one language well (Chinese Guru, ChineseSkill for zh; Tenjin for ja) or one mode across both (LingQ's reader). None found combines Duolingo-style script + tone trainers, one SRS deck fed from every module, and reading for both Chinese and Japanese on the web. That combination, plus non-punitive streaks and context-first cards (word + sentence + audio), is the gap. All core libraries are MIT; only the stroke-order *data* carries share-alike/LGPL-style terms.

### Direct competitors
| Product | Pricing | Does that we won't | We do that it doesn't |
|---|---|---|---|
| LingQ | subscription | Huge imported-content library, many languages | Script + tone trainers, Duolingo-style lessons |
| Chinese Guru | free + IAP | Native iPad handwriting polish, HSK courses | Japanese, web, one cross-module deck |
| Tenjin Reader | — | Japanese text import + parsing | Chinese + tones |
| ChineseSkill | free + IAP | AI tutor, full course | Japanese, reader |
| Duolingo | free + Super | Huge course content, social | SRS with real scheduling, reading in context, no-hearts learning |

### Reusable assets
| Feature | Asset | Mode | License | Health | Notes |
|---|---|---|---|---|---|
| F1 | build: commodity | — | — | — | React + Tailwind |
| F2 | [KanjiVG](https://github.com/KanjiVG/kanjivg) subset | fork/copy (build script) | ⚠ CC BY-SA 3.0 | active | Japanese stroke order for kana + kanji; credit in About |
| F2 | [wanakana](https://www.npmjs.com/package/wanakana) | dependency | MIT · permissive | active | romaji ↔ kana |
| F3 | [hanzi-writer](https://github.com/chanind/hanzi-writer) | dependency | MIT · permissive | slowing | animation + writing quiz |
| F3 | hanzi-writer-data via CDN | service | ⚠ Arphic PL + LGPL | stale | loaded at runtime from jsDelivr; credit in About |
| F4 | [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) | dependency | MIT · permissive | active | |
| F5 | build: commodity | — | — | — | |
| F6 | build: commodity | — | — | — | hand-annotated content; pinyin-pro / kuroshiro later for user text |
| F7 | build: commodity | — | — | — | storage adapter over localStorage |

**License warnings:**
- KanjiVG (CC BY-SA 3.0): attribution required; the derived stroke JSON must stay under CC BY-SA. Keep it in its own file under `src/packs/ja/strokes/` with a LICENSE note. Fine for a sold app, as long as that data file stays share-alike.
- hanzi-writer-data (Arphic PL + LGPL): served unmodified from a CDN, with attribution. Check again before bundling it into a paid build.

### Implementation roadmap
1. **Spike: audio + stroke data** (F2, F3) · done when zh-CN/ja-JP voices are detected (with a visible fallback when missing), hanzi-writer animates 你, and a KanjiVG kana animates.
2. **Scaffold Vite + React + TS + Tailwind** · done when `npm run build` + `npm test` (vitest) pass.
3. **F7 pack registry + storage adapter** · done when zh, ja and the ko stub register and progress survives a reload.
4. **F4 SRS via ts-fsrs** · done when seeded cards schedule and the due count drops.
5. **F1 dashboard + Today session** · done when Start today chains reviews + lesson + reading and fills the goal ring.
6. **F2 Japanese script trainer** · done when the acceptance criterion holds.
7. **F3 Mandarin script + tone trainer** · done when the acceptance criterion holds.
8. **F5 sentence builder** · done when the acceptance criterion holds.
9. **F6 reader** · done when a tapped word becomes an F4 card.
10. **Polish + deploy** · done when it's live and used 5 days in a row.


### Recorded audio (2026-12-08)
Pre-rendered speech for every zh/ja/ko word, sentence and character (~1,560 clips, 9 MB, `public/audio`) from macOS voices Tingting, Kyoko, Yuna via `node scripts/gen-audio.mjs [lang]`. The player uses a clip when one exists and falls back to browser TTS otherwise (custom text, Traditional zh). Re-run the script after adding content. Check Apple's voice licence before commercial use.
