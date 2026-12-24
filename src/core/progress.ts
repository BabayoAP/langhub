// Progress state + pure update helpers. Persisted through a StorageAdapter.
import type { SentenceStr, VocabItem } from './types'

export interface StoredCard {
  due: string
  stability: number
  difficulty: number
  elapsed_days: number
  scheduled_days: number
  learning_steps: number
  reps: number
  lapses: number
  state: number
  last_review?: string
}

export interface LangProgress {
  /** SRS cards keyed by vocab id (plain word). */
  cards: Record<string, StoredCard>
  /** Mastery 0–5 per character id. */
  chars: Record<string, number>
  /** Exercises completed per grammar point. */
  grammar: Record<string, number>
  /** Spaced-review schedule per grammar point (added once its lesson is done). */
  grammarCards: Record<string, StoredCard>
  readingsDone: string[]
  /** Day (YYYY-MM-DD) → new cards added, for the daily new-card cap. */
  newByDay: Record<string, number>
  /** Day → word reviews graded, for the daily review cap. */
  reviewsByDay: Record<string, number>
  /** Day → word reviews graded and how many were remembered (not "Again"), for retention stats. */
  reviewLog: Record<string, { n: number; ok: number }>
  /** Sentence (cloze) cards (F14), keyed by id; scheduled like word cards. */
  cloze: Record<string, ClozeCard>
  /** Recall cards (F8), keyed by vocab id: meaning → type the word. Added when a word card graduates. */
  recall: Record<string, StoredCard>
  /** Timed re-reads per story id: characters per minute, oldest first (last 10). */
  fluency: Record<string, number[]>
  /** Practice answers missed, waiting to come back (F26), keyed by drill and item (see core/slips). */
  slips: Record<string, Slip>
  /** Missed answers since got right every time they came back. */
  slipsFixed: number
  /** Mistakes the learner flagged in the content (F16). */
  reports: Report[]
  /** Texts the learner pasted in (F11), already split into words. */
  texts: MyText[]
  /** Words saved from the dictionary that aren't in the pack's word list. */
  myWords: VocabItem[]
}

/** A practice answer the learner missed. */
export interface Slip {
  /** How many times it has come back and been right since the last miss. */
  step: number
  /** Day (YYYY-MM-DD) it comes back. */
  due: string
  misses: number
}

/** A sentence with one word blanked. `s` is a token string; `at` is the blanked token's index. */
export interface ClozeCard {
  id: string
  s: SentenceStr
  en: string
  at: number
  /** Meaning of the blanked word, shown as a hint. */
  hint: string
  added: string
  card: StoredCard
}

/** A learner's note that some content looks wrong. */
export interface Report {
  id: string
  /** The sentence, word or reading as shown (token string). */
  text: string
  /** Where it was found, e.g. "Story: 아침". */
  where: string
  note: string
  added: string
}

export interface MyText {
  id: string
  title: string
  lines: SentenceStr[]
  added: string
}

export interface Settings {
  activeLang: string
  dailyGoal: number
  showReadings: boolean
  /** Use the variant script (Traditional) where the pack has one. */
  useVariant: boolean
  newPerDay: number
  speechRate: number
  /** Most word reviews per day; the rest wait (most overdue go first). */
  reviewCap: number
  /** Day (YYYY-MM-DD) marked as a light day: reviews only, no new material. */
  lightDay: string | null
  /** Colour scheme: follow the device, or force light/dark. */
  theme: ThemePref
  /** Pitch-accent marks over word readings, for packs that have them. */
  showAccent: boolean
  /** Daily study reminder time ("HH:MM"), or null for none. */
  reminderTime: string | null
  /** Also show a browser notification at that time while LangHub is open. */
  reminderNotify: boolean
  /** Add a recall card (meaning → type the word) when a word card graduates. */
  recallCards: boolean
}

export type ThemePref = 'system' | 'light' | 'dark'

export interface Streak {
  count: number
  best: number
  lastDay: string | null
  freezes: number
}

export interface Progress {
  version: 1
  settings: Settings
  langs: Record<string, LangProgress>
  xpByDay: Record<string, number>
  streak: Streak
}

export const MAX_FREEZES = 2

export function emptyLang(): LangProgress {
  return { cards: {}, chars: {}, grammar: {}, grammarCards: {}, readingsDone: [], newByDay: {}, reviewsByDay: {}, reviewLog: {}, cloze: {}, recall: {}, fluency: {}, slips: {}, slipsFixed: 0, reports: [], texts: [], myWords: [] }
}

export function initialProgress(activeLang = 'zh'): Progress {
  return {
    version: 1,
    settings: { activeLang, dailyGoal: 50, showReadings: true, useVariant: false, newPerDay: 8, speechRate: 0.85, reviewCap: 100, lightDay: null, theme: 'system', showAccent: true, reminderTime: null, reminderNotify: false, recallCards: true },
    langs: {},
    xpByDay: {},
    streak: { count: 0, best: 0, lastDay: null, freezes: 1 },
  }
}

export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(day: string, n: number): string {
  const d = new Date(day + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

export function daysBetween(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00')
  const db = new Date(b + 'T00:00:00')
  return Math.round((db.getTime() - da.getTime()) / 86400000)
}

/** Streak after studying on `today`. Missed days are covered by freezes when possible;
 *  a freeze is earned every 7 streak days (max MAX_FREEZES). Never punishes beyond a reset. */
export function bumpStreak(s: Streak, today: string): Streak {
  if (s.lastDay === today) return s
  let { count, freezes } = s
  if (s.lastDay === null) count = 1
  else {
    const gap = daysBetween(s.lastDay, today)
    const missed = gap - 1
    if (gap <= 0) return s
    if (missed === 0) count += 1
    else if (missed <= freezes) {
      freezes -= missed
      count += 1
    } else count = 1
  }
  if (count > 0 && count % 7 === 0) freezes = Math.min(MAX_FREEZES, freezes + 1)
  return { count, best: Math.max(s.best, count), lastDay: today, freezes }
}

/** What the streak shows today without studying (a lapsed streak shows 0). */
export function visibleStreak(s: Streak, today: string): number {
  if (!s.lastDay) return 0
  const missed = daysBetween(s.lastDay, today) - 1
  return missed <= s.freezes ? s.count : 0
}

export function addXp(p: Progress, amount: number, now = new Date()): Progress {
  const today = dayKey(now)
  return {
    ...p,
    xpByDay: { ...p.xpByDay, [today]: (p.xpByDay[today] ?? 0) + amount },
    streak: bumpStreak(p.streak, today),
  }
}

export function langOf(p: Progress, lang: string): LangProgress {
  // Merge with defaults so saves from older versions gain new fields.
  return { ...emptyLang(), ...p.langs[lang] }
}

export function withLang(p: Progress, lang: string, fn: (l: LangProgress) => LangProgress): Progress {
  return { ...p, langs: { ...p.langs, [lang]: fn(langOf(p, lang)) } }
}
