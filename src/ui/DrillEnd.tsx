import type { ReactNode } from 'react'
import { Focus } from './Shell'

/** Says where missed answers went (F26). */
export function ComesBack() {
  return (
    <p className="text-sm font-semibold text-mute">
      What you missed comes back tomorrow in <a href="#/mistakes" className="font-extrabold text-sky-600">Mistakes</a>.
    </p>
  )
}

/** End screen shared by the 10-round drills: score, +10 XP line, what to look at again, two buttons. */
export function DrillEnd({ emoji, score, total, praise, againTitle, onClose, onAgain, onContinue, children }: {
  emoji: string
  score: number
  total: number
  /** Lines for 9+, 7-8 and fewer right. */
  praise: [string, string, string]
  againTitle: string
  onClose: () => void
  onAgain: () => void
  onContinue: () => void
  /** The missed items; the box is hidden when there are none. */
  children?: ReactNode
}) {
  return (
    <Focus progress={1} onClose={onClose}>
      <div className="pop flex flex-col items-center gap-3 pt-8 text-center">
        <div className="text-7xl">{emoji}</div>
        <h1 className="text-3xl font-black">{score}/{total} right</h1>
        <p className="font-bold text-mute">+10 XP · {score >= 9 ? praise[0] : score >= 7 ? praise[1] : praise[2]}</p>
        {score < total && <ComesBack />}
        {score < total && children && (
          <div className="card mt-4 w-full p-4 text-left">
            <div className="mb-2 font-black">{againTitle}</div>
            {children}
          </div>
        )}
        <div className="mt-6 flex gap-3">
          <button className="btn btn-sky min-w-36" onClick={onAgain}>Another round</button>
          <button className="btn btn-primary min-w-36" onClick={onContinue}>Continue</button>
        </div>
      </div>
    </Focus>
  )
}
