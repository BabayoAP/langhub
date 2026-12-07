import { initialProgress, type Progress } from './progress'

/** Storage behind an interface so a server-backed adapter can replace localStorage later. */
export interface StorageAdapter {
  load(): Progress | null
  save(p: Progress): void
}

const KEY = 'langhub.progress.v1'

export const localStorageAdapter: StorageAdapter = {
  load() {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? migrate(JSON.parse(raw)) : null
    } catch {
      return null
    }
  },
  save(p) {
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {
      /* quota or private mode: keep working in memory */
    }
  },
}

export function memoryAdapter(start: Progress | null = null): StorageAdapter {
  let v = start
  return { load: () => v, save: (p) => (v = p) }
}

/** Fill in fields missing from older or hand-edited saves. */
export function migrate(raw: unknown): Progress {
  const base = initialProgress()
  if (!raw || typeof raw !== 'object') throw new Error('Not a LangHub save')
  const r = raw as Partial<Progress>
  if (r.version !== 1) throw new Error('Unknown save version')
  return {
    ...base,
    ...r,
    settings: { ...base.settings, ...r.settings },
    streak: { ...base.streak, ...r.streak },
    langs: r.langs ?? {},
    xpByDay: r.xpByDay ?? {},
  }
}

export function exportJson(p: Progress): string {
  return JSON.stringify(p, null, 2)
}

export function importJson(text: string): Progress {
  return migrate(JSON.parse(text))
}
