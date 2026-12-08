import { describe, expect, it } from 'vitest'
import { strokeMatches, type Pt } from './strokeMatch'

const line = (a: Pt, b: Pt, n = 10): Pt[] => Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / (n - 1), a[1] + ((b[1] - a[1]) * i) / (n - 1)])

describe('strokeMatches', () => {
  const expected = line([20, 50], [90, 50])
  it('accepts a slightly wobbly stroke in the right direction', () => {
    const drawn = line([24, 54], [86, 47]).map(([x, y], i): Pt => [x, y + (i % 2 ? 3 : -3)])
    expect(strokeMatches(expected, drawn)).toBe(true)
  })
  it('rejects the stroke drawn backwards', () => {
    expect(strokeMatches(expected, line([90, 50], [20, 50]))).toBe(false)
  })
  it('rejects a stroke in the wrong place', () => {
    expect(strokeMatches(expected, line([20, 90], [90, 90]))).toBe(false)
  })
  it('rejects a tap', () => {
    expect(strokeMatches(expected, [[20, 50]])).toBe(false)
  })
})
