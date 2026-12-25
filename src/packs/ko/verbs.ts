// F22 Verb forms for Korean: polite present and past (-아/어요, -았/었어요), -고 싶어요 and -(으)세요,
// worked out by rule from the stem, with the mistakes learners make. Forms are plain Hangul (no
// romanization), since sound changes across the new syllables would need their own rules.
import { parseToken } from '../../core/tokens'
import type { TokenStr, VerbEntry, VerbFormSystem } from '../../core/types'
import { composeHangul as compose, decomposeHangul as decompose } from './blocks'
import { VOCAB } from './content'

/**
 * verb: action verb. verbH: action verb whose polite request uses another word (먹다 → 드세요, 자다 → 주무세요),
 * so it skips -(으)세요. adj: describing word. exist: 있다/없다. copula: 아니다.
 */
type Cls = 'verb' | 'verbH' | 'adj' | 'exist' | 'copula'

export const KO_VERB_CLASS: Record<string, Cls> = {
  가다: 'verb', 오다: 'verb', 먹다: 'verbH', 마시다: 'verb', 보다: 'verb', 읽다: 'verb', 자다: 'verbH', 사다: 'verb',
  만나다: 'verb', 배우다: 'verb', 하다: 'verb', 공부하다: 'verb', 좋아하다: 'verb', 있다: 'exist', 없다: 'exist',
  아니다: 'copula', 좋다: 'adj', 크다: 'adj', 작다: 'adj', 맛있다: 'adj', 재미있다: 'adj', 예쁘다: 'adj', 나쁘다: 'adj',
  많다: 'adj', 적다: 'adj', 덥다: 'adj', 춥다: 'adj', 바쁘다: 'adj', 피곤하다: 'adj', 행복하다: 'adj', 쓰다: 'verb',
  듣다: 'verb', 말하다: 'verb', 일하다: 'verb', 주다: 'verb', 앉다: 'verb', 일어나다: 'verb', 살다: 'verb', 알다: 'verb',
  운동하다: 'verb', 싸다: 'adj', 비싸다: 'adj', 맵다: 'adj', 어렵다: 'adj', 쉽다: 'adj', 쉬다: 'verb', 괜찮다: 'adj',
  물어보다: 'verb', 만들다: 'verb', 노래하다: 'verb', 따뜻하다: 'adj', 빌리다: 'verb', 아프다: 'adj', 달리다: 'verb',
  닫다: 'verb', 열다: 'verb', 입다: 'verb', 요리하다: 'verb', 가르치다: 'verb', 기다리다: 'verb', 전화하다: 'verb',
  길다: 'adj', 짧다: 'adj', 높다: 'adj', 멀다: 'adj', 가깝다: 'adj',
}
/** Not drilled: 싶다 only follows -고, 감사합니다/죄송합니다 are set phrases, and 바다 is a noun. */
export const KO_NOT_DRILLED = ['싶다', '감사합니다', '죄송합니다', '바다']

/** ㅂ-irregular stems: ㅂ becomes 우 before a vowel (덥다 → 더워요). */
const B_IRREGULAR = new Set(['덥', '춥', '맵', '어렵', '쉽', '가깝'])
/** ㄷ-irregular stems: ㄷ becomes ㄹ before a vowel (듣다 → 들어요). */
const D_IRREGULAR = new Set(['듣'])

const BRIGHT = new Set(['ㅏ', 'ㅗ'])
const stemOf = (v: VerbEntry) => parseToken(v.w).text.replace(/다$/, '')
const init = (s: string) => s.slice(0, -1)
const lastOf = (s: string) => decompose(s.slice(-1))!

/** Swap a syllable's parts: withPart('가', { final: 'ㅆ' }) = 갔. */
function withPart(block: string, part: Partial<{ initial: string; vowel: string; final: string }>): string {
  const d = { ...decompose(block)!, ...part }
  return compose(d.initial, d.vowel, d.final)
}

/** 아 or 어, by the stem's last vowel (ㅏ ㅗ take 아); for ㅡ stems the syllable before decides. */
function harmony(stem: string): '아' | '어' {
  const l = lastOf(stem)
  if (l.vowel === 'ㅡ' && !l.final) return stem.length > 1 && BRIGHT.has(lastOf(init(stem)).vowel) ? '아' : '어'
  return BRIGHT.has(l.vowel) ? '아' : '어'
}

