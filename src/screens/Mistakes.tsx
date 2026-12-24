import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { checkTyped } from '../core/numbers'
import { dayKey, daysBetween } from '../core/progress'
import { addSlip, dropSlip, dueSlips, passSlip, questionFor, SLIP_ROUND, SLIP_STEPS, slipLabel, waitingSlips, type FixLabel, type FixQuestion } from '../core/slips'
import { Contour } from '../ui/Contour'
import { AudioButton, CheckBar, Empty, PageTitle, Word } from '../ui/kit'
import { Focus } from '../ui/Shell'

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

function dueText(due: string, today: string): string {
  const d = daysBetween(today, due)
  return d <= 0 ? 'Today' : d === 1 ? 'Tomorrow' : `In ${d} days`
}

/** F26: practice answers you missed, and when each comes back. */
export function Mistakes() {
  const { pack, lang, updateLang, show, textLocale } = useApp()
  const today = dayKey()
  const waiting = useMemo(() => waitingSlips(pack, lang), [pack, lang])
  const rows = useMemo(() => waiting.map((x) => ({ ...x, q: questionFor(pack, x.key)! })), [pack, waiting])
  const due = waiting.filter((x) => x.slip.due <= today).length
  return (
    <div>
      <PageTitle sub="Answers you miss in Practice come back here after a day, then 3, 7 and 16 days. Get one right each time and it's fixed; miss it again and it starts over.">
        Mistakes
      </PageTitle>
      <section className="card my-4 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-xl font-black">{due ? `${plural(due, 'mistake')} to fix today` : waiting.length ? 'Nothing to fix today' : 'No mistakes waiting'}</div>
          <p className="text-sm font-semibold text-mute">
            {waiting.length} waiting · {lang.slipsFixed} fixed so far
          </p>
        </div>
        {due > 0 ? (
          <button className="btn btn-primary" onClick={() => go('/mistakes/review')}>Fix {Math.min(due, SLIP_ROUND)} now</button>
        ) : (
          waiting.length > 0 && <button className="btn btn-ghost" onClick={() => go('/mistakes/early')}>Practise early</button>
        )}
      </section>
      {rows.length ? (
        <ul className="grid gap-3 lg:grid-cols-2">
          {rows.map(({ key, slip, q }) => {
            const label = slipLabel(q)
            return (
              <li key={key} className="card flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <span className="text-xl font-bold">{label.word ? <span lang={textLocale}>{show(label.word)}</span> : <span lang={pack.locale}>{label.text}</span>}</span>
                    {label.sub && <span className="text-sm font-bold text-mute">{label.sub}</span>}
                  </div>
                  <div className="text-xs font-bold text-mute">
                    {q.drill}{q.drill === 'Verb forms' && ` · ${q.title}`} · missed {slip.misses === 1 ? 'once' : `${slip.misses} times`}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className={`text-sm font-extrabold ${slip.due <= today ? 'text-rose-500' : 'text-mute'}`}>{dueText(slip.due, today)}</div>
                  <Dots step={slip.step} />
                </div>
                <button
                  onClick={() => updateLang((l) => dropSlip(l, key))}
                  className="h-8 shrink-0 rounded-xl px-2 text-lg font-black text-gray-400 hover:text-ink" aria-label="Remove this mistake" title="Remove: I know this now"
                >
                  ✕
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <Empty>
          Miss something in {practiceNames(pack)} and it shows up here, to try again the next day.
        </Empty>
      )}
      <p className="mt-4 text-sm font-semibold text-mute">
        Flashcards, grammar and characters aren't listed: they already come back on their own schedules.
      </p>
    </div>
  )
}

function practiceNames(pack: ReturnType<typeof useApp>['pack']): string {
  const names = [pack.numbers && 'Numbers', pack.verbForms && 'Verb forms', pack.tones && 'Tones', pack.contrasts && 'Hear the difference', pack.soundShifts && 'Sound changes'].filter(Boolean) as string[]
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : (names[0] ?? 'Practice')
}

/** How far along a mistake is: one dot per time it has to be right. */
function Dots({ step }: { step: number }) {
  return (
    <div className="mt-1 flex justify-end gap-1" role="img" aria-label={`Right ${step} of ${SLIP_STEPS.length} times`}>
      {SLIP_STEPS.map((d, k) => <span key={d} className={`h-2 w-2 rounded-full ${k < step ? 'bg-brand-500' : 'bg-gray-200'}`} />)}
    </div>
  )
}

/** One round over the mistakes due today (or, early, the ones coming up next). */
export function MistakeReview({ early = false }: { early?: boolean }) {
  const { pack, lang, updateLang, gainXp, say } = useApp()
  const { finish, stop } = useSession()
  const [first] = useState<FixQuestion[]>(() => {
    const keys = early ? waitingSlips(pack, lang).map((x) => x.key) : dueSlips(pack, lang)
    return keys.slice(0, SLIP_ROUND).map((k) => questionFor(pack, k)!)
  })
  // A miss is asked once more at the end of the round.
  const [queue, setQueue] = useState(first)
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [typed, setTyped] = useState('')
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const [missed, setMissed] = useState<FixQuestion[]>([])
  const [fixed, setFixed] = useState(0)
  const q = queue[i]

  // Audio questions play once when they appear (ref: `say` changes identity on unrelated updates).
  const sayRef = useRef(say)
  useEffect(() => {
    sayRef.current = say
  })
  useEffect(() => {
    if (q?.listen) sayRef.current(q.listen)
  }, [q])

  const close = () => (stop(), go('/mistakes'))
  if (!first.length)
    return (
      <Focus progress={0} onClose={close}>
        <Empty>Nothing to fix right now.</Empty>
        <button className="btn btn-primary mx-auto mt-6 flex" onClick={() => finish('/mistakes')}>Continue</button>
      </Focus>
    )

  const xp = Math.max(5, first.length)
  if (!q) {
    const right = first.length - missed.length
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-8 text-center">
          <div className="text-7xl">🩹</div>
          <h1 className="text-3xl font-black">{right}/{first.length} right this time</h1>
          <p className="font-bold text-mute">
            +{xp} XP{fixed > 0 && ` · ${plural(fixed, 'mistake')} fixed for good`}
            {missed.length > 0 && ` · ${missed.length === 1 ? 'The one you missed comes' : `The ${missed.length} you missed come`} back tomorrow`}
          </p>
          {missed.length > 0 && (
            <div className="card mt-4 flex w-full flex-col gap-3 p-4 text-left">
              <div className="font-black">Look at these again</div>
              {missed.map((m) => (
                <div key={m.key} className="flex items-start gap-3">
                  <AudioButton size="sm" text={m.speak} />
                  <div className="min-w-0">
                    <Reveal q={m} />
                    {m.why && !m.listen && <div className="text-sm font-semibold text-mute">{m.why}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/mistakes')}>Continue</button>
        </div>
      </Focus>
    )
  }

  const again = i >= first.length
  const check = () => {
    const right = q.typed ? checkTyped(q.typed.item, typed) : pick === q.answer
    // The second try at the end of a round is practice: the first answer already set the schedule.
    if (!again) {
      if (right) {
        updateLang((l) => passSlip(l, q.key))
        const s = lang.slips[q.key]
        if (s && s.step === SLIP_STEPS.length - 1 && s.due <= dayKey()) setFixed((n) => n + 1)
      } else {
        updateLang((l) => addSlip(l, q.key))
        setMissed((m) => [...m, q])
        setQueue((all) => [...all, questionFor(pack, q.key) ?? q])
      }
    }
    setState(right ? 'right' : 'wrong')
    if (!q.listen) say(q.speak)
  }
  const next = () => {
    if (i + 1 >= queue.length) gainXp(xp)
    setI(i + 1)
    setPick(null)
    setTyped('')
    setState('idle')
  }

  return (
    <Focus progress={i / queue.length} onClose={close}>
      <div key={i} className="pop">
        <div className="mb-1 text-xs font-extrabold uppercase tracking-wide text-brand-600">{q.drill}{again && ' · once more'}</div>
        <h2 className="text-2xl font-black">{q.title}</h2>
        {q.hint && <p className="mt-1 text-sm font-semibold text-mute">{q.hint}</p>}
        <div className="my-6 flex flex-col items-center gap-2 text-center">
          {q.listen && (
            <>
              <AudioButton size="lg" text={q.listen} label="Play again" />
              <button className="text-sm font-extrabold text-sky-600" onClick={() => say(q.listen!)}>Play again</button>
            </>
          )}
          {q.prompt?.word && <Word t={q.prompt.word} readings={q.prompt.readings} className="text-4xl font-bold" />}
          {q.prompt?.text && <span className={q.prompt.word ? 'text-xl font-extrabold text-mute' : 'text-5xl font-black tracking-tight'}>{q.prompt.text}</span>}
          {q.prompt?.sub && <span className="font-bold text-mute">{q.prompt.sub}</span>}
        </div>
        {q.typed ? (
          <>
            <input
              autoFocus
              value={typed}
              disabled={state !== 'idle'}
              onChange={(e) => setTyped(e.target.value)}
              className="w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-center text-3xl font-black outline-none focus:border-sky-300"
              autoComplete="off"
              inputMode={q.typed.item.kind === 'time' || q.typed.item.kind === 'date' ? 'text' : 'decimal'}
              aria-label="Your answer"
            />
            <p className="mt-2 text-sm font-semibold text-mute">{q.typed.hint}</p>
          </>
        ) : (
          <div className={`grid gap-3 ${'tone' in q.options[0].label ? 'grid-cols-3 sm:grid-cols-5' : 'sm:grid-cols-2'}`}>
            {q.options.map((o, k) => {
              const cls = state !== 'idle' && k === q.answer ? 'good' : state === 'wrong' && k === pick ? 'bad' : pick === k ? 'sel' : ''
              return (
                <div key={k} className="flex items-stretch gap-2">
                  <button disabled={state !== 'idle'} onClick={() => setPick(k)} className={`choice min-w-0 flex-1 py-4 ${cls}`}>
                    <Label label={o.label} />
                  </button>
                  {state !== 'idle' && o.speak && (
                    <button aria-label="Play this word" onClick={() => say(o.speak!)} className="btn btn-sky px-3 text-lg">🔊</button>
                  )}
                </div>
              )
            })}
          </div>
        )}
        {state !== 'idle' && (
          <div className="pop mt-5 flex flex-col items-center gap-2 text-center">
            <Reveal q={q} center />
            {q.why && <p className="text-sm font-bold text-mute">{q.why}</p>}
          </div>
        )}
      </div>
      <CheckBar state={state} canCheck={q.typed ? typed.trim() !== '' : pick !== null} onCheck={check} onNext={next} />
    </Focus>
  )
}

function Label({ label }: { label: FixLabel }): ReactNode {
  const { pack } = useApp()
  if ('tone' in label) {
    const t = pack.tones?.tones.find((x) => x.n === label.tone)
    return (
      <span className="flex flex-col items-center">
        {t && <Contour contour={t.contour} n={t.n} w={48} h={36} />}
        <span>{label.tone ? `tone ${label.tone}` : 'neutral'}</span>
      </span>
    )
  }
  if ('word' in label)
    return (
      <>
        <Word t={label.word} readings={label.readings} className="text-2xl font-bold" />
        {label.sub && <span className="mt-1 block text-sm font-bold text-mute">{label.sub}</span>}
      </>
    )
  return <span lang={label.native ? pack.locale : undefined} className="text-xl">{label.text}</span>
}

/** The right answer in full. */
function Reveal({ q, center = false }: { q: FixQuestion; center?: boolean }) {
  const { word, text, sub } = q.reveal
  return (
    <div className={`flex flex-wrap items-baseline gap-x-3 font-bold ${center ? 'justify-center' : ''}`}>
      {word && <Word t={word} readings className="text-2xl" />}
      {text && <span className="text-lg font-extrabold text-brand-700">{text}</span>}
      {sub && <span className="text-mute">{sub}</span>}
    </div>
  )
}
