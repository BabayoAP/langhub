// Grammar drills, status and spaced review. Pure functions; screens render the drills.
//
// Lesson order moves from recognition to production (choose → build → type), with a
// "spot the mistake" item for the pattern's typical error. Review mixes due points
// (interleaving) and schedules each point with FSRS like a flashcard.

import { Rating } from 'ts-fsrs'
import { shuffle } from './exercises'
import type { LangProgress, StoredCard } from './progress'
import { isDue, newCard, review } from './srs'
import { parseSentence, parseToken, type Token } from './tokens'
import type { GrammarExercise, GrammarPoint, LanguagePack, Reading, SentenceStr, TokenStr } from './types'

export type DrillKind = 'choose' | 'build' | 'type' | 'fix' | 'dictate'

export interface Drill {
  kind: DrillKind
  point: string
  s: SentenceStr
  en: string
  /** choose/type: index of the blanked token. */
  blank?: number
  /** choose: all options (shuffled), as token strings; options[answer] is right. */
  options?: TokenStr[]
  answer?: number
  /** build: extra wrong tiles and accepted alternatives. */
  distract?: TokenStr[]
  ok?: string[]
  /** fix: the wrong sentence and the explanation. */
  wrong?: SentenceStr
  why?: string
  /** Listening mode: the sentence is only heard; text and translation show after checking. */
  listen?: boolean
}

type Rng = () => number

const SUFFIX = '～'

/** Index of the first token in `s` that matches one of the focus entries. */
export function focusIndex(s: SentenceStr, focus: string[] = []): number {
  const toks = parseSentence(s)
  for (let i = 0; i < toks.length; i++) if (!toks[i].punct && matchFocus(toks[i], focus)) return i
  return -1
}

/** The focus entry a token matches ("～ませんでした" before "～ました": longest suffix wins). */
function matchFocus(t: Token, focus: string[]): string | null {
  const whole = focus.find((f) => !f.startsWith(SUFFIX) && (t.text === f || t.lemma === f))
  if (whole) return whole
  const sufs = focus.filter((f) => f.startsWith(SUFFIX)).sort((a, b) => b.length - a.length)
  return sufs.find((f) => t.text.endsWith(f.slice(1)) && t.text.length > f.length - 1) ?? null
}

/** Raw token with its ending swapped: "飲[の]みません=飲む", "～ません" → "～ます" gives "飲[の]みます=飲む". */
function swapEnding(raw: string, from: string, to: string): string | null {
  const eq = raw.indexOf('=')
  const body = eq > 0 ? raw.slice(0, eq) : raw
  const lemma = eq > 0 ? raw.slice(eq) : ''
  const f = from.slice(1)
  if (!body.endsWith(f)) return null
  return body.slice(0, -f.length) + to.slice(1) + lemma
}

const textOf = (raw: string) => parseToken(raw).text

/** Options for a choose drill on token `i` of `ex`, or null if none can be made. */
export function chooseOptions(point: GrammarPoint, ex: GrammarExercise, i: number): TokenStr[] | null {
  const toks = parseSentence(ex.s)
  const tok = toks[i]
  if (!tok) return null
  if (ex.pick && ex.pick.at === i) return [tok.raw, ...ex.pick.wrong]
  const focus = point.focus ?? []
  const hit = matchFocus(tok, focus)
  if (!hit) return null
  const pool = point.confusers?.length ? point.confusers : focus.filter((f) => f !== hit)
  const wrong: string[] = []
  for (const c of pool) {
    if (hit.startsWith(SUFFIX)) {
      if (!c.startsWith(SUFFIX)) continue
      const w = swapEnding(tok.raw, hit, c)
      if (w) wrong.push(w)
    } else if (!c.startsWith(SUFFIX)) wrong.push(c)
  }
  const seen = new Set([tok.text])
  const uniq = wrong.filter((w) => {
    const t = textOf(w)
    if (seen.has(t)) return false
    seen.add(t)
    return true
  })
  return uniq.length ? [tok.raw, ...uniq.slice(0, 3)] : null
}

function chooseDrill(point: GrammarPoint, ex: GrammarExercise, rng: Rng): Drill | null {
  const at = ex.pick?.at ?? focusIndex(ex.s, point.focus)
  if (at < 0) return null
  const opts = chooseOptions(point, ex, at)
  if (!opts) return null
  const shuffled = shuffle(opts, rng)
  return { kind: 'choose', point: point.id, s: ex.s, en: ex.en, blank: at, options: shuffled, answer: shuffled.indexOf(opts[0]) }
}

function typeDrill(point: GrammarPoint, ex: GrammarExercise): Drill | null {
  const at = ex.pick?.at ?? focusIndex(ex.s, point.focus)
  return at < 0 ? null : { kind: 'type', point: point.id, s: ex.s, en: ex.en, blank: at }
}

const buildDrill = (point: GrammarPoint, ex: GrammarExercise): Drill => ({
  kind: 'build', point: point.id, s: ex.s, en: ex.en, distract: ex.distract, ok: ex.ok,
})

function fixDrill(point: GrammarPoint, k: number, rng: Rng): Drill | null {
  const m = point.mistakes?.[k]
  if (!m) return null
  // options: 0 = right, 1 = wrong; shuffled so the right one isn't always first
  const opts = shuffle([m.right, m.wrong], rng)
  return { kind: 'fix', point: point.id, s: m.right, en: '', wrong: m.wrong, why: m.why, options: opts, answer: opts.indexOf(m.right) }
}

