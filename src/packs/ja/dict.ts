// JMdict (common words) for pasted texts (F11). Data: public/dict/ja.tsv (npm run fetch:dict).
import type { DictEntry, Dictionary, DictionarySource } from '../../core/types'

// ---- deinflection ----------------------------------------------------------------
// [inflected ending, dictionary ending, parts of speech that inflect this way]. Rules chain
// (食べていました → 食べている → 食べて → 食べる); a result counts only if the dictionary has it
// with a matching part of speech, so over-generating candidates is harmless.

const V1 = ['v1', 'vk']
const V5 = ['v5']
const VS = ['vs-i', 'vs-s']
const ADJ = ['adj-i', 'adj-ix']
const ANY: string[] = []
type Rule = [string, string, string[]]

const GODAN_I: [string, string][] = [['い', 'う'], ['き', 'く'], ['ぎ', 'ぐ'], ['し', 'す'], ['ち', 'つ'], ['に', 'ぬ'], ['び', 'ぶ'], ['み', 'む'], ['り', 'る']]
const GODAN_A: [string, string][] = [['わ', 'う'], ['か', 'く'], ['が', 'ぐ'], ['さ', 'す'], ['た', 'つ'], ['な', 'ぬ'], ['ば', 'ぶ'], ['ま', 'む'], ['ら', 'る']]
const GODAN_O: [string, string][] = [['お', 'う'], ['こ', 'く'], ['ご', 'ぐ'], ['そ', 'す'], ['と', 'つ'], ['の', 'ぬ'], ['ぼ', 'ぶ'], ['も', 'む'], ['ろ', 'る']]

function stemRules(ending: string): Rule[] {
  return [
    [ending, 'る', V1],
    ...GODAN_I.map(([i, u]): Rule => [i + ending, u, V5]),
    ['し' + ending, 'する', VS],
    ['き' + ending, 'くる', ['vk']],
  ]
}

function teTaRules(t: string, d: string): Rule[] {
  return [
    [t, 'る', V1],
    ['っ' + t, 'う', V5], ['っ' + t, 'つ', V5], ['っ' + t, 'る', V5],
    ['い' + t, 'く', V5], ['い' + d, 'ぐ', V5], ['し' + t, 'す', V5],
    ['ん' + d, 'ぬ', V5], ['ん' + d, 'ぶ', V5], ['ん' + d, 'む', V5],
    ['行っ' + t, '行く', V5], ['いっ' + t, 'いく', V5],
    ['し' + t, 'する', VS], ['き' + t, 'くる', ['vk']], ['来' + t, '来る', ['vk']],
  ]
}

const RULES: Rule[] = [
  // polite, desire, commands on the masu-stem
  ...['ませんでした', 'ません', 'ました', 'ましょう', 'ます', 'たい', 'なさい', 'ながら'].flatMap(stemRules),
  ['来ます', '来る', ['vk']], ['来ません', '来る', ['vk']], ['来ました', '来る', ['vk']],
  // て / た forms
  ...teTaRules('て', 'で'),
  ...teTaRules('た', 'だ'),
  // negative
  ['ない', 'る', V1],
  ...GODAN_A.map(([a, u]): Rule => [a + 'ない', u, V5]),
  ['しない', 'する', VS], ['こない', 'くる', ['vk']], ['来ない', '来る', ['vk']],
  // volitional
  ['よう', 'る', V1],
  ...GODAN_O.map(([o, u]): Rule => [o + 'う', u, V5]),
  // progressive / resulting state: back to the て form
  ['ている', 'て', ANY], ['ていた', 'て', ANY], ['ています', 'て', ANY], ['ていました', 'て', ANY], ['てる', 'て', ANY], ['てた', 'て', ANY],
  ['でいる', 'で', ANY], ['でいた', 'で', ANY], ['でいます', 'で', ANY], ['でいました', 'で', ANY],
  // i-adjectives (and ない/たい, which inflect like them)
  ['かった', 'い', ADJ], ['くない', 'い', ADJ], ['くなかった', 'い', ADJ], ['くて', 'い', ADJ], ['ければ', 'い', ADJ], ['く', 'い', ADJ],
  // noun + する
  ['する', '', ['vs']],
]

