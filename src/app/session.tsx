import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { go } from './router'

/** The "Start today" flow: an ordered list of routes; each screen calls finish() when done. */
export interface SessionStep { route: string; label: string }

interface SessionState {
  steps: SessionStep[] | null
  index: number
  start: (steps: SessionStep[]) => void
  /** Called by a screen when its activity is complete. */
  finish: (fallback: string) => void
  stop: () => void
}

const Ctx = createContext<SessionState | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [steps, setSteps] = useState<SessionStep[] | null>(null)
  const [index, setIndex] = useState(0)

  const start = useCallback((s: SessionStep[]) => {
    setSteps(s)
    setIndex(0)
    go(s[0].route)
  }, [])

  const finish = useCallback(
    (fallback: string) => {
      if (!steps) return go(fallback)
      const next = index + 1
      if (next >= steps.length) {
        setSteps(null)
        setIndex(0)
        go('/done')
      } else {
        setIndex(next)
        go(steps[next].route)
      }
    },
    [steps, index],
  )

  const stop = useCallback(() => {
    setSteps(null)
    setIndex(0)
  }, [])

  return <Ctx.Provider value={{ steps, index, start, finish, stop }}>{children}</Ctx.Provider>
}

export function useSession(): SessionState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSession outside SessionProvider')
  return v
}
