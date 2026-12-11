// Korean numbers as written in Hangul: Sino-Korean for counting, money, minutes and dates,
// native Korean for the hour. Spaced by 만 and before counters, as in standard spacing.
import type { NumberReading, NumberSystem } from '../../core/types'

const SINO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구']

/** 1-9999, no 일 before 십, 백, 천. */
function under10k(n: number): string {
  let out = ''
  const places: [number, string][] = [[Math.floor(n / 1000) % 10, '천'], [Math.floor(n / 100) % 10, '백'], [Math.floor(n / 10) % 10, '십'], [n % 10, '']]
  for (const [d, unit] of places) {
    if (!d) continue
    out += (unit && d === 1 ? '' : SINO[d]) + unit
  }
  return out
}

export function sino(n: number): string {
  if (n < 10_000) return under10k(n)
  const hi = Math.floor(n / 10_000)
  const lo = n % 10_000
  return (hi === 1 ? '' : under10k(hi)) + '만' + (lo ? ' ' + under10k(lo) : '')
}

const NATIVE_HOURS = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두']
const MONTHS = ['', '일월', '이월', '삼월', '사월', '오월', '유월', '칠월', '팔월', '구월', '시월', '십일월', '십이월']

const r = (t: string): NumberReading => ({ t })

/** Native Korean numbers before a counter (1-99): 한, 두, 세, 네, 스무 are the shortened forms. */
const NATIVE_ONES = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉']
const NATIVE_TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔']
export function nativeBefore(n: number): string {
  const t = Math.floor(n / 10)
  const o = n % 10
  if (n === 20) return '스무'
  return NATIVE_TENS[t] + NATIVE_ONES[o]
}

const COUNTER_TABLE: { id: string; noun: string; c: string; what: string; en: [string, string]; icon: string; max: number }[] = [
  { id: 'gae', noun: '사과', c: '개', what: 'things in general', en: ['apple', 'apples'], icon: '🍎', max: 10 },
  { id: 'myeong', noun: '사람', c: '명', what: 'people', en: ['person', 'people'], icon: '🧑', max: 10 },
  { id: 'mari', noun: '고양이', c: '마리', what: 'animals', en: ['cat', 'cats'], icon: '🐈', max: 10 },
  { id: 'gwon', noun: '책', c: '권', what: 'books', en: ['book', 'books'], icon: '📚', max: 10 },
  { id: 'jan', noun: '커피', c: '잔', what: 'cups and glasses', en: ['cup of coffee', 'cups of coffee'], icon: '☕', max: 10 },
  { id: 'byeong', noun: '물', c: '병', what: 'bottles', en: ['bottle of water', 'bottles of water'], icon: '💧', max: 10 },
  { id: 'sal', noun: '', c: '살', what: 'age', en: ['year old', 'years old'], icon: '🎂', max: 99 },
]

const COUNTERS = COUNTER_TABLE.map((k) => ({
  id: k.id, what: k.what, en: k.en, icon: k.icon, max: k.max,
  say: (n: number, noun?: string) => {
    const said = (COUNTER_TABLE.find((x) => x.id === noun) ?? k).noun
    return r(`${said ? said + ' ' : ''}${nativeBefore(n)} ${k.c}`)
  },
}))

export const KO_NUMBERS: NumberSystem = {
  count: (n) => r(sino(n)),
  currency: { symbol: '₩', decimals: 0, name: 'won' },
  price: (n) => r(`${sino(n)} 원`),
  time: (h, m) => r(`${NATIVE_HOURS[h]} 시` + (m === 30 ? ' 반' : m ? ` ${sino(m)} 분` : '')),
  date: (mo, d) => r(`${MONTHS[mo]} ${sino(d)}일`),
  counters: COUNTERS,
  counterTips: [
    'Things, people, animals and age are counted with native numbers: 사과 세 개, 고양이 두 마리, 스물다섯 살.',
    'Before a counter, 하나, 둘, 셋, 넷 and 스물 shorten to 한, 두, 세, 네 and 스무: 한 명, 스무 살.',
    'The thing comes first, then the number and the counter: 책 두 권, 커피 한 잔.',
  ],
  tips: [
    'Counting, money, minutes and dates use Sino-Korean numbers: 일, 이, 삼 …',
    'The hour uses native numbers, shortened before 시: 한 시, 두 시, 세 시, 네 시, 열두 시.',
    'No 일 before 십, 백, 천 or 만: 10,000 is 만, 15,000 is 만 오천.',
    'Big numbers group by 만 (10,000): 350,000 is 삼십오만.',
    'Two months change: 6월 is 유월, 10월 is 시월.',
    'Spelling and sound differ: 십육 is said [심뉵]. Listen to the audio for the spoken form.',
  ],
}
