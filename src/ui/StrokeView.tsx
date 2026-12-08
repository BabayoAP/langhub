import HanziWriter from 'hanzi-writer'
import { useEffect, useRef, useState } from 'react'
import { strokeMatches, type Pt } from '../core/strokeMatch'
import type { StrokeSource } from '../core/types'

const svgCache = new Map<StrokeSource, Promise<Record<string, string[]>>>()

/** Stroke-order animation (and, for hanzi-writer, a "write it" quiz). */
export function StrokeView({ char, source, size = 200 }: { char: string; source: StrokeSource; size?: number }) {
  if (source.type === 'none') return null
  if (source.type === 'hanzi-writer') return <HanziStroke key={char} char={char} size={size} />
  return <SvgStroke key={char} char={char} source={source} size={size} />
}

function Grid({ size }: { size: number }) {
  return (
    <svg width={size} height={size} className="pointer-events-none absolute inset-0 text-gray-200" aria-hidden>
      <rect x="1" y="1" width={size - 2} height={size - 2} fill="none" stroke="currentColor" strokeWidth="2" rx="12" />
      <line x1={size / 2} y1="0" x2={size / 2} y2={size} stroke="currentColor" strokeDasharray="6 6" />
      <line x1="0" y1={size / 2} x2={size} y2={size / 2} stroke="currentColor" strokeDasharray="6 6" />
    </svg>
  )
}

function HanziStroke({ char, size }: { char: string; size: number }) {
  const el = useRef<HTMLDivElement>(null)
  const writer = useRef<HanziWriter | null>(null)
  const [mode, setMode] = useState<'view' | 'quiz' | 'error'>('view')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!el.current) return
    el.current.innerHTML = ''
    writer.current = HanziWriter.create(el.current, char, {
      width: size, height: size, padding: 12, showOutline: true,
      strokeColor: '#1f2937', radicalColor: '#059669', outlineColor: '#e5e7eb',
      drawingColor: '#0284c7', highlightColor: '#38bdf8',
      strokeAnimationSpeed: 1.2, delayBetweenStrokes: 180,
      onLoadCharDataError: () => setMode('error'),
    })
    writer.current.animateCharacter()
    return () => writer.current?.cancelQuiz()
  }, [char, size])

  const replay = () => {
    writer.current?.cancelQuiz()
    setMode('view')
    setMsg('')
    writer.current?.showCharacter()
    writer.current?.animateCharacter()
  }
  const quiz = () => {
    setMode('quiz')
    setMsg('Draw each stroke in order.')
    writer.current?.hideCharacter()
    writer.current?.quiz({
      onMistake: () => setMsg('Try that stroke again. The hint shows after 3 misses.'),
      onCorrectStroke: (d) => setMsg(`Stroke ${d.strokeNum + 1} ✓`),
      onComplete: (s) => setMsg(s.totalMistakes === 0 ? 'Perfect! 🎉' : `Done with ${s.totalMistakes} miss${s.totalMistakes === 1 ? '' : 'es'}.`),
    })
  }

  if (mode === 'error')
    return <div className="text-sm font-bold text-mute">Stroke data couldn't load (offline?).</div>
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="paper relative" style={{ width: size, height: size }}>
        <Grid size={size} />
        <div ref={el} className="relative" />
      </div>
      <div className="flex gap-2">
        <button className="btn btn-ghost px-3 py-2 text-xs" onClick={replay}>▶ Strokes</button>
        <button className="btn btn-ghost px-3 py-2 text-xs" onClick={quiz}>✍ Write it</button>
      </div>
      <div className="h-5 text-sm font-bold text-mute">{mode === 'quiz' ? msg : ''}</div>
    </div>
  )
}

