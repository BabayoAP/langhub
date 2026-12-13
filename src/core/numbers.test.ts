import { describe, expect, it } from 'vitest'
import { JA_NUMBERS } from '../packs/ja/numbers'
import { KO_NUMBERS } from '../packs/ko/numbers'
import { ZH_NUMBERS } from '../packs/zh/numbers'
import { checkTyped, makeItem, NUMBER_KINDS, numberRounds, randomValue, spoken } from './numbers'

function seeded(seed = 7) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

const systems = { zh: ZH_NUMBERS, ja: JA_NUMBERS, ko: KO_NUMBERS }

describe('number rounds', () => {
  for (const [lang, sys] of Object.entries(systems))
    for (const { kind } of NUMBER_KINDS)
      it(`${lang} ${kind}: 10 different rounds, 4 different options with the answer among them`, () => {
        const rounds = numberRounds(sys, kind, 10, seeded(lang.length * 31 + kind.length))
        expect(rounds).toHaveLength(10)
        expect(new Set(rounds.map((r) => r.item.typed)).size).toBe(10)
        for (const r of rounds) {
          expect(r.options).toHaveLength(4)
          expect(r.options[r.answer].typed).toBe(r.item.typed)
          expect(new Set(r.options.map((o) => spoken(o.reading))).size).toBe(4)
          // The answer typed back is accepted.
          expect(checkTyped(r.item, r.item.typed)).toBe(true)
        }
      })

  it('keeps values in range', () => {
    const rng = seeded(3)
    for (let i = 0; i < 500; i++) {
      const big = randomValue(ZH_NUMBERS, 'big', rng) as number
      expect(big).toBeGreaterThanOrEqual(10_000)
      expect(big).toBeLessThanOrEqual(99_999_999)
      const [mo, d] = randomValue(ZH_NUMBERS, 'date', rng) as [number, number]
      expect(new Date(2027, mo - 1, d).getMonth()).toBe(mo - 1)
      const [, m] = randomValue(ZH_NUMBERS, 'time', rng) as [number, number]
      expect(m % 5).toBe(0)
      const yen = randomValue(JA_NUMBERS, 'price', rng) as number
      expect(Number.isInteger(yen)).toBe(true)
    }
  })
})

describe('figures', () => {
  it('formats what the read drill shows', () => {
    expect(makeItem(ZH_NUMBERS, 'price', 12.5).figure).toBe('¥12.50')
    expect(makeItem(JA_NUMBERS, 'price', 3450).figure).toBe('¥3,450')
    expect(makeItem(KO_NUMBERS, 'price', 12000).figure).toBe('₩12,000')
    expect(makeItem(ZH_NUMBERS, 'time', [7, 5]).figure).toBe('7:05')
    expect(makeItem(ZH_NUMBERS, 'date', [5, 12]).figure).toBe('May 12')
    expect(makeItem(ZH_NUMBERS, 'big', 1_200_000).figure).toBe('1,200,000')
  })
})

describe('checkTyped', () => {
  const n = makeItem(JA_NUMBERS, 'big', 35_000)
  it('numbers with or without separators', () => {
    expect(checkTyped(n, '35000')).toBe(true)
    expect(checkTyped(n, '35,000')).toBe(true)
    expect(checkTyped(n, '３５０００')).toBe(true)
    expect(checkTyped(n, '3500')).toBe(false)
    expect(checkTyped(n, '')).toBe(false)
  })
  it('prices', () => {
    const p = makeItem(ZH_NUMBERS, 'price', 12.5)
    expect(checkTyped(p, '12.5')).toBe(true)
    expect(checkTyped(p, '¥12.50')).toBe(true)
    expect(checkTyped(p, '125')).toBe(false)
    expect(checkTyped(makeItem(JA_NUMBERS, 'price', 3450), '3,450円')).toBe(true)
  })
  it('times', () => {
    const t = makeItem(ZH_NUMBERS, 'time', [7, 30])
    for (const ok of ['7:30', '7.30', '730', '07:30', '7 30']) expect(checkTyped(t, ok)).toBe(true)
    for (const bad of ['7:03', '73', '3:07', '7']) expect(checkTyped(t, bad)).toBe(false)
    expect(checkTyped(makeItem(ZH_NUMBERS, 'time', [9, 0]), '9')).toBe(true)
    expect(checkTyped(makeItem(ZH_NUMBERS, 'time', [12, 5]), '1205')).toBe(true)
  })
  it('dates are month/day', () => {
    const d = makeItem(ZH_NUMBERS, 'date', [5, 12])
    expect(checkTyped(d, '5/12')).toBe(true)
    expect(checkTyped(d, '5-12')).toBe(true)
    expect(checkTyped(d, '12/5')).toBe(false)
    expect(checkTyped(d, '512')).toBe(false)
  })
})
