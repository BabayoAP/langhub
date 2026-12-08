// Progress stats (F15): review forecast, retention, and card maturity. Pure functions over LangProgress.
import { dayKey, type LangProgress, type StoredCard } from './progress'

/** A card whose next interval is at least this many days counts as mature (Anki's convention). */
export const MATURE_DAYS = 21

/** Record one graded word review (remembered = anything but "Again"). */
export function logReview(lang: LangProgress, remembered: boolean, today = dayKey()): LangProgress {
  const cur = lang.reviewLog[today] ?? { n: 0, ok: 0 }
  return { ...lang, reviewLog: { ...lang.reviewLog, [today]: { n: cur.n + 1, ok: cur.ok + (remembered ? 1 : 0) } } }
}

/** Cards due on each of the next `days` days; index 0 = today and everything overdue. */
export function forecast(cards: Record<string, StoredCard>, now = new Date(), days = 7): number[] {
  const out = new Array<number>(days).fill(0)
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  for (const c of Object.values(cards)) {
    const d = Math.floor((new Date(c.due).getTime() - start) / 86400000)
    if (d < days) out[Math.max(0, d)]++
  }
  return out
}

/** Retention over the last `days` days (today included): remembered / total, or null with no reviews. */
export function retention(lang: LangProgress, now = new Date(), days = 30): { pct: number | null; reviews: number } {
  let n = 0
  let ok = 0
  for (let i = 0; i < days; i++) {
    const e = lang.reviewLog[dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))]
    if (e) {
      n += e.n
      ok += e.ok
    }
  }
  return { pct: n ? Math.round((ok / n) * 100) : null, reviews: n }
}

/** Card maturity split: new (no reviews yet), learning, young, mature. */
export function maturity(cards: Record<string, StoredCard>): { fresh: number; learning: number; young: number; mature: number } {
  const m = { fresh: 0, learning: 0, young: 0, mature: 0 }
  for (const c of Object.values(cards)) {
    if (c.reps === 0) m.fresh++
    else if (c.state !== 2) m.learning++
    else if (c.scheduled_days >= MATURE_DAYS) m.mature++
    else m.young++
  }
  return m
}

/** Words reviewed per day for the last `days` days, oldest first. */
export function recentReviews(lang: LangProgress, now = new Date(), days = 14): { day: string; n: number }[] {
  return Array.from({ length: days }, (_, k) => {
    const day = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - k)))
    return { day, n: lang.reviewLog[day]?.n ?? 0 }
  })
}
