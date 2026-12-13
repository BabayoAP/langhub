// F23 Tone changes: see a word with its written tones, pick how it is said.
import { deal, shuffle } from './exercises'
import type { ToneChangeItem, ToneChangeSystem } from './types'

export interface ToneChangeRound { item: ToneChangeItem; options: string[] }

/** n rounds: every word comes up before any repeats, never the same word twice in a row; options shuffled. */
export function toneChangeRounds(sys: ToneChangeSystem, n: number, rng: () => number = Math.random): ToneChangeRound[] {
  return deal(sys.items, n, rng).map((item) => ({ item, options: shuffle([item.said, ...item.wrong], rng) }))
}
