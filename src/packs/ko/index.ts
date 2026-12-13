import type { LanguagePack } from '../../core/types'
import { GLOSSARY, GRAMMAR, GRAMMAR_UNITS, READINGS, SOUNDS, VOCAB } from './content'
import { BUILDER, SOUND_SHIFTS } from './blocks'
import { HANGUL_SETS } from './hangul'
import { KO_NUMBERS } from './numbers'

export const ko: LanguagePack = {
  id: 'ko',
  name: 'Korean',
  native: '한국어',
  badge: '한',
  locale: 'ko-KR',
  spaced: true,
  beta: true,
  readingLabel: 'Romanization',
  scripts: HANGUL_SETS,
  strokes: { type: 'none' },
  sounds: SOUNDS,
  builder: BUILDER,
  soundShifts: SOUND_SHIFTS,
  numbers: KO_NUMBERS,
  vocab: VOCAB,
  glossary: GLOSSARY,
  grammar: GRAMMAR,
  grammarUnits: GRAMMAR_UNITS,
  typing: {
    hint: 'Type in Hangul with a Korean keyboard, or in romanization (revised romanization, e.g. jeoneun).',
    normalize: (s) => s.trim().toLowerCase().replace(/\s+/g, ''),
  },
  readings: READINGS,
  credits: ['Romanization: Revised Romanization of Korean (National Institute of Korean Language), of the pronounced form.'],
}
