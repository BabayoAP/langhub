// Core content model. Packs (src/packs/<id>) provide data in these shapes;
// core code and screens never import a specific pack.

/** A token string, e.g. "喜欢[xǐhuan]", "食[た]べます=食べる", "说{說}".
 *  `[reading]` applies to the run of non-kana characters just before it.
 *  `{alt}` = variant form (Traditional). `=lemma` = dictionary form for lookup. */
export type TokenStr = string

/** A sentence: tokens separated by single spaces. */
export type SentenceStr = string

export interface CharItem {
  id: string
  char: string
  /** Variant form (Traditional for zh), if different. */
  alt?: string
  /** Display reading: romaji for kana, pinyin for hanzi, "ニチ・ひ" for kanji. */
  reading: string
  meaning?: string
  /** What text-to-speech says for this character (defaults to `char`). */
  speak?: string
  /** Radical / component breakdown. */
  parts?: { c: string; m: string }[]
  /** Mnemonic or note. */
  note?: string
}

export interface ScriptSet {
  id: string
  name: string
  /** Short label for the tab, e.g. "あ". */
  badge: string
  description: string
  /** Which field the quiz asks for: syllabaries ask the reading, logographs the meaning. */
  quiz: 'reading' | 'meaning'
  items: CharItem[]
  /** Optional grid layout: rows of item ids, null = empty cell. */
  layout?: (string | null)[][]
  /** Characters per lesson. */
  lessonSize?: number
}

export interface VocabItem {
  /** Word in token syntax, e.g. "学生[xuéshēng]" or "食[た]べる". */
  w: TokenStr
  m: string
  /** Example sentence + translation. */
  ex?: SentenceStr
  exEn?: string
  /** Part of speech / tag, optional. */
  pos?: string
}

/** Sentences for words no grammar point or story uses, by word: [sentence, translation] (F27). */
export type ExampleSentences = Record<string, [SentenceStr, string]>

/** Uses of a word that don't show its card's meaning, like 在 before a verb or Japanese いる after a て-form.
 *  Tested on the plain words before and after it, joined by spaces; a sentence that matches isn't borrowed for the card. */
export type HelperUses = Record<string, { before?: RegExp; after?: RegExp }>

export interface GrammarExercise {
  /** Correct sentence; its non-punctuation tokens become tiles. */
  s: SentenceStr
  en: string
  /** Extra wrong tiles. */
  distract?: TokenStr[]
  /** Other accepted orders, as plain text (no spaces or readings). */
  ok?: string[]
  /** Explicit choose-the-word item: token index to blank and the wrong options.
   *  Use when the right option can't be derived from the point's focus words (e.g. て-forms). */
  pick?: { at: number; wrong: TokenStr[] }
}

/** A typical learner error, shown as "spot the mistake". */
export interface GrammarMistake {
  wrong: SentenceStr
  right: SentenceStr
  why: string
}

export interface GrammarUnit {
  n: number
  title: string
  /** What the learner can do after the unit ("can-do" statement). */
  goal: string
}

export interface GrammarPoint {
  id: string
  /** Unit number (see LanguagePack.grammarUnits). */
  unit: number
  title: string
  /** Pattern, e.g. "A 是 B". */
  pattern: string
  explain: string[]
  examples: { s: SentenceStr; en: string }[]
  exercises: GrammarExercise[]
  /** The pattern's key words. Choose/type drills blank the first token that matches.
   *  "～ます" matches a token ending in ます (verb endings); other entries match whole tokens. */
  focus?: string[]
  /** Wrong options for choose drills (same "～" convention). Default: the other focus words. */
  confusers?: TokenStr[]
  mistakes?: GrammarMistake[]
  /** Ids of points worth comparing. */
  related?: string[]
}

export interface Reading {
  id: string
  title: string
  level: 'beginner' | 'elementary' | 'intermediate'
  /** Grammar points the story features (ids), linked both ways in the UI. */
  grammar?: string[]
  lines: { s: SentenceStr; en: string; who?: string }[]
}

export interface SoundChart {
  id: string
  title: string
  description: string
  sections: { title: string; items: { label: string; example: TokenStr; note?: string }[] }[]
}

export interface ToneSyllable { char: string; pinyin: string; tone: number }
export interface ToneWord { word: string; pinyin: string; tones: number[]; en: string }

export interface ToneSystem {
  /** Tone numbers in use; 0 = neutral. */
  tones: { n: number; name: string; contour: number[]; hint: string }[]
  singles: ToneSyllable[]
  pairs: ToneWord[]
  tip?: string
  /** F23: words whose tones change in speech, with the rule for each. */
  changes?: ToneChangeSystem
}

