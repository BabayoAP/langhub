import { describe, expect, it } from 'vitest'
import { exportJson, importJson, memoryAdapter, migrate } from './storage'
import { initialProgress, langOf, withLang } from './progress'
import { addReport, removeReport, reportsText } from './report'

describe('storage', () => {
  it('round-trips an export', () => {
    const p = withLang(initialProgress('ja'), 'ja', (l) => addReport(l, '猫', 'word', 'check'))
    expect(importJson(exportJson(p))).toEqual(p)
  })
  it('fills fields missing from older saves', () => {
    const p = migrate({ version: 1, settings: { activeLang: 'ko' }, langs: { ko: { cards: {} } } })
    expect(p.settings.theme).toBe('system')
    expect(p.streak.freezes).toBe(1)
    expect(langOf(p, 'ko').reports).toEqual([])
    expect(langOf(p, 'ko').cloze).toEqual({})
  })
  it('rejects non-saves and unknown versions', () => {
    expect(() => importJson('null')).toThrow()
    expect(() => importJson('{"version":2}')).toThrow()
    expect(() => importJson('not json')).toThrow()
  })
  it('memory adapter keeps what was saved', () => {
    const a = memoryAdapter()
    expect(a.load()).toBeNull()
    const p = initialProgress()
    a.save(p)
    expect(a.load()).toBe(p)
  })
})

describe('report a mistake', () => {
  const base = langOf(initialProgress(), 'zh')
  it('adds newest first with unique ids and trims the note', () => {
    const a = addReport(base, '你好', 'story', '  wrong tone ', new Date(1000))
    const b = addReport(a, '谢谢', 'word', '', new Date(1000))
    expect(b.reports.map((r) => r.text)).toEqual(['谢谢', '你好'])
    expect(new Set(b.reports.map((r) => r.id)).size).toBe(2)
    expect(a.reports[0].note).toBe('wrong tone')
  })
  it('removes by id', () => {
    const a = addReport(base, 'x', 'w', 'n')
    expect(removeReport(a, a.reports[0].id).reports).toEqual([])
  })
  it('formats a reviewer list, stripping markup', () => {
    expect(reportsText('Chinese', [])).toContain('No reported mistakes')
    const a = addReport(base, '你=ni 好{h}', 'story', 'hmm')
    const t = reportsText('Chinese', a.reports)
    expect(t).toContain('1. [story] 你 好')
    expect(t).toContain('Note: hmm')
  })
})
