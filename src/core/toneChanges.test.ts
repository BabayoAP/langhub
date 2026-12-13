import { describe, expect, it } from 'vitest'
import { ZH_TONE_CHANGES } from '../packs/zh/toneChanges'
import { toneChangeRounds } from './toneChanges'

function seeded(seed: number) {
  let s = seed
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)
}

describe('Chinese tone changes', () => {
  it('says every word by rule', () => {
    expect(Object.fromEntries(ZH_TONE_CHANGES.items.map((x) => [x.w, x.said]))).toEqual({
      你好: 'ní hǎo', 可以: 'ké yǐ', 水果: 'shuí guǒ', 很好: 'hén hǎo', 老板: 'láo bǎn', 手表: 'shóu biǎo',
      洗澡: 'xí zǎo', 雨伞: 'yú sǎn', 所以: 'suó yǐ', 我也: 'wó yě', 很冷: 'hén lěng',
      老师: 'lǎo shī', 北京: 'běi jīng', 很忙: 'hěn máng', 我是: 'wǒ shì', 好吃: 'hǎo chī',
      不是: 'bú shì', 不要: 'bú yào', 不对: 'bú duì', 不去: 'bú qù', 不会: 'bú huì', 不客气: 'bú kè qi',
      不吃: 'bù chī', 不来: 'bù lái', 不好: 'bù hǎo', 不喝: 'bù hē',
      一个: 'yí gè', 一样: 'yí yàng', 一共: 'yí gòng', 一定: 'yí dìng', 一下: 'yí xià',
      一天: 'yì tiān', 一起: 'yì qǐ', 一年: 'yì nián', 一点: 'yì diǎn', 一杯: 'yì bēi', 一直: 'yì zhí',
      第一: 'dì yī', 十一: 'shí yī', 一月: 'yī yuè', 一号: 'yī hào',
    })
  })

  it('marks a change exactly when the spoken form differs from the written one', () => {
    for (const x of ZH_TONE_CHANGES.items) expect(x.rule === 'none').toBe(x.said === x.written)
  })

  it('offers the classic mistakes', () => {
    const wrong = (w: string) => ZH_TONE_CHANGES.items.find((x) => x.w === w)!.wrong
    expect(wrong('你好')).toEqual(expect.arrayContaining(['nǐ hǎo', 'nǐ háo']))
    expect(wrong('不吃')).toContain('bú chī')
    expect(wrong('一天')).toEqual(expect.arrayContaining(['yī tiān', 'yí tiān']))
    expect(wrong('一月')).toEqual(expect.arrayContaining(['yí yuè', 'yì yuè']))
  })

  it('rounds: answer once, no repeated options, every word before repeats, never twice in a row', () => {
    const n = ZH_TONE_CHANGES.items.length
    const rounds = toneChangeRounds(ZH_TONE_CHANGES, n * 2, seeded(5))
    expect(new Set(rounds.slice(0, n).map((r) => r.item)).size).toBe(n)
    for (let i = 0; i < rounds.length; i++) {
      const r = rounds[i]
      expect(new Set(r.options).size).toBe(r.options.length)
      expect(r.options.filter((o) => o === r.item.said).length).toBe(1)
      expect(r.options.length).toBeGreaterThanOrEqual(2)
      if (i) expect(r.item).not.toBe(rounds[i - 1].item)
    }
  })
})
