// Read the notes out of an Anki package (.apkg / .colpkg). A package is a zip holding the
// collection as SQLite: collection.anki21b (zstd-compressed, Anki 2.1.50+), collection.anki21,
// or collection.anki2 (oldest; in new exports it only holds an "update Anki" stub note).
// Libraries are imported on demand so the app bundle doesn't carry them.

import type { AnkiNote } from './anki'
import { cleanField } from './anki'

type SqlInit = (config?: { locateFile?: (f: string) => string }) => Promise<{ Database: new (data: Uint8Array) => SqlDb }>
interface SqlDb { exec(sql: string): { values: unknown[][] }[]; close(): void }

/** Loads sql.js. The default resolves the wasm file through Vite; tests pass a Node loader. */
export type SqlLoader = () => Promise<{ Database: new (data: Uint8Array) => SqlDb }>

const browserSql: SqlLoader = async () => {
  const [{ default: init }, { default: wasmUrl }] = await Promise.all([
    import('sql.js') as unknown as Promise<{ default: SqlInit }>,
    import('sql.js/dist/sql-wasm.wasm?url') as Promise<{ default: string }>,
  ])
  return init({ locateFile: () => wasmUrl })
}

const ORDER = ['collection.anki21b', 'collection.anki21', 'collection.anki2']

export async function readApkg(data: Uint8Array, loadSql: SqlLoader = browserSql): Promise<AnkiNote[]> {
  const { unzipSync } = await import('fflate')
  const files = unzipSync(data, { filter: (f) => ORDER.includes(f.name) })
  const name = ORDER.find((n) => files[n])
  if (!name) throw new Error('This file has no Anki collection inside. Is it an .apkg?')
  let db: Uint8Array = files[name]
  if (name.endsWith('b')) {
    const { decompress } = await import('fzstd')
    db = decompress(db)
  }
  const SQL = await loadSql()
  const conn = new SQL.Database(db)
  try {
    const rows = conn.exec('SELECT flds FROM notes ORDER BY id')[0]?.values ?? []
    return rows.map((r) => String(r[0]).split('\x1f').map(cleanField)).filter((f) => f.some(Boolean))
  } finally {
    conn.close()
  }
}
