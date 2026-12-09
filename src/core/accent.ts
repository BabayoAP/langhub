// Japanese pitch accent (Tokyo dialect) from a downstep number.
// n = 0: heiban (low, then high, and a following particle stays high)
// n = 1: atamadaka (first mora high, rest low)
// 1 < n < morae: nakadaka (low, high up to mora n, then low)
// n = morae: odaka (like heiban, but a following particle drops low)

const SMALL = /[ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ]/

/** Split kana into morae: small ゃ/ュ/ァ… join the mora before; っ, ん and ー count alone. */
export function morae(kana: string): string[] {
  const out: string[] = []
  for (const ch of kana) {
    if (SMALL.test(ch) && out.length) out[out.length - 1] += ch
    else out.push(ch)
  }
  return out
}

export type AccentKind = 'heiban' | 'atamadaka' | 'nakadaka' | 'odaka'

export interface AccentPattern {
  morae: string[]
  /** High (true) or low for each mora. */
  high: boolean[]
  /** Index of the last high mora before a drop, or -1 (heiban: no drop). */
  drop: number
  kind: AccentKind
  /** Pitch of a particle after the word (が, は…). */
  particleHigh: boolean
}

export function accentPattern(reading: string, n: number): AccentPattern {
  const m = morae(reading)
  const len = m.length
  const k = Math.max(0, Math.min(n, len))
  const high = m.map((_, i) => (k === 1 ? i === 0 : i > 0 && (k === 0 || i < k)))
  if (len === 1 && k === 0) high[0] = false // one-mora heiban: low, the particle rises
  const kind: AccentKind = k === 0 ? 'heiban' : k === 1 ? 'atamadaka' : k === len ? 'odaka' : 'nakadaka'
  return { morae: m, high, drop: k === 0 ? -1 : k - 1, kind, particleHigh: k === 0 }
}

export const ACCENT_NAMES: Record<AccentKind, { ja: string; en: string }> = {
  heiban: { ja: '平板', en: 'flat: rises and stays high' },
  atamadaka: { ja: '頭高', en: 'high start, drops after the first' },
  nakadaka: { ja: '中高', en: 'rises, drops in the middle' },
  odaka: { ja: '尾高', en: 'rises, drops on the next particle' },
}

export function accentKey(text: string, reading: string) {
  return `${text}|${reading}`
}
