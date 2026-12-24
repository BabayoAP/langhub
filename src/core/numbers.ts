// F17 number practice: figures said aloud (counting, prices, times, dates), heard or read.
// Packs say how a figure is spoken (NumberSystem); this file picks figures, distractors and checks answers.
import { shuffle } from './exercises'
import { parseToken } from './tokens'
import type { NumberReading, NumberSystem } from './types'

type Rng = () => number

export type NumberKind = 'small' | 'mid' | 'big' | 'price' | 'time' | 'date' | 'counter'
export type NumberMode = 'listen' | 'read'

export const NUMBER_KINDS: { kind: NumberKind; title: string; sub: string; icon: string }[] = [
  { kind: 'small', title: '1 to 99', sub: 'The building blocks', icon: '1️⃣' },
  { kind: 'mid', title: '100 to 9,999', sub: 'Hundreds and thousands', icon: '💯' },
  { kind: 'big', title: 'Big numbers', sub: 'Grouped by ten thousand', icon: '🏙️' },
  { kind: 'price', title: 'Prices', sub: 'At the shop', icon: '💴' },
  { kind: 'time', title: 'Clock times', sub: 'Hours and minutes', icon: '🕖' },
  { kind: 'date', title: 'Dates', sub: 'Month and day', icon: '📅' },
  { kind: 'counter', title: 'Counting things', sub: 'Counters and measure words', icon: '🍎' },
]

/** The kinds a pack can drill (counting things needs counters). */
export function kindsFor(sys: NumberSystem) {
  return NUMBER_KINDS.filter((k) => k.kind !== 'counter' || !!sys.counters?.length)
}

export const MAX_COUNT = 99_999_999
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** A figure. Prices are in the main unit (12.5 = ¥12.50); time is [hour, minute]; date is [month, day];
 *  counting things is [counter index, count, index of the counter whose example is counted]. */
export type NumberValue = number | [number, number] | [number, number, number]

export interface NumberItem {
  kind: NumberKind
  value: NumberValue
  reading: NumberReading
  /** The figure as written for the read drill: "3,450", "¥12.50", "7:30", "May 12". */
  figure: string
  /** The figure as it should be typed in the listen drill: "3450", "12.5", "7:30", "5/12". */
  typed: string
}

const ri = (lo: number, hi: number, rng: Rng) => lo + Math.floor(rng() * (hi - lo + 1))

/** A realistic figure of a given size: 2-3 significant digits, sometimes a stray one. */
function roundish(lo: number, hi: number, rng: Rng): number {
  for (let tries = 0; tries < 50; tries++) {
    const n = ri(lo, hi, rng)
    const digits = String(n).length
    const keep = Math.min(digits, rng() < 0.25 ? digits : ri(1, 3, rng))
    const step = 10 ** (digits - keep)
    const v = Math.floor(n / step) * step
    if (v >= lo && v <= hi) return v
  }
  return lo
}

export function formatGrouped(n: number): string {
  return n.toLocaleString('en-US')
}

function priceFigure(sys: NumberSystem, amount: number): string {
  return sys.currency.symbol + (sys.currency.decimals ? amount.toFixed(2) : formatGrouped(amount))
}

export function makeItem(sys: NumberSystem, kind: NumberKind, value: NumberValue): NumberItem {
  if (kind === 'time') {
    const [h, m] = value as [number, number]
    const f = `${h}:${String(m).padStart(2, '0')}`
    return { kind, value, reading: sys.time(h, m), figure: f, typed: f }
  }
  if (kind === 'date') {
    const [mo, d] = value as [number, number]
    return { kind, value, reading: sys.date(mo, d), figure: `${MONTHS[mo - 1]} ${d}`, typed: `${mo}/${d}` }
  }
  if (kind === 'counter') {
    const [ci, n, ni = ci] = value as [number, number, number?]
    const c = sys.counters![ci]
    const noun = sys.counters![ni]
    return {
      kind, value, reading: ni === ci ? c.say(n) : c.say(n, noun.id),
      figure: `${n} ${noun.en[n === 1 ? 0 : 1]} ${noun.icon}`, typed: String(n),
    }
  }
  const n = value as number
  if (kind === 'price') {
    const typed = sys.currency.decimals ? String(Math.round(n * 10) / 10) : String(n)
    return { kind, value, reading: sys.price(n), figure: priceFigure(sys, n), typed }
  }
  return { kind, value, reading: sys.count(n), figure: formatGrouped(n), typed: String(n) }
}

