import { useEffect, useMemo, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { answerOf, buildLesson, nextLessonItems, shuffle, type Exercise } from '../core/exercises'
import type { CharItem, ScriptSet } from '../core/types'
import { AudioButton, CheckBar } from '../ui/kit'
import { Focus } from '../ui/Shell'
import { StrokeView } from '../ui/StrokeView'

export function Lesson({ setId }: { setId: string }) {
  const { pack, lang } = useApp()
  const set = pack.scripts.find((s) => s.id === setId)
  // Build once per mount so mastery updates don't reshuffle mid-lesson.
  const [plan] = useState(() => {
    if (!set) return null
    const items = nextLessonItems(set, lang.chars)
    return { items, queue: buildLesson(set, items, lang.chars) }
  })
  if (!set || !plan) return <div className="p-8">Unknown script set.</div>
  return <LessonRun set={set} items={plan.items} initial={plan.queue} />
}

function LessonRun({ set, items, initial }: { set: ScriptSet; items: CharItem[]; initial: Exercise[] }) {
  const { updateLang, gainXp } = useApp()
  const { finish, stop } = useSession()
  const [queue, setQueue] = useState(initial)
  const [i, setI] = useState(0)
  const [misses, setMisses] = useState<Record<string, number>>({})
  const [done, setDone] = useState(false)
  const total = initial.length

  const advance = (wrongItem?: CharItem, requeue = true) => {
    const again = !!wrongItem && requeue
    if (wrongItem) setMisses((m) => ({ ...m, [wrongItem.id]: (m[wrongItem.id] ?? 0) + 1 }))
    // Duolingo-style: a missed question comes back at the end.
    if (again) setQueue((q) => [...q, q[i]])
    if (i + 1 >= queue.length + (again ? 1 : 0)) complete(wrongItem)
    else setI(i + 1)
  }

  const complete = (lastWrong?: CharItem) => {
    const miss = { ...misses }
    if (lastWrong) miss[lastWrong.id] = (miss[lastWrong.id] ?? 0) + 1
    updateLang((l) => {
      const chars = { ...l.chars }
      for (const it of items) {
        const cur = chars[it.id] ?? 0
        chars[it.id] = Math.max(1, Math.min(5, cur + (miss[it.id] ? 0 : 1)))
      }
      return { ...l, chars }
    })
    const perfect = Object.keys(miss).length === 0
    gainXp(perfect ? 15 : 10)
    setMisses(miss)
    setDone(true)
  }

  if (done) {
    const perfect = Object.keys(misses).length === 0
    return (
      <Focus progress={1} onClose={() => (stop(), go(`/script/${set.id}`))}>
        <div className="pop flex flex-col items-center gap-4 pt-10 text-center">
          <div className="text-7xl">{perfect ? '🏆' : '🎉'}</div>
          <h1 className="text-3xl font-black">{perfect ? 'Flawless!' : 'Lesson complete!'}</h1>
          <p className="font-bold text-mute">+{perfect ? 15 : 10} XP · {items.length} characters practiced</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {items.map((c) => (
              <span key={c.id} className={`rounded-2xl border-2 px-4 py-2 text-2xl font-bold ${misses[c.id] ? 'border-amber-300 bg-amber-50' : 'border-brand-300 bg-brand-50'}`}>
                {c.char}
              </span>
            ))}
          </div>
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish(`/script/${set.id}`)}>Continue</button>
        </div>
      </Focus>
    )
  }

  const ex = queue[i]
  return (
    <Focus progress={Math.min(i, total) / total} onClose={() => (stop(), go(`/script/${set.id}`))}>
      <ExerciseView key={i} ex={ex} set={set} onDone={advance} />
    </Focus>
  )
}

function ExerciseView({ ex, set, onDone }: { ex: Exercise; set: ScriptSet; onDone: (wrong?: CharItem, requeue?: boolean) => void }) {
  switch (ex.kind) {
    case 'intro':
      return <Intro item={ex.item} onDone={() => onDone()} />
    case 'match':
      return <Match items={ex.items} set={set} onDone={(w) => onDone(w, false)} />
    default:
      return <Choice ex={ex} set={set} onDone={onDone} />
  }
}

function Intro({ item, onDone }: { item: CharItem; onDone: () => void }) {
  const { pack, say, textLocale, show } = useApp()
  useEffect(() => say(item.speak ?? item.char), [item]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pop flex flex-col items-center gap-4 text-center">
      <div className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold uppercase text-sky-700">New character</div>
      <div lang={textLocale} className="text-8xl font-bold">{show(item.alt ? `${item.char}{${item.alt}}` : item.char)}</div>
      <div className="flex items-center gap-3">
        <AudioButton text={item.speak ?? item.char} />
        <div className="text-left">
          <div className="text-2xl font-black">{item.reading}</div>
          {item.meaning && <div className="font-bold text-mute">{item.meaning}</div>}
        </div>
      </div>
      {item.parts && (
        <div className="flex flex-wrap justify-center gap-2 text-sm font-bold text-mute">
          {item.parts.map((p, k) => (
            <span key={k} className="rounded-xl bg-gray-100 px-2 py-1">
              <span lang={pack.locale} className="text-lg text-ink">{p.c}</span> {p.m}
            </span>
          ))}
        </div>
      )}
      {item.note && <p className="max-w-md font-semibold text-amber-800">💡 {item.note}</p>}
      {pack.strokes.type !== 'none' && <StrokeView char={item.char} source={pack.strokes} size={170} />}
      <div className="fixed inset-x-0 bottom-0 border-t-2 border-line bg-surface">
        <div className="mx-auto flex max-w-3xl justify-end px-4 py-4">
          <button className="btn btn-primary min-w-40" onClick={onDone} autoFocus>Got it</button>
        </div>
      </div>
    </div>
  )
}

