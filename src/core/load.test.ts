import { describe, expect, it } from 'vitest'
import { Rating } from 'ts-fsrs'
import { countReview, isLeech, isLightDay, reviewQueue } from './load'
import { dayKey, emptyLang, initialProgress } from './progress'
import { newCard, review } from './srs'

describe('review load guard', () => {
  const now = new Date('2026-12-08T10:00:00')
  const today = dayKey(now)
  const settings = { ...initialProgress().settings, reviewCap: 100 }
  const many = () => {
    const cards: Record<string, ReturnType<typeof newCard>> = {}
    for (let i = 0; i < 200; i++) cards['w' + i] = newCard(new Date(2026, 0, 1 + i))
    return { ...emptyLang(), cards }
  }
  it('caps at 100 of 200 due, most overdue first, and reports the rest as deferred', () => {
    const { queue, deferred } = reviewQueue(many(), settings, now)
    expect(queue.length).toBe(100)
    expect(queue[0]).toBe('w0')
    expect(deferred).toBe(100)
  })
  it('reviews done today count against the cap', () => {
    let lang = many()
    for (let i = 0; i < 70; i++) lang = countReview(lang, today)
    expect(reviewQueue(lang, settings, now).queue.length).toBe(30)
  })
  it('flags a card as a leech after 6 lapses', () => {
    let c = newCard(now)
    let t = now
    for (let i = 0; i < 6; i++) {
      c = review(c, Rating.Good, t)
      t = new Date(c.due)
      c = review(c, Rating.Good, t)
      t = new Date(c.due)
      c = review(c, Rating.Again, t)
      t = new Date(c.due)
    }
    expect(c.lapses).toBeGreaterThanOrEqual(6)
    expect(isLeech(c)).toBe(true)
    expect(isLeech(newCard(now))).toBe(false)
  })
  it('light day is only today', () => {
    expect(isLightDay({ ...settings, lightDay: today }, today)).toBe(true)
    expect(isLightDay({ ...settings, lightDay: '2026-12-07' }, today)).toBe(false)
  })
})
