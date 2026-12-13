// F21 Hear the difference: hear one word of a group that differs by one sound, pick which it was.
import { parseToken } from './tokens'
import type { ContrastSystem, SoundContrast, TokenStr } from './types'

export interface ContrastWord { w: TokenStr; m: string }

export interface ContrastRound {
  /** Index of the group in the set. */
  group: number
  /** The group's words in the order they are shown. */
  options: ContrastWord[]
  /** Index into options of the word that is played. */
  answer: number
}

/** Reading of a token: its ruby where there is one, else the text ("通[とお]り" -> "とおり"). */
export function readingOf(w: TokenStr): string {
  return parseToken(w).segments.map((s) => s.ruby ?? s.base).join('')
}

/** What the voice says for a word. */
export function speechFor(w: TokenStr, sys: Pick<ContrastSystem, 'speakReading'>): string {
  return sys.speakReading ? readingOf(w) : parseToken(w).text
}

function shuffle<T>(xs: T[], rng: () => number): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * n rounds over a set: every group comes up before any repeats, never the same group twice in a row,
 * and which word is played is random, so the answer can't be guessed from the group or the position.
 */
export function contrastRounds(set: SoundContrast, n: number, rng: () => number = Math.random): ContrastRound[] {
  const out: ContrastRound[] = []
  const ids = set.groups.map((_, i) => i)
  let deck: number[] = []
  while (out.length < n && ids.length) {
    if (!deck.length) {
      deck = shuffle(ids, rng)
      const last = out[out.length - 1]?.group
      if (deck.length > 1 && deck[0] === last) deck.push(deck.shift()!)
    }
    const group = deck.shift()!
    const options = shuffle(set.groups[group], rng)
    out.push({ group, options, answer: Math.floor(rng() * options.length) })
  }
  return out
}
