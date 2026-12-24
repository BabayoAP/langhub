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