const CONTRACT: Record<string, string> = { ㅏ: 'ㅏ', ㅓ: 'ㅓ', ㅐ: 'ㅐ', ㅔ: 'ㅔ', ㅕ: 'ㅕ', ㅗ: 'ㅘ', ㅜ: 'ㅝ', ㅣ: 'ㅕ' }

/** The 아/어 form the polite endings are built on: 가, 먹어, 해, 더워, 들어, 써. */
function infinitive(stem: string): string {
  if (stem.endsWith('하')) return init(stem) + '해'
  const l = lastOf(stem)
  const last = stem.slice(-1)
  if (B_IRREGULAR.has(stem)) return init(stem) + withPart(last, { final: '' }) + '워'
  if (D_IRREGULAR.has(stem)) return init(stem) + withPart(last, { final: 'ㄹ' }) + '어'
  if (l.final) return stem + harmony(stem)
  if (l.vowel === 'ㅡ') return init(stem) + withPart(last, { vowel: harmony(stem) === '아' ? 'ㅏ' : 'ㅓ' })
  if (CONTRACT[l.vowel]) return init(stem) + withPart(last, { vowel: CONTRACT[l.vowel] })
  return stem + harmony(stem) // ㅟ, ㅢ, ... don't contract: 쉬어
}

const addFinal = (s: string, final: string) => init(s) + withPart(s.slice(-1), { final })

function seyo(stem: string): string {
  const l = lastOf(stem)
  if (D_IRREGULAR.has(stem)) return init(stem) + withPart(stem.slice(-1), { final: 'ㄹ' }) + '으세요'
  if (l.final === 'ㄹ') return addFinal(stem, '') + '세요'
  return stem + (l.final ? '으세요' : '세요')
}

function conjugate(v: VerbEntry, form: string): TokenStr {
  const stem = stemOf(v)
  if (v.cls === 'copula') return form === 'past' ? '아니었어요' : '아니에요'
  if (form === 'present') return infinitive(stem) + '요'
  if (form === 'past') return addFinal(infinitive(stem), 'ㅆ') + '어요'
  if (form === 'want') return stem + '고 싶어요'
  return seyo(stem)
}

/** Stem + 아/어 with no contraction and the other vowel: 먹아, 앉어, 가어. */
const wrongHarmony = (stem: string) => stem + (harmony(stem) === '아' ? '어' : '아')

function mistakes(v: VerbEntry, form: string): TokenStr[] {
  const stem = stemOf(v)
  const l = lastOf(stem)
  if (v.cls === 'copula') return form === 'past' ? ['아니았어요', '아니였어요', '아니에었어요'] : ['아니예요', '아니아요', '아니에어요']
  // Wrong 아/어 forms the polite endings could be built on.
  const bases: string[] = []
  if (stem.endsWith('하')) bases.push(stem + '어', stem + '아', stem)
  else if (B_IRREGULAR.has(stem)) bases.push(stem + '어', init(stem) + withPart(stem.slice(-1), { final: '' }) + '와')
  else if (D_IRREGULAR.has(stem)) bases.push(stem + '어', init(stem) + withPart(stem.slice(-1), { final: '' }) + '어')
  else {
    bases.push(wrongHarmony(stem))
    if (!l.final && (l.vowel === 'ㅏ' || l.vowel === 'ㅡ')) bases.push(stem + harmony(stem)) // 가아, 쓰어, 바쁘아
    if (!l.final && l.vowel === 'ㅡ' && stem.length > 1) bases.push(init(stem) + withPart(stem.slice(-1), { vowel: harmony(stem) === '아' ? 'ㅓ' : 'ㅏ' })) // 바뻐
  }
  if (form === 'present') return [...bases.map((b) => b + '요'), ...(l.final && !B_IRREGULAR.has(stem) && !D_IRREGULAR.has(stem) ? [stem + '으요'] : [])] // 있으요: 으 borrowed from -(으)세요
  if (form === 'past') return [...bases.map((b) => addFinal(b, 'ㅆ') + '어요'), addFinal(infinitive(stem), 'ㅆ') + '아요']
  if (form === 'want') {
    const out = [infinitive(stem) + '고 싶어요', stem + '고 싶아요']
    if (l.final) out.push(stem + '으고 싶어요')
    if (D_IRREGULAR.has(stem)) out.push(addFinal(stem, 'ㄹ') + '고 싶어요')
    return out
  }
  const out: string[] = []
  if (D_IRREGULAR.has(stem)) out.push(stem + '으세요', stem + '세요')
  else if (l.final === 'ㄹ') out.push(stem + '으세요', stem + '세요')
  else if (l.final) out.push(stem + '세요')
  else out.push(stem + '으세요')
  out.push(infinitive(stem) + '세요')
  return out
}

