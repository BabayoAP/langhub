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

describe('Chinese measure words', () => {
  const c = (id: string) => zh.counters!.find((x) => x.id === id)!
  it('number, measure word, noun; 两 for 2; Traditional given whole', () => {
    expect(text(c('ben').say(3))).toBe('三本书')
    expect(text(c('bei').say(2))).toBe('两杯咖啡')
    expect(text(c('zhi').say(10))).toBe('十只猫')
    expect(parseToken(c('zhi').say(2).t).alt).toBe('兩隻貓')
    expect(parseToken(c('liang').say(1).t).alt).toBe('一輛車')
  })
  it('a measure word with another noun (a wrong option)', () => {
    expect(text(c('ben').say(3, 'zhi'))).toBe('三本猫')
    expect(parseToken(c('ge').say(2, 'zhi').t).alt).toBe('兩個貓')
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

describe('Japanese counters', () => {
  const c = (id: string) => ja.counters!.find((x) => x.id === id)!
  it.each([
    ['hon', 1, 'いっぽん'], ['hon', 3, 'さんぼん'], ['hon', 6, 'ろっぽん'], ['hiki', 3, 'さんびき'], ['hai', 8, 'はっぱい'],
    ['nin', 1, 'ひとり'], ['nin', 4, 'よにん'], ['tsu', 10, 'とお'], ['sai', 8, 'はっさい'], ['satsu', 10, 'じゅっさつ'],
  ])('%s %i is %s', (id, n, want) => expect(c(id as string).say(n as number).say).toBe(want))
  it('writes 十 alone for とお', () => expect(text(c('tsu').say(10))).toBe('十'))
  it('every counter has 10 readings', () => {
    for (const k of ja.counters!) for (let n = 1; n <= 10; n++) expect(k.say(n).say).toBeTruthy()
  })
})

describe('Korean counters', () => {
  const c = (id: string) => ko.counters!.find((x) => x.id === id)!
  it.each([
    ['gae', 3, '사과 세 개'], ['myeong', 1, '사람 한 명'], ['mari', 2, '고양이 두 마리'], ['jan', 4, '커피 네 잔'],
    ['sal', 20, '스무 살'], ['sal', 21, '스물한 살'], ['sal', 35, '서른다섯 살'], ['sal', 99, '아흔아홉 살'], ['gwon', 10, '책 열 권'],
  ])('%s %i is %s', (id, n, want) => expect(text(c(id as string).say(n as number))).toBe(want))
  it('a counter with another noun (a wrong option)', () => {
    expect(text(c('gae').say(3, 'mari'))).toBe('고양이 세 개')
    expect(text(c('myeong').say(25, 'sal'))).toBe('스물다섯 명')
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
