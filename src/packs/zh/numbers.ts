// Chinese numbers as said: 零 fills a gap, 两 before 千 and 万 and with measure words, 十 without 一 at the start.
// Pinyin is given in citation tones (一 and 不 change tone in speech).
import type { NumberReading, NumberSystem } from '../../core/types'

const D = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
const P = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ']

type Chunk = [string, string]
const tok = (chunks: Chunk[]) => chunks.map(([c, r]) => `${c}[${r}]`).join('')

/** 1-9999. `inside`: a higher place was already said (so 10 is 一十, and a gap needs 零). */
function under10k(n: number, inside: boolean): Chunk[] {
  const out: Chunk[] = []
  const places: [number, string, string][] = [
    [Math.floor(n / 1000) % 10, '千', 'qiān'],
    [Math.floor(n / 100) % 10, '百', 'bǎi'],
    [Math.floor(n / 10) % 10, '十', 'shí'],
    [n % 10, '', ''],
  ]
  let started = inside
  let gap = false
  for (const [d, unit, py] of places) {
    if (d === 0) {
      if (started) gap = true
      continue
    }
    if (gap) out.push(['零', 'líng'])
    gap = false
    if (unit === '十' && d === 1 && !started) out.push(['十', 'shí'])
    else if (unit === '千' && d === 2) out.push(['两千', 'liǎngqiān'])
    else out.push([D[d] + unit, P[d] + py])
    started = true
  }
  return out
}

function count(n: number): Chunk[] {
  if (n < 10_000) return under10k(n, false)
  const hi = Math.floor(n / 10_000)
  const lo = n % 10_000
  const out: Chunk[] = hi === 2 ? [['两', 'liǎng']] : under10k(hi, false)
  out.push(['万', 'wàn'])
  // Leading zeros of the lower group become one 零 (20,500 → 两万零五百).
  if (lo) out.push(...under10k(lo, true))
  return out
}

/** With a measure word (块, 毛, 点) 2 is 两. */
const measured = (n: number): Chunk[] => (n === 2 ? [['两', 'liǎng']] : count(n))

const r = (chunks: Chunk[]): NumberReading => ({ t: tok(chunks) })

export const ZH_NUMBERS: NumberSystem = {
  count: (n) => r(count(n)),
  currency: { symbol: '¥', decimals: 1, name: 'yuan' },
  price: (amount) => {
    const yuan = Math.floor(amount + 1e-9)
    const mao = Math.round((amount - yuan) * 10)
    const chunks: Chunk[] = []
    if (yuan) chunks.push(...measured(yuan), ['块', 'kuài'])
    if (mao) chunks.push(...measured(mao), ['毛', 'máo'])
    return r(chunks)
  },
  time: (h, m) => {
    const chunks: Chunk[] = [...measured(h), ['点', 'diǎn']]
    if (m === 30) chunks.push(['半', 'bàn'])
    else if (m) chunks.push(...(m < 10 ? [['零', 'líng'] as Chunk, [D[m], P[m]] as Chunk] : count(m)), ['分', 'fēn'])
    return r(chunks)
  },
  date: (mo, d) => r([...count(mo), ['月', 'yuè'], ...count(d), ['号', 'hào']]),
  tips: [
    'Big numbers group by 万 (10,000): 35,000 is 三万五千, "three 万 five thousand".',
    '零 fills a gap: 1,005 is 一千零五, 20,500 is 两万零五百.',
    '10 to 19 start with plain 十 (十五), but inside a bigger number it is 一十: 110 is 一百一十.',
    '2 is 两 before 千 and 万 and with measure words: 两千, 两块, 两点. Counting and dates keep 二.',
    'Prices are said with 块 and 毛 (written 元 and 角 on price tags): ¥12.50 is 十二块五毛.',
    '一 changes tone in speech (yì bǎi, yí wàn); pinyin here shows the dictionary tone.',
  ],
}
