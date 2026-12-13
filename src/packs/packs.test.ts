import { describe, expect, it } from 'vitest'
import strokes from './ja/strokes.json'
import { unknownTokens, vocabId } from '../core/lookup'
import { focusIndex, lessonDrills } from '../core/grammar'
import { parseSentence, parseToken } from '../core/tokens'
import { accentKey, morae } from '../core/accent'
import { PACKS, getPack } from './all'

describe.each(PACKS.map((p) => [p.id, p] as const))('pack %s', (_id, pack) => {
  it('learning path links only to pages and script sets this pack has', () => {
    const has: Record<string, boolean> = {
      '/sounds': !!pack.sounds, '/tones': !!pack.tones, '/hear': !!pack.contrasts, '/verbs': !!pack.verbForms,
      '/numbers': !!pack.numbers, '/write': pack.strokes.type !== 'none', '/blocks': !!pack.builder, '/shifts': !!pack.soundShifts,
      '/learn': true, '/grammar': true, '/review': true, '/read': true, '/listen': true, '/shadow': true,
    }
    const sets = new Set(pack.scripts.map((s) => s.id))
    expect(pack.path?.length).toBeGreaterThan(3)
    const bad = (pack.path ?? []).flatMap((st) => [
      ...st.where.filter(([, r]) => (r.startsWith('/script/') ? !sets.has(r.slice(8)) : !has[r])).map(([, r]) => r),
      ...(st.scripts ?? []).filter((id) => !sets.has(id)),
    ])
    expect(bad).toEqual([])
  })
  it('has unique script item ids and vocab ids', () => {
    for (const s of pack.scripts) expect(new Set(s.items.map((c) => c.id)).size).toBe(s.items.length)
    const ids = pack.vocab.map(vocabId)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })
  it('every word in examples, grammar and readings can be looked up', () => {
    expect(unknownTokens(pack)).toEqual([])
  })
  it('grammar exercises have at least 3 tiles', () => {
    const short = pack.grammar.flatMap((g) => g.exercises.filter((e) => parseSentence(e.s).filter((t) => !t.punct).length < 3).map((e) => e.s))
    expect(short).toEqual([])
  })
  it('grammar points are well formed', () => {
    const ids = new Set(pack.grammar.map((g) => g.id))
    expect(ids.size).toBe(pack.grammar.length)
    const units = new Set((pack.grammarUnits ?? []).map((u) => u.n))
    const problems: string[] = []
    for (const g of pack.grammar) {
      if (pack.grammar.length && !units.has(g.unit)) problems.push(`${g.id}: unknown unit ${g.unit}`)
      if (g.exercises.length < 3) problems.push(`${g.id}: fewer than 3 exercises`)
      for (const r of g.related ?? []) if (!ids.has(r)) problems.push(`${g.id}: related ${r} missing`)
      for (const m of g.mistakes ?? []) if (m.wrong === m.right) problems.push(`${g.id}: mistake identical`)
      // Every point needs at least one choose-able exercise and the lesson must include production.
      const drills = lessonDrills(g, () => 0.5)
      if (!drills.some((d) => d.kind === 'choose')) problems.push(`${g.id}: no choose drill`)
      if (!drills.some((d) => d.kind === 'type')) problems.push(`${g.id}: no type drill`)
      for (const d of drills.filter((x) => x.kind === 'choose')) {
        const texts = d.options!.map((o) => parseToken(o).text)
        if (new Set(texts).size !== texts.length) problems.push(`${g.id}: duplicate options ${texts.join('/')}`)
      }
    }
    expect(problems).toEqual([])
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
  it('registers zh, ja and ko without core changes', () => {
    expect(PACKS.map((p) => p.id)).toEqual(['zh', 'ja', 'ko'])
    expect(getPack('nope').id).toBe('zh')
  })
})

describe('korean pack', () => {
  const ko = getPack('ko')
  it('has Hangul sets with every letter, vowel and the seven finals', () => {
    const count = (id: string) => ko.scripts.find((s) => s.id === id)?.items.length
    expect(count('consonants')).toBe(14)
    expect(count('tense')).toBe(5)
    expect(count('vowels')).toBe(10)
    expect(count('compound')).toBe(11)
    expect(count('batchim')).toBe(7)
  })
  it('keeps particles attached and points them at a vocab lemma', () => {
    const lemmas = ko.grammar.flatMap((g) => g.examples.map((e) => e.s)).flatMap((s) => parseSentence(s)).filter((t) => t.text.endsWith('는'))
    expect(lemmas.length).toBeGreaterThan(0)
    for (const t of lemmas) expect(t.lemma).not.toBe(t.text)
  })
  it('has the planned size', () => {
    expect(ko.vocab.length).toBeGreaterThanOrEqual(80)
    expect(ko.grammar.length).toBeGreaterThanOrEqual(20)
    expect(ko.readings.length).toBeGreaterThanOrEqual(6)
  })
})

describe('pitch accents', () => {
  it('every accent key is a study word and most words have one', () => {
    for (const pack of PACKS) {
      if (!pack.accents) continue
      const keys = new Set(pack.vocab.map((v) => { const t = parseToken(v.w); return accentKey(t.text, t.reading) }))
      for (const [k, nums] of Object.entries(pack.accents)) {
        expect(keys.has(k), k).toBe(true)
        expect(nums.length).toBeGreaterThan(0)
        const reading = k.split('|')[1]
        for (const n of nums) expect(n).toBeLessThanOrEqual(morae(reading).length)
      }
      expect(Object.keys(pack.accents).length / pack.vocab.length).toBeGreaterThan(0.9)
    }
  })
})

describe('story grammar tags', () => {
  it('point at real grammar whose key words appear in the story', () => {
    const problems: string[] = []
    for (const pack of PACKS)
      for (const r of pack.readings) {
        if (!r.grammar?.length) problems.push(`${pack.id}/${r.id}: no grammar tags`)
        for (const id of r.grammar ?? []) {
          const g = pack.grammar.find((x) => x.id === id)
          if (!g) problems.push(`${pack.id}/${r.id}: unknown grammar ${id}`)
          else if (g.focus?.length && !r.lines.some((l) => focusIndex(l.s, g.focus) >= 0)) problems.push(`${pack.id}/${r.id}: ${id} not in the story`)
        }
      }
    expect(problems).toEqual([])
  })
})
