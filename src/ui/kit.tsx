import { useEffect, useState, type ReactNode } from 'react'
import { useApp } from '../app/store'
import { ACCENT_NAMES, accentKey, accentPattern } from '../core/accent'
import { addReport } from '../core/report'
import { parseSentence, parseToken, type Token } from '../core/tokens'
import { hasVoice, onVoicesChanged, ttsSupported } from '../core/tts'

/** One token with optional ruby reading, in the user's script variant. */
export function Word({ t, className = '', readings }: { t: Token | string; className?: string; readings?: boolean }) {
  const { p, show, textLocale } = useApp()
  const tok = typeof t === 'string' ? parseToken(t) : t
  const showRt = readings ?? p.settings.showReadings
  const text = show(tok)
  const hasRuby = tok.segments.some((s) => s.ruby)
  if (!hasRuby) return <span lang={textLocale} className={className}>{text}</span>
  // Variant text may differ from the base segments; then ruby covers the whole token.
  const hide = showRt ? '' : 'hide-rt'
  if (text === tok.text && tok.segments.length > 1)
    return (
      <span lang={textLocale} className={`${className} ${hide}`}>
        {tok.segments.map((g, i) =>
          g.ruby ? (
            <ruby key={i}>
              {g.base}
              <rt>{g.ruby}</rt>
            </ruby>
          ) : (
            <span key={i}>{g.base}</span>
          ),
        )}
      </span>
    )
  return (
    <ruby lang={textLocale} className={`${className} ${hide}`}>
      {text}
      <rt>{tok.reading}</rt>
    </ruby>
  )
}

/** A sentence; tokens are tappable when onTap is given. `mark` highlights the token at that index. */
export function Sentence({ s, onTap, active, mark, className = '' }: { s: string; onTap?: (t: Token, i: number) => void; active?: string; mark?: number; className?: string }) {
  const { pack } = useApp()
  const toks = parseSentence(s)
  const word = (t: Token, i: number) =>
    t.punct || !onTap ? (
      <Word key={i} t={t} className={t.punct ? '' : i === mark ? 'mx-[1px] rounded-lg bg-brand-200 px-1' : 'mx-[1px]'} />
    ) : (
      <button
        key={i}
        onClick={() => onTap(t, i)}
        className={`mx-[1px] rounded-lg px-0.5 transition-colors hover:bg-sky-100 ${active === t.raw ? 'bg-sky-200' : ''}`}
      >
        <Word t={t} />
      </button>
    )
  // Keep punctuation on the same line as the word before it.
  const groups: number[][] = []
  toks.forEach((t, i) => (t.punct && groups.length ? groups[groups.length - 1].push(i) : groups.push([i])))
  return (
    <span className={`leading-[2.4] ${className}`}>
      {groups.map((g, n) => {
        const el = g.length === 1 ? word(toks[g[0]], g[0]) : (
          <span key={'g' + g[0]} className="whitespace-nowrap">{g.map((i) => word(toks[i], i))}</span>
        )
        // Spaced scripts (Korean) need a real space between words, so text wraps and copies correctly.
        return pack.spaced && n ? [' ', el] : el
      })}
    </span>
  )
}

export function AudioButton({ text, size = 'md', label }: { text: string; size?: 'sm' | 'md' | 'lg'; label?: string }) {
  const { say } = useApp()
  const sz = size === 'lg' ? 'h-20 w-20 text-3xl' : size === 'sm' ? 'h-8 w-8 text-sm' : 'h-11 w-11 text-lg'
  return (
    <button
      aria-label={label ?? 'Play audio'}
      onClick={(e) => {
        e.stopPropagation()
        say(text)
      }}
      className={`${sz} inline-flex shrink-0 items-center justify-center rounded-2xl border-b-4 border-sky-700 bg-sky-500 text-white transition-transform hover:bg-sky-400 active:translate-y-0.5 active:border-b-2`}
    >
      🔊
    </button>
  )
}

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`h-4 w-full overflow-hidden rounded-full bg-gray-200 ${className}`}>
      <div
        className="h-full rounded-full bg-brand-500 transition-all duration-500"
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, boxShadow: 'inset 0 -4px 0 rgba(0,0,0,.08)' }}
      />
    </div>
  )
}

export function Ring({ value, size = 120, stroke = 12, children, color = '#10b981' }: { value: number; size?: number; stroke?: number; children?: ReactNode; color?: string }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(1, value))
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} style={{ stroke: 'var(--color-line)' }} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

