import { describe, expect, it } from 'vitest'
import { getPack, PACKS } from '../packs/all'
import { seeded } from './__fixtures__/rng'
import { speechFor } from './contrasts'
import { checkTyped, kindsFor, numberRounds, spoken, type NumberMode } from './numbers'
import { addDays, emptyLang, initialProgress, langOf, type LangProgress } from './progress'
import { addSlip, changeSlip, dropSlip, dueSlips, hearSlip, numberSlip, passSlip, questionFor, shiftSlip, SLIP_STEPS, slipLabel, toneSlip, verbSlip, waitingSlips } from './slips'
import { exportJson, importJson } from './storage'
import { toneQuestions } from './tones'
import type { LanguagePack } from './types'
import { formsFor, whyForm } from './verbs'

const DAY = '2026-12-24'
const KEY = 'changes|你好'

/** Every key the drills can make for a pack (numbers are random, so a sample of 40 per drill). */
function allKeys(pack: LanguagePack): string[] {
  const keys: string[] = []
  const v = pack.verbForms
  if (v) for (const x of v.verbs) for (const f of formsFor(v, x)) keys.push(verbSlip(f.id, x.w))
  for (const s of pack.contrasts?.sets ?? []) for (const g of s.groups) keys.push(hearSlip(s.id, g))
  for (const x of pack.tones?.changes?.items ?? []) keys.push(changeSlip(x.w))
  for (const x of pack.soundShifts ?? []) keys.push(shiftSlip(x.written))
  if (pack.tones) for (const m of ['single', 'pairs'] as const) for (const q of toneQuestions(pack.tones, m, 999)) keys.push(toneSlip(m, q))
  return keys
}
function numberCases(pack: LanguagePack) {
  const sys = pack.numbers!
  return kindsFor(sys).flatMap((k) =>
    numberRounds(sys, k.kind, 40, seeded()).flatMap((r) => (['listen', 'read'] as NumberMode[]).map((mode) => ({ mode, item: r.item, key: numberSlip(sys, mode, r.item) }))),
  )
}

describe('mistake schedule', () => {
  it('comes back after 1, 3, 7 and 16 days, then is fixed', () => {
    let l: LangProgress = addSlip(emptyLang(), KEY, DAY)
    let day = DAY
    for (const wait of SLIP_STEPS) {
      expect(l.slips[KEY].due).toBe(addDays(day, wait))
      day = l.slips[KEY].due
      expect(l.slipsFixed).toBe(0)
      l = passSlip(l, KEY, day)
    }
    expect(l.slips).toEqual({})
    expect(l.slipsFixed).toBe(1)
  })
  it('another miss starts it over and is counted', () => {
    let l = addSlip(emptyLang(), KEY, DAY)
    l = passSlip(l, KEY, '2026-12-25')
    expect(l.slips[KEY]).toEqual({ step: 1, due: '2026-12-28', misses: 1 })
    l = addSlip(l, KEY, '2026-12-28')
    expect(l.slips[KEY]).toEqual({ step: 0, due: '2026-12-29', misses: 2 })
  })
  it('right before it is due changes nothing', () => {
    const l = addSlip(emptyLang(), KEY, DAY)
    expect(passSlip(l, KEY, DAY)).toBe(l)
    expect(passSlip(l, 'changes|nope', DAY)).toBe(l)
  })
  it('a late answer counts from the day it was given', () => {
    const l = passSlip(addSlip(emptyLang(), KEY, DAY), KEY, '2027-01-10')
    expect(l.slips[KEY].due).toBe('2027-01-13')
  })
  it('crosses month ends and the clock change', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-03-13', 3)).toBe('2027-03-16')
    expect(addDays('2027-10-31', 7)).toBe('2027-11-07')
  })
  it('lists the soonest first, then the most missed, and skips items the pack no longer has', () => {
    const zh = getPack('zh')
    let l = addSlip(emptyLang(), 'changes|不是', DAY)
    l = addSlip(addSlip(l, KEY, DAY), KEY, DAY)
    l = addSlip(l, 'changes|很忙', '2026-12-20')
    l = addSlip(l, 'changes|gone', '2026-12-01')
    l = addSlip(l, 'someday|x', '2026-12-01')
    expect(waitingSlips(zh, l).map((x) => x.key)).toEqual(['changes|很忙', KEY, 'changes|不是'])
    expect(dueSlips(zh, l, DAY)).toEqual(['changes|很忙'])
    expect(dueSlips(zh, l, '2026-12-25')).toHaveLength(3)
    expect(Object.keys(dropSlip(l, KEY).slips)).not.toContain(KEY)
  })
  it('is kept by export and import, and older saves start with none', () => {
    const p = { ...initialProgress(), langs: { zh: addSlip(emptyLang(), KEY, DAY) } }
    expect(importJson(exportJson(p)).langs.zh.slips).toEqual(p.langs.zh.slips)
    const old = { ...initialProgress(), langs: { zh: { cards: {} } } } as unknown as Parameters<typeof langOf>[0]
    expect(langOf(old, 'zh')).toMatchObject({ slips: {}, slipsFixed: 0 })
  })
})

