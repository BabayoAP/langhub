import { describe, expect, it } from 'vitest'
import { addCloze, allCards, canCloze, clozeId, dueCloze, hasCloze } from './cloze'
import { emptyLang } from './progress'
import { addReport, removeReport, reportsText } from './report'

const S = '我[wǒ] 才[cái] 去[qù] 。'

describe('cloze cards', () => {
  it('saves once, blanks a real word, and refuses punctuation', () => {
    let l = addCloze(emptyLang(), S, 'I only go.', 1, 'only')
    expect(hasCloze(l, S, 1)).toBe(true)
    expect(Object.keys(addCloze(l, S, 'I only go.', 1, 'only').cloze)).toHaveLength(1)
    expect(canCloze(S, 3)).toBe(false)
    expect(canCloze('好[hǎo]', 0)).toBe(false)
    l = addCloze(l, S, 'I only go.', 2, 'go')
    expect(Object.keys(l.cloze)).toHaveLength(2)
    expect(clozeId(S, 1)).not.toBe(clozeId(S, 2))
  })
  it('new cards are due now and show up in the stats deck', () => {
    const l = addCloze(emptyLang(), S, '', 1, 'only', new Date(2026, 0, 1))
    expect(dueCloze(l, new Date(2026, 0, 2))).toHaveLength(1)
    expect(Object.keys(allCards(l))[0]).toMatch(/^cloze:/)
  })
})

describe('reports', () => {
  it('adds, lists and removes', () => {
    let l = addReport(emptyLang(), '食[た]べます=食べる', 'Story: asa', ' wrong reading ')
    l = addReport(l, '水[みず]', 'Word', 'x', new Date(2026, 5, 5))
    expect(l.reports).toHaveLength(2)
    expect(new Set(l.reports.map((r) => r.id)).size).toBe(2)
    expect(reportsText('Japanese', l.reports)).toContain('食[た]べます')
    expect(reportsText('Japanese', l.reports)).not.toContain('=食べる')
    expect(removeReport(l, l.reports[0].id).reports).toHaveLength(1)
    expect(reportsText('Japanese', [])).toContain('No reported')
  })
})
