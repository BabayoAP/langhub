// Pre-renders recorded audio for every spoken string using macOS `say` + ffmpeg (run on a Mac).
// Output: public/audio/<lang>/<key>.m4a and public/audio/manifest.json (list of keys per language).
// Usage: node scripts/gen-audio.mjs [lang...]
import { createServer } from 'vite'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const VOICES = { zh: 'Tingting', ja: 'Kyoko', ko: 'Yuna' }
const SCRIPT = { zh: /[㐀-鿿]/g, ja: /[぀-ヿ㐀-鿿]/g, ko: /[가-힣ᄀ-ᇿ]/g }
const only = process.argv.slice(2)

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { PACKS } = await server.ssrLoadModule('/src/packs/all.ts')
const { sentenceText } = await server.ssrLoadModule('/src/core/tokens.ts')
const { audioKey } = await server.ssrLoadModule('/src/core/audioKey.ts')
const { speechFor } = await server.ssrLoadModule('/src/core/contrasts.ts')

// Must match what the player is asked to say (spaced packs keep spaces between words).
const plain = (s, spaced) => sentenceText(s, undefined, spaced)

function harvest(pack) {
  const out = new Set()
  const seen = new WeakSet()
  const re = SCRIPT[pack.id]
  const add = (s) => {
    if (typeof s !== 'string' || s.length > 90) return
    const p = plain(s, pack.spaced).trim()
    if (!p) return
    const letters = p.replace(/[\s.,!?;:'"()、。！？「」…—·・]/g, '')
    if (!letters) return
    const hits = (letters.match(re) ?? []).length
    if (hits / letters.length < 0.6) return
    out.add(p)
  }
  const walk = (v, key) => {
    if (typeof v === 'string') return add(v)
    if (!v || typeof v !== 'object' || seen.has(v)) return
    seen.add(v)
    // item.speak overrides the character; add it too
    if (typeof v.speak === 'string') add(v.speak)
    if (typeof v.said === 'string') add(v.said)
    for (const [k, x] of Object.entries(v)) {
      if (k === 'dictionary' || k === 'strokes' || typeof x === 'function') continue
      walk(x, k)
    }
  }
  walk({ ...pack, dictionary: undefined })
  // Hear the difference may speak a word's reading rather than its text (Japanese kana).
  for (const set of pack.contrasts?.sets ?? []) for (const g of set.groups) for (const x of g) add(speechFor(x.w, pack.contrasts))
  // Tone changes speaks each word as characters.
  for (const x of pack.tones?.changes?.items ?? []) add(x.w)
  // Verb forms speaks each verb and the right answer of every form (worked out by the pack, so not in its data).
  const vf = pack.verbForms
  if (vf) for (const v of vf.verbs) {
    add(speechFor(v.w, vf))
    for (const f of vf.forms) if (!f.classes || f.classes.includes(v.cls)) add(speechFor(vf.conjugate(v, f.id), vf))
  }
  return [...out]
}

const manifest = {}
for (const pack of PACKS) {
  if (!VOICES[pack.id] || (only.length && !only.includes(pack.id))) continue
  const dir = join('public/audio', pack.id)
  mkdirSync(dir, { recursive: true })
  const texts = harvest(pack)
  console.log(pack.id, texts.length, 'strings')
  let made = 0
  for (const t of texts) {
    const key = audioKey(t)
    const file = join(dir, key + '.m4a')
    if (existsSync(file)) continue
    const aiff = join(tmpdir(), `lh-${pack.id}-${key}.aiff`)
    // \`say\` occasionally hangs; give it 30 s and one retry.
    const say = () => execFileSync('say', ['-v', VOICES[pack.id], '-r', '150', '-o', aiff, '--', t], { timeout: 30000 })
    try { say() } catch { say() }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', aiff, '-ac', '1', '-c:a', 'aac', '-b:a', '28k', file])
    execFileSync('rm', [aiff])
    made++
  }
  // Drop clips no string uses any more (edited or removed content).
  const keep = new Set(texts.map((t) => audioKey(t) + '.m4a'))
  const stale = readdirSync(dir).filter((f) => f.endsWith('.m4a') && !keep.has(f))
  for (const f of stale) unlinkSync(join(dir, f))
  console.log(' rendered', made, '· removed', stale.length)
}
for (const id of Object.keys(VOICES)) {
  const dir = join('public/audio', id)
  manifest[id] = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.m4a')).map((f) => f.slice(0, -4)).sort() : []
}
writeFileSync('public/audio/manifest.json', JSON.stringify(manifest))
await server.close()
