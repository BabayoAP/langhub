// Japanese numbers as said: よん/なな/きゅう in counting, sound changes on 百 and 千,
// and the irregular hours, minutes, months and days.
import type { NumberReading, NumberSystem } from '../../core/types'

const K = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九']
const ONES = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう']
const TENS = ['', 'じゅう', 'にじゅう', 'さんじゅう', 'よんじゅう', 'ごじゅう', 'ろくじゅう', 'ななじゅう', 'はちじゅう', 'きゅうじゅう']
const HUNDREDS = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく']
const THOUSANDS = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん']

type Chunk = [string, string]
const reading = (chunks: Chunk[]): NumberReading => ({
  t: chunks.map(([k, r]) => `${k}[${r}]`).join(''),
  say: chunks.map(([, r]) => r).join(''),
})

/** 1-9999. `issen`: 1000 is said いっせん (一千) when it sits beside 万. */
function under10k(n: number, issen: boolean): Chunk[] {
  const out: Chunk[] = []
  const th = Math.floor(n / 1000) % 10
  const hu = Math.floor(n / 100) % 10
  const te = Math.floor(n / 10) % 10
  const on = n % 10
  if (th) out.push(th === 1 && issen ? ['一千', 'いっせん'] : [(th > 1 ? K[th] : '') + '千', THOUSANDS[th]])
  if (hu) out.push([(hu > 1 ? K[hu] : '') + '百', HUNDREDS[hu]])
  if (te) out.push([(te > 1 ? K[te] : '') + '十', TENS[te]])
  if (on) out.push([K[on], ONES[on]])
  return out
}

function count(n: number): Chunk[] {
  if (n < 10_000) return under10k(n, false)
  const hi = Math.floor(n / 10_000)
  const lo = n % 10_000
  const head = under10k(hi, true)
  // 一万 keeps its 一 (いちまん); 十万, 百万 don't need one.
  const out: Chunk[] = hi === 1 ? [['一万', 'いちまん']] : [...head, ['万', 'まん']]
  if (lo) out.push(...under10k(lo, true))
  return out
}

const HOURS = ['', 'いちじ', 'にじ', 'さんじ', 'よじ', 'ごじ', 'ろくじ', 'しちじ', 'はちじ', 'くじ', 'じゅうじ', 'じゅういちじ', 'じゅうにじ']
/** Minutes in steps of 5. */
const MINUTES: Record<number, Chunk> = {
  5: ['五分', 'ごふん'], 10: ['十分', 'じゅっぷん'], 15: ['十五分', 'じゅうごふん'], 20: ['二十分', 'にじゅっぷん'],
  25: ['二十五分', 'にじゅうごふん'], 35: ['三十五分', 'さんじゅうごふん'], 40: ['四十分', 'よんじゅっぷん'],
  45: ['四十五分', 'よんじゅうごふん'], 50: ['五十分', 'ごじゅっぷん'], 55: ['五十五分', 'ごじゅうごふん'],
}
const MONTHS = ['', 'いちがつ', 'にがつ', 'さんがつ', 'しがつ', 'ごがつ', 'ろくがつ', 'しちがつ', 'はちがつ', 'くがつ', 'じゅうがつ', 'じゅういちがつ', 'じゅうにがつ']
const DAYS = [
  '', 'ついたち', 'ふつか', 'みっか', 'よっか', 'いつか', 'むいか', 'なのか', 'ようか', 'ここのか', 'とおか',
  'じゅういちにち', 'じゅうににち', 'じゅうさんにち', 'じゅうよっか', 'じゅうごにち', 'じゅうろくにち', 'じゅうしちにち',
  'じゅうはちにち', 'じゅうくにち', 'はつか', 'にじゅういちにち', 'にじゅうににち', 'にじゅうさんにち', 'にじゅうよっか',
  'にじゅうごにち', 'にじゅうろくにち', 'にじゅうしちにち', 'にじゅうはちにち', 'にじゅうくにち', 'さんじゅうにち', 'さんじゅういちにち',
]
/** 1-31 in kanji, as written in dates: 十四, 二十. */
const kanji = (n: number) => under10k(n, false).map(([k]) => k).join('')

