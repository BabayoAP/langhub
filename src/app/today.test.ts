import { describe, expect, it } from 'vitest'
import { bestReading, buildToday, newWordsLeft } from './today'
import { dayKey, emptyLang, initialProgress } from '../core/progress'
import { newCard } from '../core/srs'
import { getPack } from '../packs/all'

describe('today session', () => {
  const settings = initialProgress().settings
  it('fresh learner: new words, script, a new pattern, then a story', () => {
    const steps = buildToday(getPack('zh'), emptyLang(), settings).map((s) => s.route)
    expect(steps).toEqual(['/learn', '/lesson/hanzi', '/grammar/shi/practice', '/read/yitian'])
  })
  it('due grammar is reviewed before new material', () => {
    const lang = { ...emptyLang(), grammarCards: { shi: newCard(new Date('2026-01-01')) } }
    const steps = buildToday(getPack('zh'), lang, settings).map((s) => s.route)
    expect(steps[0]).toBe('/grammar/review')
    expect(steps).toContain('/grammar/hen/practice')
  })
  it('never longer than five steps', () => {
    const lang = { ...emptyLang(), cards: { 我: newCard(new Date('2026-01-01')) }, grammarCards: { shi: newCard(new Date('2026-01-01')) } }
    expect(buildToday(getPack('ja'), lang, settings).length).toBeLessThanOrEqual(5)
  })
  it('due cards come first', () => {
    const lang = { ...emptyLang(), cards: { 我: newCard(new Date('2026-01-01')) } }
    expect(buildToday(getPack('ja'), lang, settings)[0].route).toBe('/review')
  })
  it('light day: reviews only', () => {
    const lang = { ...emptyLang(), cards: { 我: newCard(new Date('2026-01-01')) } }
    const light = { ...settings, lightDay: dayKey() }
    expect(buildToday(getPack('zh'), lang, light).map((s) => s.route)).toEqual(['/review'])
    expect(newWordsLeft(getPack('zh'), lang, light)).toBe(0)
  })
  it('caps new words per day', () => {
    expect(newWordsLeft(getPack('ko'), emptyLang(), settings)).toBe(settings.newPerDay)
  })
})

describe('bestReading', () => {
  it('prefers the story whose grammar is already learned', () => {
    const zh = getPack('zh')
    const at = newCard(new Date('2026-01-01'))
    // 我的家 (wojia) features you / ye-dou / measure / shi; learn exactly those.
    const lang = { ...emptyLang(), grammarCards: { you: at, 'ye-dou': at, measure: at, shi: at } }
    expect(bestReading(zh, lang)?.id).toBe('wojia')
  })
  it('skips stories already read', () => {
    const zh = getPack('zh')
    const lang = { ...emptyLang(), readingsDone: zh.readings.slice(0, -1).map((r) => r.id) }
    expect(bestReading(zh, lang)?.id).toBe(zh.readings.at(-1)!.id)
  })
})
