import { useEffect, useRef, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { checkTyped, kindsFor, NUMBER_KINDS, numberRounds, spoken, typingHint, type NumberItem, type NumberKind, type NumberMode } from '../core/numbers'
import { numberSlip } from '../core/slips'
import { AudioButton, CheckBar, Empty, PageTitle, VoiceNotice, Word } from '../ui/kit'
import { ComesBack } from '../ui/DrillEnd'
import { Focus } from '../ui/Shell'

const isKind = (k: string | undefined): k is NumberKind => NUMBER_KINDS.some((x) => x.kind === k)

/** F17: numbers, prices, times and dates, heard and read. */
export function Numbers() {
  const { pack } = useApp()
  const sys = pack.numbers
  if (!sys) return <Empty>Number practice for {pack.name} isn't ready yet.</Empty>
  return (
    <div>
      <PageTitle sub="Prices, times, dates and big numbers go by fast. Catch them by ear, then say them yourself.">Numbers</PageTitle>
      <VoiceNotice />
      <div className="my-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {kindsFor(sys).map((k) => (
          <div key={k.kind} className="card flex flex-col gap-3 p-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{k.icon}</span>
              <span>
                <span className="block font-black">{k.title}</span>
                <span className="block text-sm font-bold text-mute">{k.sub}</span>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button className="btn btn-sky py-3 text-sm" onClick={() => go(`/numbers/${k.kind}/listen`)}>🎧 Hear it</button>
              <button className="btn btn-primary py-3 text-sm" onClick={() => go(`/numbers/${k.kind}/read`)}>🗣️ Say it</button>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-amber-50 p-4 font-semibold text-amber-900">
        <div className="mb-1 font-black">💡 Watch for</div>
        <ul className="list-disc space-y-1 pl-5" lang={pack.locale}>
          {sys.tips.map((t) => <li key={t}>{t}</li>)}
        </ul>
        {sys.counterTips && (
          <>
            <div className="mb-1 mt-3 font-black">🍎 Counting things</div>
            <ul className="list-disc space-y-1 pl-5" lang={pack.locale}>
              {sys.counterTips.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

/** The figure with its reading over each part. */
function Said({ item, className = '' }: { item: NumberItem; className?: string }) {
  return <Word t={item.reading.t} readings className={className} />
}

export function NumberDrill({ kind, mode }: { kind: string; mode: string }) {
  const { pack, say, gainXp, missed } = useApp()
  const { finish, stop } = useSession()
  const sys = pack.numbers
  const ok = !!sys && isKind(kind) && kindsFor(sys).some((k) => k.kind === kind) && (mode === 'listen' || mode === 'read')
  const [rounds] = useState(() => (ok ? numberRounds(sys!, kind as NumberKind, 10) : []))
  const [i, setI] = useState(0)
  const [typed, setTyped] = useState('')
  const [pick, setPick] = useState<number | null>(null)
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const r = rounds[i]
  const listen = (mode as NumberMode) === 'listen'

  // Listening rounds play as soon as they appear (once: `say` changes identity on unrelated updates).
  const sayRef = useRef(say)
  useEffect(() => {
    sayRef.current = say
  })
  useEffect(() => {
    if (r && listen) sayRef.current(spoken(r.item.reading))
  }, [r, listen])

  const close = () => (stop(), go('/numbers'))
  if (!ok) return <Focus progress={0} onClose={close}><Empty>No such number drill.</Empty></Focus>
  const meta = NUMBER_KINDS.find((k) => k.kind === kind)!

  if (!r)
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
          <div className="text-7xl">{meta.icon}</div>
          <h1 className="text-3xl font-black">{score}/{rounds.length} right</h1>
          <p className="font-bold text-mute">+10 XP · {score >= 8 ? 'Numbers are no match for you.' : 'Numbers take practice. Try another round.'}</p>
          {score < rounds.length && <ComesBack />}
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/numbers')}>Continue</button>
        </div>
      </Focus>
    )

  const check = () => {
    const right = listen ? checkTyped(r.item, typed) : pick === r.answer
    if (right) setScore((s) => s + 1)
    else missed(numberSlip(sys!, mode as NumberMode, r.item))
    setState(right ? 'right' : 'wrong')
    if (!listen) say(spoken(r.item.reading))
  }
  const next = () => {
    if (i + 1 >= rounds.length) gainXp(10)
    setI(i + 1)
    setTyped('')
    setPick(null)
    setState('idle')
  }

  return (
    <Focus progress={i / rounds.length} onClose={close}>
      <div key={i} className="pop">
        <h2 className="mb-6 text-2xl font-black">{listen ? 'What do you hear?' : 'How is it said?'}</h2>
        {listen ? (
          <>
            <div className="mb-6 flex flex-col items-center gap-3">
              <AudioButton size="lg" text={spoken(r.item.reading)} />
              <button className="text-sm font-extrabold text-sky-600" onClick={() => say(spoken(r.item.reading))}>Play again</button>
            </div>
            <input
              autoFocus
              inputMode={kind === 'price' && sys!.currency.decimals ? 'decimal' : kind === 'time' || kind === 'date' ? 'text' : 'numeric'}
              value={typed}
              disabled={state !== 'idle'}
              onChange={(e) => setTyped(e.target.value)}
              className="w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-center text-3xl font-black outline-none focus:border-sky-300"
              placeholder={kind === 'time' ? '7:30' : kind === 'date' ? '5/12' : kind === 'counter' ? 'How many?' : 'Digits'}
              autoComplete="off"
              aria-label="Your answer"
            />
            <p className="mt-2 text-sm font-semibold text-mute">{typingHint(kind as NumberKind, sys!)}</p>
            {state !== 'idle' && (
              <div className="pop card mt-5 p-4 text-center">
                <div className="text-2xl font-black">{r.item.figure}</div>
                <Said item={r.item} className="text-3xl font-bold" />
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mb-6 text-center text-5xl font-black tracking-tight">{r.item.figure}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              {r.options.map((o, k) => {
                const cls = state !== 'idle' && k === r.answer ? 'good' : state === 'wrong' && k === pick ? 'bad' : pick === k ? 'sel' : ''
                return (
                  <button key={k} disabled={state !== 'idle'} onClick={() => setPick(k)} className={`choice text-xl ${cls}`} lang={pack.locale}>
                    {o.reading.say ?? <Word t={o.reading.t} />}
                  </button>
                )
              })}
            </div>
            {state !== 'idle' && (
              <div className="pop card mt-5 flex items-center justify-center gap-3 p-4">
                <Said item={r.item} className="text-3xl font-bold" />
                <AudioButton size="sm" text={spoken(r.item.reading)} />
              </div>
            )}
          </>
        )}
      </div>
      <CheckBar
        state={state}
        canCheck={listen ? typed.trim() !== '' : pick !== null}
        onCheck={check}
        onNext={next}
        correctText={listen ? r.item.figure : spoken(r.item.reading)}
      />
    </Focus>
  )
}
