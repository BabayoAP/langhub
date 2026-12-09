// Reference strokes for handwriting lookup, as points (y down). Japanese: bundled KanjiVG paths.
// Chinese: hanzi-writer-data medians from the same CDN the stroke animations use, fetched once per
// character and kept by the service worker's runtime cache (its y axis points up: flip it).
import { pathPoints } from '../core/svgPath'
import type { Pt } from '../core/strokeMatch'
import type { LanguagePack } from '../core/types'

const HW_DATA = 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0'
const medianCache = new Map<string, Promise<Pt[][] | null>>()

function hanziMedians(c: string): Promise<Pt[][] | null> {
  let p = medianCache.get(c)
  if (!p) {
    p = fetch(`${HW_DATA}/${encodeURIComponent(c)}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { medians: number[][][] } | null) => j?.medians.map((s) => s.map(([x, y]) => [x, 900 - y] as Pt)) ?? null)
      .catch(() => null)
    medianCache.set(c, p)
  }
  return p
}

/** Stroke points for each of `chars` that has data. `onProgress` reports fetched/total (Chinese). */
export async function loadRefs(pack: LanguagePack, chars: string[], onProgress?: (done: number, total: number) => void): Promise<Record<string, Pt[][]>> {
  const out: Record<string, Pt[][]> = {}
  if (pack.strokes.type === 'svg') {
    const paths = await pack.strokes.load()
    for (const c of chars) if (paths[c]?.length) out[c] = paths[c].map((d) => pathPoints(d))
  } else if (pack.strokes.type === 'hanzi-writer') {
    let done = 0
    for (let i = 0; i < chars.length; i += 12) {
      await Promise.all(chars.slice(i, i + 12).map(async (c) => {
        const m = await hanziMedians(c)
        if (m?.length) out[c] = m
        onProgress?.(++done, chars.length)
      }))
    }
  }
  return out
}
