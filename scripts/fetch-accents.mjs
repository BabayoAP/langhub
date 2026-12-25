// Build-time: look up the pitch accent of every Japanese study word in Kanjium
// (CC BY-SA 4.0, https://github.com/mifunetoshiro/kanjium) and write
// src/packs/ja/accents.json as { "text|reading": [accent, ...] }.
// Only our own words are kept, so the app ships a few KB instead of 3 MB.
// Usage: npm run fetch:accents
import { writeFileSync } from 'node:fs'
import { VOCAB } from '../src/packs/ja/content.ts'
import { parseToken } from '../src/core/tokens.ts'

const URL = 'https://raw.githubusercontent.com/mifunetoshiro/kanjium/master/data/source_files/raw/accents.txt'

// Kana-only study words: Kanjium lists them under a kanji spelling. Picked by meaning.
const SPELLING = {
  あなた: '貴方', する: '為る', おいしい: '美味しい', いい: '良い', ここ: '此処', どこ: '何処',
  ありがとう: '有難う', すみません: '済みません', ちょっと: '一寸', とても: '迚も', 一緒に: '一緒',
  あれ: '彼', きれい: '綺麗', すし: '寿司', ある: '有る', いる: '居る',
  いくら: '幾ら', いつ: '何時', どうして: '如何して', たくさん: '沢山',
}

const res = await fetch(URL)
if (!res.ok) throw new Error(`download failed: ${res.status}`)
const table = new Map()
for (const line of (await res.text()).split('\n')) {
  const [word, reading, accent] = line.split('\t')
  if (!accent) continue
  // Some rows mark the part of speech: "(名)1,(副)1,0".
  table.set(`${word}|${reading || word}`, [...new Set(accent.replace(/\([^)]*\)/g, '').split(',').map(Number))])
}

const out = {}
const missing = []
for (const v of VOCAB) {
  const t = parseToken(v.w)
  const word = SPELLING[t.text] ?? t.text
  // 一緒に: the accent of 一緒 holds for the whole reading (に just continues it)
  const reading = t.text === '一緒に' ? 'いっしょ' : t.reading
  const found = table.get(`${word}|${reading}`) ?? table.get(`${word}|${word}`)
  if (found) out[`${t.text}|${t.reading}`] = found
  else missing.push(t.text)
}
writeFileSync('src/packs/ja/accents.json', JSON.stringify(out, null, 0) + '\n')
console.log(`wrote ${Object.keys(out).length}/${VOCAB.length} words`, missing.length ? `no accent: ${missing.join(' ')}` : '')
