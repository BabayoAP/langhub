import { describe, expect, it } from 'vitest'
import strokes from './ja/strokes.json'
import { unknownTokens, vocabId } from '../core/lookup'
import { parseSentence } from '../core/tokens'
import { PACKS, getPack } from '.'

describe.each(PACKS.map((p) => [p.id, p] as const))('pack %s', (_id, pack) => {
  it('has unique script item ids and vocab ids', () => {
    for (const s of pack.scripts) expect(new Set(s.items.map((c) => c.id)).size).toBe(s.items.length)
    const ids = pack.vocab.map(vocabId)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })
  it('every word in examples, grammar and readings can be looked up', () => {
    expect(unknownTokens(pack)).toEqual([])
  })
  it('grammar exercises have at least 3 tiles', () => {
    for (const g of pack.grammar)
      for (const e of g.exercises) expect(parseSentence(e.s).filter((t) => !t.punct).length).toBeGreaterThanOrEqual(3)
  })
  it('layout only references real items', () => {
    for (const s of pack.scripts) {
      const ids = new Set(s.items.map((c) => c.id))
      for (const row of s.layout ?? []) for (const id of row) if (id) expect(ids.has(id)).toBe(true)
    }
  })
  it('pinyin/romanized readings are present on CJK tokens', () => {
    for (const v of pack.vocab) expect(v.w.includes('[') || /^[぀-ヿ]+$/.test(v.w)).toBe(true)
  })
})

describe('japanese strokes', () => {
  it('cover every kana and kanji', () => {
    const data = strokes as Record<string, string[]>
    const missing = getPack('ja').scripts.flatMap((s) => s.items.map((c) => c.char)).filter((c) => !data[c]?.length)
    expect(missing).toEqual([])
  })
})

describe('registry', () => {
  it('includes the Korean stub without core changes', () => {
    expect(PACKS.map((p) => p.id)).toEqual(['zh', 'ja', 'ko'])
    expect(getPack('nope').id).toBe('zh')
  })
})
