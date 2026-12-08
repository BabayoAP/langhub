// CC-CEDICT for pasted texts (F11). Data: public/dict/zh.tsv (npm run fetch:dict).
import type { DictEntry, Dictionary, DictionarySource } from '../../core/types'

const MARKS: Record<string, string[]> = {
  a: ['ā', 'á', 'ǎ', 'à'], e: ['ē', 'é', 'ě', 'è'], i: ['ī', 'í', 'ǐ', 'ì'],
  o: ['ō', 'ó', 'ǒ', 'ò'], u: ['ū', 'ú', 'ǔ', 'ù'], ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
}

/** "lu:4" → "lǜ", "xue2" → "xué", "ma5" → "ma". a/e take the mark, then the o of "ou", else the last vowel. */
export function markSyllable(syl: string): string {
  const m = syl.match(/^([a-zA-Zü:]+)([1-5])$/)
  if (!m) return syl.replace(/u:/g, 'ü').replace(/U:/g, 'Ü')
  const body = m[1].replace(/u:/g, 'ü').replace(/U:/g, 'Ü').replace(/v/g, 'ü')
  const tone = +m[2]
  if (tone === 5) return body
  const low = body.toLowerCase()
  let at = low.search(/[ae]/)
  if (at < 0) at = low.indexOf('ou')
  if (at < 0) for (let k = low.length - 1; k >= 0; k--) if ('iouü'.includes(low[k])) { at = k; break }
  if (at < 0) return body
  const v = low[at]
  const marked = MARKS[v][tone - 1]
  return body.slice(0, at) + (body[at] === v ? marked : marked.toUpperCase()) + body.slice(at + 1)
}

/** "xue2 sheng5" → "xuésheng" (no spaces: readings in token syntax can't contain them). */
export function markPinyin(numbered: string): string {
  return numbered.split(' ').map(markSyllable).join('')
}

/** Lower = better default reading: plain words before names, variants and cross-references. */
function rank(numbered: string, meaning: string): number {
  let r = 0
  if (/^[A-Z]/.test(numbered)) r += 4
  if (/^(old )?variant of|^see |^surname|^used in/.test(meaning)) r += 2
  if (/^\(archaic\)|^\(old\)|^\(literary\)/.test(meaning)) r += 1
  return r
}

export function parseZhDict(tsv: string): Dictionary {
  const index = new Map<string, DictEntry[]>()
  const ranks = new Map<DictEntry, number>()
  let maxLen = 1
  for (const line of tsv.split('\n')) {
    if (!line) continue
    const [simp, trad, py, meaning] = line.split('\t')
    const e: DictEntry = { word: simp, forms: trad ? [trad] : undefined, reading: markPinyin(py), meaning }
    ranks.set(e, rank(py, meaning))
    for (const f of trad ? [simp, trad] : [simp]) {
      const list = index.get(f)
      if (list) list.push(e)
      else index.set(f, [e])
      if (f.length > maxLen && f.length <= 8) maxLen = f.length
    }
  }
  for (const list of index.values()) if (list.length > 1) list.sort((a, b) => ranks.get(a)! - ranks.get(b)!)
  return { get: (f) => index.get(f) ?? [], maxLen }
}

let loading: Promise<Dictionary> | null = null

export const zhDictionary: DictionarySource = {
  load: () =>
    (loading ??= fetch(new URL('dict/zh.tsv', document.baseURI))
      .then((r) => {
        if (!r.ok) throw new Error(`dictionary: HTTP ${r.status}`)
        return r.text()
      })
      .then(parseZhDict)
      .catch((e) => {
        loading = null
        throw e
      })),
  token: (surface, e) => (/^[a-zA-Z]/.test(e.reading) && /[^\x20-\x7e]/.test(surface) ? `${surface}[${e.reading}]` : surface),
  credit: 'Dictionary for your own texts: CC-CEDICT (MDBG), CC BY-SA 4.0.',
}
