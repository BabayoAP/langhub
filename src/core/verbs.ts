// F22 Verb forms: see a verb and a target form, pick the right form from the right one and the
// mistakes learners make. The pack works the forms out by rule (VerbFormSystem), so every option
// in a round is generated, not written by hand.
import { parseToken } from './tokens'
import type { TokenStr, VerbEntry, VerbForm, VerbFormSystem } from './types'

export const MIXED = 'mixed'

export interface VerbRound {
  verb: VerbEntry
  form: VerbForm
  answer: TokenStr
  /** The answer and up to three wrong forms, shuffled. */
  options: TokenStr[]
}

function shuffle<T>(xs: T[], rng: () => number): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const textOf = (w: TokenStr) => parseToken(w).text

/** Whether a verb has this form (forms can be limited to some classes, like Korean -세요 to action verbs). */
export const appliesTo = (form: VerbForm, v: VerbEntry) => !form.classes || form.classes.includes(v.cls)

/** The forms that apply to a verb. */
export const formsFor = (sys: VerbFormSystem, v: VerbEntry) => sys.forms.filter((f) => appliesTo(f, v))

/** The verbs drilled for a form, or every verb for Mixed. */
export function verbsFor(sys: VerbFormSystem, formId: string): VerbEntry[] {
  if (formId === MIXED) return sys.verbs
  const form = sys.forms.find((f) => f.id === formId)
  return form ? sys.verbs.filter((v) => appliesTo(form, v)) : []
}

/** The answer and up to 3 wrong options: the pack's typical mistakes first, then other forms of the same verb. */
export function optionsFor(sys: VerbFormSystem, v: VerbEntry, form: VerbForm, rng: () => number = Math.random): TokenStr[] {
  const answer = sys.conjugate(v, form.id)
  const seen = new Set([textOf(answer)])
  const wrong: TokenStr[] = []
  const take = (xs: TokenStr[]) => {
    for (const x of xs) {
      if (wrong.length >= 3) return
      const t = textOf(x)
      if (seen.has(t)) continue
      seen.add(t)
      wrong.push(x)
    }
  }
  take(shuffle(sys.mistakes(v, form.id), rng))
  take(shuffle(formsFor(sys, v).filter((f) => f.id !== form.id).map((f) => sys.conjugate(v, f.id)), rng))
  return shuffle([answer, ...wrong], rng)
}

/**
 * n rounds for a form (or Mixed): every verb comes up before any repeats, never the same verb twice in a row.
 * Mixed picks a random form that applies to each verb.
 */
export function verbRounds(sys: VerbFormSystem, formId: string, n: number, rng: () => number = Math.random): VerbRound[] {
  const verbs = verbsFor(sys, formId)
  const out: VerbRound[] = []
  let deck: VerbEntry[] = []
  while (out.length < n && verbs.length) {
    if (!deck.length) {
      deck = shuffle(verbs, rng)
      const last = out[out.length - 1]?.verb
      if (deck.length > 1 && deck[0] === last) deck.push(deck.shift()!)
    }
    const verb = deck.shift()!
    const forms = formId === MIXED ? formsFor(sys, verb) : sys.forms.filter((f) => f.id === formId)
    const form = forms[Math.floor(rng() * forms.length)]
    out.push({ verb, form, answer: sys.conjugate(verb, form.id), options: optionsFor(sys, verb, form, rng) })
  }
  return out
}
