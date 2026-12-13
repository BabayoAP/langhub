import { describe, expect, it } from 'vitest'
import { meaningChecks, perMinute, recordRun, storyChars } from './fluency'
import { emptyLang } from './progress'
import { seeded } from './__fixtures__/rng'
import type { Reading } from './types'
import { loadPack } from '../packs'

const story: Reading = {
  id: 't', title: 'T', level: 'beginner',
  lines: [
    { s: '我[wǒ] 是[shì] 学生[xuésheng] 。', en: 'I am a student.' },
    { s: '你[nǐ] 好[hǎo] ！', en: 'Hello!' },
    { s: '他[tā] 是[shì] 老师[lǎoshī] 。', en: 'He is a teacher.' },
    { s: '再见[zàijiàn] 。', en: 'Goodbye.' },
  ],
}

describe('timed re-reading', () => {
  it('counts characters without punctuation, and Korean syllables without spaces', () => {
    expect(storyChars(story)).toBe(4 + 2 + 4 + 2)
    const ko: Reading = { id: 'k', title: 'K', level: 'beginner', lines: [{ s: '저는[jeoneun] 학생이에요[haksaengieyo] .', en: 'I am a student.' }] }
    expect(storyChars(ko)).toBe(7)
  })

  it('works out characters per minute', () => {
    expect(perMinute(120, 60000)).toBe(120)
    expect(perMinute(100, 30000)).toBe(200)
    expect(perMinute(100, 0)).toBe(0)
  })

  it('keeps the last 10 runs per story', () => {
    let l = emptyLang()
    for (let i = 1; i <= 12; i++) l = recordRun(l, 't', i * 10)
    expect(l.fluency.t).toEqual([30, 40, 50, 60, 70, 80, 90, 100, 110, 120])
  })

  it('asks 3 meaning checks with the answer and 2 other lines of the story', () => {
    const cs = meaningChecks(story, 3, seeded())
    expect(cs).toHaveLength(3)
    expect(cs.map((c) => c.line)).toEqual([...cs.map((c) => c.line)].sort((a, b) => a - b))
    for (const c of cs) {
      expect(c.answer).toBe(story.lines[c.line].en)
      expect(c.options).toHaveLength(3)
      expect(new Set(c.options).size).toBe(3)
      expect(c.options).toContain(c.answer)
    }
  })

  it('every story in every pack can be checked', async () => {
    for (const id of ['zh', 'ja', 'ko']) {
      const pack = await loadPack(id)
      for (const r of pack.readings) {
        expect(storyChars(r), r.id).toBeGreaterThan(10)
        const cs = meaningChecks(r, 3, seeded())
        expect(cs.length, r.id).toBe(3)
        for (const c of cs) expect(new Set(c.options).size, r.id).toBe(3)
      }
    }
  })
})