function explain(v: VerbEntry, form: string): string {
  const stem = stemOf(v)
  const l = lastOf(stem)
  if (v.cls === 'copula') return form === 'past' ? '아니다 → 아니었어요 (past of 아니에요).' : '아니다 → 아니에요: a fixed form, like 이에요/예요.'
  if (form === 'want') return `Stem ${stem} + 고 싶어요, the same for every verb.${D_IRREGULAR.has(stem) ? ' 고 starts with a consonant, so 듣 stays 듣.' : ''}`
  if (form === 'seyo') {
    if (D_IRREGULAR.has(stem)) return '듣다 is ㄷ-irregular: ㄷ becomes ㄹ before a vowel, so 들 + 으세요.'
    if (l.final === 'ㄹ') return `The stem ends in ㄹ, which drops before ㅅ: ${addFinal(stem, '')}세요.`
    return l.final ? `The stem ends in a consonant (${stem}), so add 으세요.` : `The stem ends in a vowel (${stem}), so add 세요.`
  }
  let why: string
  if (stem.endsWith('하')) why = '하다 verbs always become 해'
  else if (B_IRREGULAR.has(stem)) why = `${stem}다 is ㅂ-irregular: ㅂ becomes 우, and 우 + 어 = 워`
  else if (D_IRREGULAR.has(stem)) why = '듣다 is ㄷ-irregular: ㄷ becomes ㄹ before a vowel, then 어'
  else if (l.vowel === 'ㅡ' && !l.final) why = stem.length > 1 ? `ㅡ drops, and the syllable before (${init(stem).slice(-1)}) picks ${harmony(stem)}` : 'ㅡ drops and one-syllable stems take 어'
  else {
    const h = harmony(stem)
    why = `last vowel ${l.vowel} takes ${h}` + (l.final ? '' : CONTRACT[l.vowel] ? `, and ${l.vowel} + ${h} shrink to ${infinitive(stem).slice(-1)}` : ', with no shrinking')
  }
  return form === 'past' ? `${why}; past adds ㅆ: ${addFinal(infinitive(stem), 'ㅆ')} + 어요.` : `${why}: ${infinitive(stem)} + 요.`
}

export const KO_VERB_FORMS: VerbFormSystem = {
  forms: [
    { id: 'present', name: 'Polite present (-아요/-어요)', example: '먹다 → 먹어요 (I eat)', rule: 'Stems with ㅏ or ㅗ take 아요, the rest 어요. 하다 → 해요. Vowels shrink: 가 + 아요 → 가요, 보 + 아요 → 봐요, 마시 + 어요 → 마셔요.' },
    { id: 'past', name: 'Polite past (-았어요/-었어요)', example: '먹다 → 먹었어요 (I ate)', rule: 'Make the present without 요, add ㅆ to its last syllable, then 어요: 가 → 갔어요, 해 → 했어요.' },
    { id: 'want', name: 'Want to (-고 싶어요)', example: '가다 → 가고 싶어요 (I want to go)', rule: 'Stem + 고 싶어요, for action verbs. No vowel rules.', classes: ['verb', 'verbH'] },
    { id: 'seyo', name: 'Polite request (-(으)세요)', example: '읽다 → 읽으세요 (please read)', rule: 'Vowel stems add 세요, consonant stems 으세요. ㄹ drops: 살다 → 사세요. 듣다 → 들으세요.', classes: ['verb'] },
  ],
  verbs: VOCAB.filter((v) => KO_VERB_CLASS[parseToken(v.w).text]).map((v) => ({ w: v.w, m: v.m, cls: KO_VERB_CLASS[parseToken(v.w).text] })),
  classNames: { verb: 'action verb', verbH: 'action verb', adj: 'describing word', exist: '있다/없다', copula: '아니다' },
  conjugate,
  mistakes,
  explain,
}
