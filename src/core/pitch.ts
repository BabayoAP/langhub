// Pitch (melody) tracking for shadowing feedback. Pure functions on raw samples, so they run in tests.
// YIN f0 estimator (de Cheveigné & Kawahara 2002) per frame, then a speaker-independent contour in
// semitones around the speaker's own median, stretched to a fixed length so two takes can be overlaid.
// No automatic score: tested on real clips (2026-12-08), a whole-sentence contour distance could not
// tell the same sentence in another voice from a different sentence, so the learner compares by eye.

export interface PitchTrack {
  /** f0 in Hz per frame, null where unvoiced or silent. */
  f0: (number | null)[]
  /** Seconds between frames. */
  hop: number
}

const MIN_HZ = 70
const MAX_HZ = 500

/** f0 of one frame with YIN, or null when no clear period is found. */
export function yinFrame(frame: Float32Array, sampleRate: number, threshold = 0.15): number | null {
  const maxLag = Math.min(Math.floor(sampleRate / MIN_HZ), Math.floor(frame.length / 2))
  const minLag = Math.floor(sampleRate / MAX_HZ)
  const w = frame.length - maxLag
  if (maxLag <= minLag || w <= 0) return null
  const d = new Float32Array(maxLag + 1)
  for (let tau = 1; tau <= maxLag; tau++) {
    let s = 0
    for (let j = 0; j < w; j++) {
      const x = frame[j] - frame[j + tau]
      s += x * x
    }
    d[tau] = s
  }
  // Cumulative mean normalized difference.
  let run = 0
  const cmnd = new Float32Array(maxLag + 1)
  cmnd[0] = 1
  for (let tau = 1; tau <= maxLag; tau++) {
    run += d[tau]
    cmnd[tau] = run ? (d[tau] * tau) / run : 1
  }
  let tau = -1
  for (let t = minLag; t <= maxLag; t++) {
    if (cmnd[t] < threshold) {
      while (t + 1 <= maxLag && cmnd[t + 1] < cmnd[t]) t++
      tau = t
      break
    }
  }
  if (tau < 0) return null
  // Parabolic interpolation around the minimum.
  const a = cmnd[tau - 1] ?? cmnd[tau]
  const b = cmnd[tau]
  const c = cmnd[tau + 1] ?? cmnd[tau]
  const den = a - 2 * b + c
  const shift = den ? (a - c) / (2 * den) : 0
  const hz = sampleRate / (tau + (Math.abs(shift) < 1 ? shift : 0))
  return hz >= MIN_HZ && hz <= MAX_HZ ? hz : null
}

/** Frame-by-frame f0 track. Frames quieter than 10% of the loudest frame count as silence. */
export function trackPitch(samples: Float32Array, sampleRate: number, frameSec = 0.04, hopSec = 0.01): PitchTrack {
  const n = Math.round(frameSec * sampleRate)
  const hop = Math.round(hopSec * sampleRate)
  const frames: Float32Array[] = []
  const rms: number[] = []
  for (let i = 0; i + n <= samples.length; i += hop) {
    const f = samples.subarray(i, i + n)
    let s = 0
    for (let j = 0; j < n; j++) s += f[j] * f[j]
    frames.push(f)
    rms.push(Math.sqrt(s / n))
  }
  const gate = Math.max(...rms, 0) * 0.1
  const f0 = frames.map((f, i) => (rms[i] > gate && rms[i] > 1e-3 ? yinFrame(f, sampleRate) : null))
  return { f0: despike(f0), hop: hop / sampleRate }
}

/** Removes single-frame octave jumps and voiced runs shorter than 3 frames (noise). */
function despike(f0: (number | null)[]): (number | null)[] {
  const out = [...f0]
  for (let i = 1; i < out.length - 1; i++) {
    const [p, c, n] = [out[i - 1], out[i], out[i + 1]]
    if (p && c && n && Math.abs(12 * Math.log2(c / p)) > 7 && Math.abs(12 * Math.log2(c / n)) > 7) out[i] = (p + n) / 2
  }
  let start = -1
  for (let i = 0; i <= out.length; i++) {
    const v = i < out.length && out[i] !== null
    if (v && start < 0) start = i
    if (!v && start >= 0) {
      if (i - start < 3) for (let k = start; k < i; k++) out[k] = null
      start = -1
    }
  }
  return out
}

/** Contour in semitones relative to the speaker's median, trimmed to the voiced span, with gaps
 *  filled by linear interpolation and resampled to `points` values. null if almost nothing was voiced. */
export function contour(track: PitchTrack, points = 60): number[] | null {
  const voiced = track.f0.flatMap((v, i) => (v ? [[i, v] as const] : []))
  if (voiced.length < 5) return null
  const sorted = voiced.map(([, v]) => v).sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]
  const first = voiced[0][0]
  const last = voiced[voiced.length - 1][0]
  const st: number[] = []
  let k = 0
  for (let i = first; i <= last; i++) {
    while (k < voiced.length - 1 && voiced[k + 1][0] <= i) k++
    const [i0, v0] = voiced[k]
    const [i1, v1] = voiced[Math.min(k + 1, voiced.length - 1)]
    const v = i === i0 || i1 === i0 ? v0 : v0 + ((v1 - v0) * (i - i0)) / (i1 - i0)
    st.push(12 * Math.log2(v / median))
  }
  return resample(st, points)
}

export function resample(xs: number[], points: number): number[] {
  if (xs.length === 1) return Array(points).fill(xs[0])
  return Array.from({ length: points }, (_, i) => {
    const t = (i * (xs.length - 1)) / (points - 1)
    const lo = Math.floor(t)
    const hi = Math.min(lo + 1, xs.length - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (t - lo)
  })
}
