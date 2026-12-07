import { parseSentence, parseToken, type Token } from './tokens'
import type { LanguagePack, VocabItem } from './types'

export interface Entry {
  /** Vocab id when the word is a study card. */
  id?: string
  word: string
  reading: string
  meaning: string
  vocab?: VocabItem
}

export const vocabId = (v: VocabItem) => parseToken(v.w).text

const cache = new WeakMap<LanguagePack, Map<string, VocabItem>>()

export function vocabIndex(pack: LanguagePack): Map<string, VocabItem> {
  let m = cache.get(pack)
  if (!m) {
    m = new Map(pack.vocab.map((v) => [vocabId(v), v]))
    cache.set(pack, m)
  }
  return m
}

/** Look a reader token up in the pack's vocab (by lemma, then surface), then its glossary. */
export function lookup(pack: LanguagePack, t: Token): Entry | null {
  const idx = vocabIndex(pack)
  const v = idx.get(t.lemma) ?? idx.get(t.text)
  if (v) {
    const vt = parseToken(v.w)
    return { id: vt.text, word: vt.text, reading: vt.reading, meaning: v.m, vocab: v }
  }
  const g = pack.glossary?.[t.lemma] ?? pack.glossary?.[t.text]
  if (g) return { word: t.text, reading: t.reading, meaning: g }
  return null
}

/** Every sentence string in a pack (for validation and search). */
export function allSentences(pack: LanguagePack): string[] {
  return [
    ...pack.vocab.flatMap((v) => (v.ex ? [v.ex] : [])),
    ...pack.grammar.flatMap((g) => [...g.examples.map((e) => e.s), ...g.exercises.map((e) => e.s)]),
    ...pack.readings.flatMap((r) => r.lines.map((l) => l.s)),
  ]
}

export function unknownTokens(pack: LanguagePack): string[] {
  const out = new Set<string>()
  for (const s of allSentences(pack)) for (const t of parseSentence(s)) if (!t.punct && !lookup(pack, t)) out.add(t.raw)
  return [...out]
}
