import type { BlockBuilder, SoundShift } from '../../core/types'

// Unicode arranges every Hangul syllable block as 0xAC00 + (initial × 21 + vowel) × 28 + final.
const INITIALS = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ']
const VOWELS = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ']
const FINALS = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']

export function composeHangul(initial: string, vowel: string, final = ''): string {
  const i = INITIALS.indexOf(initial)
  const v = VOWELS.indexOf(vowel)
  const f = FINALS.indexOf(final)
  if (i < 0 || v < 0 || f < 0) return ''
  return String.fromCharCode(0xac00 + (i * 21 + v) * 28 + f)
}

export function decomposeHangul(block: string): { initial: string; vowel: string; final: string } | null {
  const c = block.charCodeAt(0) - 0xac00
  if (block.length !== 1 || c < 0 || c > 11171) return null
  return { initial: INITIALS[Math.floor(c / 588)], vowel: VOWELS[Math.floor((c % 588) / 28)], final: FINALS[c % 28] }
}

// Part choices shown to the learner: only sounds from the Hangul sets they learn.
const SHOWN_INITIALS = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ']
const SHOWN_VOWELS = [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔ']
const SHOWN_FINALS = ['', ...'ㄱㄴㄷㄹㅁㅂㅇ']

export const BUILDER: BlockBuilder = {
  title: 'Syllable builder',
  description: 'Every Korean syllable is a block: a consonant, a vowel and sometimes a final consonant (batchim). Build the block you hear described.',
  initials: SHOWN_INITIALS,
  vowels: SHOWN_VOWELS,
  finals: SHOWN_FINALS,
  compose: composeHangul,
  decompose: decomposeHangul,
  targets: [
    { text: '가', reading: 'ga' }, { text: '각', reading: 'gak' }, { text: '간', reading: 'gan' }, { text: '갈', reading: 'gal' },
    { text: '감', reading: 'gam' }, { text: '갑', reading: 'gap' }, { text: '강', reading: 'gang' },
    { text: '나', reading: 'na' }, { text: '소', reading: 'so' }, { text: '너', reading: 'neo' },
    { text: '국', reading: 'guk', m: 'soup' }, { text: '물', reading: 'mul', m: 'water' }, { text: '밥', reading: 'bap', m: 'rice, a meal' },
    { text: '한', reading: 'han', m: 'Korean (in 한국)' }, { text: '글', reading: 'geul', m: 'writing' }, { text: '말', reading: 'mal', m: 'speech, horse' },
    { text: '책', reading: 'chaek', m: 'book' }, { text: '집', reading: 'jip', m: 'house' }, { text: '밤', reading: 'bam', m: 'night' },
    { text: '산', reading: 'san', m: 'mountain' }, { text: '개', reading: 'gae', m: 'dog' }, { text: '요', reading: 'yo', m: 'polite ending' },
    { text: '이', reading: 'i', m: 'tooth; this' }, { text: '형', reading: 'hyeong', m: 'older brother (of a boy)' },
  ],
}

export const SOUND_SHIFTS: SoundShift[] = [
  { written: '책을[chaegeul]', said: '채글', reading: 'chaegeul', wrong: ['책을', '채을'], rule: 'A final consonant moves onto the next syllable when that one starts with ㅇ (silent): 책 + 을 → 채글.' },
  { written: '밥을[babeul]', said: '바블', reading: 'babeul', wrong: ['밥을', '바을'], rule: 'Linking: the ㅂ moves forward to fill the silent ㅇ.' },
  { written: '물을[mureul]', said: '무를', reading: 'mureul', wrong: ['물을', '무을'], rule: 'Linking: the ㄹ moves forward, so 물 + 을 is said 무를.' },
  { written: '집에[jibe]', said: '지베', reading: 'jibe', wrong: ['집에', '지에'], rule: 'Linking: ㅂ moves forward: 지베.' },
  { written: '한국어[hangugeo]', said: '한구거', reading: 'hangugeo', wrong: ['한국어', '한구어'], rule: 'Linking: the ㄱ of 국 moves onto 어, giving 한구거.' },
  { written: '먹어요[meogeoyo]', said: '머거요', reading: 'meogeoyo', wrong: ['먹어요', '머어요'], rule: 'Linking inside a verb: 먹 + 어 → 머거.' },
  { written: '음악이[eumagi]', said: '으마기', reading: 'eumagi', wrong: ['음악이', '으마이'], rule: 'Linking: ㄱ moves onto 이, giving 으마기.' },
  { written: '좋아요[joayo]', said: '조아요', reading: 'joayo', wrong: ['좋아요', '조하요'], rule: 'A final ㅎ is silent before a vowel: 좋아요 → 조아요.' },
  { written: '국물[gungmul]', said: '궁물', reading: 'gungmul', wrong: ['국물', '구물'], rule: 'Nasalization: ㄱ becomes ㅇ [ng] before ㅁ or ㄴ.' },
  { written: '감사합니다[gamsahamnida]', said: '감사함니다', reading: 'gamsahamnida', wrong: ['감사합니다', '감사하니다'], rule: 'Nasalization: ㅂ becomes ㅁ before ㄴ: 합니다 → 함니다.' },
  { written: '입니다[imnida]', said: '임니다', reading: 'imnida', wrong: ['입니다', '이니다'], rule: 'Nasalization: ㅂ becomes ㅁ before ㄴ.' },
  { written: '학교[hakgyo]', said: '학꾜', reading: 'hakgyo', wrong: ['학교', '하교'], rule: 'Tensing: after a final ㄱ, ㅂ or ㄷ sound, the next ㄱ ㄷ ㅂ ㅅ ㅈ is said tense (교 → 꾜).' },
  { written: '식당[sikdang]', said: '식땅', reading: 'sikdang', wrong: ['식당', '시당'], rule: 'Tensing: ㄷ after a final ㄱ is said ㄸ.' },
  { written: '있어요[isseoyo]', said: '이써요', reading: 'isseoyo', wrong: ['있어요', '이어요'], rule: 'The final ㅆ moves forward before a vowel: 이써요.' },
  { written: '없어요[eopseoyo]', said: '업써요', reading: 'eopseoyo', wrong: ['없어요', '어서요'], rule: 'Of ㅂ + ㅅ in 없, the ㅂ stays and the ㅅ moves forward as a tense ㅆ: 업써요.' },
]