export function randomValue(sys: NumberSystem, kind: NumberKind, rng: Rng = Math.random): NumberValue {
  switch (kind) {
    case 'small': return ri(1, 99, rng)
    case 'mid': return roundish(100, 9_999, rng)
    case 'big': return roundish(10_000, MAX_COUNT, rng)
    case 'time': return [ri(1, 12, rng), ri(0, 11, rng) * 5]
    case 'date': {
      const mo = ri(1, 12, rng)
      return [mo, ri(1, DAYS_IN[mo - 1], rng)]
    }
    case 'counter': {
      const ci = ri(0, sys.counters!.length - 1, rng)
      const max = sys.counters![ci].max
      return [ci, max > 10 && rng() < 0.6 ? ri(11, max, rng) : ri(1, Math.min(10, max), rng), ci]
    }
    case 'price':
      if (sys.currency.decimals) {
        // Market prices: whole units, or units and tenths (¥12.50).
        const whole = ri(1, 99, rng)
        return rng() < 0.5 ? whole : whole + ri(1, 9, rng) / 10
      }
      return roundish(100, 99_999, rng)
  }
}

const same = (a: NumberValue, b: NumberValue) => JSON.stringify(a) === JSON.stringify(b)

export function validValue(sys: NumberSystem, kind: NumberKind, v: NumberValue): boolean {
  if (kind === 'time') {
    const [h, m] = v as [number, number]
    return h >= 1 && h <= 12 && m >= 0 && m < 60 && m % 5 === 0
  }
  if (kind === 'date') {
    const [mo, d] = v as [number, number]
    return mo >= 1 && mo <= 12 && d >= 1 && d <= DAYS_IN[mo - 1]
  }
  if (kind === 'counter') {
    const [ci, n, ni = ci] = v as [number, number, number?]
    const c = sys.counters?.[ci]
    const noun = sys.counters?.[ni]
    return !!c && !!noun && Number.isInteger(n) && n >= 1 && n <= c.max && n <= noun.max
  }
  const n = v as number
  if (kind === 'price') {
    const scale = 10 ** sys.currency.decimals
    return n > 0 && n <= (sys.currency.decimals ? 99.9 : 99_999) && Math.abs(n * scale - Math.round(n * scale)) < 1e-9
  }
  return Number.isInteger(n) && n >= 1 && n <= MAX_COUNT
}

/** Figures easy to mix up with `v`: digits swapped or changed, a place too many or too few. */
export function nearValues(kind: NumberKind, v: NumberValue, decimals = 0, counters = 0): NumberValue[] {
  if (kind === 'counter') {
    // The same thing and count with another counter (the usual mistake), or the right counter one off.
    const [ci, n, ni = ci] = v as [number, number, number?]
    const others: NumberValue[] = Array.from({ length: counters }, (_, k) => [k, n, ni] as [number, number, number]).filter(([k]) => k !== ci)
    return [...others, [ci, n + 1, ni], [ci, n - 1, ni], [ci, n + 10, ni], [ci, n - 10, ni]]
  }
  if (kind === 'time') {
    const [h, m] = v as [number, number]
    return [[h, (m + 30) % 60], [h % 12 + 1, m], [h, (m + 5) % 60], [h, (m + 55) % 60], [(h + 10) % 12 + 1, m], [h, (m + 15) % 60]]
  }
  if (kind === 'date') {
    const [mo, d] = v as [number, number]
    return [[d, mo], [mo % 12 + 1, d], [mo, d + 10], [mo, d - 10], [mo, d + 1], [(mo + 10) % 12 + 1, d], [mo, d - 1]]
  }
  const scale = kind === 'price' ? 10 ** decimals : 1
  const scaled = Math.round((v as number) * scale)
  const s = String(scaled)
  const out: number[] = []
  // Swap two neighbouring digits, nudge one digit, one place more or less.
  for (let i = 0; i + 1 < s.length; i++) {
    const t = s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2)
    if (t[0] !== '0') out.push(Number(t))
  }
  for (let i = 0; i < s.length; i++) {
    const d = Number(s[i])
    for (const nd of [d + 1, d - 1]) if (nd >= 0 && nd <= 9 && !(i === 0 && nd === 0)) out.push(Number(s.slice(0, i) + nd + s.slice(i + 1)))
  }
  out.push(scaled * 10, scaled / 10)
  return out.map((x) => x / scale)
}