/** F23 Tone changes: a rule (3+3, 不, 一) and the words drilled for it. */
export interface ToneChangeRule { id: string; name: string; rule: string; example: string }
export interface ToneChangeItem {
  /** Characters, spoken by the voice. */
  w: string
  m: string
  /** Rule id, or 'none' where the tones stay as written. */
  rule: string
  /** Pinyin with dictionary tones, and as it is said. */
  written: string
  said: string
  /** Plausible wrong ways to say it (never the same as said). */
  wrong: string[]
  why: string
}
export interface ToneChangeSystem { rules: ToneChangeRule[]; items: ToneChangeItem[] }

export type StrokeSource =
  | { type: 'hanzi-writer' }
  | { type: 'svg'; load: () => Promise<Record<string, string[]>> }
  | { type: 'none' }

/** A dictionary entry for "bring your own text" (F11). */
export interface DictEntry {
  /** Headword as usually written (Simplified for zh). */
  word: string
  /** Other written forms (Traditional, kanji variants). */
  forms?: string[]
  /** Display reading (pinyin with tone marks, kana). */
  reading: string
  meaning: string
  /** Part-of-speech codes (JMdict style: v1, v5k, adj-i, vs...). */
  pos?: string[]
}

export interface Dictionary {
  /** Entries for any written form or reading, best first. */
  get(form: string): DictEntry[]
  /** Longest form worth trying when segmenting. */
  maxLen: number
}

export interface DictionarySource {
  load: () => Promise<Dictionary>
  /** Dictionary forms an inflected string may come from, with the parts of speech that inflect that way. */
  deinflect?: (s: string) => { base: string; pos: string[] }[]
  /** Token string for `surface` read as `entry`, e.g. 食[た]べました. */
  token: (surface: string, entry: DictEntry) => TokenStr
  /** Attribution shown in About and under pasted texts. */
  credit: string
}

/** Build a written block from its parts (Hangul: initial + vowel + final consonant). */
export interface BlockBuilder {
  title: string
  description: string
  initials: string[]
  vowels: string[]
  /** Final parts; '' = none. */
  finals: string[]
  compose: (initial: string, vowel: string, final: string) => string
  decompose: (block: string) => { initial: string; vowel: string; final: string } | null
  /** Blocks to build, with their romanization and an optional meaning. */
  targets: { text: string; reading: string; m?: string }[]
}

/** "How is it said?" drill: spelling changes when sounds meet. */
export interface SoundShift {
  written: TokenStr
  /** How it is said, in the native script. */
  said: string
  /** Romanization of how it is said. */
  reading: string
  /** Plausible wrong pronunciations. */
  wrong: string[]
  /** The rule in one line. */
  rule: string
}

/** How a figure is said: a token string with readings per chunk, e.g. "三百[さんびゃく]円[えん]".
 *  Korean has no reading; the Hangul already spells the sound. */
export interface NumberReading {
  t: TokenStr
  /** The spoken form, when the token's script doesn't show it (Japanese kana). Used for speech and for the "how is it said?" options. */
  say?: string
}

/** A counter or measure word: 本 (long things), 마리 (animals), 张 (flat things)… */
export interface Counter {
  id: string
  /** What it is used for, e.g. "long, thin things". */
  what: string
  /** The example being counted in English, singular and plural, e.g. ["pen", "pens"]. */
  en: [string, string]
  icon: string
  /** Highest count drilled. */
  max: number
  /** `n` of this counter's example; with `noun` (another counter's id), that counter's example counted with this
   *  counter instead (a wrong option, e.g. 三本猫). Languages that don't say the noun ignore it. */
  say: (n: number, noun?: string) => NumberReading
}

/** Numbers as they are said (F17): counting, prices, clock times, dates. */
export interface NumberSystem {
  /** A whole number, 1 to 99,999,999. */
  count: (n: number) => NumberReading
  /** A price in the main unit; `decimals` 1 allows one decimal place (Chinese 毛). */
  price: (amount: number) => NumberReading
  currency: { symbol: string; decimals: 0 | 1; name: string }
  /** A clock time, hour 1-12, minutes a multiple of 5. */
  time: (hour: number, minute: number) => NumberReading
  date: (month: number, day: number) => NumberReading
  /** Counting things (F18). */
  counters?: Counter[]
  /** The tricky bits, one line each, shown on the Numbers page. */
  tips: string[]
  counterTips?: string[]
}

/** F22: one verb form drilled in Verb forms, e.g. polite past. */
export interface VerbForm {
  id: string
  /** "Polite past". */
  name: string
  /** A worked example, shown with the prompt: "食べる → 食べました (ate)". */
  example: string
  /** The rule in one or two lines, shown on the hub. */
  rule: string
  /** Verb classes this form applies to; all when absent (e.g. Korean "want to" is for action verbs only). */
  classes?: string[]
}

