import type { LanguagePack } from '../../core/types'
import { GLOSSARY, GRAMMAR, READINGS, SOUNDS, TONES, TRAD, VOCAB } from './content'
import { HANZI } from './hanzi'

export const zh: LanguagePack = {
  id: 'zh',
  name: 'Chinese',
  native: '中文',
  badge: '中',
  locale: 'zh-CN',
  altLocale: 'zh-TW',
  readingLabel: 'Pinyin',
  variants: ['Simplified', 'Traditional'],
  variantMap: { ...TRAD, ...Object.fromEntries(HANZI.filter((h) => h.alt).map((h) => [h.char, h.alt!])) },
  scripts: [
    {
      id: 'hanzi', name: 'Hanzi', badge: '字', quiz: 'meaning', lessonSize: 5,
      description: 'Core HSK 1 characters. Learn the shape, the sound and the parts each one is built from.',
      items: HANZI,
    },
  ],
  strokes: { type: 'hanzi-writer' },
  sounds: SOUNDS,
  tones: TONES,
  vocab: VOCAB,
  glossary: GLOSSARY,
  grammar: GRAMMAR,
  readings: READINGS,
  credits: [
    'Stroke order: Hanzi Writer (MIT) with data from Make Me a Hanzi (Arphic Public License / LGPL), loaded from jsDelivr.',
  ],
}
