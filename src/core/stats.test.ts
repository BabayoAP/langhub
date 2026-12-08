import { describe, expect, it } from 'vitest'
import { emptyLang } from './progress'
import { newCard } from './srs'
import { forecast, logReview, maturity, retention } from './stats'

const now = new Date(2026, 11, 8, 10, 0, 0)
const dueIn = (days: number, extra = {}) => ({ ...newCard(now), due: new Date(2026, 11, 8 + days, 9, 0, 0).toISOString(), ...extra })

describe('stats', () => {
  it('forecast puts overdue cards in today and ignores cards beyond the window', () => {
    const cards = { a: dueIn(-3), b: dueIn(0), c: dueIn(1), d: dueIn(1), e: dueIn(6), f: dueIn(7) }
    expect(forecast(cards, now, 7)).toEqual([2, 2, 0, 0, 0, 0, 1])
  })
  it('retention = remembered / total over the window', () => {
    let l = emptyLang()
    l = logReview(l, true, '2026-12-08')
    l = logReview(l, false, '2026-12-08')
    l = logReview(l, true, '2026-12-01')
    l = logReview(l, false, '2026-10-01') // outside 30 days
    expect(retention(l, now, 30)).toEqual({ pct: 67, reviews: 3 })
    expect(retention(emptyLang(), now).pct).toBeNull()
  })
  it('maturity splits cards', () => {
    const cards = {
      a: newCard(now),
      b: dueIn(1, { reps: 2, state: 1 }),
      c: dueIn(1, { reps: 3, state: 2, scheduled_days: 5 }),
      d: dueIn(1, { reps: 5, state: 2, scheduled_days: 40 }),
    }
    expect(maturity(cards)).toEqual({ fresh: 1, learning: 1, young: 1, mature: 1 })
  })
})
