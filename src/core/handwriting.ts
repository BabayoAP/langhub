// Handwriting lookup: rank known characters by how well their reference strokes match a drawing.
// Both sides are scaled into the same unit box; strokes are compared in order (dynamic programming
// lets a stroke be missing or extra) by the average distance between resampled points. A stroke drawn
// backwards still matches, at a small cost. Works for any character set with stroke data, no model.
import { resample, type Pt } from './strokeMatch'

const N = 10
const SKIP = 0.35
const REVERSED = 0.08
/** Extra cost when strokes only match out of order (wrong stroke order is common for learners). */
const UNORDERED = 0.04

type Shape = Pt[][]

/** Scale strokes into a unit box (keeping aspect ratio, centred), each resampled to N points. */
export function normalize(strokes: Pt[][]): Shape {
  const all = strokes.flat()
  if (!all.length) return []
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of all) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  const size = Math.max(x1 - x0, y1 - y0) || 1
  const ox = (x0 + x1) / 2, oy = (y0 + y1) / 2
  return strokes.filter((s) => s.length).map((s) => {
    const r = resample(s.length > 1 ? s : [s[0], s[0]], N)
    while (r.length < N) r.push(r[r.length - 1])
    return r.map(([x, y]) => [(x - ox) / size, (y - oy) / size] as Pt)
  })
}

const avgDist = (a: Pt[], b: Pt[]) => {
  let s = 0
  for (let i = 0; i < N; i++) s += Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1])
  return s / N
}

function strokeCost(drawn: Pt[], ref: Pt[]): number {
  return Math.min(avgDist(drawn, ref), avgDist([...drawn].reverse(), ref) + REVERSED)
}

/** Distance between two normalized shapes (lower is closer): the better of matching strokes in
 *  order (missing/extra strokes allowed) and matching each stroke to its nearest free counterpart. */
export function shapeDistance(drawn: Shape, ref: Shape): number {
  const m = drawn.length, n = ref.length
  if (!m || !n) return Infinity
  const cost = drawn.map((d) => ref.map((r) => strokeCost(d, r)))
  const dp = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i + j) * SKIP))
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = Math.min(dp[i - 1][j - 1] + cost[i - 1][j - 1], dp[i - 1][j] + SKIP, dp[i][j - 1] + SKIP)
  const ordered = dp[m][n] / Math.max(m, n)
  // Greedy assignment, cheapest pairs first.
  const pairs: [number, number, number][] = []
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) pairs.push([cost[i][j], i, j])
  pairs.sort((a, b) => a[0] - b[0])
  const usedD = new Set<number>(), usedR = new Set<number>()
  let total = 0
  for (const [c, i, j] of pairs) {
    if (usedD.has(i) || usedR.has(j)) continue
    usedD.add(i); usedR.add(j); total += c
    if (usedD.size === Math.min(m, n)) break
  }
  const unordered = (total + Math.abs(m - n) * SKIP) / Math.max(m, n) + UNORDERED
  return Math.min(ordered, unordered)
}

export interface Candidate { char: string; shape: Shape }

/** Prepare reference characters once (strokes in any coordinate space, y pointing down). */
export const candidates = (refs: Record<string, Pt[][]>): Candidate[] =>
  Object.entries(refs).filter(([, s]) => s.length).map(([char, s]) => ({ char, shape: normalize(s) }))

/** Best matches for a drawing, closest first. Only characters within ±3 strokes are scored. */
export function recognize(drawing: Pt[][], cands: Candidate[], top = 8): { char: string; score: number }[] {
  const d = normalize(drawing)
  if (!d.length) return []
  return cands
    .filter((c) => Math.abs(c.shape.length - d.length) <= 3)
    .map((c) => ({ char: c.char, score: shapeDistance(d, c.shape) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, top)
}