export function deinflect(s: string): { base: string; pos: string[] }[] {
  const out: { base: string; pos: string[] }[] = []
  const seen = new Set([s])
  let frontier = [s]
  for (let depth = 0; depth < 3 && frontier.length; depth++) {
    const next: string[] = []
    for (const w of frontier)
      for (const [from, to, pos] of RULES) {
        if (!w.endsWith(from) || w.length <= from.length - to.length) continue
        const base = w.slice(0, w.length - from.length) + to
        if (!base || seen.has(base)) continue
        seen.add(base)
        out.push({ base, pos })
        next.push(base)
      }
    frontier = next
  }
  return out
}

// ---- furigana ----------------------------------------------------------------------

const KANA = /[぀-ヿー]/
const runs = (s: string) => s.match(/[぀-ヿー]+|[^぀-ヿー]+/g) ?? []

const toHira = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

/** Reading of each kanji run of `word` (e.g. 食べる/たべる → ["た"]), or null if it can't be aligned. */
function kanjiReadings(word: string, reading: string): string[] | null {
  const re = new RegExp('^' + runs(word).map((r) => (KANA.test(r[0]) ? toHira(r) : '(.+?)')).join('') + '$')
  const m = toHira(reading).match(re)
  return m ? m.slice(1) : null
}

/** Token for a surface form: 食[た]べました. Only kanji runs get a reading. */
export function jaToken(surface: string, e: DictEntry): string {
  if (!/[^぀-ヿー]/.test(surface)) return surface
  const forms = [e.word, ...(e.forms ?? [])]
  for (const f of forms) {
    const reads = kanjiReadings(f, e.reading)
    if (!reads) continue
    const fr = runs(f).filter((r) => !KANA.test(r[0]))
    const sr = runs(surface)
    let k = 0
    let ok = true
    const outRuns = sr.map((r) => {
      if (KANA.test(r[0])) return r
      if (r !== fr[k]) ok = false
      return `${r}[${reads[k++] ?? ''}]`
    })
    if (ok && k <= fr.length) return outRuns.join('')
  }
  // Can't align (irregular form): reading over the whole word if it is all kanji.
  return KANA.test(surface) ? surface : `${surface}[${e.reading}]`
}

// ---- data ----------------------------------------------------------------------

export function parseJaDict(tsv: string): Dictionary {
  const index = new Map<string, DictEntry[]>()
  let maxLen = 1
  const add = (f: string, e: DictEntry, front = false) => {
    const list = index.get(f)
    if (!list) index.set(f, [e])
    else if (!list.includes(e)) { if (front) list.unshift(e); else list.push(e) }
    if (f.length > maxLen && f.length <= 10) maxLen = f.length
  }
  const kanaOnly: [string, DictEntry][] = []
  for (const line of tsv.split('\n')) {
    if (!line) continue
    const [formsStr, readsStr, posStr, meaning] = line.split('\t')
    const forms = formsStr ? formsStr.split('|') : []
    const reads = readsStr.split('|')
    const e: DictEntry = {
      word: forms[0] ?? reads[0],
      forms: forms.length > 1 ? forms.slice(1) : undefined,
      reading: reads[0],
      meaning,
      pos: posStr ? posStr.split(',') : [],
    }
    for (const f of forms) add(f, e)
    // Kana spellings: words written only in kana come first for a kana surface.
    for (const r of reads) if (!forms.length) kanaOnly.push([r, e])
    for (const r of reads) if (forms.length) add(r, e)
  }
  for (const [r, e] of kanaOnly) add(r, e, true)
  // Inflected forms can be longer than any headword (食べませんでした).
  return { get: (f) => index.get(f) ?? [], maxLen: Math.max(maxLen, 10) }
}

let loading: Promise<Dictionary> | null = null

export const jaDictionary: DictionarySource = {
  load: () =>
    (loading ??= fetch(new URL('dict/ja.tsv', document.baseURI))
      .then((r) => {
        if (!r.ok) throw new Error(`dictionary: HTTP ${r.status}`)
        return r.text()
      })
      .then(parseJaDict)
      .catch((e) => {
        loading = null
        throw e
      })),
  deinflect,
  token: jaToken,
  credit: 'Dictionary for your own texts: JMdict (EDRDG), CC BY-SA 4.0, via jmdict-simplified.',
}
