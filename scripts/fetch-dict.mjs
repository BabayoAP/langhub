// Builds the "bring your own text" dictionaries (F11) as compact TSV in public/dict/.
//   zh.tsv  from CC-CEDICT (MDBG), CC BY-SA 4.0:  simp \t trad (empty if same) \t pinyin (numbered) \t senses
//   ja.tsv  from JMdict (EDRDG) via jmdict-simplified, common words, CC BY-SA 4.0:
//           forms (|) \t readings (|) \t part-of-speech codes (,) \t senses
// Senses are "; "-separated, at most MAX_SENSES. Run: npm run fetch:dict
import { mkdirSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'

const MAX_SENSES = 3
const OUT = new URL('../public/dict/', import.meta.url)
mkdirSync(OUT, { recursive: true })

async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'langhub-dict-builder' } })
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

const clean = (s) => s.replace(/[\t\n\r]/g, ' ')

async function cedict() {
  const txt = gunzipSync(await get('https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz')).toString('utf8')
  const rows = []
  for (const line of txt.split('\n')) {
    const m = line.match(/^(\S+) (\S+) \[([^\]]+)\] \/(.+)\/\s*$/)
    if (!m) continue
    const senses = m[4].split('/').filter((x) => x && !x.startsWith('CL:')).slice(0, MAX_SENSES)
    if (senses.length) rows.push([m[2], m[1] === m[2] ? '' : m[1], m[3], clean(senses.join('; '))].join('\t'))
  }
  writeFileSync(new URL('zh.tsv', OUT), rows.join('\n') + '\n')
  console.log(`zh.tsv: ${rows.length} entries`)
}

/** First file in a .tgz (single-file archive). */
function untarFirst(tgz) {
  const tar = gunzipSync(tgz)
  const size = parseInt(tar.subarray(124, 136).toString('ascii').replace(/\0.*$/, '').trim(), 8)
  return tar.subarray(512, 512 + size).toString('utf8')
}

async function jmdict() {
  const rel = JSON.parse((await get('https://api.github.com/repos/scriptin/jmdict-simplified/releases/latest')).toString('utf8'))
  const asset = rel.assets.find((a) => /^jmdict-eng-common-.*\.json\.tgz$/.test(a.name))
  if (!asset) throw new Error('jmdict-eng-common asset not found in ' + rel.tag_name)
  const data = JSON.parse(untarFirst(await get(asset.browser_download_url)))
  const rows = []
  for (const w of data.words) {
    const forms = w.kanji.filter((k) => !k.tags.includes('sK')).map((k) => k.text)
    const readings = w.kana.filter((k) => !k.tags.includes('sk')).map((k) => k.text)
    const pos = [...new Set(w.sense.flatMap((s) => s.partOfSpeech))]
    const senses = w.sense.slice(0, MAX_SENSES).map((s) => s.gloss.map((g) => g.text).join(', '))
    rows.push([forms.join('|'), readings.join('|'), pos.join(','), clean(senses.join('; '))].join('\t'))
  }
  writeFileSync(new URL('ja.tsv', OUT), rows.join('\n') + '\n')
  console.log(`ja.tsv: ${rows.length} entries (JMdict ${rel.tag_name})`)
}

await cedict()
await jmdict()