/** Counters, 1-10, as said. Sound changes (いっぽん, さんぼん, ろっぽん …) differ per counter, so they are listed. */
const COUNTER_TABLE: { id: string; k: string; what: string; en: [string, string]; icon: string; r: string[] }[] = [
  { id: 'tsu', k: 'つ', what: 'things in general', en: ['apple', 'apples'], icon: '🍎',
    r: ['ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ', 'ななつ', 'やっつ', 'ここのつ', 'とお'] },
  { id: 'nin', k: '人', what: 'people', en: ['person', 'people'], icon: '🧑',
    r: ['ひとり', 'ふたり', 'さんにん', 'よにん', 'ごにん', 'ろくにん', 'しちにん', 'はちにん', 'きゅうにん', 'じゅうにん'] },
  { id: 'hon', k: '本', what: 'long, thin things', en: ['pen', 'pens'], icon: '🖊️',
    r: ['いっぽん', 'にほん', 'さんぼん', 'よんほん', 'ごほん', 'ろっぽん', 'ななほん', 'はっぽん', 'きゅうほん', 'じゅっぽん'] },
  { id: 'mai', k: '枚', what: 'flat things', en: ['ticket', 'tickets'], icon: '🎫',
    r: ['いちまい', 'にまい', 'さんまい', 'よんまい', 'ごまい', 'ろくまい', 'ななまい', 'はちまい', 'きゅうまい', 'じゅうまい'] },
  { id: 'hiki', k: '匹', what: 'small animals', en: ['cat', 'cats'], icon: '🐈',
    r: ['いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき', 'ろっぴき', 'ななひき', 'はっぴき', 'きゅうひき', 'じゅっぴき'] },
  { id: 'satsu', k: '冊', what: 'books', en: ['book', 'books'], icon: '📚',
    r: ['いっさつ', 'にさつ', 'さんさつ', 'よんさつ', 'ごさつ', 'ろくさつ', 'ななさつ', 'はっさつ', 'きゅうさつ', 'じゅっさつ'] },
  { id: 'hai', k: '杯', what: 'cups and glasses', en: ['cup of coffee', 'cups of coffee'], icon: '☕',
    r: ['いっぱい', 'にはい', 'さんばい', 'よんはい', 'ごはい', 'ろっぱい', 'ななはい', 'はっぱい', 'きゅうはい', 'じゅっぱい'] },
  { id: 'sai', k: '歳', what: 'age', en: ['year old', 'years old'], icon: '🎂',
    r: ['いっさい', 'にさい', 'さんさい', 'よんさい', 'ごさい', 'ろくさい', 'ななさい', 'はっさい', 'きゅうさい', 'じゅっさい'] },
]

/** 一つ … 九つ, but 10 is plain 十 (とお). */
const counterKanji = (n: number, k: string) => (k === 'つ' && n === 10 ? '十' : kanji(n) + k)

const COUNTERS = COUNTER_TABLE.map((c) => ({
  id: c.id, what: c.what, en: c.en, icon: c.icon, max: 10,
  say: (n: number) => reading([[counterKanji(n, c.k), c.r[n - 1]]]),
}))

export const JA_NUMBERS: NumberSystem = {
  count: (n) => reading(count(n)),
  currency: { symbol: '¥', decimals: 0, name: 'yen' },
  price: (n) => {
    const chunks = count(n)
    // 4円 is よえん.
    if (n % 10 === 4) chunks[chunks.length - 1] = ['四', 'よ']
    return reading([...chunks, ['円', 'えん']])
  },
  time: (h, m) => {
    const chunks: Chunk[] = [[kanji(h) + '時', HOURS[h]]]
    if (m === 30) chunks.push(['半', 'はん'])
    else if (m) chunks.push(MINUTES[m])
    return reading(chunks)
  },
  date: (mo, d) => reading([[kanji(mo) + '月', MONTHS[mo]], [kanji(d) + '日', DAYS[d]]]),
  counters: COUNTERS,
  counterTips: [
    'Things are counted with a counter that fits their shape or kind: 本 for long things, 枚 for flat ones, 匹 for small animals.',
    'Up to 10 things, the native ひとつ, ふたつ, みっつ … works for almost anything.',
    'People: ひとり, ふたり, then さんにん, よにん.',
    'Sound changes come back: いっぽん, さんぼん, ろっぽん, はっぽん; いっぴき, さんびき; いっさい, はっさい.',
  ],
  tips: [
    'Counting uses よん, なな and きゅう for 4, 7 and 9.',
    'Sound changes: さんびゃく, ろっぴゃく, はっぴゃく; さんぜん, はっせん.',
    'Big numbers group by 万 (10,000): 35,000 is さんまんごせん, 1,000,000 is ひゃくまん.',
    'Clock and calendar keep the old readings: 4時 よじ, 7時 しちじ, 9時 くじ; 4月 しがつ, 7月 しちがつ, 9月 くがつ.',
    'Days 1-10, 14, 20 and 24 have their own words: ついたち, ふつか, みっか … はつか.',
    'Minutes: ふん after 2, 5, 7, 9; ぷん after 1, 3, 4, 6, 8, 10 (じゅっぷん). Prices: 4円 is よえん.',
  ],
}
