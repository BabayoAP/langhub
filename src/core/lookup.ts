import { parseSentence, parseToken, type Token } from './tokens'
import type { LangProgress } from './progress'
import type { DictEntry, ExampleSentences, LanguagePack, VocabItem } from './types'

export interface Entry {
  /** Vocab id when the word is a study card. */
  id?: string
  word: string
  reading: string
  meaning: string
  vocab?: VocabItem
  /** Dictionary entries (pasted texts), best first. */
  dict?: DictEntry[]
}

/** The word list with the pack's extra example sentences filled in. */
export function withExamples(vocab: VocabItem[], extra: ExampleSentences): VocabItem[] {
  return vocab.map((v) => {
    const e = extra[parseToken(v.w).text]
    return e ? { ...v, ex: e[0], exEn: e[1] } : v
  })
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

/** The learner's whole deck: the pack's words plus words saved from the dictionary. */
export function deckIndex(pack: LanguagePack, lang: LangProgress): Map<string, VocabItem> {
  if (!lang.myWords.length) return vocabIndex(pack)
  const m = new Map(vocabIndex(pack))
  for (const v of lang.myWords) if (!m.has(vocabId(v))) m.set(vocabId(v), v)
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
    ...pack.grammar.flatMap((g) => [
      ...g.examples.map((e) => e.s),
      ...g.exercises.map((e) => e.s),
      ...(g.mistakes ?? []).flatMap((m) => [m.wrong, m.right]),
    ]),
    ...pack.readings.flatMap((r) => r.lines.map((l) => l.s)),
  ]
}

export function unknownTokens(pack: LanguagePack): string[] {
  const out = new Set<string>()
  for (const s of allSentences(pack)) for (const t of parseSentence(s)) if (!t.punct && !lookup(pack, t)) out.add(t.raw)
  return [...out]
}

/** Share of a text's study words that are already in the learner's deck.
 *  Glossary-only words (particles, names) are not counted either way. */
export function coverage(pack: LanguagePack, sentences: string[], known: (id: string) => boolean): { known: number; total: number; ratio: number } {
  let k = 0
  let total = 0
  for (const s of sentences)
    for (const t of parseSentence(s)) {
      if (t.punct) continue
      const e = lookup(pack, t)
      if (!e?.id) continue
      total++
      if (known(e.id)) k++
    }
  return { known: k, total, ratio: total ? k / total : 1 }
}

/** Learner-facing difficulty from coverage. Research on reading (Hu & Nation 2000) puts
 *  comfortable reading at ~98% known words and the lower limit for unassisted reading near 95%. */
export function coverageLabel(ratio: number): { label: string; tone: 'good' | 'ok' | 'hard' } {
  if (ratio >= 0.95) return { label: 'Comfortable', tone: 'good' }
  if (ratio >= 0.8) return { label: 'Stretch', tone: 'ok' }
  return { label: 'Challenging', tone: 'hard' }
}