function SvgStroke({ char, source, size }: { char: string; source: Extract<StrokeSource, { type: 'svg' }>; size: number }) {
  const [paths, setPaths] = useState<string[] | null>(null)
  const [run, setRun] = useState(0)
  const [quiz, setQuiz] = useState(false)
  useEffect(() => {
    let p = svgCache.get(source)
    if (!p) {
      p = source.load()
      svgCache.set(source, p)
    }
    let live = true
    p.then((d) => live && setPaths(d[char] ?? []))
    return () => {
      live = false
    }
  }, [char, source])

  if (!paths) return <div style={{ width: size, height: size }} />
  if (!paths.length) return <div className="text-sm font-bold text-mute">No stroke data for {char}.</div>
  if (quiz) return <TraceQuiz paths={paths} size={size} onExit={() => setQuiz(false)} />
  const per = 0.55
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="paper relative" style={{ width: size, height: size }}>
        <Grid size={size} />
        <svg key={run} viewBox="0 0 109 109" width={size} height={size} className="relative">
          {paths.map((d, i) => (
            <path key={'o' + i} d={d} fill="none" stroke="#e5e7eb" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {paths.map((d, i) => (
            <path
              key={i} d={d} fill="none" stroke="#1f2937" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1}
              style={{ animation: `draw ${per}s ease-in-out ${i * (per + 0.15)}s forwards` }}
            />
          ))}
          {paths.map((d, i) => {
            const m = d.match(/^M\s*([\d.]+)[,\s]+([\d.]+)/)
            return m ? (
              <text key={'n' + i} x={+m[1] - 4} y={+m[2] - 2} fontSize="7" fontWeight="800" fill="#059669">{i + 1}</text>
            ) : null
          })}
        </svg>
      </div>
      <div className="flex gap-2">
        <button className="btn btn-ghost px-3 py-2 text-xs" onClick={() => setRun((r) => r + 1)}>▶ Strokes ({paths.length})</button>
        <button className="btn btn-ghost px-3 py-2 text-xs" onClick={() => setQuiz(true)}>✍ Write it</button>
      </div>
    </div>
  )
}

/** Trace each stroke in order over a faint outline; 3 misses on a stroke shows a hint. */
function TraceQuiz({ paths, size, onExit }: { paths: string[]; size: number; onExit: () => void }) {
  const svg = useRef<SVGSVGElement>(null)
  const refs = useRef<(SVGPathElement | null)[]>([])
  const [done, setDone] = useState(0)
  const [drawing, setDrawing] = useState<Pt[] | null>(null)
  const [misses, setMisses] = useState(0)
  const [total, setTotal] = useState(0)
  const [flash, setFlash] = useState<'bad' | null>(null)
  const finished = done >= paths.length

  const toLocal = (e: React.PointerEvent): Pt => {
    const r = svg.current!.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 109, ((e.clientY - r.top) / r.height) * 109]
  }
  const sample = (el: SVGPathElement): Pt[] => {
    const len = el.getTotalLength()
    return Array.from({ length: 24 }, (_, k) => {
      const pt = el.getPointAtLength((k / 23) * len)
      return [pt.x, pt.y] as Pt
    })
  }
  const end = () => {
    if (!drawing || finished) return setDrawing(null)
    const el = refs.current[done]
    if (el && strokeMatches(sample(el), drawing)) {
      setDone(done + 1)
      setMisses(0)
    } else if (drawing.length > 2) {
      setMisses((m) => m + 1)
      setTotal((t) => t + 1)
      setFlash('bad')
      setTimeout(() => setFlash(null), 300)
    }
    setDrawing(null)
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="paper relative touch-none" style={{ width: size, height: size }}>
        <Grid size={size} />
        <svg
          ref={svg} viewBox="0 0 109 109" width={size} height={size} className={`relative cursor-crosshair ${flash ? 'shake' : ''}`}
          onPointerDown={(e) => {
            ;(e.target as Element).setPointerCapture?.(e.pointerId)
            setDrawing([toLocal(e)])
          }}
          onPointerMove={(e) => drawing && setDrawing([...drawing, toLocal(e)])}
          onPointerUp={end}
          onPointerCancel={() => setDrawing(null)}
        >
          {paths.map((d, i) => (
            <path
              key={i} ref={(el) => { refs.current[i] = el }} d={d} fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
              stroke={i < done ? '#1f2937' : i === done && misses >= 3 ? '#38bdf8' : '#f1f5f9'}
            />
          ))}
          {drawing && (
            <polyline points={drawing.map((p) => p.join(',')).join(' ')} fill="none" stroke={flash ? '#f43f5e' : '#0284c7'} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
      </div>
      <div className="h-5 text-sm font-bold text-mute">
        {finished ? (total === 0 ? 'Perfect! 🎉' : `Done with ${total} miss${total === 1 ? '' : 'es'}.`) : misses >= 3 ? 'Follow the blue stroke.' : `Stroke ${done + 1} of ${paths.length}`}
      </div>
      <div className="flex gap-2">
        <button className="btn btn-ghost px-3 py-2 text-xs" onClick={() => (setDone(0), setTotal(0), setMisses(0))}>↺ Again</button>
        <button className="btn btn-ghost px-3 py-2 text-xs" onClick={onExit}>▶ Watch</button>
      </div>
    </div>
  )
}
