import type { PackInfo } from '../../core/types'

/** Shown in the About section and with pasted texts. */
export const JA_DICT_CREDIT = 'Dictionary for your own texts: JMdict (EDRDG), CC BY-SA 4.0, via jmdict-simplified.'

/** What the language switcher and the About section show before the pack itself has loaded. */
export const JA_INFO: PackInfo = {
  id: 'ja',
  name: 'Japanese',
  native: '日本語',
  badge: '日',
  locale: 'ja-JP',
  credits: [
    JA_DICT_CREDIT,
    'Stroke order: KanjiVG by Ulrich Apel and contributors, CC BY-SA 3.0 (kanjivg.tagaini.net).',
    'Pitch accent: Kanjium by mifunetoshiro, CC BY-SA 4.0 (github.com/mifunetoshiro/kanjium).',
    'Romaji: WanaKana (MIT).',
  ],
}
