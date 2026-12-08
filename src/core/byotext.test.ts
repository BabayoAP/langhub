import { describe, expect, it } from 'vitest'
import { dictLookup, segmentText } from './byotext'
import { parseSentence } from './tokens'
import { deinflect, jaDictionary, jaToken, parseJaDict } from '../packs/ja/dict'
import { markPinyin, parseZhDict, zhDictionary } from '../packs/zh/dict'

import jaTsv from '../../public/dict/ja.tsv?raw'
import zhTsv from '../../public/dict/zh.tsv?raw'

const zh = parseZhDict(zhTsv)
const ja = parseJaDict(jaTsv)

describe('pinyin', () => {
  it('numbers to tone marks', () => {
    expect(markPinyin('xue2 sheng5')).toBe('xuésheng')
    expect(markPinyin('lu:4')).toBe('lǜ')
    expect(markPinyin('gou3')).toBe('gǒu')
    expect(markPinyin('gui4')).toBe('guì')
    expect(markPinyin('liu2')).toBe('liú')
    expect(markPinyin('Bei3 jing1')).toBe('Běijīng')
  })
})

describe('bring your own text: Chinese', () => {
  const lines = segmentText('我是学生。他喜欢喝咖啡！\n今天天气很好', zh, zhDictionary, 'zh')
  it('splits sentences and words with readings', () => {
    expect(lines).toHaveLength(3)
    expect(lines[0]).toBe('我[wǒ] 是[shì] 学生[xuésheng] 。')
    expect(parseSentence(lines[1]).map((t) => t.text)).toEqual(['他', '喜欢', '喝', '咖啡', '！'])
  })
  it('handles Traditional input', () => {
    expect(parseSentence(segmentText('我們是學生', zh, zhDictionary, 'zh')[0]).map((t) => t.text)).toEqual(['我們', '是', '學生'])
  })
  it('keeps Latin text and odd characters safe for the token syntax', () => {
    const [l] = segmentText('我用iPhone 15 [test]', zh, zhDictionary, 'zh')
    const texts = parseSentence(l).map((t) => t.text)
    expect(texts).toContain('iPhone')
    expect(texts).toContain('15')
    expect(l).not.toMatch(/(^| )\[/)
  })
  it('looks up a tapped word', () => {
    const [t] = parseSentence('学生[xuésheng]')
    expect(dictLookup(zh, zhDictionary, t)[0].meaning).toMatch(/student/)
  })
})

describe('bring your own text: Japanese', () => {
  it('deinflects common verb and adjective forms', () => {
    const bases = (s: string) => deinflect(s).map((d) => d.base)
    expect(bases('食べました')).toContain('食べる')
    expect(bases('飲みません')).toContain('飲む')
    expect(bases('行って')).toContain('行く')
    expect(bases('読んでいます')).toContain('読む')
    expect(bases('高かった')).toContain('高い')
    expect(bases('食べなかった')).toContain('食べる')
    expect(bases('勉強しました')).toContain('勉強')
  })
  it('adds furigana only over kanji', () => {
    const [e] = ja.get('食べる')
    expect(jaToken('食べました', e)).toBe('食[た]べました')
    expect(jaToken('今日', ja.get('今日')[0])).toBe('今日[きょう]')
    expect(jaToken('これ', ja.get('これ')[0])).toBe('これ')
  })
  it('segments a sentence into dictionary words, inflections included', () => {
    const [l] = segmentText('私は毎朝コーヒーを飲みます。', ja, jaDictionary, 'ja')
    const toks = parseSentence(l)
    expect(toks.map((t) => t.text)).toEqual(['私', 'は', '毎朝', 'コーヒー', 'を', '飲みます', '。'])
    const nomu = toks.find((t) => t.text === '飲みます')!
    expect(nomu.lemma).toBe('飲む')
    expect(nomu.reading).toBe('のみます')
    expect(dictLookup(ja, jaDictionary, nomu)[0].meaning).toMatch(/drink/)
  })
  it('prefers word boundaries over a longer greedy match', () => {
    const [l] = segmentText('昨日は図書館で本を読んでいました。', ja, jaDictionary, 'ja')
    const texts = parseSentence(l).map((t) => t.text)
    expect(texts).toContain('図書館')
    expect(texts).toContain('で')
    expect(texts).toContain('読んでいました')
  })
})
