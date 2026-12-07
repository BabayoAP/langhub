import type { LanguagePack } from '../../core/types'

/** Stub pack: proves a new language plugs in with data only (PRD F7). */
export const ko: LanguagePack = {
  id: 'ko',
  name: 'Korean',
  native: '한국어',
  badge: '한',
  locale: 'ko-KR',
  beta: true,
  readingLabel: 'Romanization',
  scripts: [
    {
      id: 'hangul', name: 'Hangul vowels', badge: 'ㅏ', quiz: 'reading', lessonSize: 5,
      description: 'Preview: the five basic vowels. The full Hangul trainer comes with the Korean pack.',
      items: [
        { id: 'a', char: 'ㅏ', reading: 'a', speak: '아' },
        { id: 'eo', char: 'ㅓ', reading: 'eo', speak: '어' },
        { id: 'o', char: 'ㅗ', reading: 'o', speak: '오' },
        { id: 'u', char: 'ㅜ', reading: 'u', speak: '우' },
        { id: 'i', char: 'ㅣ', reading: 'i', speak: '이' },
      ],
    },
  ],
  strokes: { type: 'none' },
  vocab: [
    { w: '안녕하세요[annyeonghaseyo]', m: 'hello' },
    { w: '감사합니다[gamsahamnida]', m: 'thank you' },
    { w: '네[ne]', m: 'yes' },
    { w: '아니요[aniyo]', m: 'no' },
    { w: '물[mul]', m: 'water' },
  ],
  grammar: [],
  readings: [
    {
      id: 'insa', title: '인사 · Greetings', level: 'beginner',
      lines: [
        { s: '안녕하세요[annyeonghaseyo] ！', en: 'Hello!' },
        { s: '네[ne] ， 감사합니다[gamsahamnida] 。', en: 'Yes, thank you.' },
      ],
    },
  ],
}
