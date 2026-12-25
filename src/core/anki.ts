// Anki interop. Export: the learner's deck as an Anki "notes in plain text" file (Anki imports it
// directly: File → Import). Import: Anki text exports, plus .apkg packages via core/apkg.ts.
// An Anki note becomes a LangHub word: the field written in the target script is the word, the
// first field in Latin letters is the meaning; the reading comes from the pack's dictionary when
// it has one (as for words saved from pasted texts).

import { findWord } from './byotext'
import { exampleFor } from './examples'
import { deckIndex, vocabId } from './lookup'
import type { LangProgress } from './progress'
import { parseToken, sentenceText } from './tokens'
import type { Dictionary, LanguagePack, VocabItem } from './types'

/** One Anki note, as plain-text fields. */
export type AnkiNote = string[]

const CJK = /[぀-ヿ㐀-䶿一-鿿가-힯ᄀ-ᇿ]/
const CJK_RUN = /[぀-ヿ㐀-䶿一-鿿가-힯ᄀ-ᇿ々ー]+(?:[  ][가-힯]+)*/
const LATIN = /[A-Za-z]/
const KANA_ONLY = /^[぀-ヿー]+$/
const PINYIN_MARK = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/

/** Anki field HTML → plain text (drops [sound:…], tags, entities, extra space). */
export function cleanField(s: string): string {
  return s
    .replace(/\[sound:[^\]]*\]/g, ' ')
    .replace(/<br\s*\/?>|<\/div>|<\/p>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

/** Split one delimited line, honouring "quoted, fields" with "" escapes. */
function splitLine(line: string, sep: string): string[] {
  const out: string[] = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++ }
      else if (c === '"') q = false
      else cur += c
    } else if (c === '"' && cur === '') q = true
    else if (c === sep) { out.push(cur); cur = '' }
    else cur += c
  }
  out.push(cur)
  return out
}

/** Notes from an Anki text export (or any TSV/CSV): honours Anki's "#separator:" header. */
export function parseAnkiText(text: string): AnkiNote[] {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/)
  let sep: string | null = null
  const SEPS: Record<string, string> = { tab: '\t', comma: ',', semicolon: ';', pipe: '|', space: ' ', colon: ':' }
  const body: string[] = []
  for (const l of lines) {
    const h = l.match(/^#separator:(.+)$/i)
    if (h) { const v = h[1].trim().toLowerCase(); sep = SEPS[v] ?? v; continue }
    if (l.startsWith('#') || !l.trim()) continue
    body.push(l)
  }
  if (!sep) sep = body.some((l) => l.includes('\t')) ? '\t' : body.some((l) => l.includes(';')) && !body.some((l) => l.includes(',')) ? ';' : ','
  return body.map((l) => splitLine(l, sep!).map(cleanField)).filter((f) => f.some(Boolean))
}

export interface AnkiWord { word: string; meaning: string; reading?: string }

/** Pick the word / meaning / reading out of a note's fields, or null if no field has the script. */
export function noteToWord(fields: AnkiNote): AnkiWord | null {
  const wi = fields.findIndex((f) => CJK.test(f))
  if (wi < 0) return null
  const word = fields[wi].match(CJK_RUN)?.[0]
  if (!word) return null
  let meaning = ''
  let reading: string | undefined
  for (let i = 0; i < fields.length; i++) {
    if (i === wi || !fields[i]) continue
    const f = fields[i]
    if (!reading && KANA_ONLY.test(f) && f !== word) reading = f
    else if (!reading && PINYIN_MARK.test(f) && !CJK.test(f) && f.split(' ').length <= 6) reading = f.replace(/\s+/g, '')
    else if (!meaning && LATIN.test(f) && !CJK.test(f)) meaning = f
  }
  return { word, meaning, reading }
}

export interface ImportResult {
  /** New words for lang.myWords. */
  add: VocabItem[]
  /** Deck ids that should get a card (course words and new words), without one yet. */
  card: string[]
  /** Notes with no field in the language's script. */
  skipped: number
  /** Already in the deck with a card. */
  already: number
}

/** Map Anki notes onto the deck. `dict` is the pack's dictionary when it has one (readings, missing meanings). */
export function importNotes(pack: LanguagePack, lang: LangProgress, notes: AnkiNote[], dict: Dictionary | null): ImportResult {
  const deck = deckIndex(pack, lang)
  const res: ImportResult = { add: [], card: [], skipped: 0, already: 0 }
  const seen = new Set<string>()
  for (const n of notes) {
    const w = noteToWord(n)
    if (!w) { res.skipped++; continue }
    if (seen.has(w.word)) continue
    seen.add(w.word)
    const known = deck.get(w.word)
    if (known) {
      if (lang.cards[vocabId(known)]) res.already++
      else res.card.push(vocabId(known))
      continue
    }
    const m = dict && pack.dictionary ? findWord(dict, pack.dictionary, w.word) : null
    let tok: string
    if (m && pack.dictionary) tok = pack.dictionary.token(w.word, m.entry)
    else if (w.reading && !/[぀-ヿ]/.test(w.word)) tok = `${w.word}[${w.reading}]`
    else tok = w.word
    const v: VocabItem = { w: tok, m: w.meaning || m?.entry.meaning || '' }
    res.add.push(v)
    res.card.push(vocabId(v))
  }
  return res
}

/** The learner's deck (words with a card) as an Anki plain-text file: Front = word, Back = reading · meaning · example. */
export function deckToAnki(pack: LanguagePack, lang: LangProgress): string {
  const tsv = (s: string) => s.replace(/[\t\r\n]+/g, ' ').trim()
  const rows: string[] = []
  for (const [id, v] of deckIndex(pack, lang)) {
    if (!lang.cards[id]) continue
    const t = parseToken(v.w)
    const e = exampleFor(pack, v, (x) => !!lang.cards[x])
    const ex = e ? `${sentenceText(e.s, undefined, pack.spaced)}${e.en ? ` (${e.en})` : ''}` : ''
    const back = [t.reading !== t.text ? t.reading : '', v.m, ex].filter(Boolean).join(' · ')
    rows.push([tsv(t.text), tsv(back)].join('\t'))
  }
  return [
    '#separator:tab',
    '#html:false',
    '#notetype:Basic',
    `#deck:LangHub::${pack.name}`,
    '#columns:Front\tBack',
    ...rows,
  ].join('\n') + '\n'
}
