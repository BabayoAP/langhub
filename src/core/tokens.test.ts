import { describe, expect, it } from 'vitest'
import { parseSentence, parseToken, sentenceText, variantText } from './tokens'

describe('parseToken', () => {
  it('applies ruby to the trailing non-kana run', () => {
    const t = parseToken('食[た]べます=食べる')
    expect(t.text).toBe('食べます')
    expect(t.reading).toBe('たべます')
    expect(t.lemma).toBe('食べる')
    expect(t.segments).toEqual([{ base: '食', ruby: 'た' }, { base: 'べます' }])
  })
  it('splits leading kana from kanji', () => {
    const t = parseToken('お茶[ちゃ]')
    expect(t.segments).toEqual([{ base: 'お' }, { base: '茶', ruby: 'ちゃ' }])
    expect(t.reading).toBe('おちゃ')
  })
  it('handles whole-word pinyin and alt forms', () => {
    const t = parseToken('头发[tóufa]{頭髮}')
    expect(t.text).toBe('头发')
    expect(t.reading).toBe('tóufa')
    expect(t.alt).toBe('頭髮')
  })
  it('survives an unclosed bracket', () => {
    expect(parseToken('小明[Xiǎo').text).toBe('小明[Xiǎo')
  })
  it('marks punctuation', () => {
    expect(parseSentence('我[wǒ] 好[hǎo] 。').map((t) => t.punct)).toEqual([false, false, true])
  })
  it('maps variants by character', () => {
    expect(variantText(parseToken('说话[shuōhuà]'), { 说: '說', 话: '話' })).toBe('說話')
  })
})

describe('joinTokens', () => {
  it('joins unspaced scripts directly and spaced ones with single spaces, none before punctuation', () => {
    expect(sentenceText('我[wǒ] 是[shì] 学生[xuéshēng] 。')).toBe('我是学生。')
    expect(sentenceText('저는[jeoneun]=저 학생이에요[haksaengieyo]=학생 .', undefined, true)).toBe('저는 학생이에요.')
    expect(sentenceText('네[ne] , 좋아요[joayo]=좋다 !', undefined, true)).toBe('네, 좋아요!')
  })
})
