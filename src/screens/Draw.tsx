import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../app/store'
import { loadRefs } from '../app/strokeRefs'
import { candidates, recognize, type Candidate } from '../core/handwriting'
import { deckIndex } from '../core/lookup'
import type { Pt } from '../core/strokeMatch'
import { parseToken } from '../core/tokens'
import { AccentReading, AudioButton, Empty, PageTitle, Word } from '../ui/kit'

const SIZE = 280
const HAN = /[぀-ヿ㐀-鿿々]/

/** Draw a character to find it among the characters of the course and your saved words. */
export function Draw() {
  const { pack, lang } = useApp()
  const deck = useMemo(() => deckIndex(pack, lang), [pack, lang])
  const chars = useMemo(() => {
    const s = new Set<string>()
    for (const set of pack.scripts) for (const it of set.items) if (HAN.test(it.char)) s.add(it.char)
    for (const id of deck.keys()) for (const c of id) if (HAN.test(c)) s.add(c)
    return [...s]
  }, [pack, deck])
  const [cands, setCands] = useState<Candidate[] | null>(null)
  const [progress, setProgress] = useState('')
  const [strokes, setStrokes] = useState<Pt[][]>([])
  const [cur, setCur] = useState<Pt[] | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const svg = useRef<SVGSVGElement>(null)

  useEffect(() => {
    let live = true
    setCands(null)
    loadRefs(pack, chars, (d, t) => live && setProgress(`Loading stroke data ${d}/${t}…`)).then((r) => {
      if (live) { setCands(candidates(r)); setProgress('') }
    })
    return () => { live = false }
  }, [pack, chars])

  const results = useMemo(() => (cands && strokes.length ? recognize(strokes, cands, 8) : []), [cands, strokes])
  useEffect(() => setPicked(null), [strokes])

  if (pack.strokes.type === 'none') return <Empty>Handwriting lookup is for Chinese characters and Japanese kana/kanji.</Empty>

  const at = (e: React.PointerEvent): Pt => {
    const r = svg.current!.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * SIZE, ((e.clientY - r.top) / r.height) * SIZE]
  }
  const words = picked ? [...deck.values()].filter((v) => parseToken(v.w).text.includes(picked)).slice(0, 12) : []
  const item = picked ? pack.scripts.flatMap((s) => s.items).find((i) => i.char === picked) : undefined
  const line = (p: Pt[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')

  return (
    <div>
      <PageTitle sub={`Forgot how to read a character? Draw it. Matches the ${chars.length} characters in your ${pack.name} course and saved words; stroke order helps but needn't be perfect.`}>
        Draw to look up
      </PageTitle>
      <div className="flex flex-col items-start gap-5 md:flex-row">
        <div className="flex flex-col items-center gap-3">
          <svg
            ref={svg} viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE}
            className="touch-none rounded-2xl border-2 border-line bg-surface"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setCur([at(e)]) }}
            onPointerMove={(e) => cur && setCur([...cur, at(e)])}
            onPointerUp={() => { if (cur && cur.length > 1) setStrokes([...strokes, cur]); else if (cur) setStrokes([...strokes, [cur[0], [cur[0][0] + 1, cur[0][1] + 1]]]); setCur(null) }}
            aria-label="Drawing area"
          >
            <line x1={SIZE / 2} y1="0" x2={SIZE / 2} y2={SIZE} className="stroke-gray-200" strokeDasharray="6 6" />
            <line x1="0" y1={SIZE / 2} x2={SIZE} y2={SIZE / 2} className="stroke-gray-200" strokeDasharray="6 6" />
            {[...strokes, ...(cur ? [cur] : [])].map((s, i) => (
              <path key={i} d={line(s)} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </svg>
          <div className="flex gap-2">
            <button className="btn btn-ghost" onClick={() => setStrokes(strokes.slice(0, -1))} disabled={!strokes.length}>↶ Undo</button>
            <button className="btn btn-ghost" onClick={() => setStrokes([])} disabled={!strokes.length}>Clear</button>
          </div>
          <div className="text-sm font-bold text-mute">{strokes.length} stroke{strokes.length === 1 ? '' : 's'}</div>
        </div>

        <div className="flex-1">
          {!cands ? (
            <p className="font-bold text-mute">{progress || 'Loading stroke data…'}</p>
          ) : !strokes.length ? (
            <p className="font-bold text-mute">Draw in the box; matches appear after each stroke.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {results.map((r) => (
                <button
                  key={r.char} lang={pack.locale} onClick={() => setPicked(r.char)}
                  className={`choice h-16 w-16 text-4xl ${picked === r.char ? 'sel' : ''}`}
                >
                  {r.char}
                </button>
              ))}
            </div>
          )}
          {picked && (
            <div className="card pop mt-4 p-4">
              <div className="flex items-center gap-3">
                <span lang={pack.locale} className="text-5xl font-bold">{picked}</span>
                <AudioButton text={item?.speak ?? picked} />
                {item && (
                  <div>
                    <div className="text-xl font-black">{item.reading}</div>
                    {item.meaning && <div className="font-bold text-mute">{item.meaning}</div>}
                  </div>
                )}
              </div>
              {words.length > 0 ? (
                <ul className="mt-3 flex flex-col divide-y-2 divide-line">
                  {words.map((v) => {
                    const t = parseToken(v.w)
                    return (
                      <li key={v.w} className="flex items-center gap-3 py-2">
                        <Word t={v.w} readings={false} className="text-2xl" />
                        <AccentReading text={t.text} reading={t.reading} label={false} className="font-extrabold text-brand-700" />
                        <span className="flex-1 font-semibold text-mute">{v.m}</span>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="mt-2 text-sm font-bold text-mute">Not in any of your words yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
