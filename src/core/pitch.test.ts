import { describe, expect, it } from 'vitest'
import { contour, trackPitch, yinFrame } from './pitch'

const meanDiff = (a: number[], b: number[]) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length

const SR = 16000

/** Tone whose frequency glides from f0 to f1 Hz (with one harmonic, like a voice), padded with silence. */
function glide(f0: number, f1: number, sec = 0.6, pad = 0.1): Float32Array {
  const n = Math.round(sec * SR)
  const p = Math.round(pad * SR)
  const out = new Float32Array(n + 2 * p)
  let phase = 0
  for (let i = 0; i < n; i++) {
    const f = f0 + ((f1 - f0) * i) / n
    phase += (2 * Math.PI * f) / SR
    out[p + i] = 0.5 * Math.sin(phase) + 0.25 * Math.sin(2 * phase)
  }
  return out
}

describe('pitch', () => {
  it('finds the pitch of a steady tone', () => {
    const s = glide(200, 200)
    const hz = yinFrame(s.subarray(2000, 2640), SR)
    expect(hz).not.toBeNull()
    expect(Math.abs(hz! - 200)).toBeLessThan(3)
  })

  it('returns null for silence and noise-free zero input', () => {
    expect(yinFrame(new Float32Array(640), SR)).toBeNull()
    const t = trackPitch(new Float32Array(SR), SR)
    expect(t.f0.every((v) => v === null)).toBe(true)
    expect(contour(t)).toBeNull()
  })

  it('tracks a rising glide and trims the silent edges', () => {
    const t = trackPitch(glide(150, 300), SR)
    expect(t.f0[0]).toBeNull()
    const c = contour(t, 20)!
    expect(c).toHaveLength(20)
    expect(c[19] - c[0]).toBeGreaterThan(10) // one octave = 12 semitones
  })

  it('ignores the speaker range: same shape an octave apart overlays', () => {
    const low = contour(trackPitch(glide(120, 180), SR))!
    const high = contour(trackPitch(glide(240, 360), SR))!
    expect(meanDiff(low, high)).toBeLessThan(0.5)
  })

  it('ignores speed: the same rise said slower overlays', () => {
    const fast = contour(trackPitch(glide(150, 250, 0.4), SR))!
    const slow = contour(trackPitch(glide(150, 250, 0.9), SR))!
    expect(meanDiff(fast, slow)).toBeLessThan(0.5)
  })

  it('a falling melody does not overlay a rising one', () => {
    const rise = contour(trackPitch(glide(150, 300), SR))!
    const fall = contour(trackPitch(glide(300, 150), SR))!
    expect(meanDiff(rise, fall)).toBeGreaterThan(4)
  })
})