/** Bottom feedback bar used by every exercise. */
export function CheckBar({
  state, onCheck, onNext, canCheck, correctText, hint, wrongNote,
}: {
  state: 'idle' | 'right' | 'wrong'
  onCheck: () => void
  onNext: () => void
  canCheck: boolean
  correctText?: ReactNode
  hint?: ReactNode
  /** Extra explanation shown with a wrong answer. */
  wrongNote?: ReactNode
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return
      if (state === 'idle' && canCheck) onCheck()
      else if (state !== 'idle') onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state, canCheck, onCheck, onNext])
  const bg = state === 'right' ? 'bg-brand-100' : state === 'wrong' ? 'bg-rose-100' : 'bg-surface'
  return (
    <div className={`fixed inset-x-0 bottom-0 z-20 border-t-2 border-line ${bg} transition-colors`}>
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-h-[2.5rem]">
          {state === 'right' && <div className="pop text-xl font-black text-brand-700">✓ Nice!{hint && <div className="text-sm font-bold text-brand-700/80">{hint}</div>}</div>}
          {state === 'wrong' && (
            <div className="pop text-rose-600">
              <div className="text-xl font-black">Not quite</div>
              {correctText && <div className="font-bold">Answer: {correctText}</div>}
              {wrongNote && <div className="text-sm font-bold text-rose-500">{wrongNote}</div>}
            </div>
          )}
        </div>
        {state === 'idle' ? (
          <button className="btn btn-primary sm:min-w-40" disabled={!canCheck} onClick={onCheck}>Check</button>
        ) : (
          <button className={`btn sm:min-w-40 ${state === 'right' ? 'btn-primary' : 'btn-danger'}`} onClick={onNext}>Continue</button>
        )}
      </div>
    </div>
  )
}

export function VoiceNotice() {
  const { pack } = useApp()
  const [, force] = useState(0)
  useEffect(() => onVoicesChanged(() => force((n) => n + 1)), [])
  if (!ttsSupported())
    return <Notice>Your browser has no text-to-speech, so audio exercises are silent.</Notice>
  if (!hasVoice(pack.locale))
    return (
      <Notice>
        No {pack.name} voice found on this device yet. Audio may be missing or read in the wrong accent. On Windows, add one under
        Settings → Time &amp; language → Speech → Add voices.
      </Notice>
    )
  return null
}

export function Notice({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800">{children}</div>
}

export function PageTitle({ children, sub, back }: { children: ReactNode; sub?: ReactNode; back?: string }) {
  return (
    <div className="mb-5">
      {back && (
        <a href={'#' + back} className="mb-2 inline-block text-sm font-extrabold uppercase tracking-wide text-mute hover:text-ink">
          ← Back
        </a>
      )}
      <h1 className="text-3xl font-black">{children}</h1>
      {sub && <p className="mt-1 max-w-3xl font-semibold text-mute">{sub}</p>}
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="card p-8 text-center font-bold text-mute">{children}</div>
}

/** Small flag that lets the learner note a mistake in a sentence, word or reading (F16). */
export function ReportButton({ text, where, className = '' }: { text: string; where: string; className?: string }) {
  const { updateLang } = useApp()
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const [note, setNote] = useState('')
  if (done) return <span className={`px-2 text-xs font-extrabold text-brand-600 ${className}`}>✓ Flagged</span>
  if (!open)
    return (
      <button onClick={() => setOpen(true)} title="Report a mistake" aria-label="Report a mistake" className={`h-8 rounded-xl px-2 text-xs font-extrabold text-mute hover:bg-surface ${className}`}>
        🚩
      </button>
    )
  const save = () => {
    updateLang((l) => addReport(l, text, where, note))
    setOpen(false)
    setDone(true)
  }
  return (
    <span className="flex items-center gap-1">
      <input
        autoFocus value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()}
        placeholder="What looks wrong?" className="w-44 rounded-xl border-2 border-line bg-surface px-2 py-1 text-sm font-semibold outline-none focus:border-sky-300"
      />
      <button onClick={save} className="rounded-xl bg-brand-500 px-2 py-1 text-xs font-extrabold text-white">Flag</button>
      <button onClick={() => setOpen(false)} className="text-sm font-black text-gray-400" aria-label="Cancel">✕</button>
    </span>
  )
}

/**
 * A word's reading with pitch-accent marks: a line over high morae and a hook where the
 * pitch drops. Falls back to the plain reading when the pack has no accent for the word
 * or the learner turned the marks off.
 */
export function AccentReading({ text, reading, className = '', label = true }: { text: string; reading: string; className?: string; label?: boolean }) {
  const { pack, p } = useApp()
  const nums = p.settings.showAccent ? pack.accents?.[accentKey(text, reading)] : undefined
  if (!nums?.length) return <span className={className}>{reading}</span>
  const a = accentPattern(reading, nums[0])
  const name = ACCENT_NAMES[a.kind]
  const tip = `Pitch accent [${nums.join(', ')}] ${name.ja}: ${name.en}`
  return (
    <span className={`inline-flex flex-col items-center ${className}`}>
      <span lang={pack.locale} className="inline-flex" title={tip} aria-label={`${reading}, ${tip}`}>
        {a.morae.map((m, i) => (
          <span
            key={i}
            className={`pt-0.5 ${a.high[i] ? 'border-t-2 border-current' : 'border-t-2 border-transparent'} ${i === a.drop ? 'border-r-2 border-r-current' : ''}`}
          >
            {m}
          </span>
        ))}
        {/* particle placeholder: shows whether が/は after the word is high or low */}
        <span className={`pt-0.5 pl-0.5 font-bold opacity-35 border-t-2 ${a.particleHigh ? 'border-current' : 'border-transparent'}`}>
          が
        </span>
      </span>
      {label && (
        <span className="text-[0.45em] font-bold uppercase tracking-wide text-mute">
          {name.ja} {a.kind}
          {nums.length > 1 && ` · also [${nums.slice(1).join(', ')}]`}
        </span>
      )}
    </span>
  )
}
