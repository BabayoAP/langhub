import { useMemo, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { distractors, shuffle } from '../core/exercises'
import { toneChangeRounds } from '../core/toneChanges'
import { parseToken } from '../core/tokens'
import type { ToneSystem } from '../core/types'
import { AudioButton, CheckBar, Empty, PageTitle, VoiceNotice } from '../ui/kit'
import { Focus } from '../ui/Shell'

const TONE_COLORS: Record<number, string> = { 1: '#ef4444', 2: '#f59e0b', 3: '#10b981', 4: '#3b82f6', 0: '#9ca3af' }

/** Draws a tone contour on a 5-level pitch scale (Chao numbers). */
export function Contour({ contour, n, w = 64, h = 48 }: { contour: number[]; n: number; w?: number; h?: number }) {
  const pad = 6
  const y = (v: number) => h - pad - ((v - 1) / 4) * (h - 2 * pad)
  if (contour.length === 1)
    return (
      <svg width={w} height={h}>
        <circle cx={w / 2} cy={y(contour[0])} r={5} fill={TONE_COLORS[n]} />
      </svg>
    )
  const pts = contour.map((v, k) => `${pad + (k / (contour.length - 1)) * (w - 2 * pad)},${y(v)}`).join(' ')
  return (
    <svg width={w} height={h}>
      {[1, 2, 3, 4, 5].map((v) => (
        <line key={v} x1={0} x2={w} y1={y(v)} y2={y(v)} style={{ stroke: 'var(--color-gray-100)' }} />
      ))}
      <polyline points={pts} fill="none" stroke={TONE_COLORS[n]} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Tones() {
  const { pack } = useApp()
  const ts = pack.tones
  if (!ts) return <Empty>{pack.name} has no tones. Lucky you!</Empty>
  return (
    <div>
      <PageTitle sub="Tones change meaning: mā (mom) vs mǎ (horse). Train your ear first, then your mouth.">Tones</PageTitle>
      <VoiceNotice />
      <div className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {ts.tones.map((t) => {
          const ex = ts.singles.find((s) => s.tone === t.n)!
          return (
            <div key={t.n} className="card flex flex-col items-center gap-1 p-3 text-center">
              <Contour contour={t.contour} n={t.n} />
              <div className="font-black">{t.name}</div>
              <div className="text-xs font-bold text-mute">{t.hint}</div>
              <div className="mt-1 flex items-center gap-2">
                <AudioButton size="sm" text={ex.char} />
                <span lang={pack.locale} className="text-lg font-bold">{ex.char}</span>
                <span className="font-extrabold">{ex.pinyin}</span>
              </div>
            </div>
          )
        })}
      </div>
      {ts.tip && <p className="mb-4 rounded-2xl bg-amber-50 p-4 font-semibold text-amber-900">💡 {ts.tip}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <button className="btn btn-primary py-5" onClick={() => go('/tones/single')}>🎯 Single tones</button>
        <button className="btn btn-sky py-5" onClick={() => go('/tones/pairs')}>🎶 Tone pairs</button>
      </div>
      {ts.changes && (
        <div className="card mt-6 p-4">
          <div className="mb-1 text-lg font-black">Tone changes</div>
          <p className="mb-3 text-sm font-semibold text-mute">Some tones are said differently from how they're written. Three rules cover nearly all of it.</p>
          <div className="mb-4 flex flex-col gap-2">
            {ts.changes.rules.map((r) => (
              <div key={r.id}>
                <span className="font-black">{r.name}: </span>
                <span className="font-semibold">{r.rule}</span>
                <div lang={pack.locale} className="text-sm font-bold text-sky-700">{r.example}</div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary w-full py-4" onClick={() => go('/tones/changes')}>🔁 Practise tone changes</button>
        </div>
      )}
    </div>
  )
}

type Q = { say: string; shown: string; pinyin: string; answer: string; options: string[]; en?: string }

function buildQuestions(ts: ToneSystem, mode: 'single' | 'pairs', n = 10): Q[] {
  const name = (k: number) => (k === 0 ? '·' : String(k))
  if (mode === 'single') {
    return shuffle(ts.singles).slice(0, n).map((s) => ({
      say: s.char, shown: s.char, pinyin: s.pinyin, answer: String(s.tone), options: ts.tones.map((t) => String(t.n)),
    }))
  }
  const combos = (tones: number[]) => tones.map(name).join('-')
  const all = [...new Set(ts.pairs.map((p) => combos(p.tones)))]
  return shuffle(ts.pairs).slice(0, n).map((p) => {
    const ans = combos(p.tones)
    const opts = shuffle([ans, ...distractors(ans, all, (x) => x, 3)])
    return { say: p.word, shown: p.word, pinyin: p.pinyin, answer: ans, options: opts, en: p.en }
  })
}

export function ToneDrill({ mode }: { mode: 'single' | 'pairs' }) {
  const { pack, say, gainXp } = useApp()
  const { finish, stop } = useSession()
  const ts = pack.tones
  const questions = useMemo(() => (ts ? buildQuestions(ts, mode) : []), [ts, mode])
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  if (!ts) return <Empty>No tones in this language.</Empty>
  const q = questions[i]

  if (!q)
    return (
      <Focus progress={1} onClose={() => (stop(), go('/tones'))}>
        <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
          <div className="text-7xl">🎵</div>
          <h1 className="text-3xl font-black">{score}/{questions.length} correct</h1>
          <p className="font-bold text-mute">+10 XP · {score >= 8 ? 'Great ear!' : 'Tones take time. Keep listening.'}</p>
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/tones')}>Continue</button>
        </div>
      </Focus>
    )

  const toneOf = (k: string) => ts.tones.find((t) => String(t.n) === k)
  const label = (o: string) =>
    mode === 'single' ? (
      <span className="flex flex-col items-center">
        <Contour contour={toneOf(o)!.contour} n={toneOf(o)!.n} w={48} h={36} />
        <span>{o === '0' ? 'neutral' : `tone ${o}`}</span>
      </span>
    ) : (
      <span className="text-xl">{o}</span>
    )

  const next = () => {
    const last = i + 1 >= questions.length
    if (last) gainXp(10)
    setI(i + 1)
    setPick(null)
    setState('idle')
  }

  return (
    <Focus progress={i / questions.length} onClose={() => (stop(), go('/tones'))}>
      <div key={i} className="pop">
        <h2 className="mb-6 text-2xl font-black">{mode === 'single' ? 'Which tone do you hear?' : 'Which tone pattern?'}</h2>
        <div className="mb-8 flex flex-col items-center gap-3">
          <AudioButton size="lg" text={q.say} />
          <button className="text-sm font-extrabold text-sky-600" onClick={() => say(q.say)}>Play again</button>
          {state !== 'idle' && (
            <div className="pop text-center">
              <span lang={pack.locale} className="text-4xl font-bold">{parseToken(q.shown).text}</span>
              <span className="ml-3 text-2xl font-black text-brand-700">{q.pinyin}</span>
              {q.en && <div className="font-bold text-mute">{q.en}</div>}
            </div>
          )}
        </div>
        <div className={`grid gap-3 ${mode === 'single' ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-2'}`}>
          {q.options.map((o) => {
            const cls = state !== 'idle' && o === q.answer ? 'good' : state === 'wrong' && o === pick ? 'bad' : pick === o ? 'sel' : ''
            return (
              <button key={o} disabled={state !== 'idle'} onClick={() => setPick(o)} className={`choice ${cls}`}>
                {label(o)}
              </button>
            )
          })}
        </div>
      </div>
      <CheckBar
        state={state}
        canCheck={!!pick}
        onCheck={() => {
          const ok = pick === q.answer
          if (ok) setScore((s) => s + 1)
          setState(ok ? 'right' : 'wrong')
        }}
        onNext={next}
        correctText={`${q.pinyin} (${q.answer})`}
      />
    </Focus>
  )
}

export function Sounds() {
  const { pack, say } = useApp()
  const sc = pack.sounds
  if (!sc) return <Empty>No sound chart for {pack.name} yet.</Empty>
  return (
    <div>
      <PageTitle sub={sc.description}>{sc.title}</PageTitle>
      <VoiceNotice />
      {sc.sections.map((sec) => (
        <section key={sec.title} className="mt-5">
          <h2 className="mb-2 font-black">{sec.title}</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {sec.items.map((it) => {
              const t = parseToken(it.example)
              return (
                <button key={it.label} onClick={() => say(t.text)} className="card flex items-start gap-3 p-3 text-left transition-transform hover:-translate-y-0.5">
                  <span className="min-w-10 text-2xl font-black text-sky-600">{it.label}</span>
                  <span className="flex-1">
                    <span className="flex items-baseline gap-2">
                      <span lang={pack.locale} className="text-xl font-bold">{t.text}</span>
                      <span className="font-extrabold text-brand-700">{t.reading}</span>
                    </span>
                    {it.note && <span className="block text-xs font-bold text-mute">{it.note}</span>}
                  </span>
                  <span>🔊</span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

const CHANGE_ROUNDS = 10

/** F23: see a word with its written tones, pick how it is said. */
export function ToneChangeDrill() {
  const { pack, say, gainXp } = useApp()
  const { finish, stop } = useSession()
  const sys = pack.tones?.changes
  const [round, setRound] = useState(0)
  const [rounds, setRounds] = useState(() => (sys ? toneChangeRounds(sys, CHANGE_ROUNDS) : []))
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<typeof rounds>([])
  const r = rounds[i]
  const close = () => (stop(), go('/tones'))
  if (!sys) return <Focus progress={0} onClose={close}><Empty>{pack.name} has no tone changes to practise.</Empty></Focus>

  if (!r) {
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-8 text-center">
          <div className="text-7xl">🔁</div>
          <h1 className="text-3xl font-black">{score}/{rounds.length} right</h1>
          <p className="font-bold text-mute">+10 XP · {score >= 9 ? 'You have these rules.' : score >= 7 ? 'Nearly there.' : 'Another round will make the rules stick.'}</p>
          {missed.length > 0 && (
            <div className="card mt-4 w-full p-4 text-left">
              <div className="mb-2 font-black">Look at these again</div>
              <div className="flex flex-col gap-3">
                {missed.map((m, k) => (
                  <div key={k}>
                    <button onClick={() => say(m.item.w)} className="flex flex-wrap items-baseline gap-2 font-bold">
                      🔊 <span lang={pack.locale}>{m.item.w}</span> <span className="text-sky-700">{m.item.said}</span>
                      <span className="text-sm text-mute">{m.item.m}</span>
                    </button>
                    <div className="text-sm font-semibold text-mute">{m.item.why}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mt-6 flex gap-3">
            <button
              className="btn btn-sky min-w-36"
              onClick={() => {
                setRounds(toneChangeRounds(sys, CHANGE_ROUNDS))
                setRound(round + 1)
                setI(0)
                setScore(0)
                setMissed([])
              }}
            >
              Another round
            </button>
            <button className="btn btn-primary min-w-36" onClick={() => finish('/tones')}>Continue</button>
          </div>
        </div>
      </Focus>
    )
  }

  const answer = r.options.indexOf(r.item.said)
  const check = () => {
    const right = pick === answer
    if (right) setScore((s) => s + 1)
    else setMissed((m) => [...m, r])
    setState(right ? 'right' : 'wrong')
    say(r.item.w)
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
        <h2 className="mb-1 text-2xl font-black">How is it said?</h2>
        <p className="mb-6 text-sm font-semibold text-mute">The pinyin shows each character's own tone. Pick how the word is said aloud.</p>
        <div className="mb-6 flex flex-col items-center gap-1">
          <span lang={pack.locale} className="text-5xl font-bold">{r.item.w}</span>
          <span className="text-xl font-extrabold text-mute">Written: {r.item.written}</span>
          <span className="font-bold text-mute">{r.item.m}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {r.options.map((o, k) => (
            <button
              key={o}
              disabled={state !== 'idle'}
              onClick={() => setPick(k)}
              className={`choice py-4 text-2xl font-extrabold ${state !== 'idle' && k === answer ? 'good' : state === 'wrong' && k === pick ? 'bad' : pick === k ? 'sel' : ''}`}
            >
              {o}
            </button>
          ))}
        </div>
        {state !== 'idle' && (
          <div className="pop mt-4 flex flex-col items-center gap-2 text-center">
            <p className="text-sm font-bold text-mute">{r.item.why}</p>
            <AudioButton text={r.item.w} label="Hear it said" />
          </div>
        )}
      </div>
      <CheckBar
        state={state}
        canCheck={pick !== null}
        onCheck={check}
        onNext={next}
        correctText={<><span lang={pack.locale}>{r.item.w}</span> · {r.item.said}</>}
      />
    </Focus>
  )
}
