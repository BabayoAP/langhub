// F27 A sentence on every word card. A word's own sentence comes first; the rest are borrowed from the course's
// grammar and stories, where the learner meets the word again and most lines already have recorded audio.
import { lookup, vocabId } from './lookup'
import { parseSentence, parseToken, type Token } from './tokens'
import type { LanguagePack, SentenceStr, VocabItem } from './types'

export interface Example {
  s: SentenceStr
  /** Empty for a line saved from the learner's own text. */
  en: string
  /** Index of the word's token in the sentence, -1 if it isn't found. */
  at: number
  /** Ids of the other study words in it. */
  others: string[]
  /** Words in it, punctuation left out. */
  size: number
}

/** Sentences a card takes turns showing. */
const POOL = 3
/** Longer lines don't help on a card. */
const MAX_WORDS = 10

/** Whether a sentence's token is this word: found by the dictionary form, and read the same way when written the same. */
function isWord(t: Token, id: string, v: VocabItem): boolean {
  if (t.text !== id) return t.lemma === id
  return t.reading === parseToken(v.w).reading
}

/** Used as a helper (在 + verb = "-ing"), or glossed in its translation ("大 = older"): not what the card says. */
function isHelper(pack: LanguagePack, toks: Token[], at: number, id: string, en: string): boolean {
  if (en.includes(' = ')) return true
  const h = pack.helperUses?.[id]
  if (!h) return false
  const text = (ts: Token[]) => ts.filter((t) => !t.punct).map((t) => t.text + ' ').join('')
  const before = text(toks.slice(0, at))
  const after = text(toks.slice(at + 1))
  return (h.before ? h.before.test(before) : true) && (h.after ? h.after.test(after) : true)
}

function toExample(pack: LanguagePack, s: SentenceStr, en: string, at: number, id: string): Example {
  const words = parseSentence(s).filter((t) => !t.punct)
  const ids = words.map((t) => lookup(pack, t)?.id).filter((x): x is string => !!x && x !== id)
  return { s, en, at, others: [...new Set(ids)], size: words.length }
}

const cache = new WeakMap<LanguagePack, Map<string, Example[]>>()

/** Every course sentence with a translation, by the study words in it. The "wrong" sentences of common mistakes stay out. */
function examplesByWord(pack: LanguagePack): Map<string, Example[]> {
  const have = cache.get(pack)
  if (have) return have
  const out = new Map<string, Example[]>()
  const seen = new Set<string>()
  const add = (s: SentenceStr, en: string) => {
    if (!en || seen.has(s)) return
    seen.add(s)
    const toks = parseSentence(s)
    toks.forEach((t, at) => {
      if (t.punct) return
      const v = lookup(pack, t)?.vocab
      if (!v) return
      const id = vocabId(v)
      if (!isWord(t, id, v) || (s !== v.ex && isHelper(pack, toks, at, id, en))) return
      const e = toExample(pack, s, en, at, id)
      if (e.size < 2 || e.size > MAX_WORDS) return
      const list = out.get(id) ?? []
      if (!list.some((x) => x.s === s)) out.set(id, [...list, e])
    })
  }
  for (const g of pack.grammar) for (const e of g.examples) add(e.s, e.en)
  for (const v of pack.vocab) if (v.ex && v.exEn) add(v.ex, v.exEn)
  for (const r of pack.readings) for (const l of r.lines) add(l.s, l.en)
  for (const g of pack.grammar) for (const e of g.exercises) add(e.s, e.en)
  cache.set(pack, out)
  return out
}

/** The word's sentences, easiest first: its own hand-picked one, then those with the fewest words not in the deck yet, then the shortest. */
export function examplesFor(pack: LanguagePack, v: VocabItem, known: (id: string) => boolean = () => false): Example[] {
  const id = vocabId(v)
  const unknown = (e: Example) => e.others.filter((x) => !known(x)).length
  const course = examplesByWord(pack).get(id) ?? []
  // A word saved while reading keeps the line it was found in, which isn't a course sentence.
  const own = v.ex && !course.some((e) => e.s === v.ex)
    ? [toExample(pack, v.ex, v.exEn ?? '', parseSentence(v.ex).findIndex((t) => t.text === id || t.lemma === id), id)]
    : []
  return [...own, ...course]
    .map((e, i) => ({ e, key: [e.s === v.ex ? 0 : 1, unknown(e), e.size, i] }))
    .sort((a, b) => a.key.map((x, k) => x - b.key[k]).find((d) => d !== 0) ?? 0)
    .map((x) => x.e)
}

/** The sentence for a card. `turn` (how often the card was reviewed) moves through the easiest few, so a word is met in more than one place. */
export function exampleFor(pack: LanguagePack, v: VocabItem, known: (id: string) => boolean = () => false, turn = 0): Example | undefined {
  const pool = examplesFor(pack, v, known).slice(0, POOL)
  return pool[turn % pool.length]
}
