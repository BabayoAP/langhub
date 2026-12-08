export type Pt = [number, number]

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** Resample a polyline to `n` evenly spaced points. */
export function resample(pts: Pt[], n = 24): Pt[] {
  if (pts.length < 2) return pts.slice()
  const lens = [0]
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + dist(pts[i - 1], pts[i]))
  const total = lens[lens.length - 1]
  if (total === 0) return [pts[0]]
  const out: Pt[] = []
  let j = 1
  for (let k = 0; k < n; k++) {
    const target = (k / (n - 1)) * total
    while (j < lens.length - 1 && lens[j] < target) j++
    const seg = lens[j] - lens[j - 1] || 1
    const t = (target - lens[j - 1]) / seg
    out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t])
  }
  return out
}

/**
 * Does a drawn stroke match the expected stroke? Both are in the same coordinate space
 * (KanjiVG's 109×109 box). Checks start, end (so direction matters) and average shape distance.
 */
export function strokeMatches(expected: Pt[], drawn: Pt[], tol = 18): boolean {
  if (drawn.length < 2 || expected.length < 2) return false
  const e = resample(expected)
  const d = resample(drawn)
  const pathLen = e.slice(1).reduce((s, p, i) => s + dist(e[i], p), 0)
  const drawnLen = d.slice(1).reduce((s, p, i) => s + dist(d[i], p), 0)
  // Tiny strokes (dots) get a looser start/end check.
  const t = pathLen < 15 ? tol * 1.3 : tol
  if (dist(e[0], d[0]) > t || dist(e[e.length - 1], d[d.length - 1]) > t) return false
  if (drawnLen < pathLen * 0.3 || drawnLen > pathLen * 2.5 + 10) return false
  const avg = d.reduce((s, p, i) => s + dist(p, e[i]), 0) / d.length
  return avg <= t
}