function Choice({ ex, set, onDone }: { ex: Extract<Exercise, { options: CharItem[] }>; set: ScriptSet; onDone: (wrong?: CharItem) => void }) {
  const { say, textLocale, show } = useApp()
  const [pick, setPick] = useState<string | null>(null)
  const [state, setState] = useState<'idle' | 'right' | 'wrong'>('idle')
  const item = ex.item
  const charText = (c: CharItem) => show(c.alt ? `${c.char}{${c.alt}}` : c.char)
  useEffect(() => {
    if (ex.kind === 'audio') say(item.speak ?? item.char)
  }, [ex]) // eslint-disable-line react-hooks/exhaustive-deps

  const showChars = ex.kind !== 'char-to-answer'
  const prompt =
    ex.kind === 'audio' ? 'What do you hear?' : ex.kind === 'char-to-answer' ? (set.quiz === 'meaning' ? 'What does this mean?' : 'How is this read?') : 'Which character is it?'
  const check = () => {
    const ok = pick === item.id
    setState(ok ? 'right' : 'wrong')
    if (ok && ex.kind !== 'audio') say(item.speak ?? item.char)
  }
  return (
    <div className="pop">
      <h2 className="mb-6 text-2xl font-black">{prompt}</h2>
      <div className="mb-8 flex justify-center">
        {ex.kind === 'audio' && <AudioButton size="lg" text={item.speak ?? item.char} />}
        {ex.kind === 'char-to-answer' && <div lang={textLocale} className="text-8xl font-bold">{charText(item)}</div>}
        {ex.kind === 'answer-to-char' && <div className="rounded-2xl bg-gray-100 px-6 py-4 text-3xl font-black">{answerOf(set, item)}</div>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {ex.options.map((o) => {
          const cls =
            state !== 'idle' && o.id === item.id ? 'good' : state === 'wrong' && o.id === pick ? 'bad' : pick === o.id ? 'sel' : ''
          return (
            <button key={o.id} disabled={state !== 'idle'} onClick={() => setPick(o.id)} className={`choice ${cls} ${showChars ? 'py-5 text-4xl' : 'text-lg'}`}>
              {showChars ? <span lang={textLocale}>{charText(o)}</span> : answerOf(set, o)}
            </button>
          )
        })}
      </div>
      <CheckBar
        state={state}
        canCheck={!!pick}
        onCheck={check}
        onNext={() => onDone(state === 'wrong' ? item : undefined)}
        correctText={<span><span lang={textLocale}>{charText(item)}</span> = {answerOf(set, item)}</span>}
      />
    </div>
  )
}

function Match({ items, set, onDone }: { items: CharItem[]; set: ScriptSet; onDone: (wrong?: CharItem) => void }) {
  const { say, textLocale, show } = useApp()
  const left = useMemo(() => shuffle(items), [items])
  const right = useMemo(() => shuffle(items), [items])
  const [selL, setSelL] = useState<string | null>(null)
  const [selR, setSelR] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [bad, setBad] = useState<string[]>([])
  const [firstMiss, setFirstMiss] = useState<CharItem | undefined>()

  useEffect(() => {
    if (!selL || !selR) return
    if (selL === selR) {
      const it = items.find((c) => c.id === selL)!
      say(it.speak ?? it.char)
      setMatched((m) => [...m, selL])
    } else {
      setBad([selL, selR])
      setFirstMiss((f) => f ?? items.find((c) => c.id === selL))
      setTimeout(() => setBad([]), 400)
    }
    setSelL(null)
    setSelR(null)
  }, [selL, selR]) // eslint-disable-line react-hooks/exhaustive-deps

  const allDone = matched.length === items.length
  const btn = (side: 'L' | 'R', c: CharItem) => {
    const isMatched = matched.includes(c.id)
    const sel = side === 'L' ? selL === c.id : selR === c.id
    const isBad = bad.includes(c.id) && ((side === 'L' && bad[0] === c.id) || (side === 'R' && bad[1] === c.id))
    return (
      <button
        key={side + c.id}
        disabled={isMatched}
        onClick={() => (side === 'L' ? setSelL(c.id) : setSelR(c.id))}
        className={`choice ${isMatched ? 'done good' : isBad ? 'bad shake' : sel ? 'sel' : ''} ${side === 'L' ? 'text-3xl' : 'text-base'}`}
      >
        {side === 'L' ? <span lang={textLocale}>{show(c.alt ? `${c.char}{${c.alt}}` : c.char)}</span> : answerOf(set, c)}
      </button>
    )
  }
  return (
    <div className="pop">
      <h2 className="mb-6 text-2xl font-black">Tap the matching pairs</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3">{left.map((c) => btn('L', c))}</div>
        <div className="flex flex-col gap-3">{right.map((c) => btn('R', c))}</div>
      </div>
      <CheckBar state={allDone ? 'right' : 'idle'} canCheck={false} onCheck={() => {}} onNext={() => onDone(firstMiss)} />
    </div>
  )
}
