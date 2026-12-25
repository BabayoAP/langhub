import { describe, expect, it } from 'vitest'
import { deckToAnki } from './anki'
import { exampleFor, examplesFor } from './examples'
import { vocabId } from './lookup'
import { emptyLang } from './progress'
import { newCard } from './srs'
import { parseSentence, parseToken, sentenceText } from './tokens'
import type { LanguagePack } from './types'
import { PACKS, getPack } from '../packs/all'

const word = (pack: LanguagePack, id: string) => pack.vocab.find((v) => vocabId(v) === id)!
const texts = (pack: LanguagePack, id: string) => examplesFor(pack, word(pack, id)).map((e) => sentenceText(e.s, undefined, pack.spaced))
const zh = getPack('zh')!, ja = getPack('ja')!, ko = getPack('ko')!

describe.each(PACKS.map((p) => [p.id, p] as const))('examples in %s', (_id, pack) => {
  it('every word has a short translated sentence with the word in it', () => {
    const bad = pack.vocab.flatMap((v) => {
      const id = vocabId(v)
      const list = examplesFor(pack, v)
      if (!list.length) return [`${id}: no sentence`]
      return list.flatMap((e) => {
        const t = parseSentence(e.s)[e.at]
        const ok = e.en && e.size >= 2 && e.size <= 10 && t && (t.text === id ? t.reading === parseToken(v.w).reading : t.lemma === id)
        return ok ? [] : [`${id}: ${e.s}`]
      })
    })
    expect(bad).toEqual([])
  })
  it('shows a hand-picked sentence first', () => {
    const bad = pack.vocab.filter((v) => v.ex && exampleFor(pack, v)?.s !== v.ex).map(vocabId)
    expect(bad).toEqual([])
  })
  it('never shows the wrong half of a common mistake', () => {
    const wrong = new Set(pack.grammar.flatMap((g) => (g.mistakes ?? []).map((m) => m.wrong)))
    const right = new Set(pack.grammar.flatMap((g) => g.examples.map((e) => e.s)))
    const bad = pack.vocab.flatMap((v) => examplesFor(pack, v).filter((e) => wrong.has(e.s) && !right.has(e.s)).map((e) => e.s))
    expect(bad).toEqual([])
  })
})

describe('sentences that use the word another way are not borrowed', () => {
  const all = (pack: LanguagePack) => new Set(pack.grammar.flatMap((g) => [...g.examples, ...g.exercises]).map((e) => sentenceText(e.s, undefined, pack.spaced)))
  it.each([
    [zh, '在', '我在吃饭。'],
    [zh, '大', '我比他大。'],
    [ja, 'いい', 'テレビを見てもいいですか。'],
    [ja, 'ある', '日本に行ったことがあります。'],
    [ko, '하다', '다음 주에 서울에 가려고 해요.'],
  ])('%#', (pack, id, s) => {
    expect([...all(pack)]).toContain(s)
    expect(texts(pack, id)).not.toContain(s)
    expect(texts(pack, id).length).toBeGreaterThan(0)
  })
  it('leaves out Japanese ～ている and Korean -고 있다 and -ㄹ 수 있다', () => {
    expect(texts(ja, 'いる').filter((s) => /[てで]い[まるた]/.test(s))).toEqual([])
    expect(texts(ko, '있다').filter((s) => /(고|수) 있/.test(s))).toEqual([])
    expect(texts(ko, '없다').filter((s) => /수 없/.test(s))).toEqual([])
  })
  it('keeps 快 = fast and leaves out 快…了 = about to', () => {
    const list = texts(zh, '快')
    expect(list.length).toBeGreaterThan(0)
    expect(list.filter((s) => /^.{0,3}快.*了。$/.test(s))).toEqual([])
  })
})

describe('choosing the sentence', () => {
  // A word with no hand-picked sentence and several borrowed ones.
  const v = zh.vocab.find((x) => !x.ex && examplesFor(zh, x).length > 4)!
  it('prefers words already in the deck', () => {
    const last = examplesFor(zh, v).filter((e) => e.others.length > 0).at(-1)!
    const known = new Set(last.others)
    const first = exampleFor(zh, v, (id) => known.has(id))!
    expect(first.others.every((id) => known.has(id))).toBe(true)
  })
  it('takes turns over reviews', () => {
    const shown = [0, 1, 2, 3].map((turn) => exampleFor(zh, v, undefined, turn)!.s)
    expect(new Set(shown).size).toBe(3)
    expect(shown[3]).toBe(shown[0])
  })
  it('keeps the line a saved word was found in', () => {
    const saved = { w: '月亮[yuèliang]', m: 'moon', ex: '月亮[yuèliang] 很[hěn] 大[dà] 。' }
    expect(exampleFor(zh, saved)).toMatchObject({ s: saved.ex, en: '', at: 0 })
    expect(exampleFor(zh, { w: '月亮[yuèliang]', m: 'moon' })).toBeUndefined()
  })
  it('goes out with the Anki file', () => {
    const lang = { ...emptyLang(), cards: { [vocabId(v)]: newCard() } }
    const e = exampleFor(zh, v, (id) => id === vocabId(v))!
    expect(deckToAnki(zh, lang)).toContain(`${sentenceText(e.s)} (${e.en})`)
  })
})
