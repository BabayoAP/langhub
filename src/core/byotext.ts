// Bring your own text (F11): split pasted text into words using the pack's dictionary and
// turn it into the app's token syntax, so the normal reader (readings, tap-to-look-up) works.
//
// Segmentation is longest-match against the dictionary. The browser's Intl.Segmenter marks
// likely word ends; a match that ends on one wins over a longer one that doesn't (avoids
// "は|な" being read as はな "flower"). Japanese inflections are matched via the pack's deinflector.

import type { Token } from './tokens'
import type { DictEntry, Dictionary, DictionarySource, SentenceStr, TokenStr } from './types'

export interface WordMatch { entry: DictEntry; base: string }

const posFits = (entry: DictEntry, pos: string[]) =>
  !pos.length || (entry.pos ?? []).some((p) => pos.some((q) => p === q || p.startsWith(q)))

/** Dictionary entry for a written string: as is, or (Japanese) one of its dictionary forms. */
export function findWord(dict: Dictionary, src: DictionarySource, s: string): WordMatch | null {
  const direct = dict.get(s)
  if (direct.length) return { entry: direct[0], base: s }
  for (const d of src.deinflect?.(s) ?? []) {
    const e = dict.get(d.base).find((x) => posFits(x, d.pos))
    if (e) return { entry: e, base: d.base }
  }
  return null
}

/** All entries for a tapped token (by dictionary form, then as written). */
export function dictLookup(dict: Dictionary, src: DictionarySource, t: Token): DictEntry[] {
  const seen = new Set<DictEntry>()
  const out: DictEntry[] = []
  for (const s of [t.lemma, t.text]) for (const e of dict.get(s)) if (!seen.has(e)) { seen.add(e); out.push(e) }
  if (!out.length) {
    const m = findWord(dict, src, t.text)
    if (m) out.push(m.entry)
  }
  return out
}

// Characters with a meaning in token syntax get their full-width twins.
const SAFE: Record<string, string> = { '[': '［', ']': '］', '{': '｛', '}': '｝', '=': '＝' }
const safe = (s: string) => s.replace(/[[\]{}=]/g, (c) => SAFE[c])
const LATIN = /[A-Za-z0-9]/
const SPACE = /\s/

function wordEnds(line: string, locale: string): Set<number> {
  const ends = new Set<number>([line.length])
  if (typeof Intl === 'undefined' || !('Segmenter' in Intl)) return ends
  for (const seg of new Intl.Segmenter(locale, { granularity: 'word' }).segment(line)) ends.add(seg.index + seg.segment.length)
  return ends
}

/** One line of text → tokens. */
export function segmentLine(line: string, dict: Dictionary, src: DictionarySource, locale: string): TokenStr[] {
  const ends = wordEnds(line, locale)
  const out: TokenStr[] = []
  let i = 0
  while (i < line.length) {
    const ch = line[i]
    if (SPACE.test(ch)) {
      i++
      continue
    }
    if (LATIN.test(ch)) {
      let j = i
      while (j < line.length && LATIN.test(line[j])) j++
      out.push(line.slice(i, j))
      i = j
      continue
    }
    let best: (WordMatch & { len: number }) | null = null
    let longest: (WordMatch & { len: number }) | null = null
    for (let len = Math.min(dict.maxLen, line.length - i); len >= 1; len--) {
      const s = line.slice(i, i + len)
      if (SPACE.test(s)) continue
      const m = findWord(dict, src, s)
      if (!m) continue
      longest ??= { ...m, len }
      if (ends.has(i + len)) {
        best = { ...m, len }
        break
      }
    }
    const hit = best ?? longest
    if (hit) {
      const surface = line.slice(i, i + hit.len)
      const tok = src.token(safe(surface), hit.entry)
      out.push(hit.base !== surface ? `${tok}=${safe(hit.base)}` : tok)
      i += hit.len
    } else {
      out.push(safe(ch))
      i++
    }
  }
  return out
}

/** Pasted text → reader lines: one per sentence (split on line breaks and 。！？). */
export function segmentText(text: string, dict: Dictionary, src: DictionarySource, locale: string): SentenceStr[] {
  const lines = text
    .replace(/\r/g, '')
    .split('\n')
    .flatMap((l) => l.match(/[^。！？!?]+[。！？!?」』）)]*/g) ?? [])
    .map((l) => l.trim())
    .filter(Boolean)
  return lines.map((l) => segmentLine(l, dict, src, locale).join(' ')).filter(Boolean)
}
