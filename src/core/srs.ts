import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs'
import type { StoredCard } from './progress'

const scheduler = fsrs({ enable_fuzz: true })

export const GRADES: { grade: Grade; label: string; key: string }[] = [
  { grade: Rating.Again, label: 'Again', key: '1' },
  { grade: Rating.Hard, label: 'Hard', key: '2' },
  { grade: Rating.Good, label: 'Good', key: '3' },
  { grade: Rating.Easy, label: 'Easy', key: '4' },
]

function toCard(s: StoredCard): Card {
  return { ...s, due: new Date(s.due), last_review: s.last_review ? new Date(s.last_review) : undefined }
}

function toStored(c: Card): StoredCard {
  return {
    due: c.due.toISOString(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review?.toISOString(),
  }
}

export function newCard(now = new Date()): StoredCard {
  return toStored(createEmptyCard(now))
}

export function review(card: StoredCard, grade: Grade, now = new Date()): StoredCard {
  return toStored(scheduler.next(toCard(card), now, grade).card)
}

/** Human interval label for each grade, e.g. "10m", "3d". */
export function previewIntervals(card: StoredCard, now = new Date()): Record<number, string> {
  const preview = scheduler.repeat(toCard(card), now)
  const out: Record<number, string> = {}
  for (const { grade } of GRADES) out[grade] = formatInterval(preview[grade].card.due.getTime() - now.getTime())
  return out
}

export function formatInterval(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60000))
  if (min < 60) return `${min}m`
  const h = Math.round(min / 60)
  if (h < 24) return `${h}h`
  const d = Math.round(h / 24)
  if (d < 30) return `${d}d`
  const mo = Math.round(d / 30)
  return mo < 12 ? `${mo}mo` : `${(d / 365).toFixed(1)}y`
}

export function isDue(card: StoredCard, now = new Date()): boolean {
  return new Date(card.due).getTime() <= now.getTime()
}

export function dueIds(cards: Record<string, StoredCard>, now = new Date()): string[] {
  return Object.entries(cards)
    .filter(([, c]) => isDue(c, now))
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([id]) => id)
}
