import { useEffect, useMemo, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { shuffle } from '../core/exercises'
import {
  byUnit, checkTyped, dueGrammar, grammarStatus, learnedGrammar, lessonDrills, reviewDrills, scheduleGrammar,
  type Drill, type GrammarStatus,
} from '../core/grammar'
import { checkDictation } from '../core/listening'
import { parseSentence, parseToken, sentenceText, type Token } from '../core/tokens'
import { speak } from '../core/tts'
import type { GrammarPoint } from '../core/types'
import { AudioButton, CheckBar, Empty, PageTitle, ProgressBar, Sentence, VoiceNotice, Word, ReportButton } from '../ui/kit'
import { Focus } from '../ui/Shell'

const plain = (s: string, spaced?: boolean) => sentenceText(s, undefined, spaced)
const PUNCT_RE = /[\s。、，！？.,!?]/g
const noPunct = (s: string) => parseSentence(s).filter((t) => !t.punct).map((t) => t.text).join('')

const STATUS: Record<GrammarStatus, { label: string; cls: string }> = {
  new: { label: 'New', cls: 'bg-gray-100 text-mute' },
  started: { label: 'Started', cls: 'bg-amber-100 text-amber-700' },
  due: { label: 'Review due', cls: 'bg-rose-100 text-rose-600' },
  learning: { label: 'Learning', cls: 'bg-sky-100 text-sky-700' },
  strong: { label: 'Strong', cls: 'bg-brand-100 text-brand-700' },
}

function StatusChip({ s }: { s: GrammarStatus }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${STATUS[s].cls}`}>{STATUS[s].label}</span>
}

// ---- list ---------------------------------------------------------------------

export function GrammarList() {
  const { pack, lang } = useApp()
  const [q, setQ] = useState('')
  if (!pack.grammar.length)
    return (
      <div>
        <PageTitle>Grammar</PageTitle>
        <Empty>Grammar for {pack.name} is coming with the full language pack.</Empty>
      </div>
    )
  const due = dueGrammar(pack, lang).length
  const learned = learnedGrammar(pack, lang).length
  const needle = q.trim().toLowerCase()
  const match = (g: GrammarPoint) =>
    !needle || [g.title, g.pattern, ...g.explain].some((t) => t.toLowerCase().includes(needle))
  return (
    <div>
      <PageTitle sub="Each pattern: a short explanation, real sentences, then practice that goes from recognizing it to producing it. Learned patterns come back for spaced review.">
        Grammar
      </PageTitle>

      <section className="card mb-5 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex-1">
          <div className="font-black">{learned}/{pack.grammar.length} patterns learned</div>
          <ProgressBar value={learned / pack.grammar.length} className="mt-2 h-3" />
        </div>
        <div className="flex gap-2">
          <button className="btn btn-primary" disabled={!due} onClick={() => go('/grammar/review')}>
            Review{due ? ` (${due})` : ''}
          </button>
          <button className="btn btn-ghost" disabled={learned < 2} onClick={() => go('/grammar/review/mixed')} title="Practice a random mix of learned patterns">
            Mix
          </button>
        </div>
      </section>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search patterns (e.g. past, because, 了)"
        className="mb-5 w-full rounded-2xl border-2 border-line bg-surface px-4 py-2.5 font-bold outline-none focus:border-sky-300"
      />

      <div className="flex flex-col gap-6">
        {byUnit(pack).map((u) => {
          const pts = u.points.filter(match)
          if (!pts.length) return null
          const done = u.points.filter((g) => lang.grammarCards[g.id]).length
          return (
            <section key={u.n}>
              <div className="mb-2 flex items-end justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wide text-brand-600">Unit {u.n}</div>
                  <h2 className="text-xl font-black">{u.title}</h2>
                  {u.goal && <p className="text-sm font-semibold text-mute">{u.goal}</p>}
                </div>
                <span className="shrink-0 text-sm font-extrabold text-mute">{done}/{u.points.length}</span>
              </div>
              <div className="flex flex-col gap-2">
                {pts.map((g) => {
                  const st = grammarStatus(g, lang)
                  const k = pack.grammar.indexOf(g)
                  return (
                    <a key={g.id} href={`#/grammar/${g.id}`} className="card flex items-center gap-4 p-4 transition-transform hover:-translate-y-0.5">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg font-black ${st === 'new' ? 'bg-gray-100 text-mute' : 'bg-brand-500 text-white'}`}>
                        {st === 'new' || st === 'started' ? k + 1 : '✓'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div lang={pack.locale} className="font-black">{g.title}</div>
                        <div lang={pack.locale} className="truncate text-sm font-bold text-mute">{g.pattern}</div>
                      </div>
                      <StatusChip s={st} />
                    </a>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

// ---- detail -------------------------------------------------------------------

export function GrammarView({ id }: { id: string }) {
  const { pack, lang } = useApp()
  const g = pack.grammar.find((x) => x.id === id)
  if (!g) return <Empty>Unknown grammar point.</Empty>
  const st = grammarStatus(g, lang)
  const unit = pack.grammarUnits?.find((u) => u.n === g.unit)
  const related = (g.related ?? []).map((r) => pack.grammar.find((x) => x.id === r)).filter((x): x is GrammarPoint => !!x)
  const words = new Set((g.focus ?? []).filter((f) => !f.startsWith('～')))
  const seenIn = words.size
    ? pack.readings.filter((r) => r.lines.some((l) => parseSentence(l.s).some((t) => words.has(t.text) || words.has(t.lemma))))
    : []
  return (
    <div>
      <PageTitle back="/grammar">
        <span lang={pack.locale}>{g.title}</span>
      </PageTitle>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div lang={pack.locale} className="rounded-2xl bg-sky-50 px-4 py-2 text-xl font-black text-sky-700">{g.pattern}</div>
        <StatusChip s={st} />
        {unit && <span className="text-sm font-extrabold text-mute">Unit {unit.n} · {unit.title}</span>}
      </div>

      <div className="card mb-5 flex flex-col gap-2 p-5 font-semibold">
        {g.explain.map((e, k) => (
          <p key={k}>{e}</p>
        ))}
      </div>

      <h2 className="mb-2 font-black">Examples</h2>
      <div className="mb-5 flex flex-col gap-3">
        {g.examples.map((e, k) => (
          <div key={k} className="card flex items-center gap-3 p-4">
            <AudioButton size="sm" text={plain(e.s, pack.spaced)} />
            <div className="flex-1">
              <div className="text-xl"><Sentence s={e.s} /></div>
              <div className="font-semibold text-mute">{e.en}</div>
            </div>
            <ReportButton text={e.s} where={`Grammar: ${g.title}`} />
          </div>
        ))}
      </div>

      {!!g.mistakes?.length && (
        <>
          <h2 className="mb-2 font-black">Common mistakes</h2>
          <div className="mb-5 flex flex-col gap-3">
            {g.mistakes.map((m, k) => (
              <div key={k} className="card flex flex-col gap-1 p-4">
                <div className="flex items-center gap-2 text-lg text-rose-600 line-through decoration-2"><span className="no-underline">✗</span><Sentence s={m.wrong} /></div>
                <div className="flex items-center gap-2 text-lg text-brand-700"><span>✓</span><Sentence s={m.right} /></div>
                <div className="text-sm font-semibold text-mute">{m.why}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {(related.length > 0 || seenIn.length > 0) && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {related.length > 0 && (
            <div className="card p-4">
              <div className="mb-2 text-sm font-extrabold uppercase text-mute">Compare with</div>
              <div className="flex flex-wrap gap-2">
                {related.map((r) => (
                  <a key={r.id} lang={pack.locale} href={`#/grammar/${r.id}`} className="rounded-xl bg-gray-100 px-3 py-1 font-bold hover:bg-gray-200">{r.title}</a>
                ))}
              </div>
            </div>
          )}
          {seenIn.length > 0 && (
            <div className="card p-4">
              <div className="mb-2 text-sm font-extrabold uppercase text-mute">See it in a story</div>
              <div className="flex flex-wrap gap-2">
                {seenIn.map((r) => (
                  <a key={r.id} lang={pack.locale} href={`#/read/${r.id}`} className="rounded-xl bg-gray-100 px-3 py-1 font-bold hover:bg-gray-200">{r.title}</a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <button className="btn btn-primary w-full" onClick={() => go(`/grammar/${g.id}/practice`)}>
        {st === 'new' || st === 'started' ? 'Start lesson' : 'Practice again'}
      </button>
    </div>
  )
}

// ---- lesson -------------------------------------------------------------------

export function GrammarPractice({ id }: { id: string }) {
  const { pack } = useApp()
  const g = pack.grammar.find((x) => x.id === id)
  if (!g) return <Empty>Unknown grammar point.</Empty>
  return <LessonRun g={g} />
}

function LessonRun({ g }: { g: GrammarPoint }) {
  const { pack, lang, updateLang, gainXp } = useApp()
  const { finish, stop } = useSession()
  const [drills] = useState(() => lessonDrills(g))
  const [intro, setIntro] = useState(true)
  const [done, setDone] = useState<null | number>(null)
  const isNew = !lang.grammarCards[g.id]
  const close = () => (stop(), go('/grammar'))

  if (intro)
    return (
      <Focus progress={0} onClose={close}>
        <div className="pop">
          <div className="mb-1 text-sm font-extrabold uppercase tracking-wide text-sky-600">{isNew ? 'New pattern' : 'Refresher'}</div>
          <h1 lang={pack.locale} className="mb-3 text-3xl font-black">{g.title}</h1>
          <div lang={pack.locale} className="mb-4 inline-block rounded-2xl bg-sky-50 px-4 py-2 text-xl font-black text-sky-700">{g.pattern}</div>
          <div className="mb-4 flex flex-col gap-2 font-semibold">
            {g.explain.map((e, k) => <p key={k}>{e}</p>)}
          </div>
          {g.examples.slice(0, 2).map((e, k) => (
            <div key={k} className="mb-2 flex items-center gap-3 rounded-2xl bg-gray-50 p-3">
              <AudioButton size="sm" text={plain(e.s, pack.spaced)} />
              <div>
                <div className="text-xl"><Sentence s={e.s} /></div>
                <div className="text-sm font-semibold text-mute">{e.en}</div>
              </div>
            </div>
          ))}
          <button className="btn btn-primary mt-6 w-full" onClick={() => setIntro(false)}>Got it, let’s practice</button>
        </div>
      </Focus>
    )

  if (done !== null)
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
          <div className="text-7xl">🧩</div>
          <h1 className="text-3xl font-black">{done === 0 ? 'Flawless!' : 'Pattern practiced!'}</h1>
          <p className="max-w-md font-bold text-mute">
            {isNew ? 'It joins your grammar reviews, so it comes back right before you’d forget it.' : 'Your review schedule for this pattern is updated.'}
          </p>
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/grammar')}>Continue</button>
        </div>
      </Focus>
    )

  return (
    <DrillRun
      drills={drills}
      onClose={close}
      onComplete={(misses) => {
        const total = Object.values(misses).reduce((a, b) => a + b, 0)
        updateLang((l) => ({
          ...l,
          grammar: { ...l.grammar, [g.id]: g.exercises.length },
          // A first lesson always counts as learned; a repeat with misses resets the interval.
          grammarCards: { ...l.grammarCards, [g.id]: scheduleGrammar(l.grammarCards[g.id], isNew || total === 0) },
        }))
        gainXp(total === 0 ? 15 : 10)
        setDone(total)
      }}
    />
  )
}

// ---- review -------------------------------------------------------------------

export function GrammarReview({ mixed }: { mixed?: boolean }) {
  const { pack, lang, updateLang, gainXp } = useApp()
  const { finish, stop } = useSession()
  const [plan] = useState(() => {
    const due = dueGrammar(pack, lang).slice(0, 8)
    const pts = mixed || !due.length ? shuffle(learnedGrammar(pack, lang)).slice(0, 5) : due
    return { pts, drills: reviewDrills(pts) }
  })
  const [result, setResult] = useState<Record<string, number> | null>(null)
  const close = () => (stop(), go('/grammar'))

  if (!plan.drills.length)
    return (
      <Focus progress={0} onClose={close}>
        <Empty>Nothing to review yet. Finish a grammar lesson first.</Empty>
      </Focus>
    )

  if (result)
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-8 text-center">
          <div className="text-7xl">🔁</div>
          <h1 className="text-3xl font-black">Review done</h1>
          <div className="mt-2 flex w-full max-w-md flex-col gap-2 text-left">
            {plan.pts.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-2xl bg-gray-50 px-4 py-2 font-bold">
                <span lang={pack.locale}>{p.title}</span>
                <span className={result[p.id] ? 'text-rose-500' : 'text-brand-600'}>{result[p.id] ? 'coming back soon' : '✓ spaced out'}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/grammar')}>Continue</button>
        </div>
      </Focus>
    )

  return (
    <DrillRun
      drills={plan.drills}
      review
      onClose={close}
      onComplete={(misses) => {
        // Only scheduled reviews move the schedule; a mixed session is extra practice.
        if (!mixed)
          updateLang((l) => {
            const grammarCards = { ...l.grammarCards }
            for (const p of plan.pts) grammarCards[p.id] = scheduleGrammar(grammarCards[p.id], !misses[p.id])
            return { ...l, grammarCards }
          })
        gainXp(10)
        setResult(misses)
      }}
    />
  )
}

// ---- drill runner -------------------------------------------------------------

export function DrillRun({ drills, onComplete, onClose, review }: {
  drills: Drill[]
  onComplete: (missesByPoint: Record<string, number>) => void
  onClose: () => void
  review?: boolean
}) {
  const { gainXp, pack } = useApp()
  const [queue, setQueue] = useState(drills)
  const [i, setI] = useState(0)
  const [misses, setMisses] = useState<Record<string, number>>({})
  const d = queue[i]
  const title = pack.grammar.find((g) => g.id === d?.point)?.title

  const answer = (right: boolean) => {
    const m = right ? misses : { ...misses, [d.point]: (misses[d.point] ?? 0) + 1 }
    if (right) gainXp(2)
    else setMisses(m)
    // A missed item comes back at the end of the queue.
    const q = right ? queue : [...queue, d]
    if (!right) setQueue(q)
    if (i + 1 >= q.length) onComplete(m)
    else setI(i + 1)
  }

  if (!d) return null
  return (
    <Focus progress={i / queue.length} onClose={onClose}>
      <DrillView key={i} d={d} onAnswer={answer} hint={review ? title : undefined} />
    </Focus>
  )
}

const KIND_TITLE: Record<Drill['kind'], string> = {
  choose: 'Choose the missing word',
  build: 'Build the sentence',
  type: 'Type the missing word',
  fix: 'Which sentence is correct?',
  dictate: 'Type what you hear',
}

function DrillView({ d, onAnswer, hint }: { d: Drill; onAnswer: (right: boolean) => void; hint?: string }) {
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const [choice, setChoice] = useState<number | null>(null)
  const [typed, setTyped] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const { say, pack, p } = useApp()
  const toks = parseSentence(d.s)
  const hidden = !!d.listen && state === 'idle'
  const play = (slow = false) => speak(plain(d.s, pack.spaced), pack.locale, p.settings.speechRate * (slow ? 0.7 : 1))
  useEffect(() => {
    if (d.listen) play()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const blankTok = d.blank !== undefined ? toks[d.blank] : undefined

  const tiles = useMemo(
    () =>
      d.kind === 'build'
        ? shuffle([
            ...toks.filter((t) => !t.punct).map((tok, k) => ({ key: 't' + k, tok })),
            ...(d.distract ?? []).map((x, k) => ({ key: 'x' + k, tok: parseToken(x) })),
          ])
        : [],
    [d], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const byKey = new Map(tiles.map((t) => [t.key, t]))

  const canCheck =
    d.kind === 'choose' || d.kind === 'fix' ? choice !== null : d.kind === 'type' || d.kind === 'dictate' ? typed.trim().length > 0 : picked.length > 0

  const check = () => {
    let ok = false
    if (d.kind === 'choose' || d.kind === 'fix') ok = choice === d.answer
    else if (d.kind === 'type') ok = !!blankTok && checkTyped(pack, blankTok, typed)
    else if (d.kind === 'dictate') ok = checkDictation(pack, d.s, typed)
    else {
      const ans = picked.map((k) => byKey.get(k)!.tok.text).join('')
      ok = ans === noPunct(d.s) || (d.ok ?? []).some((o) => o.replace(PUNCT_RE, '') === ans)
    }
    setState(ok ? 'right' : 'wrong')
    if (!d.listen) say(plain(d.s, pack.spaced))
  }

  const filled = d.kind === 'choose' && choice !== null ? parseToken(d.options![choice]) : null

  return (
    <div className="pop">
      <h2 className="mb-1 text-2xl font-black">{d.listen && d.kind === 'build' ? 'Arrange what you hear' : KIND_TITLE[d.kind]}</h2>
      {d.en && !hidden && !d.listen && <p className="mb-6 text-lg font-bold text-mute">“{d.en}”</p>}

      {d.listen && (
        <div className="mb-6 flex flex-col items-center gap-3">
          <VoiceNotice />
          <div className="flex items-center gap-3">
            <button className="btn btn-sky h-20 w-20 rounded-full p-0 text-3xl" onClick={() => play()} aria-label="Play again">🔊</button>
            <button className="btn btn-ghost h-14 w-14 rounded-full p-0 text-xl" onClick={() => play(true)} aria-label="Play slowly" title="Slower">🐢</button>
          </div>
          {hidden ? (
            <p className="text-sm font-bold text-mute">No text, no translation: just listen. Replay as often as you like.</p>
          ) : (
            <div className="pop text-center">
              <div className="text-2xl"><Sentence s={d.s} /></div>
              <div className="font-bold text-mute">“{d.en}”</div>
            </div>
          )}
        </div>
      )}

      {(d.kind === 'choose' || d.kind === 'type') && (
        <div className="mb-6 text-2xl">
          <BlankSentence toks={toks} blank={d.blank!} fill={state !== 'idle' ? blankTok : filled ?? undefined} reveal={state !== 'idle'} />
          {d.kind === 'type' && blankTok && blankTok.lemma !== blankTok.text && (
            <div className="mt-1 text-sm font-bold text-mute">
              Verb / word: <span lang={pack.locale}>{blankTok.lemma}</span>
            </div>
          )}
        </div>
      )}

      {d.kind === 'choose' && (
        <div className="grid grid-cols-2 gap-3">
          {d.options!.map((o, k) => (
            <button
              key={k}
              disabled={state !== 'idle'}
              onClick={() => setChoice(k)}
              className={`choice text-xl ${state !== 'idle' && k === d.answer ? 'good' : state === 'wrong' && k === choice ? 'bad' : choice === k ? 'sel' : ''}`}
            >
              <Word t={o} />
            </button>
          ))}
        </div>
      )}

      {d.kind === 'type' && (
        <div>
          <input
            autoFocus
            lang={pack.locale}
            value={typed}
            disabled={state !== 'idle'}
            onChange={(e) => setTyped(pack.typing?.preview ? pack.typing.preview(e.target.value) : e.target.value)}
            className="w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-2xl font-bold outline-none focus:border-sky-300"
            placeholder="Type the answer"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          {pack.typing && <p className="mt-2 text-sm font-semibold text-mute">{pack.typing.hint}</p>}
        </div>
      )}

      {d.kind === 'dictate' && (
        <div>
          <input
            autoFocus
            lang={pack.locale}
            value={typed}
            disabled={state !== 'idle'}
            onChange={(e) => setTyped(pack.typing?.preview ? pack.typing.preview(e.target.value) : e.target.value)}
            className="w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 text-2xl font-bold outline-none focus:border-sky-300"
            placeholder="Type the whole sentence"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          {pack.typing && <p className="mt-2 text-sm font-semibold text-mute">{pack.typing.hint} Punctuation doesn't matter.</p>}
        </div>
      )}

      {d.kind === 'fix' && (
        <div className="flex flex-col gap-3">
          {d.options!.map((o, k) => (
            <button
              key={k}
              disabled={state !== 'idle'}
              onClick={() => setChoice(k)}
              className={`choice text-left text-xl ${state !== 'idle' && k === d.answer ? 'good' : state === 'wrong' && k === choice ? 'bad' : choice === k ? 'sel' : ''}`}
            >
              <Sentence s={o} />
            </button>
          ))}
        </div>
      )}

      {d.kind === 'build' && (
        <>
          <div className="mb-6 flex min-h-20 flex-wrap items-end gap-2 border-b-2 border-line pb-3">
            {picked.map((k) => (
              <button key={k} disabled={state !== 'idle'} onClick={() => setPicked((p) => p.filter((x) => x !== k))} className="choice pop px-3 py-2 text-xl">
                <Word t={byKey.get(k)!.tok} />
              </button>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {tiles.map((t) => {
              const used = picked.includes(t.key)
              return (
                <button
                  key={t.key}
                  disabled={used || state !== 'idle'}
                  onClick={() => setPicked((p) => [...p, t.key])}
                  className={`choice px-3 py-2 text-xl ${used ? 'opacity-0' : ''}`}
                >
                  <Word t={t.tok} />
                </button>
              )
            })}
          </div>
        </>
      )}

      <CheckBar
        state={state}
        canCheck={canCheck}
        onCheck={check}
        onNext={() => onAnswer(state === 'right')}
        correctText={<Sentence s={d.s} />}
        hint={d.why ?? (hint ? `Pattern: ${hint}` : undefined)}
        wrongNote={d.why ?? (hint ? `Pattern: ${hint}` : undefined)}
      />
    </div>
  )
}

function BlankSentence({ toks, blank, fill, reveal }: { toks: Token[]; blank: number; fill?: Token; reveal: boolean }) {
  const { pack } = useApp()
  return (
    <span className="leading-[2.4]">
      {toks.map((t, k) =>
        k === blank ? (
          <span
            key={k}
            className={`mx-1 inline-block min-w-16 rounded-xl border-b-4 px-2 text-center ${reveal ? 'border-brand-500 bg-brand-50' : fill ? 'border-sky-400 bg-sky-50' : 'border-gray-300 bg-gray-50'}`}
          >
            {fill ? <Word t={fill} /> : <span lang={pack.locale}>&nbsp;</span>}
          </span>
        ) : (
          <Word key={k} t={t} className={t.punct ? '' : 'mx-[1px]'} />
        ),
      )}
    </span>
  )
}
