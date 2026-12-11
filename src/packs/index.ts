import type { LanguagePack, PackInfo } from '../core/types'
import { JA_INFO } from './ja/info'
import { KO_INFO } from './ko/info'
import { ZH_INFO } from './zh/info'

/** The only place that knows which languages exist. Add a pack here (and in ./all.ts) to add a language.
 *  Each pack loads when first used (F19), so a phone only downloads the language it is learning. */
const LOADERS: Record<string, () => Promise<LanguagePack>> = {
  zh: () => import('./zh').then((m) => m.zh),
  ja: () => import('./ja').then((m) => m.ja),
  ko: () => import('./ko').then((m) => m.ko),
}
export const PACK_INFO: PackInfo[] = [ZH_INFO, JA_INFO, KO_INFO]

const loaded = new Map<string, LanguagePack>()

/** A known pack id (unknown ids fall back to the first pack). */
export function packId(id: string): string {
  return LOADERS[id] ? id : PACK_INFO[0].id
}

/** The pack if it has loaded already. */
export function loadedPack(id: string): LanguagePack | undefined {
  return loaded.get(packId(id))
}

export async function loadPack(id: string): Promise<LanguagePack> {
  const key = packId(id)
  const have = loaded.get(key)
  if (have) return have
  const pack = await LOADERS[key]()
  loaded.set(key, pack)
  return pack
}
