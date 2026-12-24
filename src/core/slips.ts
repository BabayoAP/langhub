// F26 Mistakes: a practice answer you miss comes back after 1, 3, 7 and 16 days. Right each time and it's
// fixed; miss it again and it starts over. Words, grammar and characters have their own schedules, so this
// covers the drills that had none: numbers, verb forms, tones, tone changes, sound pairs, sound changes.
import { shiftRound } from './blocks'
import { readingOf, speechFor } from './contrasts'
import { shuffle } from './exercises'
import { numberRound, NUMBER_KINDS, spoken, typingHint, validValue, type NumberItem, type NumberKind, type NumberMode, type NumberValue } from './numbers'
import { addDays, dayKey, type LangProgress, type Slip } from './progress'
import { pairQuestion, singleQuestion, type ToneMode, type ToneQuestion } from './tones'
import { parseToken } from './tokens'
import type { LanguagePack, NumberSystem, TokenStr } from './types'
import { MIXED, optionsFor, whyForm } from './verbs'

/** Days until a missed answer comes back: first after the miss, then after each time it was right. */
export const SLIP_STEPS = [1, 3, 7, 16]
/** Questions in one round. */
export const SLIP_ROUND = 10

type Rng = () => number

// --- Keys: which drill, and which item in it. Drills make them on a miss; questionFor reads them back.

export const verbSlip = (form: string, w: TokenStr) => `verbs|${form}|${w}`
export const hearSlip = (set: string, group: { w: TokenStr }[]) => `hear|${set}|${groupKey(group)}`
export const changeSlip = (w: string) => `changes|${w}`
export const shiftSlip = (written: TokenStr) => `shifts|${written}`
export const toneSlip = (mode: ToneMode, q: Pick<ToneQuestion, 'shown' | 'pinyin'>) => `tones|${mode}|${q.shown}|${q.pinyin}`
export function numberSlip(sys: NumberSystem, mode: NumberMode, item: Pick<NumberItem, 'kind' | 'value'>): string {
  // Counters are stored by id, so adding one to a pack doesn't change what a saved mistake means.
  const v = item.kind === 'counter' ? [sys.counters![(item.value as number[])[0]].id, (item.value as number[])[1]] : item.value
  return `numbers|${item.kind}|${mode}|${JSON.stringify(v)}`
}

const groupKey = (group: { w: TokenStr }[]) => group.map((x) => x.w).join('/')

// --- Schedule

/** Missed in a drill, or again when it came back: it returns tomorrow and starts over. */
export function addSlip(lang: LangProgress, key: string, today = dayKey()): LangProgress {
  const misses = (lang.slips[key]?.misses ?? 0) + 1
  return { ...lang, slips: { ...lang.slips, [key]: { step: 0, due: addDays(today, SLIP_STEPS[0]), misses } } }
}

/** Right when it came back: a longer wait next time, or fixed after the last one. Getting it right early changes nothing. */
export function passSlip(lang: LangProgress, key: string, today = dayKey()): LangProgress {
  const s = lang.slips[key]
  if (!s || s.due > today) return lang
  const step = s.step + 1
  if (step >= SLIP_STEPS.length) return { ...dropSlip(lang, key), slipsFixed: lang.slipsFixed + 1 }
  return { ...lang, slips: { ...lang.slips, [key]: { ...s, step, due: addDays(today, SLIP_STEPS[step]) } } }
}

export function dropSlip(lang: LangProgress, key: string): LangProgress {
  const slips = { ...lang.slips }
  delete slips[key]
  return { ...lang, slips }
}

/** Everything waiting that this pack can still ask, soonest first, then most missed. */
export function waitingSlips(pack: LanguagePack, lang: LangProgress): { key: string; slip: Slip }[] {
  return Object.entries(lang.slips)
    .filter(([key]) => questionFor(pack, key))
    .map(([key, slip]) => ({ key, slip }))
    .sort((a, b) => a.slip.due.localeCompare(b.slip.due) || b.slip.misses - a.slip.misses)
}

export function dueSlips(pack: LanguagePack, lang: LangProgress, today = dayKey()): string[] {
  return waitingSlips(pack, lang).filter((x) => x.slip.due <= today).map((x) => x.key)
}

