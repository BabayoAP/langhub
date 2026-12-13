import { describe, expect, it } from 'vitest'
import { PACKS } from '../packs/all'
import { contrastRounds, readingOf, speechFor } from './contrasts'
import { parseToken } from './tokens'
import type { SoundContrast } from './types'

/** Seeded generator so round tests are repeatable. */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

function edits(a: string, b: string): number {
  const A = [...a]
  const B = [...b]
  const d = Array.from({ length: A.length + 1 }, (_, i) => [i, ...Array(B.length).fill(0)])
  for (let j = 1; j <= B.length; j++) d[0][j] = j
  for (let i = 1; i <= A.length; i++)
    for (let j = 1; j <= B.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1))
  return d[A.length][B.length]
}

const TONE: Record<string, number> = { ā: 1, á: 2, ǎ: 3, à: 4, ē: 1, é: 2, ě: 3, è: 4, ī: 1, í: 2, ǐ: 3, ì: 4, ō: 1, ó: 2, ǒ: 3, ò: 4, ū: 1, ú: 2, ǔ: 3, ù: 4, ǖ: 1, ǘ: 2, ǚ: 3, ǜ: 4 }
const tones = (pinyin: string) => [...pinyin].map((c) => TONE[c]).filter(Boolean).join('')
const plainPinyin = (pinyin: string) => pinyin.normalize('NFD').replace(/[̀-ͯ]/g, '')

/** Hangul syllable -> [initial, vowel, final] jamo indices. */
const jamo = (word: string) =>
  [...word].flatMap((ch) => {
    const c = ch.charCodeAt(0) - 0xac00
    return [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28]
  })

const sets = (id: string): SoundContrast[] => PACKS.find((p) => p.id === id)!.contrasts!.sets

describe('sound contrast content', () => {
  for (const pack of PACKS) {
    it(`${pack.id}: has sets of 2-3 distinct, glossed words`, () => {
      const sys = pack.contrasts!
      expect(sys.sets.length).toBeGreaterThanOrEqual(2)
      expect(new Set(sys.sets.map((s) => s.id)).size).toBe(sys.sets.length)
      for (const set of sys.sets) {
        expect(set.groups.length, set.id).toBeGreaterThanOrEqual(4)
        for (const g of set.groups) {
          expect(g.length).toBeGreaterThanOrEqual(2)
          expect(g.length).toBeLessThanOrEqual(3)
          expect(new Set(g.map((x) => speechFor(x.w, sys))).size, g.map((x) => x.w).join(' ')).toBe(g.length)
          for (const x of g) expect(x.m.trim()).not.toBe('')
        }
      }
    })
  }

  it('zh: words in a group share their tones and differ only in the consonant or final', () => {
    for (const set of sets('zh'))
      for (const g of set.groups) {
        const pys = g.map((x) => readingOf(x.w))
        expect(new Set(pys.map(tones)).size, pys.join(' ')).toBe(1)
        expect(edits(plainPinyin(pys[0]), plainPinyin(pys[1])), pys.join(' ')).toBe(1)
        for (const x of g) expect(parseToken(x.w).text.length).toBe(parseToken(g[0].w).text.length)
      }
  })

  it('ko: words in a group have the same syllables and differ in exactly one letter', () => {
    for (const set of sets('ko'))
      for (const g of set.groups) {
        const js = g.map((x) => jamo(parseToken(x.w).text))
        for (let i = 1; i < js.length; i++) {
          expect(js[i].length).toBe(js[0].length)
          expect(js[i].filter((v, k) => v !== js[0][k]).length, g.map((x) => x.w).join(' ')).toBe(1)
        }
      }
  })

  it('ja: readings in a group differ by exactly one kana', () => {
    for (const set of sets('ja'))
      for (const g of set.groups) expect(edits(readingOf(g[0].w), readingOf(g[1].w)), g.map((x) => x.w).join(' ')).toBe(1)
  })

  it('ja is spoken as kana, zh and ko as written', () => {
    const ja = PACKS.find((p) => p.id === 'ja')!.contrasts!
    expect(speechFor('勇気[ゆうき]', ja)).toBe('ゆうき')
    expect(speechFor('通[とお]り', ja)).toBe('とおり')
    expect(speechFor('ビール', ja)).toBe('ビール')
    expect(speechFor('肚子[dùzi]', PACKS.find((p) => p.id === 'zh')!.contrasts!)).toBe('肚子')
  })
})

describe('contrastRounds', () => {
  const set = sets('ko')[0]
  it('gives n rounds whose answer is one of the shown words', () => {
    const rs = contrastRounds(set, 10, seeded(1))
    expect(rs).toHaveLength(10)
    for (const r of rs) {
      expect(r.answer).toBeGreaterThanOrEqual(0)
      expect(r.answer).toBeLessThan(r.options.length)
      expect([...r.options].sort((a, b) => a.w.localeCompare(b.w))).toEqual([...set.groups[r.group]].sort((a, b) => a.w.localeCompare(b.w)))
    }
  })
  it('uses every group before repeating one and never repeats a group back to back', () => {
    for (let seed = 1; seed < 30; seed++) {
      const rs = contrastRounds(set, 20, seeded(seed))
      expect(new Set(rs.slice(0, set.groups.length).map((r) => r.group)).size).toBe(set.groups.length)
      for (let i = 1; i < rs.length; i++) expect(rs[i].group).not.toBe(rs[i - 1].group)
    }
  })
  it('plays each word of a pair over many rounds', () => {
    const played = new Set(contrastRounds(set, 200, seeded(7)).map((r) => r.options[r.answer].w))
    expect(played.size).toBe(set.groups.flat().length)
  })
})
