// Build-time: download KanjiVG stroke paths (CC BY-SA 3.0, https://kanjivg.tagaini.net)
// for every Japanese script character and write src/packs/ja/strokes.json.
// Usage: node scripts/fetch-kanjivg.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const src = ['src/packs/ja/kana.ts', 'src/packs/ja/kanji.ts'].map((f) => readFileSync(f, 'utf8')).join('\n')
const hira = [...new Set(src.match(/[ぁ-ん]/g))]
const kata = hira.map((c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
const kanji = [...new Set(readFileSync('src/packs/ja/kanji.ts', 'utf8').match(/K\('(.)'/g).map((m) => m[3]))]
const chars = [...hira, ...kata, ...kanji]

const out = {}
const failed = []
for (const c of chars) {
  const hex = c.codePointAt(0).toString(16).padStart(5, '0')
  const res = await fetch(`https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex}.svg`)
  if (!res.ok) { failed.push(c); continue }
  const svg = await res.text()
  out[c] = [...svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1])
}
writeFileSync('src/packs/ja/strokes.json', JSON.stringify(out))
console.log(`wrote ${Object.keys(out).length} characters`, failed.length ? `failed: ${failed.join('')}` : '')
