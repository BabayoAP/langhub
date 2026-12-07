import { describe, expect, it } from 'vitest'
import { answerOf, buildLesson, distractors, nextLessonItems } from './exercises'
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
