// Recall cards (F8): see the meaning, type the word. A second FSRS card per word, added once the
// word's recognition card graduates, because producing a word is harder than recognizing it.
import type { LangProgress } from './progress'
import { isDue, newCard } from './srs'
import { checkTyped } from './grammar'
import type { Token } from './tokens'
import type { LanguagePack } from './types'

export const RECALL_PREFIX = 'recall:'

/** ts-fsrs State.Review: the recognition card has left its learning steps. */
const GRADUATED = 2
const DAY = 86400000

/** After a word card is graded: add its recall card (due tomorrow) if the word just graduated. */
export function maybeAddRecall(lang: LangProgress, id: string, enabled: boolean, now = new Date()): LangProgress {
  const c = lang.cards[id]
  if (!enabled || !c || c.state !== GRADUATED || lang.recall[id]) return lang
  return { ...lang, recall: { ...lang.recall, [id]: newCard(new Date(now.getTime() + DAY)) } }
}

/** Due recall cards (whose word is still in the deck), most overdue first, as review-queue ids ("recall:<word id>"). */
export function dueRecall(lang: LangProgress, now = new Date()): string[] {
  return Object.entries(lang.recall)
    .filter(([id, c]) => lang.cards[id] && isDue(c, now))
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([id]) => RECALL_PREFIX + id)
}

export type RecallResult = 'right' | 'tones' | 'wrong' | 'none'

/** Grade a typed answer. "tones": right syllables, wrong tones (packs with `typing.toned`, when tones were typed). */
export function checkRecall(pack: LanguagePack, tok: Token, typed: string): RecallResult {
  if (!typed.trim()) return 'none'
  if (!checkTyped(pack, tok, typed)) return 'wrong'
  const toned = pack.typing?.toned
  // Tones are checked only when the learner typed some (numbers or marks).
  if (!toned || !/[1-5]|[\u0300-\u036f]/.test(typed.normalize('NFD'))) return 'right'
  return toned(typed) === toned(tok.reading) ? 'right' : 'tones'
}
