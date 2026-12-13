import type { LanguagePack } from '../../core/types'
import { zhDictionary } from './dict'
import { GLOSSARY, GRAMMAR, GRAMMAR_UNITS, READINGS, SOUNDS, TONES, TRAD, VOCAB } from './content'
import { HANZI } from './hanzi'
import { ZH_NUMBERS } from './numbers'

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
  numbers: ZH_NUMBERS,
  vocab: VOCAB,
  glossary: GLOSSARY,
  grammar: GRAMMAR,
  grammarUnits: GRAMMAR_UNITS,
  typing: {
    hint: 'Type pinyin (tone marks and numbers are optional) or characters with a Chinese keyboard.',
    // Strip tone marks and tone numbers; ü can be typed as u or v.
    normalize: (s) =>
      s.trim().toLowerCase().replace(/ü/g, 'u').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[0-9\s'’]/g, '').replace(/v/g, 'u'),
  },
  readings: READINGS,
  dictionary: zhDictionary,
  credits: [
    zhDictionary.credit,
    'Stroke order: Hanzi Writer (MIT) with data from Make Me a Hanzi (Arphic Public License / LGPL), loaded from jsDelivr.',
  ],
}
