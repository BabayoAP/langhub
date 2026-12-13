// F20 Write from memory: see a character's sound and meaning, draw it, and have the drawing checked.
// The check reuses the handwriting matcher (./handwriting.ts): the drawing is right when, of all the
// characters in the same set, the asked one matches best. Comparing within one set keeps lookalikes from
// other sets (へ and ヘ, 二 and ニ, 口 and ロ) out of it.
import { normalize, recognize, shapeDistance, type Candidate } from './handwriting'
import type { Pt } from './strokeMatch'
import type { CharItem } from './types'

export interface WritingResult {
  ok: boolean
  /** The character the drawing matched best (null for an empty drawing). */
  read: string | null
  drawn: number
  expected: number
  /** Right character, but some stroke matches another stroke's place better than its own: likely out of order. */
  orderOff: boolean
}

/** Check a drawing of `target` against the characters of its set (`cands`, which should include it). */
export function gradeWriting(drawing: Pt[][], target: string, cands: Candidate[]): WritingResult {
  const ref = cands.find((c) => c.char === target)
  const expected = ref?.shape.length ?? 0
  const drawn = drawing.filter((s) => s.length).length
  const best = recognize(drawing, cands, 1)[0]?.char ?? null
  const ok = best !== null && best === target
  let orderOff = false
  if (ok && ref && drawn === expected) {
    // In order, each drawn stroke should be closest to the reference stroke at the same position.
    const d = normalize(drawing)
    orderOff = d.some((s, i) => shapeDistance([s], [ref.shape[i]]) > Math.min(...ref.shape.map((r) => shapeDistance([s], [r]))) + 0.05)
  }
  return { ok, read: best, drawn, expected, orderOff }
}

/** Up to `n` characters to write, the least practised first (ties shuffled). */
export function writingRounds(items: CharItem[], mastery: Record<string, number>, n = 10, rng = Math.random): CharItem[] {
  return items
    .map((it) => ({ it, k: (mastery[it.id] ?? 0) + rng() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, n)
    .map((x) => x.it)
    .sort(() => rng() - 0.5)
}

/** The items of a set that can be practised: learned in Script, with stroke data. */
export function writable(items: CharItem[], mastery: Record<string, number>, hasStrokes: (it: CharItem) => boolean): CharItem[] {
  return items.filter((it) => (mastery[it.id] ?? 0) > 0 && hasStrokes(it))
}