describe('mistake questions', () => {
  it.each(PACKS.map((p) => [p.id, p] as const))('%s: every drill item can be asked again', (_, pack) => {
    const keys = allKeys(pack)
    expect(new Set(keys).size).toBe(keys.length)
    for (const key of keys) {
      const q = questionFor(pack, key, seeded())!
      expect(q, key).not.toBeNull()
      expect(q.options.length, key).toBeGreaterThan(1)
      expect(q.answer, key).toBeGreaterThanOrEqual(0)
      expect(q.answer, key).toBeLessThan(q.options.length)
      expect(new Set(q.options.map((o) => JSON.stringify(o.label))).size, key).toBe(q.options.length)
      expect(q.speak, key).toBeTruthy()
      expect(slipLabel(q).word ?? slipLabel(q).text, key).toBeTruthy()
      // Something to answer from: a prompt or a sound, never both missing.
      expect(!!q.prompt || !!q.listen, key).toBe(true)
    }
  })

  it.each(PACKS.map((p) => [p.id, p] as const))('%s: number mistakes keep their figure', (_, pack) => {
    for (const { key, mode, item } of numberCases(pack)) {
      const q = questionFor(pack, key, seeded())!
      expect(q, key).not.toBeNull()
      expect(q.reveal.text, key).toBe(item.figure)
      expect(q.speak, key).toBe(spoken(item.reading))
      if (mode === 'listen') {
        expect(q.answer).toBe(-1)
        expect(checkTyped(q.typed!.item, item.typed), key).toBe(true)
      } else {
        const l = q.options[q.answer].label
        expect('text' in l ? l.text : 'word' in l ? l.word : '', key).toBe(item.reading.say ?? item.reading.t)
      }
    }
  })

  it('a sound pair plays one of its own words, and not always the same one', () => {
    const ja = getPack('ja')
    const set = ja.contrasts!.sets[0]
    const rng = seeded()
    const played = new Set<string>()
    for (let k = 0; k < 30; k++) {
      const q = questionFor(ja, hearSlip(set.id, set.groups[0]), rng)!
      expect(q.options[q.answer].speak).toBe(q.listen)
      played.add(q.listen!)
    }
    expect([...played].sort()).toEqual(set.groups[0].map((x) => speechFor(x.w, ja.contrasts!)).sort())
  })

  it('the list names a sound pair with its readings, always in the same order', () => {
    const label = (id: string, set: number, group: number) => {
      const pack = getPack(id)
      const s = pack.contrasts!.sets[set]
      const labels = [1, 2, 3, 4, 5].map((n) => slipLabel(questionFor(pack, hearSlip(s.id, s.groups[group]), seeded(n * 99))!).text)
      expect(new Set(labels).size).toBe(1)
      return labels[0]
    }
    expect(label('zh', 0, 0)).toBe('是 shì · 四 sì')
    expect(label('ko', 0, 0)).toBe('불 bul · 뿔 ppul · 풀 pul')
  })

  it('damaged keys are ignored', () => {
    const zh = getPack('zh')
    for (const k of ['', 'numbers', 'numbers|small|read', 'numbers|small|read|{', 'numbers|small|read|"x"', 'numbers|small|read|null', 'numbers|time|listen|7', 'numbers|time|listen|[13,0]', 'numbers|date|read|[2,30]', 'numbers|counter|read|["no",3]', 'numbers|counter|read|3', 'numbers|small|sing|7', 'verbs|te|x', 'tones|single|妈', 'hear|retroflex|x'])
      expect(questionFor(zh, k), k).toBeNull()
  })
})

it('verb rules name the class once', () => {
  for (const id of ['ja', 'ko']) {
    const sys = getPack(id).verbForms!
    for (const v of sys.verbs) {
      const name = sys.classNames[v.cls]
      const why = whyForm(sys, v, sys.forms[0].id)
      expect(why.startsWith(name), why).toBe(true)
      expect(why.startsWith(`${name}: ${name}`), why).toBe(false)
    }
  }
})
