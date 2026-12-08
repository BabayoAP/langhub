import { setMastery } from '../core/exercises'
import { vocabId } from '../core/lookup'
import { dayKey, type LangProgress, type Settings } from '../core/progress'
import { dueIds } from '../core/srs'
import type { LanguagePack } from '../core/types'
import type { SessionStep } from './session'

export function newWordsLeft(pack: LanguagePack, lang: LangProgress, settings: Settings): number {
  const used = lang.newByDay[dayKey()] ?? 0
  const unseen = pack.vocab.filter((v) => !lang.cards[vocabId(v)]).length
  return Math.max(0, Math.min(settings.newPerDay - used, unseen))
}

/** Build the daily session: due reviews → new words → a script lesson → grammar or reading. */
export function buildToday(pack: LanguagePack, lang: LangProgress, settings: Settings): SessionStep[] {
  const steps: SessionStep[] = []
  if (dueIds(lang.cards).length) steps.push({ route: '/review', label: 'Review due cards' })
  if (newWordsLeft(pack, lang, settings) > 0) steps.push({ route: '/learn', label: 'Learn new words' })
  const set = pack.scripts.find((s) => setMastery(s, lang.chars) < 1) ?? pack.scripts[0]
  if (set) steps.push({ route: `/lesson/${set.id}`, label: `${set.name} lesson` })
  const g = pack.grammar.find((gp) => (lang.grammar[gp.id] ?? 0) < gp.exercises.length)
  const r = pack.readings.find((rd) => !lang.readingsDone.includes(rd.id))
  if (g && (!r || steps.length % 2 === 1)) steps.push({ route: `/grammar/${g.id}/practice`, label: `Grammar: ${g.title}` })
  else if (r) steps.push({ route: `/read/${r.id}`, label: `Read: ${r.title}` })
  return steps
}
