// F23 Tone changes: words whose tones are said differently from how they're written.
// Each word is listed with dictionary tones (numbered pinyin); how it's said, the wrong
// choices and the explanation are all worked out by rule here.
import type { ToneChangeItem, ToneChangeSystem } from '../../core/types'
import { markSyllable } from './dict'

interface Raw {
  w: string
  /** Numbered pinyin, one syllable per character. */
  py: string
  m: string
  /** 一 used as a number (counting, ordinals, dates): it keeps its 1st tone. */
  num?: boolean
}

const RAW: Raw[] = [
  // 3 + 3 → 2 + 3
  { w: '你好', py: 'ni3 hao3', m: 'hello' },
  { w: '可以', py: 'ke3 yi3', m: 'can, may' },
  { w: '水果', py: 'shui3 guo3', m: 'fruit' },
  { w: '很好', py: 'hen3 hao3', m: 'very good' },
  { w: '老板', py: 'lao3 ban3', m: 'boss' },
  { w: '手表', py: 'shou3 biao3', m: 'wristwatch' },
  { w: '洗澡', py: 'xi3 zao3', m: 'to take a bath' },
  { w: '雨伞', py: 'yu3 san3', m: 'umbrella' },
  { w: '所以', py: 'suo3 yi3', m: 'so, therefore' },
  { w: '我也', py: 'wo3 ye3', m: 'me too' },
  { w: '很冷', py: 'hen3 leng3', m: 'very cold' },
  // a 3rd tone before another tone stays
  { w: '老师', py: 'lao3 shi1', m: 'teacher' },
  { w: '北京', py: 'bei3 jing1', m: 'Beijing' },
  { w: '很忙', py: 'hen3 mang2', m: 'very busy' },
  { w: '我是', py: 'wo3 shi4', m: 'I am' },
  { w: '好吃', py: 'hao3 chi1', m: 'tasty' },
  // 不 before a 4th tone → bú
  { w: '不是', py: 'bu4 shi4', m: 'is not' },
  { w: '不要', py: 'bu4 yao4', m: "don't want; don't" },
  { w: '不对', py: 'bu4 dui4', m: 'not right' },
  { w: '不去', py: 'bu4 qu4', m: 'not go' },
  { w: '不会', py: 'bu4 hui4', m: "can't, won't" },
  { w: '不客气', py: 'bu4 ke4 qi5', m: "you're welcome" },
  // 不 before other tones stays bù
  { w: '不吃', py: 'bu4 chi1', m: "don't eat" },
  { w: '不来', py: 'bu4 lai2', m: "don't come" },
  { w: '不好', py: 'bu4 hao3', m: 'not good' },
  { w: '不喝', py: 'bu4 he1', m: "don't drink" },
  // 一 before a 4th tone → yí
  { w: '一个', py: 'yi1 ge4', m: 'one (of something)' },
  { w: '一样', py: 'yi1 yang4', m: 'the same' },
  { w: '一共', py: 'yi1 gong4', m: 'altogether' },
  { w: '一定', py: 'yi1 ding4', m: 'definitely' },
  { w: '一下', py: 'yi1 xia4', m: 'a little while, briefly' },
  // 一 before other tones → yì
  { w: '一天', py: 'yi1 tian1', m: 'one day' },
  { w: '一起', py: 'yi1 qi3', m: 'together' },
  { w: '一年', py: 'yi1 nian2', m: 'one year' },
  { w: '一点', py: 'yi1 dian3', m: 'a little' },
  { w: '一杯', py: 'yi1 bei1', m: 'one cup' },
  { w: '一直', py: 'yi1 zhi2', m: 'straight on; all along' },
  // 一 as a number keeps yī
  { w: '第一', py: 'di4 yi1', m: 'first', num: true },
  { w: '十一', py: 'shi2 yi1', m: 'eleven', num: true },
  { w: '一月', py: 'yi1 yue4', m: 'January', num: true },
  { w: '一号', py: 'yi1 hao4', m: 'the 1st (of the month)', num: true },
]

type Syl = { body: string; tone: number }
const parse = (py: string): Syl[] => py.split(' ').map((s) => ({ body: s.slice(0, -1), tone: +s.slice(-1) }))
const show = (syls: Syl[]) => syls.map((s) => markSyllable(s.body + s.tone)).join(' ')
const retone = (syls: Syl[], at: number, tone: number) => syls.map((s, k) => (k === at ? { ...s, tone } : s))

/** How a word is said: the rule that applies and the tones after it. */
function apply(r: Raw): { rule: string; said: Syl[]; wrong: Syl[][]; why: string } {
  const s = parse(r.py)
  const [a, b] = [s[0], s[1]]
  const first = r.w[0]
  if (first === '不' && s[0].body === 'bu') {
    if (b.tone === 4) return { rule: 'bu', said: retone(s, 0, 2), wrong: [s], why: `不 becomes bú before a 4th tone (${markSyllable(b.body + 4)}).` }
    return { rule: 'none', said: s, wrong: [retone(s, 0, 2)], why: `不 only changes before a 4th tone; ${markSyllable(b.body + b.tone)} is tone ${b.tone}, so it stays bù.` }
  }
  const yi = [...r.w].indexOf('一')
  if (yi >= 0) {
    const all = [1, 2, 4].map((t) => retone(s, yi, t))
    if (r.num) return { rule: 'none', said: s, wrong: all.filter((x) => x[yi].tone !== 1), why: '一 keeps yī when it is a number: counting, “first”, eleven, dates and months.' }
    const next = s[yi + 1]
    const t = next.tone === 4 ? 2 : 4
    return {
      rule: 'yi',
      said: retone(s, yi, t),
      wrong: all.filter((x) => x[yi].tone !== t),
      why: next.tone === 4 ? `一 becomes yí before a 4th tone (${markSyllable(next.body + 4)}).` : `一 becomes yì before tones 1, 2 and 3 (${markSyllable(next.body + next.tone)}).`,
    }
  }
  if (a.tone === 3 && b.tone === 3) return { rule: 'third', said: retone(s, 0, 2), wrong: [s, retone(s, 1, 2)], why: 'Two 3rd tones in a row: the first becomes a 2nd tone. The second stays 3rd.' }
  return { rule: 'none', said: s, wrong: [retone(s, 0, 2)], why: `Only a 3rd tone before another 3rd tone changes. ${markSyllable(b.body + b.tone)} is tone ${b.tone}, so nothing changes.` }
}

export const ZH_TONE_CHANGE_RAW = RAW

export const ZH_TONE_CHANGES: ToneChangeSystem = {
  rules: [
    { id: 'third', name: '3rd + 3rd', rule: 'Two 3rd tones in a row: the first is said as a 2nd tone.', example: '你好 nǐ hǎo → ní hǎo' },
    { id: 'bu', name: '不', rule: '不 (bù) is said bú before a 4th tone, and stays bù before the others.', example: '不是 bù shì → bú shì' },
    { id: 'yi', name: '一', rule: '一 (yī) is said yí before a 4th tone and yì before tones 1, 2 and 3. As a number (counting, first, dates) it stays yī.', example: '一个 yī gè → yí gè · 一天 yī tiān → yì tiān' },
  ],
  items: RAW.map((r): ToneChangeItem => {
    const x = apply(r)
    const said = show(x.said)
    return { w: r.w, m: r.m, rule: x.rule, written: show(parse(r.py)), said, wrong: [...new Set(x.wrong.map(show))].filter((o) => o !== said), why: x.why }
  }),
}
