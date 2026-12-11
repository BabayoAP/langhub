import { describe, expect, it } from 'vitest'
import { pickMime, recordingSupported } from './recorder'
import { shadowLines } from './listening'
import { getPack } from '../packs/all'
import { emptyLang } from './progress'

describe('shadowing', () => {
  it('picks the first supported container, or lets the browser choose', () => {
    expect(pickMime((t) => t.startsWith('audio/webm'))).toBe('audio/webm;codecs=opus')
    expect(pickMime((t) => t === 'audio/mp4')).toBe('audio/mp4')
    expect(pickMime(() => false)).toBe('')
    expect(pickMime(() => { throw new Error('x') })).toBe('')
  })
  it('reports no recording outside a browser', () => {
    expect(recordingSupported()).toBe(false)
  })
  it('gives beginners a full set of unique sentences in both languages', () => {
    for (const id of ['zh', 'ja']) {
      const lines = shadowLines(getPack(id), emptyLang(), () => 0.5)
      expect(lines.length).toBe(6)
      expect(new Set(lines.map((l) => l.s)).size).toBe(6)
      lines.forEach((l) => expect(l.en).toBeTruthy())
    }
  })
})