// --- Questions

export type FixLabel =
  | { word: TokenStr; readings?: boolean; sub?: string }
  | { text: string; native?: boolean }
  /** A tone number, drawn as its contour. */
  | { tone: number }

export interface FixQuestion {
  key: string
  /** Name of the drill it came from. */
  drill: string
  title: string
  /** One line under the title. */
  hint?: string
  /** Shown while answering; audio questions have none, so the word isn't given away. */
  prompt?: { word?: TokenStr; readings?: boolean; text?: string; sub?: string }
  /** Heard while answering, played when the question appears. */
  listen?: string
  options: { label: FixLabel; speak?: string }[]
  /** Index into options; -1 for a typed answer. */
  answer: number
  /** Typed answers (numbers heard). */
  typed?: { item: NumberItem; hint: string }
  /** The answer in full, after checking, and what the voice says for it. */
  reveal: { word?: TokenStr; text?: string; sub?: string }
  speak: string
  /** The rule behind it, after checking. */
  why?: string
}

/** The question for a saved mistake with fresh options, or null if the pack no longer has the item. */
export function questionFor(pack: LanguagePack, key: string, rng: Rng = Math.random): FixQuestion | null {
  const [drill, ...rest] = key.split('|')
  switch (drill) {
    case 'verbs': return verbQuestion(pack, key, rest[0], rest[1], rng)
    case 'hear': return hearQuestion(pack, key, rest[0], rest[1], rng)
    case 'changes': return changeQuestion(pack, key, rest[0], rng)
    case 'shifts': return shiftQuestion(pack, key, rest[0], rng)
    case 'tones': return toneQuestion(pack, key, rest, rng)
    case 'numbers': return numberQuestion(pack, key, rest, rng)
    default: return null
  }
}

function verbQuestion(pack: LanguagePack, key: string, formId: string, w: TokenStr, rng: Rng): FixQuestion | null {
  const sys = pack.verbForms
  const verb = sys?.verbs.find((v) => v.w === w)
  const form = sys?.forms.find((f) => f.id === formId && f.id !== MIXED)
  if (!sys || !verb || !form) return null
  const answer = sys.conjugate(verb, form.id)
  const options = optionsFor(sys, verb, form, rng)
  return {
    key, drill: 'Verb forms', title: form.name, hint: `Like ${form.example}`,
    prompt: { word: verb.w, readings: true, sub: verb.m },
    options: options.map((o) => ({ label: { word: o } })), answer: options.indexOf(answer),
    reveal: { word: answer, sub: verb.m }, speak: speechFor(answer, sys),
    why: whyForm(sys, verb, form.id),
  }
}

function hearQuestion(pack: LanguagePack, key: string, setId: string, group: string, rng: Rng): FixQuestion | null {
  const sys = pack.contrasts
  const set = sys?.sets.find((s) => s.id === setId)
  const words = set?.groups.find((g) => groupKey(g) === group)
  if (!sys || !set || !words) return null
  const options = shuffle(words, rng)
  // The mix-up is between the words, so any of them may be played.
  const answer = Math.floor(rng() * options.length)
  const x = options[answer]
  return {
    key, drill: 'Hear the difference', title: 'Which word do you hear?', hint: set.hint,
    listen: speechFor(x.w, sys),
    options: options.map((o) => ({ label: { word: o.w, readings: true, sub: o.m }, speak: speechFor(o.w, sys) })), answer,
    reveal: { word: x.w, sub: x.m }, speak: speechFor(x.w, sys),
    why: 'Tap 🔊 next to each word to compare them.',
  }
}

function changeQuestion(pack: LanguagePack, key: string, w: string, rng: Rng): FixQuestion | null {
  const item = pack.tones?.changes?.items.find((x) => x.w === w)
  if (!item) return null
  const options = shuffle([item.said, ...item.wrong], rng)
  return {
    key, drill: 'Tone changes', title: 'How is it said?', hint: "The pinyin shows each character's own tone. Pick how the word is said aloud.",
    prompt: { word: item.w, text: `Written: ${item.written}`, sub: item.m },
    options: options.map((text) => ({ label: { text } })), answer: options.indexOf(item.said),
    reveal: { word: item.w, text: item.said }, speak: item.w, why: item.why,
  }
}

