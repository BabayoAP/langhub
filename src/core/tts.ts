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
  return !!voiceFor(locale)
}

export function speak(text: string, locale: string, rate = 0.85): void {
  if (!ttsSupported() || !text) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = locale
  const v = voiceFor(locale)
  if (v) u.voice = v
  u.rate = rate
  speechSynthesis.speak(u)
}
