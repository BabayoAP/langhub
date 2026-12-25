import { withExamples } from '../../core/lookup'
import type { LanguagePack } from '../../core/types'
import { KO_PATH } from './path'
import { KO_INFO } from './info'
import { GLOSSARY, GRAMMAR, GRAMMAR_UNITS, READINGS, SOUNDS, VOCAB } from './content'
import { KO_EXAMPLES, KO_HELPER_USES } from './examples'
import { BUILDER, SOUND_SHIFTS } from './blocks'
import { HANGUL_SETS } from './hangul'
import { KO_NUMBERS } from './numbers'
import { KO_CONTRASTS } from './contrasts'
import { KO_VERB_FORMS } from './verbs'

export const ko: LanguagePack = {
  ...KO_INFO,
  spaced: true,
  readingLabel: 'Romanization',
  path: KO_PATH,
  scripts: HANGUL_SETS,
  strokes: { type: 'none' },
  sounds: SOUNDS,
  builder: BUILDER,
  soundShifts: SOUND_SHIFTS,
  numbers: KO_NUMBERS,
  contrasts: KO_CONTRASTS,
  verbForms: KO_VERB_FORMS,
  vocab: withExamples(VOCAB, KO_EXAMPLES),
  helperUses: KO_HELPER_USES,
  glossary: GLOSSARY,
  grammar: GRAMMAR,
  grammarUnits: GRAMMAR_UNITS,
  typing: {
    hint: 'Type in Hangul with a Korean keyboard, or in romanization (revised romanization, e.g. jeoneun).',
    normalize: (s) => s.trim().toLowerCase().replace(/\s+/g, ''),
  },
  readings: READINGS,
}
