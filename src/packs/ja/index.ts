import { toHiragana, toRomaji } from 'wanakana'
import type { LanguagePack } from '../../core/types'
import accents from './accents.json'
import { jaDictionary } from './dict'
import { GLOSSARY, GRAMMAR, GRAMMAR_UNITS, READINGS, VOCAB } from './content'
import { kanaGrid, kanaRows } from './kana'
import { KANJI } from './kanji'
import { JA_NUMBERS } from './numbers'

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
  id: 'ja',
  name: 'Japanese',
  native: '日本語',
  badge: '日',
  locale: 'ja-JP',
  readingLabel: 'Furigana',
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
  vocab: VOCAB,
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
  credits: [
    jaDictionary.credit,
    'Stroke order: KanjiVG by Ulrich Apel and contributors, CC BY-SA 3.0 (kanjivg.tagaini.net).',
    'Pitch accent: Kanjium by mifunetoshiro, CC BY-SA 4.0 (github.com/mifunetoshiro/kanjium).',
    'Romaji: WanaKana (MIT).',
  ],
}
