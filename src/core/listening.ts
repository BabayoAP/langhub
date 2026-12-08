// Listening mode (F9): sentences heard, not read. Arrange-what-you-hear and dictation drills
// built from material the learner has already met (learned patterns, stories read).

import { shuffle } from './exercises'
import type { Drill } from './grammar'
import type { LangProgress } from './progress'
import { parseSentence } from './tokens'
import type { LanguagePack, SentenceStr } from './types'

type Rng = () => number
export interface Heard { s: SentenceStr; en: string; point?: string }

const words = (s: SentenceStr) => parseSentence(s).filter((t) => !t.punct).length

/** Sentences the learner has met; tops up from the start of the course for beginners. */
export function listenPool(pack: LanguagePack, lang: LangProgress, min = 8): Heard[] {
  const fromPoint = (ids: string[]) =>
    pack.grammar
      .filter((g) => ids.includes(g.id))
      .flatMap((g) => [...g.examples, ...g.exercises].map((e) => ({ s: e.s, en: e.en, point: g.id })))
  const fromStories = (ids: string[]) =>
    pack.readings.filter((r) => ids.includes(r.id)).flatMap((r) => r.lines.map((l) => ({ s: l.s, en: l.en })))
  const ok = (h: Heard) => words(h.s) >= 2 && words(h.s) <= 9
  let pool = [...fromPoint(Object.keys(lang.grammarCards)), ...fromStories(lang.readingsDone)].filter(ok)
  if (pool.length < min) {
    const starter = [...fromPoint(pack.grammar.slice(0, 3).map((g) => g.id)), ...fromStories(pack.readings.slice(0, 1).map((r) => r.id))]
    pool = [...pool, ...starter.filter((h) => ok(h) && !pool.some((p) => p.s === h.s))]
  }
  return pool
}

/** A short session alternating "arrange what you hear" and dictation (shorter sentences). */
export function listeningDrills(pack: LanguagePack, lang: LangProgress, rng: Rng = Math.random, n = 8): Drill[] {
  const pool = shuffle(listenPool(pack, lang), rng)
  const out: Drill[] = []
  for (const h of pool) {
    if (out.length >= n) break
    const dictate = out.length % 2 === 1 && words(h.s) <= 5
    out.push({ kind: dictate ? 'dictate' : 'build', point: h.point ?? '', s: h.s, en: h.en, listen: true })
  }
  return out
}

const STRIP = /[\s。、，！？.,!?「」『』…—]/g

/** Does the typed text match the sentence? Each word may be typed as its characters or its
 *  reading (normalized by the pack: romaji → kana, pinyin with or without tones), in any mix. */
export function checkDictation(pack: LanguagePack, s: SentenceStr, input: string): boolean {
  const norm = pack.typing?.normalize ?? ((x: string) => x.toLowerCase())
  const toks = parseSentence(s).filter((t) => !t.punct)
  const raw = input.replace(STRIP, '')
  if (!raw) return false
  if (raw === toks.map((t) => t.text).join('')) return true
  // Per word: accepted spellings, both as typed (characters) and normalized (readings).
  const opts = toks.map((t) => {
    const alts = pack.typing?.alts?.[t.text] ?? []
    return [...new Set([t.text, ...[t.reading, t.text, ...alts].map((x) => norm(x))].filter(Boolean))]
  })
  // The input may mix scripts, so try both the raw and the normalized form.
  const targets = [...new Set([raw, norm(raw)])]
  const fits = (str: string): boolean => {
    const memo = new Map<string, boolean>()
    const go = (i: number, pos: number): boolean => {
      if (i === opts.length) return pos === str.length
      const key = i + ':' + pos
      if (memo.has(key)) return memo.get(key)!
      const r = opts[i].some((o) => str.startsWith(o, pos) && go(i + 1, pos + o.length))
      memo.set(key, r)
      return r
    }
    return go(0, 0)
  }
  return targets.some(fits)
}

/** Shadowing set: sentences the learner has met, long enough to be worth repeating aloud. */
export function shadowLines(pack: LanguagePack, lang: LangProgress, rng: Rng = Math.random, n = 6): Heard[] {
  const pool = shuffle(listenPool(pack, lang), rng)
  const longer = pool.filter((h) => words(h.s) >= 3)
  return [...longer, ...pool.filter((h) => !longer.includes(h))].slice(0, n)
}
