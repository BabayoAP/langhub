// Drills for packs with written blocks (Hangul syllables) and sound shifts (linking, nasalization).
import { shuffle } from './exercises'
import type { BlockBuilder, SoundShift } from './types'

type Rng = () => number

export interface BuildRound {
  text: string
  reading: string
  m?: string
  answer: { initial: string; vowel: string; final: string }
  /** Choices per part, shuffled; the right one is always among them. */
  options: { initial: string[]; vowel: string[]; final: string[] }
}

function choices(right: string, pool: string[], n: number, rng: Rng): string[] {
  const others = shuffle(pool.filter((x) => x !== right), rng).slice(0, n - 1)
  return shuffle([right, ...others], rng)
}

function finalChoices(right: string, pool: string[], rng: Rng): string[] {
  const set = new Set<string>(['', right])
  for (const f of shuffle(pool, rng)) if (set.size < 4) set.add(f)
  return shuffle([...set], rng)
}

export function buildRounds(b: BlockBuilder, count = 10, rng: Rng = Math.random): BuildRound[] {
  const out: BuildRound[] = []
  for (const t of shuffle(b.targets, rng)) {
    const answer = b.decompose(t.text)
    if (!answer) continue
    out.push({
      ...t,
      answer,
      options: {
        initial: choices(answer.initial, b.initials, 4, rng),
        vowel: choices(answer.vowel, b.vowels, 4, rng),
        // "no final" is always offered, so a block without one is never given away by its absence.
        final: finalChoices(answer.final, b.finals, rng),
      },
    })
    if (out.length >= count) break
  }
  return out
}

export interface ShiftRound {
  item: SoundShift
  options: string[]
  answer: number
}

export function shiftRound(item: SoundShift, rng: Rng = Math.random): ShiftRound {
  const options = shuffle([item.said, ...item.wrong], rng)
  return { item, options, answer: options.indexOf(item.said) }
}

export function shiftRounds(items: SoundShift[], count = 8, rng: Rng = Math.random): ShiftRound[] {
  return shuffle(items, rng).slice(0, count).map((item) => shiftRound(item, rng))
}
