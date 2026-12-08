import { useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { listeningDrills } from '../core/listening'
import { Empty } from '../ui/kit'
import { Focus } from '../ui/Shell'
import { DrillRun } from './Grammar'

/** F9: listening practice. Sentences are heard first; text and translation appear after checking. */
export function Listen() {
  const { pack, lang, gainXp } = useApp()
  const { finish, stop } = useSession()
  const [drills] = useState(() => listeningDrills(pack, lang))
  const [done, setDone] = useState<number | null>(null)
  const close = () => (stop(), go('/'))

  if (!drills.length)
    return (
      <Focus progress={0} onClose={close}>
        <Empty>Listening practice for {pack.name} comes with its grammar and stories.</Empty>
      </Focus>
    )

  if (done !== null)
    return (
      <Focus progress={1} onClose={close}>
        <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
          <div className="text-7xl">🎧</div>
          <h1 className="text-3xl font-black">Listening done</h1>
          <p className="font-bold text-mute">{done ? `${done} to listen to again next time.` : 'Everything understood on the first try.'}</p>
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/')}>Continue</button>
        </div>
      </Focus>
    )

  return (
    <DrillRun
        drills={drills}
        onClose={close}
        onComplete={(misses) => {
          gainXp(10)
          setDone(Object.values(misses).reduce((a, b) => a + b, 0))
        }}
    />
  )
}
