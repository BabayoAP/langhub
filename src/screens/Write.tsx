import { useCallback, useEffect, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { loadRefs } from '../app/strokeRefs'
import { candidates, type Candidate } from '../core/handwriting'
import type { Pt } from '../core/strokeMatch'
import type { CharItem, ScriptSet } from '../core/types'
import { gradeWriting, writable, writingRounds, type WritingResult } from '../core/writing'
import { DrawPad } from '../ui/DrawPad'
import { AudioButton, CheckBar, Empty, PageTitle } from '../ui/kit'
import { Focus } from '../ui/Shell'
import { StrokeView } from '../ui/StrokeView'

/** F20: write characters from memory. Hub: one card per script set. */
export function Write() {
  const { pack, lang } = useApp()
  if (pack.strokes.type === 'none') return <Empty>Writing practice is for Chinese characters and Japanese kana and kanji.</Empty>
  return (
    <div>
      <PageTitle sub="Reading a character isn't the same as writing it. See its sound and meaning, write it, and the app checks your drawing.">
        Write from memory
      </PageTitle>
      <div className="my-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {pack.scripts.map((s) => {
          const learned = s.items.filter((it) => lang.chars[it.id]).length
          return (
            <div key={s.id} className="card flex flex-col gap-3 p-4">
              <div className="flex items-center gap-3">
                <span lang={pack.locale} className="text-3xl font-black">{s.badge}</span>
                <span>
                  <span className="block font-black">{s.name}</span>
                  <span className="block text-sm font-bold text-mute">{learned} of {s.items.length} learned</span>
                </span>
              </div>
              {learned ? (
                <button className="btn btn-primary py-3 text-sm" onClick={() => go(`/write/${s.id}`)}>✏️ Write {Math.min(10, learned)}</button>
              ) : (
                <button className="btn btn-ghost py-3 text-sm" onClick={() => go(`/script/${s.id}`)}>Learn some in Script first</button>
              )}
            </div>
          )
        })}
      </div>
      <p className="text-sm font-semibold text-mute">
        Only characters you've learned in Script come up, the least practised first. Stroke order and size needn't be perfect, but the
        shape has to be closer to the asked character than to any other in the set.
      </p>
    </div>
  )
}

/** One round of up to 10 characters from a set. */
export function WriteDrill({ setId }: { setId: string }) {
  const { pack, lang, p } = useApp()
  const { stop } = useSession()
  const set = pack.scripts.find((s) => s.id === setId)
  // The form shown is the one the learner reads (Traditional when chosen in Settings).
  const shown = useCallback((it: CharItem) => (p.settings.useVariant && it.alt ? it.alt : it.char), [p.settings.useVariant])
  const [data, setData] = useState<{ cands: Candidate[]; rounds: CharItem[] } | null>(null)
  const [progress, setProgress] = useState('')

  useEffect(() => {
    if (!set || pack.strokes.type === 'none') return
    let live = true
    const chars = set.items.map(shown)
    loadRefs(pack, chars, (d, t) => live && setProgress(`Loading stroke data ${d}/${t}…`)).then((refs) => {
      if (!live) return
      // Rounds are picked once per visit; the mastery read here doesn't change during it.
      const pool = writable(set.items, lang.chars, (it) => !!refs[shown(it)])
      setData({ cands: candidates(refs), rounds: writingRounds(pool, lang.chars, 10) })
    })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pack, set, shown])

  const close = () => (stop(), go('/write'))
  if (!set || pack.strokes.type === 'none') return <Focus progress={0} onClose={close}><Empty>No such character set.</Empty></Focus>
  if (!data) return <Focus progress={0} onClose={close}><p className="pt-16 text-center font-bold text-mute">{progress || 'Loading stroke data…'}</p></Focus>
  if (!data.rounds.length)
    return (
      <Focus progress={0} onClose={close}>
        <Empty>Learn a few {set.name} in Script first, then come back to write them.</Empty>
      </Focus>
    )
  return <WriteRounds set={set} cands={data.cands} rounds={data.rounds} shown={shown} onClose={close} />
}

