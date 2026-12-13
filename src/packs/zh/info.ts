import type { PackInfo } from '../../core/types'

/** Shown in the About section and with pasted texts. */
export const ZH_DICT_CREDIT = 'Dictionary for your own texts: CC-CEDICT (MDBG), CC BY-SA 4.0.'

/** What the language switcher and the About section show before the pack itself has loaded. */
export const ZH_INFO: PackInfo = {
  id: 'zh',
  name: 'Chinese',
  native: '中文',
  badge: '中',
  locale: 'zh-CN',
  credits: [
    ZH_DICT_CREDIT,
    'Stroke order: Hanzi Writer (MIT) with data from Make Me a Hanzi (Arphic Public License / LGPL), loaded from jsDelivr.',
  ],
}
