// Flatten an SVG path (the subset KanjiVG uses: M L H V C S Q T Z, absolute and relative) into points,
// so stroke shapes can be compared without a DOM.
import type { Pt } from './strokeMatch'

const NUM = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi

export function pathPoints(d: string, perCurve = 8): Pt[] {
  const out: Pt[] = []
  const segs = d.match(/[MLHVCSQTZmlhvcsqtz][^MLHVCSQTZmlhvcsqtz]*/g) ?? []
  let x = 0, y = 0, sx = 0, sy = 0
  let cx = 0, cy = 0 // last control point, for S/T reflection
  let prev = ''
  const cubic = (x1: number, y1: number, x2: number, y2: number, ex: number, ey: number) => {
    for (let k = 1; k <= perCurve; k++) {
      const t = k / perCurve, u = 1 - t
      out.push([u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * ex, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ey])
    }
    cx = x2; cy = y2; x = ex; y = ey
  }
  const quad = (x1: number, y1: number, ex: number, ey: number) => {
    for (let k = 1; k <= perCurve; k++) {
      const t = k / perCurve, u = 1 - t
      out.push([u * u * x + 2 * u * t * x1 + t * t * ex, u * u * y + 2 * u * t * y1 + t * t * ey])
    }
    cx = x1; cy = y1; x = ex; y = ey
  }
  for (const seg of segs) {
    const cmd = seg[0]
    const n = (seg.slice(1).match(NUM) ?? []).map(Number)
    const rel = cmd === cmd.toLowerCase()
    let C = cmd.toUpperCase()
    let i = 0
    const take = (k: number) => n.slice(i, (i += k))
    do {
      if (C === 'M') {
        const [a, b] = take(2)
        x = rel ? x + a : a; y = rel ? y + b : b
        sx = x; sy = y
        out.push([x, y])
        C = 'L' // further pairs after a moveto are linetos
      } else if (C === 'L') {
        const [a, b] = take(2)
        x = rel ? x + a : a; y = rel ? y + b : b
        out.push([x, y])
      } else if (C === 'H') {
        const [a] = take(1); x = rel ? x + a : a; out.push([x, y])
      } else if (C === 'V') {
        const [b] = take(1); y = rel ? y + b : b; out.push([x, y])
      } else if (C === 'C') {
        const [a, b, c, e, f, g] = take(6)
        if (rel) cubic(x + a, y + b, x + c, y + e, x + f, y + g)
        else cubic(a, b, c, e, f, g)
      } else if (C === 'S') {
        const [c, e, f, g] = take(4)
        const smooth = 'CS'.includes(prev.toUpperCase())
        const x1 = smooth ? 2 * x - cx : x, y1 = smooth ? 2 * y - cy : y
        if (rel) cubic(x1, y1, x + c, y + e, x + f, y + g)
        else cubic(x1, y1, c, e, f, g)
      } else if (C === 'Q') {
        const [a, b, f, g] = take(4)
        if (rel) quad(x + a, y + b, x + f, y + g)
        else quad(a, b, f, g)
      } else if (C === 'T') {
        const [f, g] = take(2)
        const smooth = 'QT'.includes(prev.toUpperCase())
        const x1 = smooth ? 2 * x - cx : x, y1 = smooth ? 2 * y - cy : y
        quad(x1, y1, rel ? x + f : f, rel ? y + g : g)
      } else if (C === 'Z') {
        x = sx; y = sy; out.push([x, y])
      }
      prev = cmd
    } while (C !== 'Z' && i < n.length && n.length - i >= ({ M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2 } as Record<string, number>)[C])
  }
  return out
}
