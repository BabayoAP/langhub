import { describe, expect, it } from 'vitest'
import strokes from '../packs/ja/strokes.json'
import { getPack } from '../packs/all'
import { candidates } from './handwriting'
import type { Pt } from './strokeMatch'
import { pathPoints } from './svgPath'
import { gradeWriting, writable, writingRounds } from './writing'

const ja = getPack('ja')
const paths = strokes as Record<string, string[]>
const set = (id: string) => ja.scripts.find((s) => s.id === id)!
const refsOf = (chars: string[]) => Object.fromEntries(chars.filter((c) => paths[c]).map((c) => [c, paths[c].map((d) => pathPoints(d))]))
const kanji = refsOf(set('kanji').items.map((i) => i.char))
const kata = refsOf(set('katakana').items.map((i) => i.char))

function seeded(seed = 7) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}
/** A hand-drawn copy: each stroke shifted and stretched a little, scaled and moved as a whole. */
function sloppy(ref: Pt[][], rng: () => number, amount = 0.05): Pt[][] {
  const sc = 2 + rng() * 0.5
  return ref.map((s) => {
    const ox = (rng() - 0.5) * 109 * amount * 2, oy = (rng() - 0.5) * 109 * amount * 2, ss = 1 + (rng() - 0.5) * amount * 4
    const [cx, cy] = s[0]
    return s.map(([x, y]) => [(cx + (x - cx) * ss + ox) * sc + 10, (cy + (y - cy) * ss + oy) * sc + 10] as Pt)
  })
}

describe('gradeWriting', () => {
  it('accepts a slightly messy copy of the asked character', () => {
    const cands = candidates(kanji)
    const rng = seeded(3)
    const chars = Object.keys(kanji)
    const ok = chars.filter((c) => gradeWriting(sloppy(kanji[c], rng), c, cands).ok).length
    expect(ok / chars.length).toBeGreaterThan(0.93)
  })
  it('rejects another character from the set and says what it looks like', () => {
    const cands = candidates(kanji)
    const r = gradeWriting(kanji['日'], '月', cands)
    expect(r.ok).toBe(false)
    expect(r.read).toBe('日')
  })
  it("compares within the set, so ロ isn't mistaken for 口", () => {
    const r = gradeWriting(kata['ロ'], 'ロ', candidates(kata))
    expect(r.ok).toBe(true)
  })
  it('counts strokes and notices strokes drawn out of order', () => {
    const cands = candidates(kanji)
    const three = kanji['三']
    expect(gradeWriting(three, '三', cands)).toMatchObject({ ok: true, drawn: 3, expected: 3, orderOff: false })
    expect(gradeWriting([...three].reverse(), '三', cands)).toMatchObject({ ok: true, orderOff: true })
    expect(gradeWriting(three.slice(0, 2), '三', cands).drawn).toBe(2)
  })
  it('an empty drawing is not right', () => {
    expect(gradeWriting([], '三', candidates(kanji))).toMatchObject({ ok: false, read: null, drawn: 0 })
  })
})

describe('writingRounds', () => {
  const items = set('kanji').items
  it('picks the least practised, at most n, each once', () => {
    const mastery = Object.fromEntries(items.map((it, i) => [it.id, i < 5 ? 1 : 4]))
    const rounds = writingRounds(items, mastery, 5, seeded(1))
    expect(rounds).toHaveLength(5)
    expect(new Set(rounds.map((r) => r.id)).size).toBe(5)
    for (const r of rounds) expect(mastery[r.id]).toBe(1)
  })
  it('only learned characters with stroke data can be written', () => {
    const mastery = { [items[0].id]: 2, [items[1].id]: 0 }
    expect(writable(items, mastery, () => true).map((i) => i.id)).toEqual([items[0].id])
    expect(writable(items, mastery, () => false)).toEqual([])
  })
})
