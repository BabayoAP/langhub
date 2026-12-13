import { useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { speechFor } from '../core/contrasts'
import { speak } from '../core/tts'
import type { TokenStr } from '../core/types'
import { MIXED, verbRounds, verbsFor, type VerbRound } from '../core/verbs'
import { CheckBar, Empty, PageTitle, Word } from '../ui/kit'
import { Focus } from '../ui/Shell'

const ROUNDS = 10

/** F22: practise verb endings. The pack works every form out by rule. */
export function Verbs() {
  const { pack } = useApp()
  const sys = pack.verbForms
  if (!sys) return <Empty>{pack.name} verbs don't change their endings, so there's nothing to drill here.</Empty>
  return (
    <div>
      <PageTitle sub="See a verb, pick the form asked for. The wrong choices are the mistakes learners really make, so each one teaches the rule.">Verb forms</PageTitle>
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        {sys.forms.map((f) => (
          <button key={f.id} className="card flex flex-col gap-2 p-4 text-left hover:border-sky-300" onClick={() => go(`/verbs/${f.id}`)}>
            <span className="text-lg font-black">{f.name}</span>
            <span lang={pack.locale} className="font-bold text-sky-700">{f.example}</span>
            <span className="text-sm font-semibold text-mute">{f.rule}</span>
            <span className="text-xs font-bold text-mute">{verbsFor(sys, f.id).length} verbs</span>
          </button>
        ))}
        <button className="card flex flex-col gap-2 p-4 text-left hover:border-sky-300" onClick={() => go(`/verbs/${MIXED}`)}>
          <span className="text-lg font-black">Mixed</span>
          <span className="text-sm font-semibold text-mute">All the forms at once, the way you'll meet them.</span>
        </button>
      </div>
    </div>
  )
}

export function VerbDrill({ formId }: { formId: string }) {
  const { pack, p, gainXp } = useApp()
  const { finish, stop } = useSession()
  const sys = pack.verbForms
  const known = !!sys && (formId === MIXED || sys.forms.some((f) => f.id === formId))
  const [round, setRound] = useState(0)
  const [rounds, setRounds] = useState<VerbRound[]>(() => (sys && known ? verbRounds(sys, formId, ROUNDS) : []))
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<VerbRound[]>([])
  const r = rounds[i]

  const play = (w: TokenStr) => sys && speak(speechFor(w, sys), pack.locale, p.settings.speechRate)
  const close = () => (stop(), go('/verbs'))
  if (!sys || !known) return <Focus progress={0} onClose={close}><Empty>No such verb form.</Empty></Focus>

  if (!r) {
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-8 text-center">
          <div className="text-7xl">🏃</div>
          <h1 className="text-3xl font-black">{score}/{rounds.length} right</h1>
          <p className="font-bold text-mute">+10 XP · {score >= 9 ? 'You have this form.' : score >= 7 ? 'Nearly there.' : 'Another round will make the rule stick.'}</p>
          {missed.length > 0 && (
            <div className="card mt-4 w-full p-4 text-left">
              <div className="mb-2 font-black">Look at these again</div>
              <div className="flex flex-col gap-3">
                {missed.map((m, k) => (
                  <div key={k}>
                    <div className="flex flex-wrap items-baseline gap-2 font-bold">
                      <Word t={m.verb.w} /> → <button onClick={() => play(m.answer)} className="text-sky-700">🔊 <Word t={m.answer} /></button>
                      <span className="text-sm text-mute">{m.form.name}</span>
                    </div>
                    <div className="text-sm font-semibold text-mute">{sys.explain(m.verb, m.form.id)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mt-6 flex gap-3">
            <button
              className="btn btn-sky min-w-36"
              onClick={() => {
                setRounds(verbRounds(sys, formId, ROUNDS))
                setRound(round + 1)
                setI(0)
                setScore(0)
                setMissed([])
              }}
            >
              Another round
            </button>
            <button className="btn btn-primary min-w-36" onClick={() => finish('/verbs')}>Continue</button>
          </div>
        </div>
      </Focus>
    )
  }

  const answer = r.options.indexOf(r.answer)
  const check = () => {
    const right = pick === answer
    if (right) setScore((s) => s + 1)
    else setMissed((m) => [...m, r])
    setState(right ? 'right' : 'wrong')
    play(r.answer)
  }
  const next = () => {
    if (i + 1 >= rounds.length) gainXp(10)
    setI(i + 1)
    setPick(null)
    setState('idle')
  }

  return (
    <Focus progress={i / rounds.length} onClose={close}>
      <div key={`${round}-${i}`} className="pop">
        <h2 className="mb-1 text-2xl font-black">{r.form.name}</h2>
        <p className="mb-6 text-sm font-semibold text-mute">Like {r.form.example}</p>
        <div className="mb-6 flex flex-col items-center gap-1">
          <button onClick={() => play(r.verb.w)} aria-label="Play the verb" className="flex items-baseline gap-2">
            <Word t={r.verb.w} readings className="text-4xl font-bold" />
            <span className="text-xl">🔊</span>
          </button>
          <span className="font-bold text-mute">{r.verb.m}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {r.options.map((o, k) => (
            <button
              key={o}
              disabled={state !== 'idle'}
              onClick={() => setPick(k)}
              className={`choice py-4 ${state !== 'idle' && k === answer ? 'good' : state === 'wrong' && k === pick ? 'bad' : pick === k ? 'sel' : ''}`}
            >
              <Word t={o} className="text-2xl font-bold" />
            </button>
          ))}
        </div>
        {state !== 'idle' && (
          <p className="pop mt-4 text-center text-sm font-bold text-mute">
            {sys.classNames[r.verb.cls] ?? r.verb.cls}: {sys.explain(r.verb, r.form.id)}
          </p>
        )}
      </div>
      <CheckBar
        state={state}
        canCheck={pick !== null}
        onCheck={check}
        onNext={next}
        correctText={<><Word t={r.answer} readings /> · {r.verb.m}</>}
      />
    </Focus>
  )
}
