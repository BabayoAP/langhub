import { describe, expect, it } from 'vitest'
import { getPack } from '../packs/all'
import { seeded } from './__fixtures__/rng'
import { toneQuestions } from './tones'

describe('tone questions', () => {
  const ts = getPack('zh').tones!
  it('single: every tone is an option and the answer is the tone of the syllable', () => {
    for (const q of toneQuestions(ts, 'single', 100, seeded())) {
      expect(q.options).toEqual(ts.tones.map((t) => String(t.n)))
      expect(q.answer).toBe(String(ts.singles.find((s) => s.char === q.shown && s.pinyin === q.pinyin)!.tone))
    }
  })
  it('pairs: four different patterns, one of them right', () => {
    const qs = toneQuestions(ts, 'pairs', 10, seeded())
    expect(qs).toHaveLength(10)
    for (const q of qs) {
      expect(new Set(q.options).size).toBe(4)
      expect(q.options.filter((o) => o === q.answer)).toHaveLength(1)
    }
  })
})
