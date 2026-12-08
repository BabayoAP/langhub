import type { CharItem, ScriptSet } from '../../core/types'

// [letter, revised romanization, what TTS says, note]
type Row = [string, string, string, string?]

const mk = (prefix: string, rows: Row[]): CharItem[] =>
  rows.map(([char, reading, speak, note]) => ({ id: prefix + reading.replace(/[^a-z]/g, '') + (char === 'ㅇ' ? 'ng' : ''), char, reading, speak, note }))

const BASIC_CONS: Row[] = [
  ['ㄱ', 'g/k', '가', 'Like "g" in "go" at the start of a word; like a held-back "k" at the end.'],
  ['ㄴ', 'n', '나', 'Like "n" in "no".'],
  ['ㄷ', 'd/t', '다', 'Like "d" in "do" at the start; a held-back "t" at the end.'],
  ['ㄹ', 'r/l', '라', 'One sound between English "r" and "l": a quick tap of the tongue before a vowel, "l" at the end of a syllable.'],
  ['ㅁ', 'm', '마', 'Like "m" in "mom".'],
  ['ㅂ', 'b/p', '바', 'Like "b" in "boy" at the start; a held-back "p" at the end.'],
  ['ㅅ', 's', '사', 'Like "s" in "sun"; "sh" before ㅣ (시 = shi).'],
  ['ㅇ', 'ng', '앙', 'Silent at the start of a syllable (it only holds the place for the vowel); "ng" as in "sing" at the end.'],
  ['ㅈ', 'j', '자', 'Like "j" in "jam".'],
  ['ㅊ', 'ch', '차', 'Like "ch" in "chat" with a strong puff of air.'],
  ['ㅋ', 'k', '카', 'Like "k" in "kite" with a strong puff of air (ㄱ plus extra breath).'],
  ['ㅌ', 't', '타', 'Like "t" in "top" with a strong puff of air (ㄷ plus extra breath).'],
  ['ㅍ', 'p', '파', 'Like "p" in "pie" with a strong puff of air (ㅂ plus extra breath).'],
  ['ㅎ', 'h', '하', 'Like "h" in "hat".'],
]

const TENSE: Row[] = [
  ['ㄲ', 'kk', '까', 'Tense ㄱ: tighten the throat, no puff of air, like the "k" in "sky".'],
  ['ㄸ', 'tt', '따', 'Tense ㄷ: no puff of air, like the "t" in "sty".'],
  ['ㅃ', 'pp', '빠', 'Tense ㅂ: no puff of air, like the "p" in "spy".'],
  ['ㅆ', 'ss', '싸', 'Tense ㅅ: a longer, tighter "s".'],
  ['ㅉ', 'jj', '짜', 'Tense ㅈ: tight, no puff of air.'],
]

const BASIC_VOW: Row[] = [
  ['ㅏ', 'a', '아', 'Like "a" in "father".'],
  ['ㅑ', 'ya', '야', 'ㅏ with a "y" in front.'],
  ['ㅓ', 'eo', '어', 'Like "u" in "run" (mouth open, lips relaxed).'],
  ['ㅕ', 'yeo', '여', 'ㅓ with a "y" in front.'],
  ['ㅗ', 'o', '오', 'Like "o" in "go", lips rounded.'],
  ['ㅛ', 'yo', '요', 'ㅗ with a "y" in front.'],
  ['ㅜ', 'u', '우', 'Like "oo" in "moon".'],
  ['ㅠ', 'yu', '유', 'ㅜ with a "y" in front.'],
  ['ㅡ', 'eu', '으', 'Like "oo" in "book" with the lips spread flat, not rounded.'],
  ['ㅣ', 'i', '이', 'Like "ee" in "see".'],
]

