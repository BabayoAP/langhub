import { withExamples } from '../../core/lookup'
import type { LanguagePack } from '../../core/types'
import { ZH_PATH } from './path'
import { ZH_INFO } from './info'
import { markSyllable, zhDictionary } from './dict'
import { ZH_TONE_CHANGES } from './toneChanges'
import { GLOSSARY, GRAMMAR, GRAMMAR_UNITS, READINGS, SOUNDS, TONES, TRAD, VOCAB } from './content'
import { ZH_EXAMPLES, ZH_HELPER_USES } from './examples'
import { HANZI } from './hanzi'
import { ZH_NUMBERS } from './numbers'
import { ZH_CONTRASTS } from './contrasts'

export const zh: LanguagePack = {
  ...ZH_INFO,
  altLocale: 'zh-TW',
  readingLabel: 'Pinyin',
  path: ZH_PATH,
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
  tones: { ...TONES, changes: ZH_TONE_CHANGES },
  numbers: ZH_NUMBERS,
  contrasts: ZH_CONTRASTS,
  vocab: withExamples(VOCAB, ZH_EXAMPLES),
  helperUses: ZH_HELPER_USES,
  glossary: GLOSSARY,
  grammar: GRAMMAR,
  grammarUnits: GRAMMAR_UNITS,
  typing: {
    hint: 'Type pinyin (tone marks and numbers are optional) or characters with a Chinese keyboard.',
    // Strip tone marks and tone numbers; ü can be typed as u or v.
    normalize: (s) =>
      s.trim().toLowerCase().replace(/ü/g, 'u').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[0-9\s'’]/g, '').replace(/v/g, 'u'),
    // Tone numbers become marks ("xue2sheng" → "xuésheng"), so typed and expected tones compare.
    toned: (s) =>
      s.trim().toLowerCase().replace(/[\s'’]/g, '').replace(/[a-züv:]+?[1-5]/g, markSyllable).replace(/v/g, 'ü').normalize('NFC'),
  },
  readings: READINGS,
  dictionary: zhDictionary,
}
