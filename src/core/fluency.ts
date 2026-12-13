// Timed re-reading (fluency strand): re-read a story you know against the clock, then answer
// three quick meaning checks so speed never comes at the cost of understanding.
import { distractors, shuffle } from './exercises'
import type { LangProgress } from './progress'
import { parseSentence } from './tokens'
import type { Reading } from './types'

/** Runs kept per story. */
const KEEP = 10

/** Characters read: every non-punctuation character (kanji, kana, hanzi or Hangul syllables). */
export function storyChars(r: Reading): number {
  let n = 0
  for (const l of r.lines) for (const t of parseSentence(l.s)) if (!t.punct) n += [...t.text.replace(/\s/g, '')].length
  return n
}

export function perMinute(chars: number, ms: number): number {
  return ms > 0 ? Math.round((chars * 60000) / ms) : 0
}

export function recordRun(lang: LangProgress, storyId: string, cpm: number): LangProgress {
  const runs = [...(lang.fluency[storyId] ?? []), cpm].slice(-KEEP)
  return { ...lang, fluency: { ...lang.fluency, [storyId]: runs } }
}

export interface MeaningCheck {
  /** Line index in the story. */
  line: number
  options: string[]
  answer: string
}

/** Up to n checks: pick the English meaning of a line, the wrong choices are other lines of the same story. */
export function meaningChecks(r: Reading, n = 3, rnd = Math.random): MeaningCheck[] {
  const lines = r.lines.map((l, i) => ({ i, en: l.en.trim() })).filter((l) => l.en)
  if (lines.length < 3) return []
  return shuffle(lines, rnd)
    .slice(0, n)
    .sort((a, b) => a.i - b.i)
    .map((l) => {
      const wrong = distractors(l, lines, (x) => x.en, 2, rnd).map((x) => x.en)
      return { line: l.i, answer: l.en, options: shuffle([l.en, ...wrong], rnd) }
    })
}
