import { describe, expect, it } from 'vitest'
import { PACKS } from './all'
import { loadedPack, loadPack, PACK_INFO, packId } from '.'

describe('pack registry (packs load when used)', () => {
  it('lists the same languages, in the same order, as every pack', () => {
    expect(PACK_INFO.map((i) => i.id)).toEqual(PACKS.map((p) => p.id))
  })
  it("each pack's switcher info is the pack's own", async () => {
    for (const info of PACK_INFO) {
      const pack = await loadPack(info.id)
      for (const [k, v] of Object.entries(info)) expect(pack[k as keyof typeof pack]).toEqual(v)
      expect(loadedPack(info.id)).toBe(pack)
    }
  })
  it('an unknown language falls back to the first pack', async () => {
    expect(packId('xx')).toBe(PACK_INFO[0].id)
    expect((await loadPack('xx')).id).toBe(PACK_INFO[0].id)
  })
})
