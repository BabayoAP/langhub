import { describe, expect, it } from 'vitest'
import { buildToday, newWordsLeft } from './today'
import { emptyLang, initialProgress } from '../core/progress'
import { newCard } from '../core/srs'
import { getPack } from '../packs'

describe('today session', () => {
  const settings = initialProgress().settings
  it('fresh learner: new words, a script lesson, then grammar or reading', () => {
    const steps = buildToday(getPack('zh'), emptyLang(), settings).map((s) => s.route)
    expect(steps[0]).toBe('/learn')
    expect(steps[1]).toBe('/lesson/hanzi')
    expect(steps).toHaveLength(3)
  })
  it('due cards come first', () => {
    const lang = { ...emptyLang(), cards: { 我: newCard(new Date('2026-01-01')) } }
    expect(buildToday(getPack('ja'), lang, settings)[0].route).toBe('/review')
  })
  it('caps new words per day', () => {
    expect(newWordsLeft(getPack('ko'), emptyLang(), settings)).toBe(5)
  })
})
