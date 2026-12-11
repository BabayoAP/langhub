// Every pack, loaded up front: for tests and build scripts. The app loads packs one at a time (./index.ts).
import type { LanguagePack } from '../core/types'
import { ja } from './ja'
import { ko } from './ko'
import { zh } from './zh'

export const PACKS: LanguagePack[] = [zh, ja, ko]

export function getPack(id: string): LanguagePack {
  return PACKS.find((p) => p.id === id) ?? PACKS[0]
}
