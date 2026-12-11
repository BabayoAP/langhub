import { describe, expect, it } from 'vitest'
import { parseToken } from '../core/tokens'
import type { NumberReading } from '../core/types'
import { JA_NUMBERS as ja } from './ja/numbers'
import { KO_NUMBERS as ko } from './ko/numbers'
import { ZH_NUMBERS as zh } from './zh/numbers'

const text = (r: NumberReading) => parseToken(r.t).text
const pinyin = (r: NumberReading) => parseToken(r.t).segments.map((s) => s.ruby).join(' ')

describe('Chinese numbers', () => {
  it.each([
    [7, '七'], [10, '十'], [15, '十五'], [20, '二十'], [99, '九十九'], [100, '一百'], [110, '一百一十'], [105, '一百零五'],
    [1005, '一千零五'], [1050, '一千零五十'], [2000, '两千'], [2200, '两千二百'], [10_000, '一万'], [10_010, '一万零一十'],
    [12_000, '一万两千'], [20_000, '两万'], [20_500, '两万零五百'], [35_000, '三万五千'], [1_200_000, '一百二十万'],
    [20_000_000, '两千万'], [48_500_000, '四千八百五十万'], [99_999_999, '九千九百九十九万九千九百九十九'],
  ])('%i is %s', (n, want) => expect(text(zh.count(n))).toBe(want))

  it('gives pinyin per chunk', () => {
    expect(pinyin(zh.count(20_500))).toBe('liǎng wàn líng wǔbǎi')
    expect(pinyin(zh.count(15))).toBe('shí wǔ')
  })

  it('prices, times and dates', () => {
    expect(text(zh.price(12.5))).toBe('十二块五毛')
    expect(text(zh.price(2))).toBe('两块')
    expect(text(zh.price(0.2 + 3))).toBe('三块两毛')
    expect(text(zh.time(2, 0))).toBe('两点')
    expect(text(zh.time(7, 30))).toBe('七点半')
    expect(text(zh.time(7, 5))).toBe('七点零五分')
    expect(text(zh.time(12, 45))).toBe('十二点四十五分')
    expect(text(zh.date(2, 2))).toBe('二月二号')
    expect(text(zh.date(10, 1))).toBe('十月一号')
  })
})

describe('Japanese numbers', () => {
  const say = (r: NumberReading) => r.say
  it.each([
    [4, 'よん'], [7, 'なな'], [9, 'きゅう'], [14, 'じゅうよん'], [40, 'よんじゅう'], [100, 'ひゃく'], [300, 'さんびゃく'],
    [600, 'ろっぴゃく'], [800, 'はっぴゃく'], [1000, 'せん'], [3000, 'さんぜん'], [8000, 'はっせん'], [10_000, 'いちまん'],
    [35_000, 'さんまんごせん'], [100_000, 'じゅうまん'], [1_000_000, 'ひゃくまん'], [10_000_000, 'いっせんまん'],
    [11_000, 'いちまんいっせん'], [3_680_000, 'さんびゃくろくじゅうはちまん'],
  ])('%i is %s', (n, want) => expect(say(ja.count(n))).toBe(want))

  it('kanji follow the reading chunks', () => {
    expect(text(ja.count(3_680_000))).toBe('三百六十八万')
    expect(text(ja.count(1000))).toBe('千')
    expect(text(ja.count(10_000_000))).toBe('一千万')
  })

  it('prices, times and dates', () => {
    expect(say(ja.price(4))).toBe('よえん')
    expect(say(ja.price(1_234))).toBe('せんにひゃくさんじゅうよえん')
    expect(text(ja.price(350))).toBe('三百五十円')
    expect(say(ja.time(4, 0))).toBe('よじ')
    expect(say(ja.time(7, 30))).toBe('しちじはん')
    expect(say(ja.time(9, 10))).toBe('くじじゅっぷん')
    expect(say(ja.time(1, 45))).toBe('いちじよんじゅうごふん')
    expect(text(ja.time(12, 20))).toBe('十二時二十分')
    expect(say(ja.date(4, 1))).toBe('しがつついたち')
    expect(say(ja.date(9, 20))).toBe('くがつはつか')
    expect(say(ja.date(7, 14))).toBe('しちがつじゅうよっか')
    expect(text(ja.date(12, 24))).toBe('十二月二十四日')
  })

  it('has a reading for every minute step and day', () => {
    for (let m = 0; m < 60; m += 5) expect(ja.time(3, m).say).toMatch(/^さんじ/)
    for (let d = 1; d <= 31; d++) expect(ja.date(1, d).say).toMatch(/^いちがつ.+/)
  })
})

describe('Korean numbers', () => {
  it.each([
    [10, '십'], [16, '십육'], [21, '이십일'], [100, '백'], [1_500, '천오백'], [10_000, '만'], [15_000, '만 오천'],
    [350_000, '삼십오만'], [32_100, '삼만 이천백'], [1_000_000, '백만'], [10_000_000, '천만'],
  ])('%i is %s', (n, want) => expect(text(ko.count(n))).toBe(want))

  it('prices, times and dates', () => {
    expect(text(ko.price(3_500))).toBe('삼천오백 원')
    expect(text(ko.time(4, 15))).toBe('네 시 십오 분')
    expect(text(ko.time(12, 30))).toBe('열두 시 반')
    expect(text(ko.time(1, 0))).toBe('한 시')
    expect(text(ko.date(6, 6))).toBe('유월 육일')
    expect(text(ko.date(10, 3))).toBe('시월 삼일')
  })
})
