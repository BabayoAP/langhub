import { describe, expect, it } from 'vitest'
import strokes from '../packs/ja/strokes.json'
import { candidates, recognize } from './handwriting'
import type { Pt } from './strokeMatch'
import { pathPoints } from './svgPath'

describe('pathPoints', () => {
  it('flattens moves, lines and curves (absolute and relative)', () => {
    expect(pathPoints('M10,10 L20,10 l0,10')).toEqual([[10, 10], [20, 10], [20, 20]])
    const c = pathPoints('M0,0 c0,10 10,10 10,0', 4)
    expect(c[0]).toEqual([0, 0])
    expect(c[c.length - 1]).toEqual([10, 0])
    expect(c[2][1]).toBeCloseTo(7.5)
    // S reflects the previous control point; implicit lineto after M
    expect(pathPoints('M0 0 5 5').at(-1)).toEqual([5, 5])
    expect(pathPoints('M0,0 C0,10 10,10 10,0 S20,-10 20,0', 2).at(-1)).toEqual([20, 0])
  })
})

describe('handwriting lookup (Japanese, KanjiVG references)', () => {
  const refs: Record<string, Pt[][]> = {}
  for (const [c, ps] of Object.entries(strokes as Record<string, string[]>)) refs[c] = ps.map((d) => pathPoints(d))
  const cands = candidates(refs)
  let seed = 11
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31
  const wobble = (s: Pt[][], messy: boolean): Pt[][] => {
    const sx = 0.85 + rnd() * 0.3, sy = 0.85 + rnd() * 0.3
    const out = s.map((st) => st.map(([x, y]) => [x * sx + (rnd() - 0.5) * 6, y * sy + (rnd() - 0.5) * 6] as Pt))
    if (messy && out.length > 2) {
      const k = Math.floor(rnd() * (out.length - 1))
      ;[out[k], out[k + 1]] = [out[k + 1], out[k]]
      out[0] = [...out[0]].reverse()
    }
    return out
  }
  const rate = (messy: boolean) => {
    let top5 = 0
    for (const [c, s] of Object.entries(refs)) if (recognize(wobble(s, messy), cands, 5).some((r) => r.char === c)) top5++
    return top5 / Object.keys(refs).length
  }
  it('finds a wobbly drawing in the top 5 almost always', () => expect(rate(false)).toBeGreaterThan(0.97))
  it('still does with strokes out of order or backwards', () => expect(rate(true)).toBeGreaterThan(0.95))
  it('ranks the exact character first', () => {
    expect(recognize(refs['日'], cands, 1)[0].char).toBe('日')
    expect(recognize(refs['水'], cands, 1)[0].char).toBe('水')
  })
})
