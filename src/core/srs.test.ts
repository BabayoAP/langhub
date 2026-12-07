import { describe, expect, it } from 'vitest'
import { Rating } from 'ts-fsrs'
import { dueIds, isDue, newCard, review } from './srs'

describe('srs', () => {
  const now = new Date('2026-12-07T10:00:00Z')
  it('new cards are due immediately', () => {
    expect(isDue(newCard(now), now)).toBe(true)
  })
  it('Good pushes a card out, Again keeps it soon', () => {
    let c = newCard(now)
    c = review(c, Rating.Good, now)
    c = review(c, Rating.Good, new Date(c.due))
    expect(new Date(c.due).getTime()).toBeGreaterThan(now.getTime() + 86400000)
    const again = review(newCard(now), Rating.Again, now)
    expect(new Date(again.due).getTime() - now.getTime()).toBeLessThan(3600000)
  })
  it('lists due ids oldest first', () => {
    const a = newCard(new Date('2026-12-01'))
    const b = newCard(new Date('2026-11-01'))
    const later = review(newCard(now), Rating.Easy, now)
    expect(dueIds({ a, b, later }, now)).toEqual(['b', 'a'])
  })
})
