import { describe, expect, it } from 'vitest'
import { swSource } from './offline.ts'

describe('service worker', () => {
  const src = swSource(['assets/index-abc.js', 'icon-192.png'], 'v1')
  it('precaches the shell and every built file under a versioned cache', () => {
    expect(src).toContain(`const PRECACHE = ["./","assets/index-abc.js","icon-192.png"]`)
    expect(src).toContain(`const CACHE = 'langhub-v1'`)
  })
  it('matches cached assets regardless of Vary: Origin (crossorigin module scripts)', () => {
    expect(src).toContain('ignoreVary: true')
  })
  it('caches the dictionaries and recorded audio on first use, not at install', () => {
    expect(src).toContain(`const RUNTIME_PATHS = ["/dict/","/audio/"]`)
  })
})
