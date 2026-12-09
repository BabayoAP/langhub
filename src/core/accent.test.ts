import { describe, expect, it } from 'vitest'
import { accentPattern, morae } from './accent'

const hl = (r: string, n: number) => accentPattern(r, n).high.map((h) => (h ? 'H' : 'L')).join('')

describe('morae', () => {
  it('joins small kana and keeps っ ん ー separate', () => {
    expect(morae('きょう')).toEqual(['きょ', 'う'])
    expect(morae('がっこう')).toEqual(['が', 'っ', 'こ', 'う'])
    expect(morae('コーヒー')).toEqual(['コ', 'ー', 'ヒ', 'ー'])
    expect(morae('しゃしん')).toEqual(['しゃ', 'し', 'ん'])
  })
})

describe('accentPattern', () => {
  it('handles the four types (はし: chopsticks/bridge/edge)', () => {
    expect(hl('はし', 1)).toBe('HL')
    expect(accentPattern('はし', 1).kind).toBe('atamadaka')
    expect(hl('はし', 2)).toBe('LH')
    expect(accentPattern('はし', 2)).toMatchObject({ kind: 'odaka', drop: 1, particleHigh: false })
    expect(hl('はし', 0)).toBe('LH')
    expect(accentPattern('はし', 0)).toMatchObject({ kind: 'heiban', drop: -1, particleHigh: true })
  })
  it('nakadaka drops after mora n', () => {
    expect(hl('たべる', 2)).toBe('LHL')
    expect(hl('せんせい', 3)).toBe('LHHL')
    expect(accentPattern('せんせい', 3)).toMatchObject({ kind: 'nakadaka', drop: 2 })
  })
  it('counts morae, not characters', () => {
    expect(hl('きょう', 1)).toBe('HL')
    expect(hl('コーヒー', 3)).toBe('LHHL')
  })
  it('one-mora words', () => {
    expect(hl('き', 1)).toBe('H')
    expect(accentPattern('き', 1).kind).toBe('atamadaka')
    expect(hl('ひ', 0)).toBe('L')
  })
})
