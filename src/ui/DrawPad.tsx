import { useRef, useState } from 'react'
import type { Pt } from '../core/strokeMatch'

const line = (p: Pt[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')

/** A square to draw a character in, with a dashed centre cross, Undo and Clear. Points are in 0..size. */
export function DrawPad({ strokes, onChange, size = 280, disabled = false }: { strokes: Pt[][]; onChange: (s: Pt[][]) => void; size?: number; disabled?: boolean }) {
  const [cur, setCur] = useState<Pt[] | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const at = (e: React.PointerEvent): Pt => {
    const r = svg.current!.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * size, ((e.clientY - r.top) / r.height) * size]
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        ref={svg} viewBox={`0 0 ${size} ${size}`} width={size} height={size}
        className="touch-none rounded-2xl border-2 border-line bg-surface"
        onPointerDown={(e) => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); setCur([at(e)]) }}
        onPointerMove={(e) => cur && setCur([...cur, at(e)])}
        onPointerUp={() => {
          // A tap is a dot: keep it as a tiny stroke.
          if (cur) onChange([...strokes, cur.length > 1 ? cur : [cur[0], [cur[0][0] + 1, cur[0][1] + 1]]])
          setCur(null)
        }}
        aria-label="Drawing area"
      >
        <line x1={size / 2} y1="0" x2={size / 2} y2={size} className="stroke-gray-200" strokeDasharray="6 6" />
        <line x1="0" y1={size / 2} x2={size} y2={size / 2} className="stroke-gray-200" strokeDasharray="6 6" />
        {[...strokes, ...(cur ? [cur] : [])].map((s, i) => (
          <path key={i} d={line(s)} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
      <div className="flex items-center gap-2">
        <button className="btn btn-ghost" onClick={() => onChange(strokes.slice(0, -1))} disabled={disabled || !strokes.length}>↶ Undo</button>
        <button className="btn btn-ghost" onClick={() => onChange([])} disabled={disabled || !strokes.length}>Clear</button>
        <span className="text-sm font-bold text-mute">{strokes.length} stroke{strokes.length === 1 ? '' : 's'}</span>
      </div>
    </div>
  )
}
