import { useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { buildRounds, shiftRounds } from '../core/blocks'
import { shiftSlip } from '../core/slips'
import { AudioButton, Empty, ReportButton, Word } from '../ui/kit'
import { ComesBack } from '../ui/DrillEnd'
import { Focus } from '../ui/Shell'

function Done({ icon, title, score, total, back, comesBack }: { icon: string; title: string; score: number; total: number; back: string; comesBack?: boolean }) {
  const { finish, stop } = useSession()
  return (
    <Focus progress={1} onClose={() => (stop(), go(back))}>
      <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
        <div className="text-7xl">{icon}</div>
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="font-bold text-mute">{score}/{total} right · +10 XP</p>
        {comesBack && score < total && <ComesBack />}
        <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish(back)}>Continue</button>
      </div>
    </Focus>
  )
}

/** Build a written block (Hangul syllable) from its parts. */
export function Blocks() {
  const { pack, gainXp, say, textLocale } = useApp()
  const { stop } = useSession()
  const b = pack.builder
  const [rounds] = useState(() => (b ? buildRounds(b, 10) : []))
  const [i, setI] = useState(0)
  const [pick, setPick] = useState({ initial: '', vowel: '', final: '' })
  const [checked, setChecked] = useState<null | boolean>(null)
  const [score, setScore] = useState(0)
  if (!b) return <Empty>No syllable builder for {pack.name}.</Empty>
  const r = rounds[i]
  if (!r) return <Done icon="🧱" title="Blocks built" score={score} total={rounds.length} back="/" />

  const built = pick.initial && pick.vowel ? b.compose(pick.initial, pick.vowel, pick.final) : ''
  const check = () => {
    const ok = built === r.text
    setChecked(ok)
    if (ok) setScore((s) => s + 1)
    say(r.text)
  }
  const next = () => {
    if (i + 1 >= rounds.length) gainXp(10)
    setI(i + 1)
    setPick({ initial: '', vowel: '', final: '' })
    setChecked(null)
  }
  const row = (label: string, key: 'initial' | 'vowel' | 'final', opts: string[]) => (
    <div className="mb-3">
      <div className="mb-1 text-xs font-extrabold uppercase tracking-widest text-mute">{label}</div>
      <div className="flex flex-wrap gap-2">
        {opts.map((o) => (
          <button
            key={o || 'none'} disabled={checked !== null} onClick={() => setPick((p) => ({ ...p, [key]: o }))}
            className={`choice min-w-14 text-2xl ${pick[key] === o && (key === 'final' || o) ? 'sel' : ''}`} lang={pack.locale}
          >
            {o || <span className="text-sm">none</span>}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <Focus progress={i / rounds.length} onClose={() => (stop(), go('/'))}>
      <div key={i} className="pop">
        <h2 className="mb-2 text-2xl font-black">Build the syllable</h2>
        <div className="mb-4 flex items-center gap-3 text-lg font-bold text-mute">
          <span>sounds like <span className="font-black text-brand-700">{r.reading}</span>{r.m && <> · {r.m}</>}</span>
        </div>
        <div className="card mb-5 flex h-36 items-center justify-center">
          <span lang={textLocale} className={`text-8xl font-bold ${checked === false ? 'text-rose-500' : checked ? 'text-brand-600' : ''}`}>{built || '？'}</span>
        </div>
        {row('1 · Consonant', 'initial', r.options.initial)}
        {row('2 · Vowel', 'vowel', r.options.vowel)}
        {row('3 · Final consonant (batchim)', 'final', r.options.final)}
        {checked !== null && (
          <div className="mb-2 flex items-center gap-3 font-extrabold">
            <AudioButton size="sm" text={r.text} />
            {checked ? <span className="text-brand-600">✓ {r.text}</span> : <span className="text-rose-500">Not quite: {r.text} = {r.answer.initial} + {r.answer.vowel}{r.answer.final && ` + ${r.answer.final}`}</span>}
          </div>
        )}
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t-2 border-line bg-surface">
        <div className="mx-auto max-w-3xl px-4 py-4">
          {checked === null ? (
            <button className="btn btn-primary w-full" disabled={!built} onClick={check}>Check</button>
          ) : (
            <button className="btn btn-primary w-full" onClick={next}>Continue</button>
          )}
        </div>
      </div>
    </Focus>
  )
}

/** "How is it said?" for linking, nasalization and tensing. */
export function Shifts() {
  const { pack, gainXp, say, missed } = useApp()
  const { stop } = useSession()
  const [rounds] = useState(() => (pack.soundShifts ? shiftRounds(pack.soundShifts, 8) : []))
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  if (!pack.soundShifts) return <Empty>No sound-change drills for {pack.name}.</Empty>
  const r = rounds[i]
  if (!r) return <Done icon="🔊" title="Sounds sorted" score={score} total={rounds.length} back="/" comesBack />

  const choose = (k: number) => {
    if (pick !== null) return
    setPick(k)
    if (k === r.answer) setScore((s) => s + 1)
    else missed(shiftSlip(r.item.written))
  }
  const next = () => {
    if (i + 1 >= rounds.length) gainXp(10)
    setI(i + 1)
    setPick(null)
  }
  const spoken = r.item.written.replace(/\[.*?\]/g, '')

  return (
    <Focus progress={i / rounds.length} onClose={() => (stop(), go('/'))}>
      <div key={i} className="pop">
        <h2 className="mb-6 text-2xl font-black">How is it said?</h2>
        <div className="mb-6 flex items-center justify-center gap-3">
          <Word t={r.item.written} readings={false} className="text-6xl font-bold" />
          <button className="btn btn-ghost px-3" onClick={() => say(r.item.said)} aria-label="Hear it">🔊</button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {r.options.map((o, k) => (
            <button
              key={o} onClick={() => choose(k)} lang={pack.locale}
              className={`choice text-3xl ${pick === null ? '' : k === r.answer ? 'good' : k === pick ? 'bad' : ''}`}
            >
              {o}
            </button>
          ))}
        </div>
        {pick !== null && (
          <div className="pop card mt-5 p-4">
            <div className={`font-extrabold ${pick === r.answer ? 'text-brand-600' : 'text-rose-500'}`}>
              {pick === r.answer ? '✓ Right' : `Not quite: it is said ${r.item.said} (${r.item.reading})`}
            </div>
            <div className="mt-1 font-semibold text-mute">{r.item.rule}</div>
            <div className="mt-2 flex items-center gap-2">
              <AudioButton size="sm" text={spoken} />
              <ReportButton text={r.item.written} where="Sound change" />
            </div>
          </div>
        )}
      </div>
      {pick !== null && (
        <div className="fixed inset-x-0 bottom-0 border-t-2 border-line bg-surface">
          <div className="mx-auto max-w-3xl px-4 py-4">
            <button className="btn btn-primary w-full" onClick={next}>Continue</button>
          </div>
        </div>
      )}
    </Focus>
  )
}
