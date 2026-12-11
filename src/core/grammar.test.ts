import { describe, expect, it } from 'vitest'
import { getPack } from '../packs/all'
import { checkTyped, chooseOptions, dueGrammar, focusIndex, grammarStatus, lessonDrills, reviewDrills, scheduleGrammar } from './grammar'
import { emptyLang } from './progress'
import { parseToken } from './tokens'

const ja = getPack('ja')
const zh = getPack('zh')
const point = (pack: typeof ja, id: string) => pack.grammar.find((g) => g.id === id)!
const seeded = () => {
  let x = 42
  return () => ((x = (x * 16807) % 2147483647) / 2147483647)
}

describe('focus + choose options', () => {
  it('matches whole words and verb endings, longest ending first', () => {
    expect(focusIndex('私[わたし] は 学生[がくせい] です 。', ['は'])).toBe(1)
    expect(focusIndex('昨日[きのう] 学校[がっこう] に 行[い]きませんでした=行く 。', ['～ました', '～ませんでした'])).toBe(3)
  })
  it('swaps verb endings to make wrong options', () => {
    const g = point(ja, 'mashita')
    const ex = g.exercises.find((e) => e.s.includes('行[い]きませんでした'))!
    const opts = chooseOptions(g, ex, focusIndex(ex.s, g.focus))!.map((o) => parseToken(o).text)
    expect(opts[0]).toBe('行きませんでした')
    expect(opts).toEqual(expect.arrayContaining(['行きます', '行きません']))
  })
  it('uses an explicit pick when given', () => {
    const g = point(ja, 'te-kudasai')
    const ex = g.exercises[0]
    expect(chooseOptions(g, ex, ex.pick!.at)!.map((o) => parseToken(o).text)).toEqual(['待って', '待ちて', '待んで'])
  })
})

describe('lesson + review drills', () => {
  it('goes from recognition to production', () => {
    const kinds = lessonDrills(point(zh, 'shi'), seeded()).map((d) => d.kind)
    expect(kinds[0]).toBe('choose')
    expect(kinds).toContain('fix')
    expect(kinds.lastIndexOf('type')).toBeGreaterThan(kinds.indexOf('choose'))
  })
  it('interleaves points in review', () => {
    const pts = [point(zh, 'shi'), point(zh, 'hen'), point(zh, 'ma')]
    const ds = reviewDrills(pts, seeded())
    expect(ds).toHaveLength(6)
    expect(new Set(ds.slice(0, 3).map((d) => d.point)).size).toBe(3)
  })
})

describe('typed answers', () => {
  it('Japanese: romaji, kana, and particle pronunciations', () => {
    expect(checkTyped(ja, parseToken('は'), 'wa')).toBe(true)
    expect(checkTyped(ja, parseToken('は'), 'ha')).toBe(true)
    expect(checkTyped(ja, parseToken('を'), 'o')).toBe(true)
    expect(checkTyped(ja, parseToken('飲[の]みません=飲む'), 'nomimasen')).toBe(true)
    expect(checkTyped(ja, parseToken('飲[の]みません=飲む'), 'のみません')).toBe(true)
    expect(checkTyped(ja, parseToken('飲[の]みません=飲む'), 'nomimasu')).toBe(false)
  })
  it('Chinese: pinyin with or without tones, or characters', () => {
    expect(checkTyped(zh, parseToken('是[shì]'), 'shi')).toBe(true)
    expect(checkTyped(zh, parseToken('是[shì]'), 'shi4')).toBe(true)
    expect(checkTyped(zh, parseToken('是[shì]'), 'shì')).toBe(true)
    expect(checkTyped(zh, parseToken('是[shì]'), '是')).toBe(true)
    expect(checkTyped(zh, parseToken('没有[méiyǒu]'), 'mei you')).toBe(true)
    expect(checkTyped(zh, parseToken('是[shì]'), 'hen')).toBe(false)
  })
})

describe('scheduling', () => {
  it('a finished lesson schedules the point; it becomes due later', () => {
    const now = new Date('2026-12-01T10:00:00')
    const card = scheduleGrammar(undefined, true, now)
    const lang = { ...emptyLang(), grammarCards: { shi: card } }
    expect(grammarStatus(point(zh, 'shi'), lang, now)).toBe('learning')
    expect(dueGrammar(zh, lang, now)).toHaveLength(0)
    expect(dueGrammar(zh, lang, new Date('2027-06-01'))).toHaveLength(1)
  })
  it('a miss brings it back sooner than a clean review', () => {
    const now = new Date('2026-12-01T10:00:00')
    const later = new Date('2026-12-05T10:00:00')
    const card = scheduleGrammar(undefined, true, now)
    const good = scheduleGrammar(card, true, later)
    const again = scheduleGrammar(card, false, later)
    expect(new Date(again.due).getTime()).toBeLessThan(new Date(good.due).getTime())
  })
})
