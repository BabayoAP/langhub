// Tone drills: hear a syllable and pick its tone, or a two-syllable word and pick its pattern.
import { distractors, shuffle } from './exercises'
import type { ToneSyllable, ToneSystem, ToneWord } from './types'

export type ToneMode = 'single' | 'pairs'

export interface ToneQuestion {
  say: string
  shown: string
  pinyin: string
  /** "3" for a single tone (0 = neutral), "3-1" for a pair (neutral shown as ·). */
  answer: string
  options: string[]
  en?: string
}

const pattern = (tones: number[]) => tones.map((k) => (k === 0 ? '·' : String(k))).join('-')

export function singleQuestion(ts: ToneSystem, s: ToneSyllable): ToneQuestion {
  return { say: s.char, shown: s.char, pinyin: s.pinyin, answer: String(s.tone), options: ts.tones.map((t) => String(t.n)) }
}

export function pairQuestion(ts: ToneSystem, w: ToneWord, rng: () => number = Math.random): ToneQuestion {
  const all = [...new Set(ts.pairs.map((p) => pattern(p.tones)))]
  const answer = pattern(w.tones)
  return { say: w.word, shown: w.word, pinyin: w.pinyin, answer, options: shuffle([answer, ...distractors(answer, all, (x) => x, 3, rng)], rng), en: w.en }
}

export function toneQuestions(ts: ToneSystem, mode: ToneMode, n = 10, rng: () => number = Math.random): ToneQuestion[] {
  return mode === 'single'
    ? shuffle(ts.singles, rng).slice(0, n).map((s) => singleQuestion(ts, s))
    : shuffle(ts.pairs, rng).slice(0, n).map((w) => pairQuestion(ts, w, rng))
}
