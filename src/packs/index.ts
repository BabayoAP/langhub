import type { LanguagePack } from '../core/types'
import { ja } from './ja'
import { ko } from './ko'
import { zh } from './zh'

/** The only place that knows which languages exist. Add a pack here to add a language. */
export const PACKS: LanguagePack[] = [zh, ja, ko]

export function getPack(id: string): LanguagePack {
  return PACKS.find((p) => p.id === id) ?? PACKS[0]
}
