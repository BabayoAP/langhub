// F21 Hear the difference: hear one word of a group that differs by one sound, pick which it was.
import { deal, shuffle } from './exercises'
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

/**
 * n rounds over a set: every group comes up before any repeats, never the same group twice in a row,
 * and which word is played is random, so the answer can't be guessed from the group or the position.
 */
export function contrastRounds(set: SoundContrast, n: number, rng: () => number = Math.random): ContrastRound[] {
  return deal(set.groups.map((_, i) => i), n, rng).map((group) => {
    const options = shuffle(set.groups[group], rng)
    return { group, options, answer: Math.floor(rng() * options.length) }
  })
}
