// F22 Verb forms for Japanese: ます, ません, ました, ない, て, た by rule, with the mistakes learners make.
import { parseToken } from '../../core/tokens'
import type { TokenStr, VerbEntry, VerbFormSystem } from '../../core/types'
import { VOCAB } from './content'

type Cls = 'ichidan' | 'godan' | 'iku' | 'aru' | 'suru' | 'kuru'

/** Class of every verb in the course (a test checks none is missing). */
export const JA_VERB_CLASS: Record<TokenStr, Cls> = {
  '食[た]べる': 'ichidan',
  '飲[の]む': 'godan',
  '行[い]く': 'iku',
  '来[く]る': 'kuru',
  '見[み]る': 'ichidan',
  '読[よ]む': 'godan',
  '書[か]く': 'godan',
  '話[はな]す': 'godan',
  '聞[き]く': 'godan',
  '買[か]う': 'godan',
  '待[ま]つ': 'godan',
  '起[お]きる': 'ichidan',
  '歩[ある]く': 'godan',
  '曲[ま]がる': 'godan',
  'する': 'suru',
  '寝[ね]る': 'ichidan',
  '会[あ]う': 'godan',
  '降[ふ]る': 'godan',
  'ある': 'aru',
  'いる': 'ichidan',
  '覚[おぼ]える': 'ichidan',
  '休[やす]む': 'godan',
}

