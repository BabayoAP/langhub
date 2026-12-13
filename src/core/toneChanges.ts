// F23 Tone changes: see a word with its written tones, pick how it is said.
import type { ToneChangeItem, ToneChangeSystem } from './types'

export interface ToneChangeRound { item: ToneChangeItem; options: string[] }

function shuffle<T>(xs: T[], rng: () => number): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** n rounds: every word comes up before any repeats, never the same word twice in a row; options shuffled. */
export function toneChangeRounds(sys: ToneChangeSystem, n: number, rng: () => number = Math.random): ToneChangeRound[] {
  const out: ToneChangeRound[] = []
  let deck: ToneChangeItem[] = []
  while (out.length < n && sys.items.length) {
    if (!deck.length) {
      deck = shuffle(sys.items, rng)
      const last = out[out.length - 1]?.item
      if (deck.length > 1 && deck[0] === last) deck.push(deck.shift()!)
    }
    const item = deck.shift()!
    out.push({ item, options: shuffle([item.said, ...item.wrong], rng) })
  }
  return out
}
