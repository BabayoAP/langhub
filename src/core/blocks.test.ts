import { describe, expect, it } from 'vitest'
import { BUILDER, SOUND_SHIFTS, composeHangul, decomposeHangul } from '../packs/ko/blocks'
import { buildRounds, shiftRounds } from './blocks'

describe('hangul blocks', () => {
  it('composes and decomposes', () => {
    expect(composeHangul('ㄱ', 'ㅏ')).toBe('가')
    expect(composeHangul('ㄱ', 'ㅏ', 'ㄱ')).toBe('각')
    expect(composeHangul('ㄱ', 'ㅜ', 'ㄱ')).toBe('국')
    expect(composeHangul('ㅎ', 'ㅏ', 'ㄴ')).toBe('한')
    expect(decomposeHangul('책')).toEqual({ initial: 'ㅊ', vowel: 'ㅐ', final: 'ㄱ' })
    expect(decomposeHangul('a')).toBeNull()
  })
  it('every target round-trips and offers its parts', () => {
    for (const t of BUILDER.targets) {
      const d = BUILDER.decompose(t.text)!
      expect(BUILDER.compose(d.initial, d.vowel, d.final)).toBe(t.text)
      expect(BUILDER.initials).toContain(d.initial)
      expect(BUILDER.vowels).toContain(d.vowel)
      expect(BUILDER.finals).toContain(d.final)
    }
  })
  it('rounds always contain the right part and no duplicates', () => {
    for (const r of buildRounds(BUILDER, 50)) {
      expect(r.options.initial).toContain(r.answer.initial)
      expect(r.options.vowel).toContain(r.answer.vowel)
      expect(r.options.final).toContain(r.answer.final)
      expect(r.options.final).toContain('')
      for (const o of Object.values(r.options)) expect(new Set(o).size).toBe(o.length)
    }
  })
})

describe('sound shifts', () => {
  it('have distinct options with the right one marked', () => {
    for (const r of shiftRounds(SOUND_SHIFTS, 50)) {
      expect(new Set(r.options).size).toBe(r.options.length)
      expect(r.options[r.answer]).toBe(r.item.said)
    }
  })
  it('the said form differs from the spelling', () => {
    for (const s of SOUND_SHIFTS) expect(s.written.replace(/\[.*\]/, '')).not.toBe(s.said)
  })
})
