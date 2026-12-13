// Screens load on first visit (F19), so the first page only downloads React, the active screen and the
// packs. Every chunk is still precached by the service worker (build/offline.ts), so offline is unchanged.
import { lazy, type ComponentType } from 'react'

const RELOADED = 'langhub-chunk-reload'

/** A screen that loads when first shown. `load` resolves to the component (screens use named exports). */
export function lazyScreen<P extends object>(load: () => Promise<ComponentType<P>>) {
  return lazy(() =>
    load().then(
      (C) => {
        sessionStorage.removeItem(RELOADED)
        return { default: C }
      },
      (err: unknown) => {
        // After a new deploy, a tab opened before it can ask for files that are gone: reload once for the new ones.
        if (!sessionStorage.getItem(RELOADED)) {
          sessionStorage.setItem(RELOADED, '1')
          location.reload()
          return new Promise<never>(() => {})
        }
        throw err
      },
    ),
  )
}
