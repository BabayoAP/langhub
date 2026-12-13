import { describe, expect, it } from 'vitest'
import { answerOf, buildLesson, deal, distractors, nextLessonItems } from './exercises'
import { seeded } from './__fixtures__/rng'
import type { ScriptSet } from './types'

const set: ScriptSet = {
  id: 's', name: 'S', badge: 's', description: '', quiz: 'reading',
  items: [
    { id: 'a', char: 'あ', reading: 'a' }, { id: 'i', char: 'い', reading: 'i' },
    { id: 'u', char: 'う', reading: 'u' }, { id: 'ji1', char: 'じ', reading: 'ji' },
    { id: 'ji2', char: 'ぢ', reading: 'ji' }, { id: 'e', char: 'え', reading: 'e' },
  ],
}

describe('exercises', () => {
  it('never offers a distractor with the same answer', () => {
    for (let k = 0; k < 50; k++) {
      const d = distractors(set.items[3], set.items, (c) => answerOf(set, c), 3)
      expect(d.map((c) => c.reading)).not.toContain('ji')
      expect(new Set(d.map((c) => c.reading)).size).toBe(d.length)
    }
  })
  it('introduces only unseen items and includes a match round', () => {
    const items = set.items.slice(0, 4)
    const ex = buildLesson(set, items, { a: 2 })
    expect(ex.filter((e) => e.kind === 'intro')).toHaveLength(3)
    expect(ex.some((e) => e.kind === 'match')).toBe(true)
  })
  it('picks unlearned items first', () => {
    expect(nextLessonItems(set, { a: 1, i: 1 }, 2).map((c) => c.id)).toEqual(['u', 'ji1'])
  })
})

describe('deal', () => {
  it('gives every item before repeats and never the same twice in a row', () => {
    const items = ['a', 'b', 'c', 'd', 'e']
    for (let seed = 1; seed < 30; seed++) {
      const out = deal(items, 23, seeded(seed))
      expect(out).toHaveLength(23)
      expect(new Set(out.slice(0, 5)).size).toBe(5)
      expect(new Set(out.slice(5, 10)).size).toBe(5)
      for (let i = 1; i < out.length; i++) expect(out[i]).not.toBe(out[i - 1])
    }
    expect(deal([], 5)).toEqual([])
    expect(deal(['x'], 3)).toEqual(['x', 'x', 'x'])
  })
})