/** A verb or adjective of the course with its conjugation class. */
export interface VerbEntry { w: TokenStr; m: string; cls: string }

/** Verb forms by rule (F22): the pack conjugates; core picks verbs and builds the options. */
export interface VerbFormSystem {
  forms: VerbForm[]
  verbs: VerbEntry[]
  /** Names of the classes, for the explanation: { ichidan: "る-verb (ichidan)" }. */
  classNames: Record<string, string>
  /** The correct form, in token syntax. */
  conjugate: (v: VerbEntry, form: string) => TokenStr
  /** Plausible wrong answers a learner makes (wrong class, wrong vowel, irregular ignored); may include the right one, which core drops. */
  mistakes: (v: VerbEntry, form: string) => TokenStr[]
  /** Why the right answer looks the way it does, one line. */
  explain: (v: VerbEntry, form: string) => string
  /** Speak the reading instead of the written form (Japanese kana). */
  speakReading?: boolean
}

/** F21: words that differ by one sound the ear tends to merge. */
export interface SoundContrast {
  id: string
  /** "Long and short vowels". */
  name: string
  /** What to listen for, one line. */
  hint: string
  /** Groups of 2-3 words that differ only in this sound; each word in token syntax with its meaning. */
  groups: { w: TokenStr; m: string }[][]
}

export interface ContrastSystem {
  sets: SoundContrast[]
  /** Speak the reading instead of the written word (Japanese: kana avoids a wrong kanji reading). */
  speakReading?: boolean
}

/** The part of a pack the language switcher needs; loads with the app, while the pack loads when used. */
export type PackInfo = Pick<LanguagePack, 'id' | 'name' | 'native' | 'badge' | 'locale' | 'beta' | 'credits'>

/** One stage of the suggested learning order for a language (How it works page). */
export interface PathStage {
  title: string
  /** What to learn at this stage and why it comes here. */
  what: string
  /** Where it lives in LangHub: [label, route]. */
  where: [string, string][]
  /** When it is fine to lean on the next stage. */
  next: string
  /** Script set ids whose mastery bars are shown for this stage. */
  scripts?: string[]
}

export interface LanguagePack {
  id: string
  /** Name in English and in the language. */
  name: string
  native: string
  /** Short badge for the switcher, e.g. "中". */
  badge: string
  /** BCP-47 tag for TTS and for the `lang` attribute (affects glyph shapes). */
  locale: string
  /** Words are separated by spaces in writing (Korean). Display, speech and audio keys follow it. */
  spaced?: boolean
  /** Locale for the variant script, e.g. "zh-TW". */
  altLocale?: string
  beta?: boolean
  /** Label of the reading aid: "Pinyin", "Furigana", "Romanization". */
  readingLabel: string
  /** Variant toggle labels, e.g. ["Simplified", "Traditional"]. */
  variants?: [string, string]
  /** Character map for the variant (simplified → traditional); token {alt} overrides it. */
  variantMap?: Record<string, string>
  /** Romanize a reading for learners who can't read the reading script yet. */
  romanize?: (reading: string) => string
  scripts: ScriptSet[]
  strokes: StrokeSource
  sounds?: SoundChart
  tones?: ToneSystem
  builder?: BlockBuilder
  soundShifts?: SoundShift[]
  numbers?: NumberSystem
  contrasts?: ContrastSystem
  verbForms?: VerbFormSystem
  vocab: VocabItem[]
  /** Which uses of a word not to borrow as its card's example (F27). */
  helperUses?: HelperUses
  /** Words that appear in readings but aren't study cards (particles etc.). */
  glossary?: Record<string, string>
  grammar: GrammarPoint[]
  grammarUnits?: GrammarUnit[]
  /** Typed answers: how to normalize what the learner typed and the expected reading. */
  typing?: {
    /** Shown under the input, e.g. "Type in romaji; it turns into kana." */
    hint: string
    normalize: (s: string) => string
    /** Like normalize but keeps tones, so recall cards can tell a wrong tone from a right one. */
    toned?: (s: string) => string
    /** Live preview of the input (e.g. romaji → kana). */
    preview?: (s: string) => string
    /** Extra accepted answers for a whole token, e.g. は → わ. */
    alts?: Record<string, string[]>
  }
  readings: Reading[]
  /** Pitch accent (downstep numbers) per study word, keyed "text|reading" (see core/accent). */
  accents?: Record<string, number[]>
  /** Dictionary for pasted texts; languages without one can't import texts yet. */
  dictionary?: DictionarySource
  credits?: string[]
  /** Suggested order to learn things in, shown on How it works. */
  path?: PathStage[]
}
