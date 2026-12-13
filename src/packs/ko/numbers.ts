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

export const KO_NUMBERS: NumberSystem = {
  count: (n) => r(sino(n)),
  currency: { symbol: '₩', decimals: 0, name: 'won' },
  price: (n) => r(`${sino(n)} 원`),
  time: (h, m) => r(`${NATIVE_HOURS[h]} 시` + (m === 30 ? ' 반' : m ? ` ${sino(m)} 분` : '')),
  date: (mo, d) => r(`${MONTHS[mo]} ${sino(d)}일`),
  tips: [
    'Counting, money, minutes and dates use Sino-Korean numbers: 일, 이, 삼 …',
    'The hour uses native numbers, shortened before 시: 한 시, 두 시, 세 시, 네 시, 열두 시.',
    'No 일 before 십, 백, 천 or 만: 10,000 is 만, 15,000 is 만 오천.',
    'Big numbers group by 만 (10,000): 350,000 is 삼십오만.',
    'Two months change: 6월 is 유월, 10월 is 시월.',
    'Spelling and sound differ: 십육 is said [심뉵]. Listen to the audio for the spoken form.',
  ],
}
