/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { zipSync } from 'fflate'
import initSqlJs from 'sql.js'
import { describe, expect, it } from 'vitest'
import { getPack } from '../packs/all'
import { cleanField, deckToAnki, importNotes, noteToWord, parseAnkiText } from './anki'
import { readApkg } from './apkg'
import { emptyLang } from './progress'
import { newCard } from './srs'
import type { DictEntry, Dictionary } from './types'

const require = createRequire(import.meta.url)
const nodeSql = () => initSqlJs({ locateFile: (f: string) => require.resolve(`sql.js/dist/${f}`) })

const fakeDict = (entries: DictEntry[]): Dictionary => ({
  get: (s) => entries.filter((e) => e.word === s || e.forms?.includes(s)),
  maxLen: 8,
})

describe('anki text', () => {
  it('cleans Anki field HTML', () => {
    expect(cleanField('<div>猫&nbsp;<b>cat</b></div>[sound:x.mp3]')).toBe('猫 cat')
  })
  it('parses an Anki export with headers and quoted fields', () => {
    const notes = parseAnkiText('#separator:tab\n#html:true\n学生\tstudent\n"咖啡"\t"coffee, black"\n')
    expect(notes).toEqual([['学生', 'student'], ['咖啡', 'coffee, black']])
  })
  it('guesses comma CSV without headers', () => {
    expect(parseAnkiText('cat,猫\n"dog, loyal",犬')).toEqual([['cat', '猫'], ['dog, loyal', '犬']])
  })
  it('finds word, reading and meaning in any field order', () => {
    expect(noteToWord(['student', '学生', 'xué shēng'])).toEqual({ word: '学生', meaning: 'student', reading: 'xuéshēng' })
    expect(noteToWord(['食べる', 'たべる', 'to eat'])).toEqual({ word: '食べる', meaning: 'to eat', reading: 'たべる' })
    expect(noteToWord(['한국어 공부', 'studying Korean'])).toEqual({ word: '한국어 공부', meaning: 'studying Korean', reading: undefined })
    expect(noteToWord(['hello', 'world'])).toBeNull()
  })
})

describe('importNotes', () => {
  const zh = getPack('zh')
  it('cards course words, adds new ones with dictionary readings, skips the rest', () => {
    const lang = { ...emptyLang(), cards: { 猫: newCard(new Date('2026-01-01')) } }
    const dict = fakeDict([{ word: '熊猫', reading: 'xióngmāo', meaning: 'panda' }])
    const r = importNotes(zh, lang, [['学生', 'student'], ['猫', 'cat'], ['熊猫', ''], ['hello', 'world'], ['学生', 'dup']], dict)
    expect(r.card).toEqual(['学生', '熊猫'])
    expect(r.already).toBe(1)
    expect(r.skipped).toBe(1)
    expect(r.add).toHaveLength(1)
    expect(r.add[0].m).toBe('panda')
    expect(r.add[0].w).toContain('xióngmāo')
  })
  it('keeps the note’s own reading when there is no dictionary', () => {
    const r = importNotes(zh, emptyLang(), [['熊猫', 'xióngmāo', 'panda']], null)
    expect(r.add[0]).toEqual({ w: '熊猫[xióngmāo]', m: 'panda' })
  })
})

describe('deckToAnki', () => {
  it('exports only carded words with Anki headers', () => {
    const zh = getPack('zh')
    const lang = { ...emptyLang(), cards: { 我: newCard(new Date('2026-01-01')) } }
    const out = deckToAnki(zh, lang)
    expect(out).toMatch(/^#separator:tab\n#html:false\n#notetype:Basic\n#deck:LangHub::Chinese\n#columns:Front\tBack\n/)
    const rows = out.trim().split('\n').filter((l) => !l.startsWith('#'))
    expect(rows).toHaveLength(1)
    expect(rows[0].split('\t')[0]).toBe('我')
    expect(rows[0].split('\t')[1]).toContain('wǒ')
    // round trip: the export imports back as the same course word
    const back = importNotes(zh, { ...emptyLang() }, parseAnkiText(out), null)
    expect(back.card).toEqual(['我'])
  })
})

describe('readApkg', () => {
  it('reads an old-format package (collection.anki2)', async () => {
    const SQL = await nodeSql()
    const db = new SQL.Database()
    db.run('CREATE TABLE notes (id integer primary key, flds text)')
    db.run('INSERT INTO notes VALUES (1, ?), (2, ?)', ['犬\x1fdog', '<i>猫</i>\x1fcat'])
    const zip = zipSync({ 'collection.anki2': db.export(), media: new TextEncoder().encode('{}') })
    db.close()
    expect(await readApkg(zip, nodeSql)).toEqual([['犬', 'dog'], ['猫', 'cat']])
  })
  it('prefers the zstd collection in new packages over the stub', async () => {
    const data = new Uint8Array(readFileSync(new URL('./__fixtures__/new-format.apkg', import.meta.url)))
    const notes = await readApkg(data, nodeSql)
    expect(notes).toEqual([['学生', 'xuéshēng', 'student'], ['咖啡', 'coffee'], ['hello', 'world']])
  })
  it('rejects a zip without a collection', async () => {
    await expect(readApkg(zipSync({ 'a.txt': new Uint8Array([1]) }), nodeSql)).rejects.toThrow(/no Anki collection/)
  })
})
