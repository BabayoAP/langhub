import { audioKey } from './audioKey'

// Text-to-speech via the browser's Web Speech API (free; voice quality depends on the OS).

let voices: SpeechSynthesisVoice[] = []
const listeners = new Set<() => void>()

function refresh() {
  if (typeof speechSynthesis === 'undefined') return
  voices = speechSynthesis.getVoices()
  listeners.forEach((l) => l())
}

if (typeof speechSynthesis !== 'undefined') {
  refresh()
  speechSynthesis.addEventListener?.('voiceschanged', refresh)
}

export function onVoicesChanged(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function ttsSupported(): boolean {
  return typeof speechSynthesis !== 'undefined'
}

/** Best voice for a BCP-47 locale: exact match, then same language; prefers natural/online voices. */
export function voiceFor(locale: string): SpeechSynthesisVoice | undefined {
  const norm = (s: string) => s.toLowerCase().replace('_', '-')
  const want = norm(locale)
  const lang = want.split('-')[0]
  const score = (v: SpeechSynthesisVoice) => {
    const l = norm(v.lang)
    let s = l === want ? 3 : l.startsWith(lang) ? 1 : -99
    if (/natural|online|neural|google/i.test(v.name)) s += 1
    return s
  }
  return [...voices].filter((v) => score(v) > 0).sort((a, b) => score(b) - score(a))[0]
}

export function hasVoice(locale: string): boolean {
  return !!voiceFor(locale) || (locale.toLowerCase() !== 'zh-tw' && !!manifest?.[locale.toLowerCase().split(/[-_]/)[0]]?.size)
}

// Recorded audio (public/audio, made by scripts/gen-audio.mjs) is used when it exists for a string;
// anything else falls back to the browser voice.
let manifest: Record<string, Set<string>> | null = null
let manifestLoad: Promise<void> | null = null
let current: HTMLAudioElement | null = null

function loadManifest(): Promise<void> {
  if (!manifestLoad) {
    manifestLoad = fetch('./audio/manifest.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then((m: Record<string, string[]>) => {
        manifest = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, new Set(v)]))
      })
      .catch(() => {
        manifest = {}
      })
  }
  return manifestLoad
}
if (typeof fetch !== 'undefined' && typeof window !== 'undefined') void loadManifest()

/** Language id used for the audio folder, from a BCP-47 locale ("zh-CN" -> "zh"). */
const langId = (locale: string) => locale.toLowerCase().split(/[-_]/)[0]

/** True when pre-recorded audio exists for this text (only known once the manifest has loaded). */
export function hasRecording(text: string, locale: string): boolean {
  return !!manifest?.[langId(locale)]?.has(audioKey(text)) && locale.toLowerCase() !== 'zh-tw'
}

function speakSynth(text: string, locale: string, rate: number): void {
  if (!ttsSupported() || !text) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = locale
  const v = voiceFor(locale)
  if (v) u.voice = v
  u.rate = rate
  speechSynthesis.speak(u)
}

export function speak(text: string, locale: string, rate = 0.85): void {
  if (!text) return
  if (typeof Audio !== 'undefined' && hasRecording(text, locale)) {
    if (ttsSupported()) speechSynthesis.cancel()
    current?.pause()
    const a = new Audio(`./audio/${langId(locale)}/${audioKey(text)}.m4a`)
    a.playbackRate = Math.min(2, Math.max(0.5, rate / 0.85)) // files are rendered at the default 0.85 pace
    current = a
    a.play().catch(() => speakSynth(text, locale, rate))
    return
  }
  speakSynth(text, locale, rate)
}

/** URL of the pre-recorded clip for this text, or null (waits for the manifest). */
export async function recordingUrl(text: string, locale: string): Promise<string | null> {
  await loadManifest()
  return hasRecording(text, locale) ? `./audio/${langId(locale)}/${audioKey(text)}.m4a` : null
}
