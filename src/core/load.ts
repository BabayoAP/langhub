// Review load guard (F10): a daily review cap, a "light day" (reviews only), and leech flags.
import { dayKey, type LangProgress, type Settings, type StoredCard } from './progress'
import { dueCloze } from './cloze'
import { dueRecall } from './recall'
import { dueIds } from './srs'

/** A card forgotten this many times is a leech: drilling it harder rarely helps. */
export const LEECH_LAPSES = 6

export function isLeech(c: StoredCard | undefined): boolean {
  return !!c && c.lapses >= LEECH_LAPSES
}

export function isLightDay(settings: Settings, today = dayKey()): boolean {
  return settings.lightDay === today
}

/** Reviews still allowed today under the cap. */
export function reviewBudget(lang: LangProgress, settings: Settings, today = dayKey()): number {
  return Math.max(0, settings.reviewCap - (lang.reviewsByDay[today] ?? 0))
}

/** Today's review queue: due word cards, then recall cards, then sentence cards, each most overdue first, at most the remaining budget. */
export function reviewQueue(lang: LangProgress, settings: Settings, now = new Date()): { queue: string[]; deferred: number } {
  const due = [...dueIds(lang.cards, now), ...dueRecall(lang, now), ...dueCloze(lang, now)]
  const queue = due.slice(0, reviewBudget(lang, settings, dayKey(now)))
  return { queue, deferred: due.length - queue.length }
}

export function countReview(lang: LangProgress, today = dayKey()): LangProgress {
  return { ...lang, reviewsByDay: { ...lang.reviewsByDay, [today]: (lang.reviewsByDay[today] ?? 0) + 1 } }
}
