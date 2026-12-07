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

export interface GrammarExercise {
  /** Correct sentence; its non-punctuation tokens become tiles. */
  s: SentenceStr
  en: string
  /** Extra wrong tiles. */
  distract?: TokenStr[]
  /** Other accepted orders, as plain text (no spaces or readings). */
  ok?: string[]
}

export interface GrammarPoint {
  id: string
  title: string
  /** Pattern, e.g. "A 是 B". */
  pattern: string
  explain: string[]
  examples: { s: SentenceStr; en: string }[]
  exercises: GrammarExercise[]
}

export interface Reading {
  id: string
  title: string
  level: 'beginner' | 'elementary' | 'intermediate'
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
}

export type StrokeSource =
  | { type: 'hanzi-writer' }
  | { type: 'svg'; load: () => Promise<Record<string, string[]>> }
  | { type: 'none' }

export interface LanguagePack {
  id: string
  /** Name in English and in the language. */
  name: string
  native: string
  /** Short badge for the switcher, e.g. "中". */
  badge: string
  /** BCP-47 tag for TTS and for the `lang` attribute (affects glyph shapes). */
  locale: string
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
  vocab: VocabItem[]
  /** Words that appear in readings but aren't study cards (particles etc.). */
  glossary?: Record<string, string>
  grammar: GrammarPoint[]
  readings: Reading[]
  credits?: string[]
}