export interface NumberRound {
  item: NumberItem
  /** Read drill: the right item and 3 others, shuffled. */
  options: NumberItem[]
  answer: number
}

/** The round for one figure: the item and, for the read drill, three near misses to pick from. */
export function numberRound(sys: NumberSystem, kind: NumberKind, value: NumberValue, rng: Rng = Math.random): NumberRound {
  const item = makeItem(sys, kind, value)
  const picks: NumberValue[] = [value]
  const say = (x: NumberValue) => spoken(makeItem(sys, kind, x).reading)
  const seen = new Set([say(value)])
  const add = (x: NumberValue) => {
    if (picks.length >= 4 || !validValue(sys, kind, x) || picks.some((p) => same(p, x))) return
    // Small numbers have few neighbours; keep them to the same size so the figure's length doesn't give it away.
    if (kind === 'small' && String(x).length !== String(value).length && rng() < 0.7) return
    const k = say(x)
    if (seen.has(k)) return
    seen.add(k)
    picks.push(x)
  }
  const near = nearValues(kind, value, sys.currency.decimals, sys.counters?.length ?? 0)
  // Counting things: mostly the wrong counter, so the counter (not just the number) has to be known.
  const order = kind === 'counter' ? [...shuffle(near.slice(0, -4), rng).slice(0, 2), ...shuffle(near.slice(-4), rng)] : shuffle(near, rng)
  order.forEach(add)
  for (let k = 0; picks.length < 4 && k < 50; k++) add(randomValue(sys, kind, rng))
  const options = shuffle(picks, rng).map((x) => makeItem(sys, kind, x))
  return { item, options, answer: options.findIndex((o) => same(o.value, value)) }
}

export function numberRounds(sys: NumberSystem, kind: NumberKind, count = 10, rng: Rng = Math.random): NumberRound[] {
  const rounds: NumberRound[] = []
  const used: NumberValue[] = []
  for (let tries = 0; rounds.length < count && tries < count * 20; tries++) {
    const value = randomValue(sys, kind, rng)
    if (used.some((u) => same(u, value))) continue
    used.push(value)
    rounds.push(numberRound(sys, kind, value, rng))
  }
  return rounds
}

/** What is heard: the spoken form (kana for Japanese), else the token's text. */
export function spoken(r: NumberReading): string {
  return r.say ?? parseToken(r.t).text
}

/** Pull the numbers out of what was typed; full-width digits and separators are fine. */
function numbersIn(s: string): number[] {
  const ascii = s.normalize('NFKC').replace(/(\d),(?=\d{3}\b)/g, '$1')
  return (ascii.match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
}

/** Listen drill: is what the learner typed the figure? Separators are free: 7:30 = 7.30 = 730, 5/12 = 5-12. */
export function checkTyped(item: NumberItem, input: string): boolean {
  if (item.kind === 'time' || item.kind === 'date') {
    const groups = input.normalize('NFKC').match(/\d+/g) ?? []
    const [a, b] = item.value as [number, number]
    if (groups.length === 2) return Number(groups[0]) === a && Number(groups[1]) === b
    // A time typed without a separator: "730", "1205", or a bare hour for o'clock.
    if (item.kind === 'time' && groups.length === 1) {
      const g = groups[0]
      if (g.length <= 2) return b === 0 && Number(g) === a
      return Number(g.slice(0, -2)) === a && Number(g.slice(-2)) === b
    }
    return false
  }
  const nums = numbersIn(input)
  const want = item.kind === 'counter' ? (item.value as number[])[1] : (item.value as number)
  return nums.length === 1 && Math.abs(nums[0] - want) < 1e-6
}

export function typingHint(kind: NumberKind, sys: NumberSystem): string {
  switch (kind) {
    case 'time': return 'Type the time, like 7:30.'
    case 'date': return 'Type month/day, like 5/12.'
    case 'counter': return 'How many? Type the number.'
    case 'price': return sys.currency.decimals ? `Type the amount in ${sys.currency.name}, like 12.5.` : `Type the amount in ${sys.currency.name}, like 3500.`
    default: return 'Type the number in digits.'
  }
}
