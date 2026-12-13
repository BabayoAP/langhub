import { describe, expect, it } from 'vitest'
import { emptyLang, initialProgress } from './progress'
import { dueRecall, checkRecall, maybeAddRecall, RECALL_PREFIX } from './recall'
import { reviewQueue } from './load'
import { GRADES, newCard, review } from './srs'
import { parseToken } from './tokens'
import { loadPack } from '../packs'

const now = new Date('2026-12-13T12:00:00Z')
const later = (days: number) => new Date(now.getTime() + days * 86400000)

function graduated() {
  return review(newCard(now), GRADES[3].grade, now)
}

describe('recall cards', () => {
  it('adds a recall card, due tomorrow, once the word card graduates', () => {
    const lang = { ...emptyLang(), cards: { 学生: graduated() } }
    const next = maybeAddRecall(lang, '学生', true, now)
    expect(next.recall['学生']).toBeDefined()
    expect(dueRecall(next, now)).toEqual([])
    expect(dueRecall(next, later(1))).toEqual([RECALL_PREFIX + '学生'])
  })

  it('waits while the word is still being learned, and when the setting is off', () => {
    const learning = { ...emptyLang(), cards: { 学生: review(newCard(now), GRADES[2].grade, now) } }
    expect(maybeAddRecall(learning, '学生', true, now).recall).toEqual({})
    const grown = { ...emptyLang(), cards: { 学生: graduated() } }
    expect(maybeAddRecall(grown, '学生', false, now).recall).toEqual({})
  })

  it('keeps an existing recall card as it is', () => {
    const lang = maybeAddRecall({ ...emptyLang(), cards: { 学生: graduated() } }, '学生', true, now)
    expect(maybeAddRecall(lang, '学生', true, later(5))).toBe(lang)
  })

  it('queues recall cards after word cards and skips words no longer in the deck', () => {
    const lang = maybeAddRecall({ ...emptyLang(), cards: { 学生: graduated() } }, '学生', true, now)
    const s = initialProgress('zh').settings
    expect(reviewQueue(lang, s, later(1)).queue).toEqual([RECALL_PREFIX + '学生'])
    expect(dueRecall({ ...lang, cards: {} }, later(1))).toEqual([])
  })
})

describe('checkRecall', () => {
  it('Chinese: pinyin with or without tones, and catches wrong tones', async () => {
    const zh = await loadPack('zh')
    const t = parseToken('学生[xuésheng]')
    expect(checkRecall(zh, t, '')).toBe('none')
    expect(checkRecall(zh, t, '学生')).toBe('right')
    expect(checkRecall(zh, t, 'xuesheng')).toBe('right')
    expect(checkRecall(zh, t, 'xue2sheng')).toBe('right')
    expect(checkRecall(zh, t, 'xue2 sheng5')).toBe('right')
    expect(checkRecall(zh, t, 'xuésheng')).toBe('right')
    expect(checkRecall(zh, t, 'xue2sheng1')).toBe('tones')
    expect(checkRecall(zh, t, 'xue3sheng')).toBe('tones')
    expect(checkRecall(zh, t, 'laoshi')).toBe('wrong')
    expect(checkRecall(zh, parseToken('绿[lǜ]'), 'lv4')).toBe('right')
    expect(checkRecall(zh, parseToken('绿[lǜ]'), 'lü4')).toBe('right')
    expect(checkRecall(zh, parseToken('绿[lǜ]'), 'lv3')).toBe('tones')
  })

  it('Japanese: romaji or kana; Korean: Hangul or romanization', async () => {
    const ja = await loadPack('ja')
    const g = parseToken('学生[がくせい]')
    expect(checkRecall(ja, g, 'gakusei')).toBe('right')
    expect(checkRecall(ja, g, 'がくせい')).toBe('right')
    expect(checkRecall(ja, g, 'gakkou')).toBe('wrong')
    const ko = await loadPack('ko')
    const h = parseToken('학생[haksaeng]')
    expect(checkRecall(ko, h, '학생')).toBe('right')
    expect(checkRecall(ko, h, 'haksaeng')).toBe('right')
  })
})
