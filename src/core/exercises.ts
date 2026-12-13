import type { CharItem, ScriptSet } from './types'

export function shuffle<T>(arr: readonly T[], rnd = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** n picks from items: every item comes up before any repeats, never the same one twice in a row. */
export function deal<T>(items: readonly T[], n: number, rnd = Math.random): T[] {
  const out: T[] = []
  let deck: T[] = []
  while (out.length < n && items.length) {
    if (!deck.length) {
      deck = shuffle(items, rnd)
      if (deck.length > 1 && deck[0] === out[out.length - 1]) deck.push(deck.shift()!)
    }
    out.push(deck.shift()!)
  }
  return out
}

/** Pick `n` distractors whose `key` differs from the answer's and from each other. */
export function distractors<T>(answer: T, pool: readonly T[], key: (t: T) => string, n = 3, rnd = Math.random): T[] {
  const seen = new Set([key(answer)])
  const out: T[] = []
  for (const t of shuffle(pool, rnd)) {
    const k = key(t)
    if (seen.has(k)) continue
    seen.add(k)
    out.push(t)
    if (out.length === n) break
  }
  return out
}

export type Exercise =
  | { kind: 'intro'; item: CharItem }
  | { kind: 'match'; items: CharItem[] }
  | { kind: 'audio'; item: CharItem; options: CharItem[] }
  | { kind: 'char-to-answer'; item: CharItem; options: CharItem[] }
  | { kind: 'answer-to-char'; item: CharItem; options: CharItem[] }

export function answerOf(set: ScriptSet, c: CharItem): string {
  return set.quiz === 'meaning' ? (c.meaning ?? c.reading) : c.reading
}

/** Build a Duolingo-style lesson: intros for new items, then match, audio and choice drills. */
export function buildLesson(set: ScriptSet, items: CharItem[], mastery: Record<string, number>, rnd = Math.random): Exercise[] {
  const key = (c: CharItem) => answerOf(set, c)
  const pool = set.items
  const ex: Exercise[] = []
  for (const it of items) if (!mastery[it.id]) ex.push({ kind: 'intro', item: it })
  const opts = (it: CharItem) => shuffle([it, ...distractors(it, pool, key, 3, rnd)], rnd)
  const drills: Exercise[] = []
  for (const it of items) {
    drills.push({ kind: 'char-to-answer', item: it, options: opts(it) })
    drills.push({ kind: 'audio', item: it, options: opts(it) })
  }
  for (const it of shuffle(items, rnd).slice(0, Math.ceil(items.length / 2))) {
    drills.push({ kind: 'answer-to-char', item: it, options: opts(it) })
  }
  const shuffled = shuffle(drills, rnd)
  const matchItems = uniqueBy(items, key)
  if (matchItems.length >= 3) shuffled.splice(Math.floor(shuffled.length / 2), 0, { kind: 'match', items: matchItems })
  return [...ex, ...shuffled]
}

function uniqueBy<T>(arr: T[], key: (t: T) => string): T[] {
  const seen = new Set<string>()
  return arr.filter((t) => (seen.has(key(t)) ? false : (seen.add(key(t)), true)))
}

/** The next `size` items to study: least-mastered first, in set order. */
export function nextLessonItems(set: ScriptSet, mastery: Record<string, number>, size = set.lessonSize ?? 5): CharItem[] {
  const unlearned = set.items.filter((c) => !mastery[c.id])
  if (unlearned.length) return unlearned.slice(0, size)
  return [...set.items].sort((a, b) => (mastery[a.id] ?? 0) - (mastery[b.id] ?? 0)).slice(0, size)
}

export function setMastery(set: ScriptSet, mastery: Record<string, number>): number {
  if (!set.items.length) return 0
  return set.items.reduce((n, c) => n + Math.min(5, mastery[c.id] ?? 0), 0) / (set.items.length * 5)
}
