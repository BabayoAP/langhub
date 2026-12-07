import { describe, expect, it } from 'vitest'
import { bumpStreak, visibleStreak, type Streak } from './progress'
import { importJson, exportJson } from './storage'
import { initialProgress } from './progress'

const s0: Streak = { count: 0, best: 0, lastDay: null, freezes: 1 }

describe('streak', () => {
  it('starts and continues on consecutive days', () => {
    let s = bumpStreak(s0, '2026-12-01')
    s = bumpStreak(s, '2026-12-02')
    s = bumpStreak(s, '2026-12-02')
    expect(s.count).toBe(2)
  })
  it('uses a freeze for one missed day instead of resetting', () => {
    let s = bumpStreak(s0, '2026-12-01')
    s = bumpStreak(s, '2026-12-03')
    expect(s).toMatchObject({ count: 2, freezes: 0 })
  })
  it('resets when missed days exceed freezes', () => {
    let s = bumpStreak(s0, '2026-12-01')
    s = bumpStreak(s, '2026-12-05')
    expect(s.count).toBe(1)
    expect(s.best).toBe(1)
  })
  it('earns a freeze every 7 days, capped', () => {
    let s: Streak = { ...s0, freezes: 2 }
    for (let d = 1; d <= 7; d++) s = bumpStreak(s, `2026-12-0${d}`)
    expect(s.count).toBe(7)
    expect(s.freezes).toBe(2)
  })
  it('shows a lapsed streak as 0', () => {
    const s = bumpStreak(s0, '2026-12-01')
    expect(visibleStreak(s, '2026-12-03')).toBe(1)
    expect(visibleStreak(s, '2026-12-04')).toBe(0)
  })
})

describe('export/import', () => {
  it('round-trips and fills defaults', () => {
    const p = initialProgress('ja')
    expect(importJson(exportJson(p))).toEqual(p)
    const partial = importJson(JSON.stringify({ version: 1, settings: { activeLang: 'ja' } }))
    expect(partial.settings.dailyGoal).toBe(50)
  })
  it('rejects foreign files', () => {
    expect(() => importJson('{"foo":1}')).toThrow()
  })
})