const COMPOUND_VOW: Row[] = [
  ['ㅐ', 'ae', '애', 'Like "e" in "bed". Today most speakers say it the same as ㅔ.'],
  ['ㅔ', 'e', '에', 'Like "e" in "bed".'],
  ['ㅒ', 'yae', '얘', 'ㅐ with a "y" in front. Rare.'],
  ['ㅖ', 'ye', '예', 'ㅔ with a "y" in front.'],
  ['ㅘ', 'wa', '와', 'ㅗ + ㅏ, said quickly: "wa".'],
  ['ㅙ', 'wae', '왜', 'ㅗ + ㅐ: "we".'],
  ['ㅚ', 'oe', '외', 'Usually said like "we" (the same as ㅞ).'],
  ['ㅝ', 'wo', '워', 'ㅜ + ㅓ: "wuh".'],
  ['ㅞ', 'we', '웨', 'ㅜ + ㅔ: "we".'],
  ['ㅟ', 'wi', '위', 'ㅜ + ㅣ: "wee".'],
  ['ㅢ', 'ui', '의', 'ㅡ + ㅣ, said quickly. As the "of" particle (의) it is read "e".'],
]

// Batchim (final consonant) syllables built on 가: every written final collapses into one of seven sounds.
const FINALS: Row[] = [
  ['각', 'gak', '각', 'Final ㄱ [k]: the mouth closes at the back, no puff. Also ㅋ and ㄲ at the end.'],
  ['간', 'gan', '간', 'Final ㄴ [n]: tongue tip on the ridge behind the top teeth.'],
  ['갇', 'gat', '갇', 'Final [t]: the tongue stops the air. ㄷ, ㅌ, ㅅ, ㅆ, ㅈ, ㅊ, ㅎ all sound like this at the end.'],
  ['갈', 'gal', '갈', 'Final ㄹ [l]: tongue tip touches the ridge, like "l" in "ball".'],
  ['감', 'gam', '감', 'Final ㅁ [m]: lips closed.'],
  ['갑', 'gap', '갑', 'Final [p]: lips closed, no puff. Also ㅍ at the end.'],
  ['강', 'gang', '강', 'Final ㅇ [ng]: like "ng" in "song".'],
]

export const HANGUL_SETS: ScriptSet[] = [
  {
    id: 'consonants', name: 'Consonants', badge: 'ㄱ', quiz: 'reading', lessonSize: 5,
    description: 'The 14 basic consonants. Each letter is a picture of how the mouth makes the sound. A consonant joins a vowel to make a syllable block.',
    items: mk('c-', BASIC_CONS),
  },
  {
    id: 'tense', name: 'Tense consonants', badge: 'ㄲ', quiz: 'reading', lessonSize: 5,
    description: 'Doubled letters are the "tense" sounds: said with a tight throat and no puff of air. Learn plain ㄱ ㄷ ㅂ ㅅ ㅈ first.',
    items: mk('t-', TENSE),
  },
  {
    id: 'vowels', name: 'Vowels', badge: 'ㅏ', quiz: 'reading', lessonSize: 5,
    description: 'The 10 basic vowels. A vertical vowel (ㅏ ㅓ ㅣ) sits to the right of a consonant; a horizontal one (ㅗ ㅜ ㅡ) sits under it.',
    items: mk('v-', BASIC_VOW),
  },
  {
    id: 'compound', name: 'Compound vowels', badge: 'ㅐ', quiz: 'reading', lessonSize: 4,
    description: 'Vowels built from two basic ones. Several are now said the same (ㅐ/ㅔ, ㅙ/ㅚ/ㅞ), so you learn them mostly by spelling.',
    items: mk('w-', COMPOUND_VOW),
  },
  {
    id: 'batchim', name: 'Final sounds (batchim)', badge: '각', quiz: 'reading', lessonSize: 4,
    description: 'A consonant under a syllable is a batchim. Whatever you write, it is said as one of only seven sounds. Here each sound on the syllable 가.',
    items: FINALS.map(([char, reading, speak, note]) => ({ id: 'f-' + reading, char, reading, speak, note })),
  },
]
