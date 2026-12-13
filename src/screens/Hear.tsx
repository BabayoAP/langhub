import { useEffect, useRef, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { contrastRounds, speechFor, type ContrastWord } from '../core/contrasts'
import { speak } from '../core/tts'
import { CheckBar, Empty, PageTitle, VoiceNotice, Word } from '../ui/kit'
import { Focus } from '../ui/Shell'

const ROUNDS = 10

/** F21: words that differ by one sound. Hear one, pick which it was. */
export function Hear() {
  const { pack } = useApp()
  const sys = pack.contrasts
  if (!sys) return <Empty>Listening pairs for {pack.name} aren't ready yet.</Empty>
  return (
    <div>
      <PageTitle sub="Some sounds are easy to miss when they're new to your ear. Hear one word, pick which of the pair it was.">Hear the difference</PageTitle>
      <VoiceNotice />
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        {sys.sets.map((set) => (
          <button key={set.id} className="card flex flex-col gap-2 p-4 text-left hover:border-sky-300" onClick={() => go(`/hear/${set.id}`)}>
            <span className="text-lg font-black">{set.name}</span>
            <span className="text-sm font-semibold text-mute">{set.hint}</span>
            <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-bold text-sky-700">
              {set.groups.slice(0, 2).map((g, k) => (
                <span key={k}>
                  {g.map((x, j) => (
                    <span key={x.w}>{j > 0 && ' · '}<Word t={x.w} /></span>
                  ))}
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>
      <p className="text-sm font-semibold text-mute">
        The words are read by recorded audio where it exists, otherwise by your device's voice. If two words sound the same, play each a few times and try Slower.
      </p>
    </div>
  )
}

function Choice({ x, cls, onPick, disabled, onPlay, showPlay }: {
  x: ContrastWord
  cls: string
  onPick: () => void
  disabled: boolean
  onPlay: () => void
  showPlay: boolean
}) {
  return (
    <div className="flex items-stretch gap-2">
      <button disabled={disabled} onClick={onPick} className={`choice flex-1 py-4 ${cls}`}>
        <Word t={x.w} readings className="text-3xl font-bold" />
        <span className="mt-1 block text-sm font-bold text-mute">{x.m}</span>
      </button>
      {showPlay && (
        <button aria-label="Play this word" onClick={onPlay} className="btn btn-sky px-3 text-lg">🔊</button>
      )}
    </div>
  )
}

export function HearDrill({ setId }: { setId: string }) {
  const { pack, p, gainXp } = useApp()
  const { finish, stop } = useSession()
  const sys = pack.contrasts
  const set = sys?.sets.find((s) => s.id === setId)
  const [round, setRound] = useState(0)
  const [rounds, setRounds] = useState(() => (set ? contrastRounds(set, ROUNDS) : []))
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<number[]>([])
  const r = rounds[i]
  const rate = p.settings.speechRate

  const play = (x: ContrastWord, slow = false) => sys && speak(speechFor(x.w, sys), pack.locale, slow ? rate * 0.6 : rate)
  // Each round plays its word once when it appears (refs: `play` changes identity on unrelated updates).
  const playRef = useRef(play)
  useEffect(() => {
    playRef.current = play
  })
  useEffect(() => {
    if (r) playRef.current(r.options[r.answer])
  }, [r])

  const close = () => (stop(), go('/hear'))
  if (!set || !sys) return <Focus progress={0} onClose={close}><Empty>No such listening set.</Empty></Focus>

  if (!r) {
    const groups = [...new Set(missed)].map((g) => set.groups[g])
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-8 text-center">
          <div className="text-7xl">👂</div>
          <h1 className="text-3xl font-black">{score}/{rounds.length} right</h1>
          <p className="font-bold text-mute">+10 XP · {score >= 9 ? 'Your ear has this one.' : score >= 7 ? 'Nearly there.' : 'These take a lot of listening. Another round helps.'}</p>
          {groups.length > 0 && (
            <div className="card mt-4 w-full p-4 text-left">
              <div className="mb-2 font-black">Listen to these again</div>
              <div className="flex flex-col gap-2">
                {groups.map((g, k) => (
                  <div key={k} className="flex flex-wrap items-center gap-2">
                    {g.map((x) => (
                      <button key={x.w} onClick={() => play(x)} className="rounded-xl border-2 border-line px-3 py-1 font-bold hover:border-sky-300">
                        🔊 <Word t={x.w} readings /> <span className="text-sm text-mute">{x.m}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="mt-6 flex gap-3">
            <button
              className="btn btn-sky min-w-36"
              onClick={() => {
                setRounds(contrastRounds(set, ROUNDS))
                setRound(round + 1)
                setI(0)
                setScore(0)
                setMissed([])
              }}
            >
              Another round
            </button>
            <button className="btn btn-primary min-w-36" onClick={() => finish('/hear')}>Continue</button>
          </div>
        </div>
      </Focus>
    )
  }

  const check = () => {
    const right = pick === r.answer
    if (right) setScore((s) => s + 1)
    else setMissed((m) => [...m, r.group])
    setState(right ? 'right' : 'wrong')
  }
  const next = () => {
    if (i + 1 >= rounds.length) gainXp(10)
    setI(i + 1)
    setPick(null)
    setState('idle')
  }
  const target = r.options[r.answer]

  return (
    <Focus progress={i / rounds.length} onClose={close}>
      <div key={`${round}-${i}`} className="pop">
        <h2 className="mb-1 text-2xl font-black">Which word do you hear?</h2>
        <p className="mb-6 text-sm font-semibold text-mute">{set.hint}</p>
        <div className="mb-6 flex items-center justify-center gap-3">
          <button aria-label="Play again" onClick={() => play(target)} className="btn btn-sky h-20 w-20 text-3xl">🔊</button>
          <button aria-label="Play slower" onClick={() => play(target, true)} className="btn btn-ghost h-20 w-20 text-3xl">🐢</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {r.options.map((x, k) => (
            <Choice
              key={x.w}
              x={x}
              disabled={state !== 'idle'}
              cls={state !== 'idle' && k === r.answer ? 'good' : state === 'wrong' && k === pick ? 'bad' : pick === k ? 'sel' : ''}
              onPick={() => setPick(k)}
              onPlay={() => play(x)}
              showPlay={state !== 'idle'}
            />
          ))}
        </div>
        {state !== 'idle' && <p className="pop mt-4 text-center text-sm font-bold text-mute">Tap 🔊 next to each word to compare them.</p>}
      </div>
      <CheckBar
        state={state}
        canCheck={pick !== null}
        onCheck={check}
        onNext={next}
        correctText={<><Word t={target.w} readings /> · {target.m}</>}
      />
    </Focus>
  )
}
