import type { PackInfo } from '../../core/types'

/** What the language switcher and the About section show before the pack itself has loaded. */
export const KO_INFO: PackInfo = {
  id: 'ko',
  name: 'Korean',
  native: '한국어',
  badge: '한',
  locale: 'ko-KR',
  beta: true,
  credits: ['Romanization: Revised Romanization of Korean (National Institute of Korean Language), of the pronounced form.'],
}
