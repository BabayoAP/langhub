import { describe, expect, it } from 'vitest'
import { checkDictation, listeningDrills, listenPool } from './listening'
import { emptyLang } from './progress'
import { newCard } from './srs'
import { getPack } from '../packs/all'

const seq = () => {
  let x = 0.37
  return () => (x = (x * 9301 + 49297) % 233280 / 233280)
}

describe('listening mode', () => {
  const zh = getPack('zh')
  const ja = getPack('ja')
  it('a beginner still gets sentences from the start of the course', () => {
    expect(listenPool(zh, emptyLang()).length).toBeGreaterThanOrEqual(8)
  })
  it('uses learned patterns first', () => {
    const g = zh.grammar[5]
    const pool = listenPool(zh, { ...emptyLang(), grammarCards: { [g.id]: newCard() } }, 1)
    expect(pool.every((h) => h.point === g.id)).toBe(true)
  })
  it('builds listen-only drills, alternating arrange and dictation', () => {
    const d = listeningDrills(ja, emptyLang(), seq())
    expect(d.length).toBeGreaterThan(4)
    expect(d.every((x) => x.listen)).toBe(true)
    expect(d.some((x) => x.kind === 'dictate')).toBe(true)
    expect(d.some((x) => x.kind === 'build')).toBe(true)
  })
  it('zh dictation: characters, pinyin with or without tones, or a mix', () => {
    const s = '我[wǒ] 是[shì] 学生[xuéshēng] 。'
    expect(checkDictation(zh, s, '我是学生。')).toBe(true)
    expect(checkDictation(zh, s, 'wo shi xuesheng')).toBe(true)
    expect(checkDictation(zh, s, 'wǒ shì xuéshēng')).toBe(true)
    expect(checkDictation(zh, s, 'wo3 shi4 xue2sheng1')).toBe(true)
    expect(checkDictation(zh, s, '我 shi 学生')).toBe(true)
    expect(checkDictation(zh, s, 'wo shi laoshi')).toBe(false)
    expect(checkDictation(zh, s, '')).toBe(false)
  })
  it('ja dictation: kanji, kana, or romaji with は typed as wa', () => {
    const s = '私[わたし] は 学生[がくせい] です 。'
    expect(checkDictation(ja, s, '私は学生です')).toBe(true)
    expect(checkDictation(ja, s, 'わたしはがくせいです')).toBe(true)
    expect(checkDictation(ja, s, 'watashi wa gakusei desu')).toBe(true)
    expect(checkDictation(ja, s, 'watashi ha gakusei desu')).toBe(true)
    expect(checkDictation(ja, s, 'watashi wa sensei desu')).toBe(false)
  })
})
