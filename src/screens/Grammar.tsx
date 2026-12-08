import { useMemo, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { shuffle } from '../core/exercises'
import { parseSentence, parseToken, type Token } from '../core/tokens'
import type { GrammarExercise, GrammarPoint } from '../core/types'
import { AudioButton, CheckBar, Empty, PageTitle, ProgressBar, Sentence, Word } from '../ui/kit'
import { Focus } from '../ui/Shell'

const plain = (s: string) => parseSentence(s).map((t) => t.text).join('')

export function GrammarList() {
  const { pack, lang } = useApp()
  if (!pack.grammar.length)
    return (
      <div>
        <PageTitle>Grammar</PageTitle>
        <Empty>Grammar for {pack.name} is coming with the full language pack.</Empty>
      </div>
    )
  return (
    <div>
      <PageTitle sub="One pattern at a time: read the idea, see it in sentences, then build your own.">Grammar</PageTitle>
      <div className="flex flex-col gap-3">
        {pack.grammar.map((g, k) => {
          const done = Math.min(lang.grammar[g.id] ?? 0, g.exercises.length)
          return (
            <a key={g.id} href={`#/grammar/${g.id}`} className="card flex items-center gap-4 p-4 transition-transform hover:-translate-y-0.5">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-lg font-black ${done >= g.exercises.length ? 'bg-brand-500 text-white' : 'bg-gray-100 text-mute'}`}>
                {done >= g.exercises.length ? '✓' : k + 1}
              </span>
              <div className="flex-1">
                <div lang={pack.locale} className="font-black">{g.title}</div>
                <div lang={pack.locale} className="text-sm font-bold text-mute">{g.pattern}</div>
                <ProgressBar value={done / g.exercises.length} className="mt-2 h-2" />
              </div>
            </a>
          )
        })}
      </div>
    </div>
  )
}

export function GrammarView({ id }: { id: string }) {
  const { pack } = useApp()
  const g = pack.grammar.find((x) => x.id === id)
  if (!g) return <Empty>Unknown grammar point.</Empty>
  return (
    <div>
      <PageTitle back="/grammar">
        <span lang={pack.locale}>{g.title}</span>
      </PageTitle>
      <div lang={pack.locale} className="mb-4 inline-block rounded-2xl bg-sky-50 px-4 py-2 text-xl font-black text-sky-700">{g.pattern}</div>
      <div className="card mb-4 flex flex-col gap-2 p-5 font-semibold">
        {g.explain.map((e, k) => (
          <p key={k} lang="en">{e}</p>
        ))}
      </div>
      <h2 className="mb-2 font-black">Examples</h2>
      <div className="mb-6 flex flex-col gap-3">
        {g.examples.map((e, k) => (
          <div key={k} className="card flex items-center gap-3 p-4">
            <AudioButton size="sm" text={plain(e.s)} />
            <div>
              <div className="text-xl">
                <Sentence s={e.s} />
              </div>
              <div className="font-semibold text-mute">{e.en}</div>
            </div>
          </div>
        ))}
      </div>
      <button className="btn btn-primary w-full" onClick={() => go(`/grammar/${g.id}/practice`)}>Practice ({g.exercises.length})</button>
    </div>
  )
}

export function GrammarPractice({ id }: { id: string }) {
  const { pack } = useApp()
  const g = pack.grammar.find((x) => x.id === id)
  if (!g) return <Empty>Unknown grammar point.</Empty>
  return <PracticeRun g={g} />
}

function PracticeRun({ g }: { g: GrammarPoint }) {
  const { updateLang, gainXp } = useApp()
  const { finish, stop } = useSession()
  const [i, setI] = useState(0)
  const [showTip, setShowTip] = useState(true)
  const ex = g.exercises[i]

  if (!ex)
    return (
      <Focus progress={1} onClose={() => (stop(), go('/grammar'))}>
        <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
          <div className="text-7xl">🧩</div>
          <h1 className="text-3xl font-black">Pattern practiced!</h1>
          <p className="font-bold text-mute">+{g.exercises.length * 5} XP</p>
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/grammar')}>Continue</button>
        </div>
      </Focus>
    )

  return (
    <Focus progress={i / g.exercises.length} onClose={() => (stop(), go('/grammar'))}>
      {showTip && i === 0 && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-2xl bg-sky-50 p-4 font-semibold text-sky-900">
          <span>💡 {g.explain[0]}</span>
          <button onClick={() => setShowTip(false)} className="font-black text-sky-400">✕</button>
        </div>
      )}
      <TileExercise
        key={i}
        ex={ex}
        onDone={(right) => {
          if (right) {
            gainXp(5)
            updateLang((l) => ({ ...l, grammar: { ...l.grammar, [g.id]: Math.max(l.grammar[g.id] ?? 0, i + 1) } }))
            setI(i + 1)
          } else setI(i) // retry same exercise (remount via key below)
        }}
      />
    </Focus>
  )
}

interface Tile { key: string; tok: Token }

function TileExercise({ ex, onDone }: { ex: GrammarExercise; onDone: (right: boolean) => void }) {
  const { say, textLocale, show } = useApp()
  const tokens = parseSentence(ex.s)
  const punct = tokens.filter((t, k) => t.punct && k === tokens.length - 1)[0]
  const tiles = useMemo<Tile[]>(
    () =>
      shuffle([
        ...tokens.filter((t) => !t.punct).map((tok, k) => ({ key: 't' + k, tok })),
        ...(ex.distract ?? []).map((d, k) => ({ key: 'd' + k, tok: parseToken(d) })),
      ]),
    [ex], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const [picked, setPicked] = useState<string[]>([])
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const [attempt, setAttempt] = useState(0)
  const byKey = new Map(tiles.map((t) => [t.key, t]))
  const answer = picked.map((k) => byKey.get(k)!.tok.text).join('') + (punct?.text ?? '')
  const correct = plain(ex.s)

  const check = () => {
    const ok = answer === correct || (ex.ok ?? []).includes(answer)
    setState(ok ? 'right' : 'wrong')
    say(correct)
  }
  return (
    <div className="pop" key={attempt}>
      <h2 className="mb-2 text-2xl font-black">Build the sentence</h2>
      <p className="mb-6 text-lg font-bold text-mute">“{ex.en}”</p>
      <div className="mb-6 flex min-h-20 flex-wrap items-end gap-2 border-b-2 border-line pb-3">
        {picked.map((k) => (
          <button key={k} disabled={state !== 'idle'} onClick={() => setPicked((p) => p.filter((x) => x !== k))} className="choice pop px-3 py-2 text-xl">
            <Word t={byKey.get(k)!.tok} />
          </button>
        ))}
        {punct && picked.length > 0 && <span lang={textLocale} className="pb-2 text-xl">{show(punct)}</span>}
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
      <CheckBar
        state={state}
        canCheck={picked.length > 0}
        onCheck={check}
        onNext={() => {
          if (state === 'right') onDone(true)
          else {
            setPicked([])
            setState('idle')
            setAttempt((a) => a + 1)
          }
        }}
        correctText={<Sentence s={ex.s} />}
      />
    </div>
  )
}
