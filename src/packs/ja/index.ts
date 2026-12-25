import { withExamples } from '../../core/lookup'
import { toHiragana, toRomaji } from 'wanakana'
import type { LanguagePack } from '../../core/types'
import { JA_PATH } from './path'
import { JA_INFO } from './info'
import accents from './accents.json'
import { jaDictionary } from './dict'
import { GLOSSARY, GRAMMAR, GRAMMAR_UNITS, READINGS, VOCAB } from './content'
import { JA_EXAMPLES, JA_HELPER_USES } from './examples'
import { kanaGrid, kanaRows } from './kana'
import { KANJI } from './kanji'
import { JA_NUMBERS } from './numbers'
import { JA_CONTRASTS } from './contrasts'
import { JA_VERB_FORMS } from './verbs'

const kanaSet = (kind: 'hiragana' | 'katakana') => {
  const rows = kanaRows(kind)
  const prefix = kind === 'hiragana' ? 'h-' : 'k-'
  return {
    id: kind,
    name: kind === 'hiragana' ? 'Hiragana' : 'Katakana',
    badge: kind === 'hiragana' ? 'あ' : 'ア',
    description:
      kind === 'hiragana'
        ? 'The core Japanese syllabary, used for grammar endings and native words. Learn it first.'
        : 'The same sounds in an angular script, used for foreign words like コーヒー (coffee).',
    quiz: 'reading' as const,
    lessonSize: 5,
    items: rows.map((r) => ({ id: prefix + r.id, char: r.char, reading: r.romaji })),
    layout: kanaGrid().map((row) => row.map((id) => (id ? prefix + id : null))),
  }
}

export const ja: LanguagePack = {
  ...JA_INFO,
  readingLabel: 'Furigana',
  path: JA_PATH,
  romanize: (r) => toRomaji(r),
  scripts: [
    kanaSet('hiragana'),
    kanaSet('katakana'),
    {
      id: 'kanji', name: 'Kanji', badge: '字', quiz: 'meaning', lessonSize: 4,
      description: 'Characters borrowed from Chinese, each with a meaning. Readings are listed as on-yomi (katakana) · kun-yomi (hiragana).',
      items: KANJI,
    },
  ],
  strokes: { type: 'svg', load: () => import('./strokes.json').then((m) => m.default as Record<string, string[]>) },
  numbers: JA_NUMBERS,
  contrasts: JA_CONTRASTS,
  verbForms: JA_VERB_FORMS,
  vocab: withExamples(VOCAB, JA_EXAMPLES),
  helperUses: JA_HELPER_USES,
  glossary: GLOSSARY,
  grammar: GRAMMAR,
  grammarUnits: GRAMMAR_UNITS,
  typing: {
    hint: 'Type in romaji (it turns into kana) or with a Japanese keyboard. Particles: は = wa, を = o, へ = e.',
    normalize: (s) => toHiragana(s.trim().toLowerCase().replace(/\s+/g, '')),
    preview: (s) => toHiragana(s, { IMEMode: true }),
    alts: { は: ['わ', 'wa'], を: ['お', 'o'], へ: ['え', 'e'] },
  },
  readings: READINGS,
  accents,
  dictionary: jaDictionary,
}
