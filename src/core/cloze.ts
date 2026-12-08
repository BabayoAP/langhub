// Sentence (cloze) cards (F14): save a sentence from a story or pasted text with one word blanked.
import type { ClozeCard, LangProgress } from './progress'
import { newCard } from './srs'
import { isDue } from './srs'
import { parseSentence, type Token } from './tokens'
import type { SentenceStr } from './types'

export const CLOZE_PREFIX = 'cloze:'

/** Stable id from the sentence text and the blanked position. */
export function clozeId(s: SentenceStr, at: number): string {
  let h = 5381
  for (const ch of s + '|' + at) h = ((h << 5) + h + ch.charCodeAt(0)) | 0
  return (h >>> 0).toString(36)
}

export function canCloze(s: SentenceStr, at: number): boolean {
  const t = parseSentence(s)[at]
  return !!t && !t.punct && parseSentence(s).filter((x) => !x.punct).length >= 2
}

/** Add a cloze card (no-op if the same sentence and word are already saved). */
export function addCloze(lang: LangProgress, s: SentenceStr, en: string, at: number, hint: string, now = new Date()): LangProgress {
  if (!canCloze(s, at)) return lang
  const id = clozeId(s, at)
  if (lang.cloze[id]) return lang
  return { ...lang, cloze: { ...lang.cloze, [id]: { id, s, en, at, hint, added: now.toISOString(), card: newCard(now) } } }
}

export function hasCloze(lang: LangProgress, s: SentenceStr, at: number): boolean {
  return !!lang.cloze[clozeId(s, at)]
}

/** The blanked token of a card. */
export function clozeTarget(c: ClozeCard): Token {
  return parseSentence(c.s)[c.at]
}

/** Due cloze card ids, most overdue first, as review-queue ids ("cloze:<id>"). */
export function dueCloze(lang: LangProgress, now = new Date()): string[] {
  return Object.values(lang.cloze)
    .filter((c) => isDue(c.card, now))
    .sort((a, b) => new Date(a.card.due).getTime() - new Date(b.card.due).getTime())
    .map((c) => CLOZE_PREFIX + c.id)
}

/** The cards of the whole deck for stats: word cards plus cloze cards. */
export function allCards(lang: LangProgress) {
  return { ...lang.cards, ...Object.fromEntries(Object.values(lang.cloze).map((c) => [CLOZE_PREFIX + c.id, c.card])) }
}