function shiftQuestion(pack: LanguagePack, key: string, written: TokenStr, rng: Rng): FixQuestion | null {
  const item = pack.soundShifts?.find((x) => x.written === written)
  if (!item) return null
  const r = shiftRound(item, rng)
  return {
    key, drill: 'Sound changes', title: 'How is it said?', prompt: { word: item.written, readings: false },
    options: r.options.map((text) => ({ label: { text, native: true } })), answer: r.answer,
    reveal: { word: item.said, text: item.reading }, speak: parseToken(item.written).text, why: item.rule,
  }
}

function toneQuestion(pack: LanguagePack, key: string, [mode, shown, pinyin]: string[], rng: Rng): FixQuestion | null {
  const ts = pack.tones
  if (!ts) return null
  const single = mode === 'single' ? ts.singles.find((s) => s.char === shown && s.pinyin === pinyin) : undefined
  const pair = mode === 'pairs' ? ts.pairs.find((p) => p.word === shown && p.pinyin === pinyin) : undefined
  const q = single ? singleQuestion(ts, single) : pair ? pairQuestion(ts, pair, rng) : null
  if (!q) return null
  return {
    key, drill: 'Tones', title: single ? 'Which tone do you hear?' : 'Which tone pattern?', listen: q.say,
    options: q.options.map((o) => ({ label: single ? { tone: Number(o) } : { text: o } })), answer: q.options.indexOf(q.answer),
    reveal: { word: q.shown, text: q.pinyin, sub: q.en }, speak: q.say,
  }
}

function numberQuestion(pack: LanguagePack, key: string, rest: string[], rng: Rng): FixQuestion | null {
  const sys = pack.numbers
  const [kind, mode, json] = rest as [NumberKind, NumberMode, string]
  const meta = NUMBER_KINDS.find((k) => k.kind === kind)
  if (!sys || !meta || (mode !== 'listen' && mode !== 'read')) return null
  const value = numberValue(sys, kind, json)
  if (value === null) return null
  const r = numberRound(sys, kind, value, rng)
  const base = {
    key, drill: `Numbers: ${meta.title}`, answer: r.answer,
    reveal: { word: r.item.reading.t, text: r.item.figure }, speak: spoken(r.item.reading),
  }
  if (mode === 'listen')
    return { ...base, title: 'What do you hear?', listen: spoken(r.item.reading), options: [], answer: -1, typed: { item: r.item, hint: typingHint(kind, sys) } }
  return {
    ...base, title: 'How is it said?', prompt: { text: r.item.figure },
    options: r.options.map((o) => ({ label: o.reading.say ? { text: o.reading.say, native: true } : { word: o.reading.t } })),
  }
}

function numberValue(sys: NumberSystem, kind: NumberKind, json: string): NumberValue | null {
  let v: unknown
  try {
    v = JSON.parse(json)
  } catch {
    return null
  }
  if (kind === 'counter') {
    if (!Array.isArray(v)) return null
    const ci = sys.counters?.findIndex((c) => c.id === (v as unknown[])[0]) ?? -1
    v = [ci, v[1], ci]
  }
  const pair = Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'number')
  if (kind === 'time' || kind === 'date' ? !pair : kind !== 'counter' && typeof v !== 'number') return null
  return validValue(sys, kind, v as NumberValue) ? (v as NumberValue) : null
}

function withReading(w: TokenStr): string {
  const { text } = parseToken(w)
  const reading = readingOf(w)
  return reading === text ? text : `${text} ${reading}`
}

/** One line for the list of waiting mistakes: the item, without its answer when that would give it away. */
export function slipLabel(q: FixQuestion): { word?: TokenStr; text?: string; sub?: string } {
  if (q.typed) return { word: q.reveal.word, sub: q.typed.item.figure }
  if (q.prompt) return q.prompt.word ? { word: q.prompt.word, sub: q.prompt.sub } : { text: q.prompt.text }
  // Sound pairs, in the pack's order (the question shuffles them): 是 shì · 四 sì.
  if (q.key.startsWith('hear|')) return { text: q.key.split('|')[2].split('/').map(withReading).join(' · ') }
  return { word: q.reveal.word, sub: q.reveal.text }
}