/** First-time lesson for one point: recognition first, production last. */
export function lessonDrills(point: GrammarPoint, rng: Rng = Math.random): Drill[] {
  const out: Drill[] = []
  point.exercises.forEach((ex, k) => {
    if (k < 2) {
      const c = chooseDrill(point, ex, rng)
      if (c) out.push(c)
    }
    out.push(buildDrill(point, ex))
    if (k >= 2) {
      const t = typeDrill(point, ex)
      if (t) out.push(t)
    }
  })
  const fixes = (point.mistakes ?? []).map((_, k) => fixDrill(point, k, rng)).filter((d): d is Drill => !!d)
  // Put "spot the mistake" in the middle, once the pattern has been seen a few times.
  out.splice(Math.min(3, out.length), 0, ...fixes)
  return out
}

/** Two drills per point from all its sentences, interleaved so points alternate. */
export function reviewDrills(points: GrammarPoint[], rng: Rng = Math.random, perPoint = 2): Drill[] {
  const lists = points.map((p) => {
    const pool: GrammarExercise[] = [...p.exercises, ...p.examples.map((e) => ({ s: e.s, en: e.en }))]
    const cands: Drill[] = []
    for (const ex of shuffle(pool, rng)) {
      const kinds = shuffle(['choose', 'type', 'build'] as const, rng)
      for (const kind of kinds) {
        const d = kind === 'choose' ? chooseDrill(p, ex, rng) : kind === 'type' ? typeDrill(p, ex) : buildDrill(p, ex)
        if (d && parseSentence(d.s).filter((t) => !t.punct).length >= 3) {
          cands.push(d)
          break
        }
      }
      if (cands.length >= perPoint) break
    }
    if (p.mistakes?.length && rng() < 0.5) {
      const f = fixDrill(p, Math.floor(rng() * p.mistakes.length), rng)
      if (f) cands[cands.length - 1] = f
    }
    return cands
  })
  // Round-robin: one drill from each point in turn.
  const out: Drill[] = []
  for (let r = 0; r < perPoint; r++) for (const l of shuffle(lists, rng)) if (l[r]) out.push(l[r])
  return out
}

// ---- typed answers ----------------------------------------------------------

/** Is `input` an acceptable typed form of `tok`? Accepts the reading (normalized by the pack)
 *  or the exact written form. */
export function checkTyped(pack: LanguagePack, tok: Token, input: string): boolean {
  const raw = input.trim()
  if (!raw) return false
  if (raw === tok.text) return true
  const norm = pack.typing?.normalize ?? ((s: string) => s.toLowerCase().replace(/\s+/g, ''))
  const got = norm(raw)
  const accepted = [tok.reading, tok.text, ...(pack.typing?.alts?.[tok.text] ?? [])].map(norm)
  return accepted.includes(got)
}

// ---- status + scheduling ----------------------------------------------------

export type GrammarStatus = 'new' | 'started' | 'due' | 'learning' | 'strong'

const STRONG_DAYS = 21

export function grammarStatus(point: GrammarPoint, lang: LangProgress, now = new Date()): GrammarStatus {
  const card = lang.grammarCards?.[point.id]
  if (!card) return (lang.grammar[point.id] ?? 0) > 0 ? 'started' : 'new'
  if (isDue(card, now)) return 'due'
  return card.stability >= STRONG_DAYS ? 'strong' : 'learning'
}

export function dueGrammar(pack: LanguagePack, lang: LangProgress, now = new Date()): GrammarPoint[] {
  return pack.grammar
    .filter((g) => {
      const c = lang.grammarCards?.[g.id]
      return c && isDue(c, now)
    })
    .sort((a, b) => lang.grammarCards[a.id].due.localeCompare(lang.grammarCards[b.id].due))
}

/** Points whose lesson is done, in course order. */
export function learnedGrammar(pack: LanguagePack, lang: LangProgress): GrammarPoint[] {
  return pack.grammar.filter((g) => lang.grammarCards?.[g.id])
}

/** Grammar points a story features (its tags), in course order. */
export function storyGrammar(pack: LanguagePack, r: Reading): GrammarPoint[] {
  const ids = new Set(r.grammar ?? [])
  return pack.grammar.filter((g) => ids.has(g.id))
}

/** Stories that feature a grammar point, easiest first (pack order). */
export function storiesFor(pack: LanguagePack, id: string): Reading[] {
  return pack.readings.filter((r) => r.grammar?.includes(id))
}

/** Next point to learn: first one without a schedule, in course order. */
export function nextGrammar(pack: LanguagePack, lang: LangProgress): GrammarPoint | undefined {
  return pack.grammar.find((g) => !lang.grammarCards?.[g.id])
}

/** Schedule after a lesson or a review. A point reviewed with any miss is graded Again. */
export function scheduleGrammar(card: StoredCard | undefined, allRight: boolean, now = new Date()): StoredCard {
  return review(card ?? newCard(now), allRight ? Rating.Good : Rating.Again, now)
}

/** Points grouped by unit, in order. Points without a known unit go last. */
export function byUnit(pack: LanguagePack): { n: number; title: string; goal: string; points: GrammarPoint[] }[] {
  const units = [...(pack.grammarUnits ?? [])].sort((a, b) => a.n - b.n)
  const out = units.map((u) => ({ ...u, points: pack.grammar.filter((g) => g.unit === u.n) }))
  const rest = pack.grammar.filter((g) => !units.some((u) => u.n === g.unit))
  if (rest.length) out.push({ n: 999, title: 'More', goal: '', points: rest })
  return out.filter((u) => u.points.length)
}
