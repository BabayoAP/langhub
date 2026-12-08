import { setMastery } from '../core/exercises'
import { dueGrammar, nextGrammar } from '../core/grammar'
import { coverage, vocabId } from '../core/lookup'
import { dayKey, type LangProgress, type Settings } from '../core/progress'
import { isLightDay, reviewQueue } from '../core/load'
import type { LanguagePack, Reading } from '../core/types'
import type { SessionStep } from './session'

export function newWordsLeft(pack: LanguagePack, lang: LangProgress, settings: Settings): number {
  if (isLightDay(settings)) return 0
  const used = lang.newByDay[dayKey()] ?? 0
  const unseen = pack.vocab.filter((v) => !lang.cards[vocabId(v)]).length
  return Math.max(0, Math.min(settings.newPerDay - used, unseen))
}

/** Unread story with the highest share of known words (most comprehensible input). */
export function bestReading(pack: LanguagePack, lang: LangProgress): Reading | undefined {
  const unread = pack.readings.filter((r) => !lang.readingsDone.includes(r.id))
  let best: Reading | undefined
  let score = -1
  for (const r of unread) {
    const c = coverage(pack, r.lines.map((l) => l.s), (id) => !!lang.cards[id]).ratio
    if (c > score) {
      best = r
      score = c
    }
  }
  return best
}

const MAX_STEPS = 5

/** The daily session, balanced across Nation's four strands:
 *  review (fluency + retrieval, capped per day) → grammar review → new words → script → a new pattern → a story (input). */
export function buildToday(pack: LanguagePack, lang: LangProgress, settings: Settings): SessionStep[] {
  const steps: SessionStep[] = []
  if (reviewQueue(lang, settings).queue.length) steps.push({ route: '/review', label: 'Review due cards' })
  const gDue = dueGrammar(pack, lang).length
  if (gDue) steps.push({ route: '/grammar/review', label: `Grammar review (${gDue})` })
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
  // Too long? Drop the script lesson first (it is also reachable from the Script page).
  if (steps.length > MAX_STEPS && scriptStep) steps.splice(steps.indexOf(scriptStep), 1)
  return steps.slice(0, MAX_STEPS)
}