/** The rounds themselves, once the stroke data has loaded. */
export function WriteRounds({ set, cands, rounds, shown, onClose: close }: { set: ScriptSet; cands: Candidate[]; rounds: CharItem[]; shown: (it: CharItem) => string; onClose: () => void }) {
  const { pack, gainXp } = useApp()
  const { finish } = useSession()
  const [i, setI] = useState(0)
  const [strokes, setStrokes] = useState<Pt[][]>([])
  const [result, setResult] = useState<(WritingResult & { gaveUp?: boolean; overruled?: boolean }) | null>(null)
  const [score, setScore] = useState(0)

  const item = rounds[i]
  if (!item)
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
          <div className="text-7xl">✏️</div>
          <h1 className="text-3xl font-black">{score}/{rounds.length} written</h1>
          <p className="font-bold text-mute">+10 XP · {score >= rounds.length * 0.8 ? 'Your hand remembers them.' : 'Writing sticks with practice. Try another round.'}</p>
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/write')}>Continue</button>
        </div>
      </Focus>
    )

  const target = shown(item)
  const check = () => {
    const r = gradeWriting(strokes, target, cands)
    if (r.ok) setScore((s) => s + 1)
    setResult(r)
  }
  const giveUp = () => setResult({ ok: false, read: null, drawn: strokes.length, expected: cands.find((c) => c.char === target)?.shape.length ?? 0, orderOff: false, gaveUp: true })
  const overrule = () => {
    setScore((s) => s + 1)
    setResult((r) => r && { ...r, ok: true, overruled: true })
  }
  const next = () => {
    if (i + 1 >= rounds.length) gainXp(10)
    setI(i + 1)
    setStrokes([])
    setResult(null)
  }
  const state = !result ? 'idle' : result.ok ? 'right' : 'wrong'
  const strokeNote =
    result && !result.gaveUp && result.drawn !== result.expected
      ? `${target} has ${result.expected} stroke${result.expected === 1 ? '' : 's'}; you drew ${result.drawn}.`
      : result?.orderOff
        ? 'Right shape. Check the stroke order below.'
        : undefined

  return (
    <Focus progress={i / rounds.length} onClose={close}>
      <div key={i} className="pop flex flex-col items-center gap-4">
        <h2 className="self-start text-2xl font-black">Write it in {set.name}</h2>
        <div className="flex items-center gap-3 text-center">
          <div>
            <div className="text-3xl font-black">{set.quiz === 'reading' ? item.reading : item.meaning ?? item.reading}</div>
            {set.quiz === 'meaning' && <div lang={pack.locale} className="font-bold text-mute">{item.reading}</div>}
          </div>
          <AudioButton size="sm" text={item.speak ?? item.char} />
        </div>
        <DrawPad strokes={strokes} onChange={setStrokes} disabled={!!result} />
        {state === 'idle' && <button className="text-sm font-extrabold text-sky-600" onClick={giveUp}>I don't remember, show me</button>}
        {result && (
          <div className="pop card flex w-full flex-col items-center gap-2 p-4 text-center">
            <div className="flex items-center gap-4">
              <span lang={pack.locale} className="text-6xl font-bold">{target}</span>
              {!result.ok && result.read && result.read !== target && (
                <span className="text-sm font-bold text-mute">
                  Your drawing looks most like <span lang={pack.locale} className="text-2xl text-ink">{result.read}</span>
                </span>
              )}
            </div>
            {(!result.ok || result.orderOff) && <StrokeView char={target} source={pack.strokes} size={170} />}
            {!result.ok && !result.gaveUp && (
              <button className="text-sm font-extrabold text-sky-600" onClick={overrule}>I wrote it right, count it</button>
            )}
          </div>
        )}
      </div>
      <CheckBar
        state={state}
        canCheck={strokes.length > 0}
        onCheck={check}
        onNext={next}
        correctText={target}
        hint={result?.overruled ? 'Counted as right.' : strokeNote}
        wrongNote={strokeNote}
      />
    </Focus>
  )
}
