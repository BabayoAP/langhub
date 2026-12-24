import { setMastery } from '../core/exercises'
import { dueGrammar, nextGrammar } from '../core/grammar'
import { coverage, vocabId } from '../core/lookup'
import { dayKey, daysBetween, type LangProgress, type Settings } from '../core/progress'
import { kindsFor } from '../core/numbers'
import { dueSlips, SLIP_ROUND } from '../core/slips'
import { isLightDay, reviewQueue } from '../core/load'
import type { LanguagePack, Reading } from '../core/types'
import type { SessionStep } from './session'

export function newWordsLeft(pack: LanguagePack, lang: LangProgress, settings: Settings): number {
  if (isLightDay(settings)) return 0
  const used = lang.newByDay[dayKey()] ?? 0
  const unseen = pack.vocab.filter((v) => !lang.cards[vocabId(v)]).length
  return Math.max(0, Math.min(settings.newPerDay - used, unseen))
}

const LEVEL_RANK: Record<Reading['level'], number> = { beginner: 0, elementary: 1, intermediate: 2 }

/** Unread story that is easiest to follow: lowest level, then fewest grammar points not yet
 *  learned, then the highest share of known words (comprehensible input). Nothing is locked. */
export function bestReading(pack: LanguagePack, lang: LangProgress): Reading | undefined {
  const key = (r: Reading) => [
    LEVEL_RANK[r.level],
    (r.grammar ?? []).filter((id) => !lang.grammarCards?.[id]).length,
    -coverage(pack, r.lines.map((l) => l.s), (id) => !!lang.cards[id]).ratio,
  ]
  let best: Reading | undefined
  let bestKey: number[] = []
  for (const r of pack.readings) {
    if (lang.readingsDone.includes(r.id)) continue
    const k = key(r)
    const i = k.findIndex((v, j) => v !== bestKey[j])
    if (!best || (i >= 0 && k[i] < bestKey[i])) {
      best = r
      bestKey = k
    }
  }
  return best
}

const MAX_STEPS = 5

/** The daily session, balanced across Nation's four strands:
 *  review (fluency + retrieval, capped per day) → grammar review → missed practice answers → new words → script → a new pattern → a story (input). */
export function buildToday(pack: LanguagePack, lang: LangProgress, settings: Settings): SessionStep[] {
  const steps: SessionStep[] = []
  if (reviewQueue(lang, settings).queue.length) steps.push({ route: '/review', label: 'Review due cards' })
  const gDue = dueGrammar(pack, lang).length
  if (gDue) steps.push({ route: '/grammar/review', label: `Grammar review (${gDue})` })
  const slips = Math.min(SLIP_ROUND, dueSlips(pack, lang).length)
  if (slips) steps.push({ route: '/mistakes/review', label: `Fix mistakes (${slips})` })
  // Light day: reviews only, nothing new.
  if (isLightDay(settings)) return steps
  if (newWordsLeft(pack, lang, settings) > 0) steps.push({ route: '/learn', label: 'Learn new words' })
  const set = pack.scripts.find((s) => setMastery(s, lang.chars) < 1)
  const scriptStep = set ? { route: `/lesson/${set.id}`, label: `${set.name} lesson` } : null
  if (scriptStep) steps.push(scriptStep)
  // Don't pile a new pattern on top of a big review backlog.
  const g = gDue < 3 ? nextGrammar(pack, lang) : undefined
  if (g) steps.push({ route: `/grammar/${g.id}/practice`, label: `New pattern: ${g.title}` })
  const r = bestReading(pack, lang)
  if (r) steps.push({ route: `/read/${r.id}`, label: `Read: ${r.title}` })
  // Fixing mistakes is a minute or two, so it comes on top of the five.
  const max = MAX_STEPS + (slips ? 1 : 0)
  // Too long? Drop the script lesson first (it is also reachable from the Script page).
  if (steps.length > max && scriptStep) steps.splice(steps.indexOf(scriptStep), 1)
  return steps.slice(0, max)
}

/** One Practice drill to offer after the session, a different one each day: the session itself has none,
 *  and what gets missed there feeds Mistakes. */
export function extraPractice(pack: LanguagePack, day = dayKey()): SessionStep | null {
  const drills: SessionStep[] = [
    ...(pack.contrasts?.sets.map((s) => ({ route: `/hear/${s.id}`, label: `Hear the difference: ${s.name}` })) ?? []),
    ...(pack.tones ? [{ route: '/tones/pairs', label: 'Tone pairs' }] : []),
    ...(pack.tones?.changes ? [{ route: '/tones/changes', label: 'Tone changes' }] : []),
    ...(pack.soundShifts ? [{ route: '/shifts', label: 'Sound changes' }] : []),
    ...(pack.verbForms?.forms.map((f) => ({ route: `/verbs/${f.id}`, label: `Verb forms: ${f.name}` })) ?? []),
    ...(pack.numbers ? kindsFor(pack.numbers).map((k) => ({ route: `/numbers/${k.kind}/listen`, label: `Numbers: ${k.title}` })) : []),
  ]
  return drills.length ? drills[Math.abs(daysBetween('2026-01-01', day)) % drills.length] : null
}
