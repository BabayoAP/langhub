import { describe, expect, it } from 'vitest'
import { bestReading, buildToday, extraPractice, newWordsLeft } from './today'
import { dayKey, emptyLang, initialProgress } from '../core/progress'
import { addSlip } from '../core/slips'
import { newCard } from '../core/srs'
import { getPack, PACKS } from '../packs/all'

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
  it('mistakes due come after the reviews and never push the story or the new pattern out', () => {
    const at = newCard(new Date('2026-01-01'))
    const busy = { ...emptyLang(), cards: { 我: at }, grammarCards: { shi: at } }
    const lang = addSlip(busy, 'changes|你好', '2026-01-01')
    const without = buildToday(getPack('zh'), busy, settings).map((s) => s.route)
    expect(buildToday(getPack('zh'), lang, settings).map((s) => s.route)).toEqual([...without.slice(0, 2), '/mistakes/review', ...without.slice(2)])
    expect(without.at(-1)).toMatch(/^\/read\//)
    // A light day is reviews only, and these are reviews.
    expect(buildToday(getPack('zh'), lang, { ...settings, lightDay: dayKey() }).map((s) => s.route)).toEqual(['/review', '/grammar/review', '/mistakes/review'])
  })
  it('mistakes that are not due yet stay out', () => {
    const lang = addSlip(emptyLang(), 'changes|你好')
    expect(buildToday(getPack('zh'), lang, settings).map((s) => s.route)).not.toContain('/mistakes/review')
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

describe('extra practice after the session', () => {
  it('goes through every drill, one a day', () => {
    for (const pack of PACKS) {
      const days = Array.from({ length: 40 }, (_, k) => extraPractice(pack, `2026-0${k < 28 ? 2 : 3}-${String(k < 28 ? k + 1 : k - 27).padStart(2, '0')}`)!.route)
      const n = new Set(days).size
      expect(n).toBeGreaterThan(8)
      expect(new Set(days.slice(0, n)).size).toBe(n)
    }
  })
})
