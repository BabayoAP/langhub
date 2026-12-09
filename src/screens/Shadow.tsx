import { useEffect, useRef, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { shadowLines } from '../core/listening'
import { contourOf, pitchSupported } from '../core/pitchAudio'
import { recordingSupported, startRecording, type Recording } from '../core/recorder'
import { recordingUrl } from '../core/tts'
import { sentenceText } from '../core/tokens'
import { Empty, Sentence } from '../ui/kit'
import { Focus } from '../ui/Shell'


type Curves = { model: number[]; mine: number[] }
type Melody = { state: 'checking' } | { state: 'none'; why: string } | ({ state: 'done' } & Curves)

/** Your melody against the recorded voice's, both in semitones around each speaker's own middle. */
function PitchChart({ m }: { m: Curves }) {
  const W = 300
  const H = 110
  const all = [...m.model, ...m.mine]
  const top = Math.min(9, Math.max(3, ...all.map(Math.abs)))
  const pts = (xs: number[]) =>
    xs.map((v, i) => `${((i / (xs.length - 1)) * W).toFixed(1)},${(H / 2 - (Math.max(-top, Math.min(top, v)) / top) * (H / 2 - 6)).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-sm" role="img" aria-label="Pitch of the voice and of your recording">
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="currentColor" strokeOpacity="0.15" strokeDasharray="4 4" />
      <polyline points={pts(m.model)} fill="none" stroke="#0ea5e9" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
      <polyline points={pts(m.mine)} fill="none" stroke="#f97316" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Shadowing: hear a line, say it aloud (recorded), then compare your voice with the model.
 *  Recordings live only in memory for the current line. */
export function Shadow() {
  const { pack, lang, say, gainXp, textLocale } = useApp()
  const { finish, stop } = useSession()
  const [lines] = useState(() => shadowLines(pack, lang))
  const [i, setI] = useState(0)
  const [showText, setShowText] = useState(true)
  const [rec, setRec] = useState<Recording | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [again, setAgain] = useState(0)
  const [melody, setMelody] = useState<Melody | null>(null)
  const modelCurve = useRef<{ line: number; curve: Promise<number[] | null> } | null>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const canRecord = recordingSupported()
  const close = () => (rec?.cancel(), stop(), go('/'))

  // Free the recording when the line changes or the screen closes.
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])
  useEffect(() => () => rec?.cancel(), [rec])

  const line = lines[i]
  useEffect(() => {
    if (line) say(sentenceText(line.s, undefined, pack.spaced))
    // Play once per line (say is recreated on every render).
  }, [line])

  if (!lines.length)
    return (
      <Focus progress={0} onClose={close}>
        <Empty>Shadowing for {pack.name} comes with its grammar and stories.</Empty>
      </Focus>
    )

  if (!line)
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
          <div className="text-7xl">🎙️</div>
          <h1 className="text-3xl font-black">Shadowing done</h1>
          <p className="font-bold text-mute">{again ? `${again} to practise again next time.` : 'Every line felt close. Nice.'}</p>
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/')}>Continue</button>
        </div>
      </Focus>
    )

  const record = async () => {
    setErr(null)
    try {
      setRec(await startRecording())
    } catch {
      setErr("Couldn't use the microphone. Allow it in the browser's site settings, or just repeat out loud.")
    }
  }
  const stopRec = async () => {
    if (!rec) return
    const blob = await rec.stop()
    setRec(null)
    setUrl(URL.createObjectURL(blob))
    setTimeout(() => audio.current?.play().catch(() => {}), 50)
    void checkMelody(blob)
  }
  const checkMelody = async (blob: Blob) => {
    if (!pitchSupported()) return setMelody(null)
    setMelody({ state: 'checking' })
    try {
      if (modelCurve.current?.line !== i) {
        const curve = recordingUrl(sentenceText(line.s, undefined, pack.spaced), pack.locale).then((u) => (u ? contourOf(u) : null))
        modelCurve.current = { line: i, curve }
      }
      const [model, mine] = await Promise.all([modelCurve.current.curve, contourOf(blob)])
      if (!model) return setMelody({ state: 'none', why: 'No recorded voice for this line, so there is no melody to compare.' })
      if (!mine) return setMelody({ state: 'none', why: "Couldn't hear a clear voice. Try again a little closer to the mic." })
      setMelody({ state: 'done', model, mine })
    } catch {
      setMelody({ state: 'none', why: "This browser couldn't read the recording, so there is no melody check." })
    }
  }
  const next = (ok: boolean) => {
    gainXp(2)
    if (!ok) setAgain((n) => n + 1)
    setUrl(null)
    setMelody(null)
    setI((n) => n + 1)
  }
  const done = canRecord ? !!url : true

  return (
    <Focus progress={i / lines.length} onClose={close}>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black">Say it after the voice</h1>
          <p className="font-bold text-mute">Listen, then copy the rhythm and melody, not just the words.</p>
        </div>

        <div className="card flex flex-col items-center gap-4 p-6 text-center">
          <button className="btn btn-sky" onClick={() => say(sentenceText(line.s, undefined, pack.spaced))}>🔊 Hear it</button>
          {showText ? (
            <div className="text-3xl" lang={textLocale}>
              <Sentence s={line.s} />
            </div>
          ) : (
            <div className="py-4 text-sm font-bold text-mute">Text hidden: shadow by ear.</div>
          )}
          {showText && <div className="font-bold text-mute">{line.en}</div>}
          <button className="text-sm font-extrabold text-sky-600" onClick={() => setShowText((v) => !v)}>
            {showText ? 'Hide text' : 'Show text'}
          </button>
        </div>

        {canRecord ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {rec ? (
              <button className="btn btn-danger min-w-48 animate-pulse" onClick={stopRec}>■ Stop</button>
            ) : (
              <button className="btn btn-primary min-w-48" onClick={record}>🎙️ {url ? 'Record again' : 'Record yourself'}</button>
            )}
            {url && (
              <>
                <button className="btn btn-ghost" onClick={() => audio.current?.play()}>▶ Mine</button>
                <button className="btn btn-ghost" onClick={() => say(sentenceText(line.s, undefined, pack.spaced))}>▶ Model</button>
                <audio ref={audio} src={url} />
              </>
            )}
          </div>
        ) : (
          <p className="text-center font-bold text-mute">This browser can't record. Repeat the line out loud along with the voice.</p>
        )}
        {url && melody && (
          <div className="card flex flex-col items-center gap-2 p-4 text-center">
            {melody.state === 'checking' && <div className="font-bold text-mute">Checking your melody…</div>}
            {melody.state === 'none' && <div className="text-sm font-bold text-mute">{melody.why}</div>}
            {melody.state === 'done' && (
              <>
                <div className="font-extrabold">Your melody vs. the voice</div>
                <PitchChart m={melody} />
                <div className="flex gap-4 text-xs font-bold text-mute">
                  <span><span className="text-sky-500">━</span> Voice</span>
                  <span><span className="text-orange-500">━</span> You</span>
                </div>
                <p className="max-w-sm text-xs font-bold text-mute">
                  The rise and fall of your pitch (tones and intonation), stretched to the same length and centred
                  on each voice's middle, so speed and how high your voice is don't matter. Look for the same shape.
                </p>
              </>
            )}
          </div>
        )}
        {err && <p className="text-center font-bold text-rose-600">{err}</p>}

        {done && (
          <div className="pop flex flex-col items-center gap-2">
            <div className="font-extrabold">How close did it sound?</div>
            <div className="flex gap-3">
              <button className="btn btn-ghost" onClick={() => next(false)}>Not yet</button>
              <button className="btn btn-primary" onClick={() => next(true)}>Close enough</button>
            </div>
          </div>
        )}
      </div>
    </Focus>
  )
}