const I_ROW: Record<string, string> = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' }
const A_ROW: Record<string, string> = { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' }
const TE: Record<string, string> = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' }
const toTa = (te: string) => te.replace(/て$/, 'た').replace(/で$/, 'だ')
const ENDINGS: Record<string, string> = { masu: 'ます', masen: 'ません', mashita: 'ました' }

/** The verb as [written part with ruby, kana tail]: 食[た]べる -> ['食[た]', 'べる'], する -> ['', 'する']. */
function split(w: TokenStr): [string, string] {
  const segs = parseToken(w).segments
  const last = segs[segs.length - 1]
  const head = segs.slice(0, -1).map((s) => (s.ruby ? `${s.base}[${s.ruby}]` : s.base)).join('')
  return last.ruby ? [`${last.base}[${last.ruby}]`, ''] : [head, last.base]
}

/** Godan endings from the kana tail (its last kana is the u-row sound). */
function godan(tail: string, form: string, te = TE): string {
  const stem = tail.slice(0, -1)
  const u = tail.slice(-1)
  if (form in ENDINGS) return stem + I_ROW[u] + ENDINGS[form]
  if (form === 'nai') return stem + A_ROW[u] + 'ない'
  if (form === 'te') return stem + te[u]
  return stem + toTa(te[u])
}

function ichidan(tail: string, form: string): string {
  const stem = tail.slice(0, -1)
  if (form in ENDINGS) return stem + ENDINGS[form]
  return stem + ({ nai: 'ない', te: 'て', ta: 'た' } as Record<string, string>)[form]
}

const KURU: Record<string, string> = { masu: '来[き]ます', masen: '来[き]ません', mashita: '来[き]ました', nai: '来[こ]ない', te: '来[き]て', ta: '来[き]た' }
const SURU: Record<string, string> = { masu: 'します', masen: 'しません', mashita: 'しました', nai: 'しない', te: 'して', ta: 'した' }

function conjugate(v: VerbEntry, form: string): TokenStr {
  const cls = v.cls as Cls
  if (cls === 'kuru') return KURU[form]
  if (cls === 'suru') return SURU[form]
  const [head, tail] = split(v.w)
  if (cls === 'ichidan') return head + ichidan(tail, form)
  if (cls === 'aru' && form === 'nai') return 'ない'
  if (cls === 'iku' && (form === 'te' || form === 'ta')) return head + (form === 'te' ? 'って' : 'った')
  return head + godan(tail, form)
}

function mistakes(v: VerbEntry, form: string): TokenStr[] {
  const cls = v.cls as Cls
  const [head, tail] = split(v.w)
  const u = tail.slice(-1)
  const out: string[] = []
  if (cls === 'kuru')
    out.push(...({ masu: ['来[く]ます', '来[こ]ます'], masen: ['来[く]ません', '来[こ]ません'], mashita: ['来[く]ました', '来[こ]ました'], nai: ['来[き]ない', '来[く]ない'], te: ['来[こ]て', '来[く]って'], ta: ['来[こ]た', '来[く]った'] } as Record<string, string[]>)[form])
  else if (cls === 'suru')
    out.push(...({ masu: ['すります', 'すます'], masen: ['すりません', 'すません'], mashita: ['すりました', 'すました'], nai: ['さない', 'すない'], te: ['すって', 'すて'], ta: ['すった', 'すた'] } as Record<string, string[]>)[form])
  else if (cls === 'ichidan') {
    // Treated as a godan る-verb: 食べります, 食べらない, 食べって.
    out.push(head + godan(tail, form))
    if (form === 'te' || form === 'ta') out.push(head + tail.slice(0, -1) + (form === 'te' ? 'んで' : 'んだ'))
    if (form === 'nai') out.push(head + tail + 'ない')
  } else {
    if (u === 'る') out.push(head + ichidan(tail, form)) // 曲がる treated as ichidan: 曲がます
    if (form === 'nai') {
      if (u === 'う') out.push(head + tail.slice(0, -1) + 'あない') // 買あない
      out.push(head + tail.slice(0, -1) + I_ROW[u] + 'ない') // 飲みない
      if (cls === 'aru') out.push('あらない')
    }
    if (form === 'te' || form === 'ta') {
      const f = form === 'te' ? (s: string) => s : toTa
      const stem = tail.slice(0, -1)
      if (cls === 'iku') out.push(head + stem + f('いて'))
      // Other endings' patterns: 飲って, 飲いて, 書んで
      for (const pat of ['って', 'んで', 'いて', 'して']) if (pat !== TE[u]) out.push(head + stem + f(pat))
      out.push(head + stem + I_ROW[u] + f('て')) // 飲みて
    }
    if (form in ENDINGS) out.push(head + tail.slice(0, -1) + A_ROW[u] + ENDINGS[form], head + tail + ENDINGS[form]) // 飲まます, 飲むます
  }
  return out
}

const TE_RULE: Record<string, string> = {
  う: 'う, つ, る → って', つ: 'う, つ, る → って', る: 'う, つ, る → って',
  む: 'む, ぶ, ぬ → んで', ぶ: 'む, ぶ, ぬ → んで', ぬ: 'む, ぶ, ぬ → んで',
  く: 'く → いて', ぐ: 'ぐ → いで', す: 'す → して',
}

function explain(v: VerbEntry, form: string): string {
  const cls = v.cls as Cls
  const [, tail] = split(v.w)
  const u = tail.slice(-1)
  const past = form === 'ta'
  if (cls === 'kuru') return form === 'nai' ? '来る is irregular: こ before ない (来ない), き before ます, て and た.' : '来る is irregular: き before ます, て and た (but こない).'
  if (cls === 'suru') return 'する is irregular: し + ます / ない / て / た.'
  if (cls === 'ichidan') return `る-verb (ichidan): drop る, add ${form in ENDINGS ? ENDINGS[form] : ({ nai: 'ない', te: 'て', ta: 'た' } as Record<string, string>)[form]}.`
  if (cls === 'aru' && form === 'nai') return 'ある has an irregular negative: just ない.'
  if (cls === 'iku' && (form === 'te' || form === 'ta')) return `行く is the one exception to く → い${past ? 'た' : 'て'}: it's 行${past ? 'った' : 'って'}.`
  if (form in ENDINGS) return `う-verb (godan): ${u} moves to the い row (${u} → ${I_ROW[u]}), then ${ENDINGS[form]}.${u === 'る' ? ' Not every る-verb is a る-verb: this one is godan.' : ''}`
  if (form === 'nai') return `う-verb (godan): ${u} moves to the あ row (${u} → ${A_ROW[u]}), then ない.${u === 'う' ? ' う becomes わ, not あ.' : ''}`
  const rule = TE_RULE[u]
  return `う-verb (godan), て-form by ending: ${past ? rule.replace(/て/g, 'た').replace(/で/g, 'だ') : rule}.`
}

export const JA_VERB_FORMS: VerbFormSystem = {
  speakReading: true,
  forms: [
    { id: 'masu', name: 'Polite present (ます)', example: '食べる → 食べます (I eat)', rule: 'る-verbs drop る; う-verbs move the last sound to the い row (飲む → 飲み). Then ます.' },
    { id: 'masen', name: 'Polite negative (ません)', example: '食べる → 食べません (I don’t eat)', rule: 'The ます stem, then ません.' },
    { id: 'mashita', name: 'Polite past (ました)', example: '食べる → 食べました (I ate)', rule: 'The ます stem, then ました.' },
    { id: 'nai', name: 'Plain negative (ない)', example: '飲む → 飲まない (don’t drink)', rule: 'る-verbs drop る; う-verbs move to the あ row, with う → わ (買わない). Then ない. ある → ない.' },
    { id: 'te', name: 'て-form', example: '飲む → 飲んで (drink, and…)', rule: 'る-verbs: て. う-verbs by ending: う つ る → って, む ぶ ぬ → んで, く → いて, ぐ → いで, す → して. 行く → 行って.' },
    { id: 'ta', name: 'Plain past (た)', example: '飲む → 飲んだ (drank)', rule: 'Make the て-form, then て → た and で → だ.' },
  ],
  verbs: VOCAB.filter((v) => v.pos === 'verb').map((v) => ({ w: v.w, m: v.m, cls: JA_VERB_CLASS[v.w] })),
  classNames: { ichidan: 'る-verb (ichidan)', godan: 'う-verb (godan)', iku: 'う-verb (godan)', aru: 'う-verb (godan)', suru: 'irregular', kuru: 'irregular' },
  conjugate,
  mistakes,
  explain,
}
