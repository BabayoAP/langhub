import { describe, expect, it } from 'vitest'
import { seeded } from './__fixtures__/rng'
import { JA_VERB_CLASS, JA_VERB_FORMS } from '../packs/ja/verbs'
import { VOCAB as JA_VOCAB } from '../packs/ja/content'
import { KO_NOT_DRILLED, KO_VERB_CLASS, KO_VERB_FORMS } from '../packs/ko/verbs'
import { VOCAB as KO_VOCAB } from '../packs/ko/content'
import { parseToken } from './tokens'
import type { VerbFormSystem } from './types'
import { MIXED, appliesTo, verbRounds, verbsFor } from './verbs'

const text = (w: string) => parseToken(w).text
const reading = (w: string) => parseToken(w).reading

function table(sys: VerbFormSystem, forms: string[]): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const v of sys.verbs) out[text(v.w)] = forms.map((f) => (appliesTo(sys.forms.find((x) => x.id === f)!, v) ? text(sys.conjugate(v, f)) : '-'))
  return out
}


describe('Japanese verb forms', () => {
  it('every verb in the course has a class', () => {
    const verbs = JA_VOCAB.filter((v) => v.pos === 'verb').map((v) => v.w)
    expect(verbs.filter((w) => !JA_VERB_CLASS[w])).toEqual([])
    expect(JA_VERB_FORMS.verbs.length).toBe(verbs.length)
  })

  it('conjugates every verb by rule', () => {
    expect(table(JA_VERB_FORMS, ['masu', 'masen', 'mashita', 'nai', 'te', 'ta'])).toEqual({
      食べる: ['食べます', '食べません', '食べました', '食べない', '食べて', '食べた'],
      飲む: ['飲みます', '飲みません', '飲みました', '飲まない', '飲んで', '飲んだ'],
      行く: ['行きます', '行きません', '行きました', '行かない', '行って', '行った'],
      来る: ['来ます', '来ません', '来ました', '来ない', '来て', '来た'],
      見る: ['見ます', '見ません', '見ました', '見ない', '見て', '見た'],
      読む: ['読みます', '読みません', '読みました', '読まない', '読んで', '読んだ'],
      書く: ['書きます', '書きません', '書きました', '書かない', '書いて', '書いた'],
      話す: ['話します', '話しません', '話しました', '話さない', '話して', '話した'],
      聞く: ['聞きます', '聞きません', '聞きました', '聞かない', '聞いて', '聞いた'],
      買う: ['買います', '買いません', '買いました', '買わない', '買って', '買った'],
      待つ: ['待ちます', '待ちません', '待ちました', '待たない', '待って', '待った'],
      起きる: ['起きます', '起きません', '起きました', '起きない', '起きて', '起きた'],
      歩く: ['歩きます', '歩きません', '歩きました', '歩かない', '歩いて', '歩いた'],
      曲がる: ['曲がります', '曲がりません', '曲がりました', '曲がらない', '曲がって', '曲がった'],
      する: ['します', 'しません', 'しました', 'しない', 'して', 'した'],
      寝る: ['寝ます', '寝ません', '寝ました', '寝ない', '寝て', '寝た'],
      会う: ['会います', '会いません', '会いました', '会わない', '会って', '会った'],
      降る: ['降ります', '降りません', '降りました', '降らない', '降って', '降った'],
      ある: ['あります', 'ありません', 'ありました', 'ない', 'あって', 'あった'],
      いる: ['います', 'いません', 'いました', 'いない', 'いて', 'いた'],
      覚える: ['覚えます', '覚えません', '覚えました', '覚えない', '覚えて', '覚えた'],
      休む: ['休みます', '休みません', '休みました', '休まない', '休んで', '休んだ'],
    })
  })

  it('reads 来る as き or こ by form, and keeps the ruby on every kanji', () => {
    const kuru = JA_VERB_FORMS.verbs.find((v) => text(v.w) === '来る')!
    expect(reading(JA_VERB_FORMS.conjugate(kuru, 'nai'))).toBe('こない')
    expect(reading(JA_VERB_FORMS.conjugate(kuru, 'te'))).toBe('きて')
    const hanasu = JA_VERB_FORMS.verbs.find((v) => text(v.w) === '話す')!
    expect(reading(JA_VERB_FORMS.conjugate(hanasu, 'te'))).toBe('はなして')
  })

  it('offers the classic mistakes', () => {
    const m = (w: string, f: string) => JA_VERB_FORMS.mistakes(JA_VERB_FORMS.verbs.find((v) => text(v.w) === w)!, f).map(text)
    expect(m('食べる', 'masu')).toContain('食べります')
    expect(m('曲がる', 'masu')).toContain('曲がます')
    expect(m('行く', 'te')).toContain('行いて')
    expect(m('飲む', 'te')).toContain('飲って')
    expect(m('買う', 'nai')).toContain('買あない')
    expect(m('ある', 'nai')).toContain('あらない')
  })
})

describe('Korean verb forms', () => {
  it('every 다-word in the course has a class, apart from the ones not drilled', () => {
    const words = KO_VOCAB.map((v) => text(v.w)).filter((t) => t.endsWith('다'))
    expect(words.filter((t) => !KO_VERB_CLASS[t] && !KO_NOT_DRILLED.includes(t))).toEqual([])
    expect(Object.keys(KO_VERB_CLASS).filter((t) => !words.includes(t))).toEqual([])
  })

  it('conjugates every verb by rule', () => {
    expect(table(KO_VERB_FORMS, ['present', 'past', 'want', 'seyo'])).toEqual({
      가다: ['가요', '갔어요', '가고 싶어요', '가세요'],
      오다: ['와요', '왔어요', '오고 싶어요', '오세요'],
      먹다: ['먹어요', '먹었어요', '먹고 싶어요', '-'],
      마시다: ['마셔요', '마셨어요', '마시고 싶어요', '마시세요'],
      보다: ['봐요', '봤어요', '보고 싶어요', '보세요'],
      읽다: ['읽어요', '읽었어요', '읽고 싶어요', '읽으세요'],
      자다: ['자요', '잤어요', '자고 싶어요', '-'],
      사다: ['사요', '샀어요', '사고 싶어요', '사세요'],
      만나다: ['만나요', '만났어요', '만나고 싶어요', '만나세요'],
      배우다: ['배워요', '배웠어요', '배우고 싶어요', '배우세요'],
      하다: ['해요', '했어요', '하고 싶어요', '하세요'],
      공부하다: ['공부해요', '공부했어요', '공부하고 싶어요', '공부하세요'],
      좋아하다: ['좋아해요', '좋아했어요', '좋아하고 싶어요', '좋아하세요'],
      있다: ['있어요', '있었어요', '-', '-'],
      없다: ['없어요', '없었어요', '-', '-'],
      아니다: ['아니에요', '아니었어요', '-', '-'],
      좋다: ['좋아요', '좋았어요', '-', '-'],
      크다: ['커요', '컸어요', '-', '-'],
      작다: ['작아요', '작았어요', '-', '-'],
      맛있다: ['맛있어요', '맛있었어요', '-', '-'],
      재미있다: ['재미있어요', '재미있었어요', '-', '-'],
      예쁘다: ['예뻐요', '예뻤어요', '-', '-'],
      나쁘다: ['나빠요', '나빴어요', '-', '-'],
      많다: ['많아요', '많았어요', '-', '-'],
      적다: ['적어요', '적었어요', '-', '-'],
      덥다: ['더워요', '더웠어요', '-', '-'],
      춥다: ['추워요', '추웠어요', '-', '-'],
      바쁘다: ['바빠요', '바빴어요', '-', '-'],
      피곤하다: ['피곤해요', '피곤했어요', '-', '-'],
      행복하다: ['행복해요', '행복했어요', '-', '-'],
      쓰다: ['써요', '썼어요', '쓰고 싶어요', '쓰세요'],
      듣다: ['들어요', '들었어요', '듣고 싶어요', '들으세요'],
      말하다: ['말해요', '말했어요', '말하고 싶어요', '말하세요'],
      일하다: ['일해요', '일했어요', '일하고 싶어요', '일하세요'],
      주다: ['줘요', '줬어요', '주고 싶어요', '주세요'],
      앉다: ['앉아요', '앉았어요', '앉고 싶어요', '앉으세요'],
      일어나다: ['일어나요', '일어났어요', '일어나고 싶어요', '일어나세요'],
      살다: ['살아요', '살았어요', '살고 싶어요', '사세요'],
      알다: ['알아요', '알았어요', '알고 싶어요', '아세요'],
      운동하다: ['운동해요', '운동했어요', '운동하고 싶어요', '운동하세요'],
      싸다: ['싸요', '쌌어요', '-', '-'],
      비싸다: ['비싸요', '비쌌어요', '-', '-'],
      맵다: ['매워요', '매웠어요', '-', '-'],
      어렵다: ['어려워요', '어려웠어요', '-', '-'],
      쉽다: ['쉬워요', '쉬웠어요', '-', '-'],
      쉬다: ['쉬어요', '쉬었어요', '쉬고 싶어요', '쉬세요'],
      괜찮다: ['괜찮아요', '괜찮았어요', '-', '-'],
      물어보다: ['물어봐요', '물어봤어요', '물어보고 싶어요', '물어보세요'],
      만들다: ['만들어요', '만들었어요', '만들고 싶어요', '만드세요'],
      노래하다: ['노래해요', '노래했어요', '노래하고 싶어요', '노래하세요'],
      따뜻하다: ['따뜻해요', '따뜻했어요', '-', '-'],
      빌리다: ['빌려요', '빌렸어요', '빌리고 싶어요', '빌리세요'],
      아프다: ['아파요', '아팠어요', '-', '-'],
      달리다: ['달려요', '달렸어요', '달리고 싶어요', '달리세요'],
      닫다: ['닫아요', '닫았어요', '닫고 싶어요', '닫으세요'],
      열다: ['열어요', '열었어요', '열고 싶어요', '여세요'],
      입다: ['입어요', '입었어요', '입고 싶어요', '입으세요'],
      요리하다: ['요리해요', '요리했어요', '요리하고 싶어요', '요리하세요'],
      가르치다: ['가르쳐요', '가르쳤어요', '가르치고 싶어요', '가르치세요'],
      기다리다: ['기다려요', '기다렸어요', '기다리고 싶어요', '기다리세요'],
      전화하다: ['전화해요', '전화했어요', '전화하고 싶어요', '전화하세요'],
      길다: ['길어요', '길었어요', '-', '-'],
      짧다: ['짧아요', '짧았어요', '-', '-'],
      높다: ['높아요', '높았어요', '-', '-'],
      멀다: ['멀어요', '멀었어요', '-', '-'],
      가깝다: ['가까워요', '가까웠어요', '-', '-'],
    })
  })

  it('offers the classic mistakes and never a correct alternative spelling', () => {
    const m = (w: string, f: string) => KO_VERB_FORMS.mistakes(KO_VERB_FORMS.verbs.find((v) => text(v.w) === w)!, f).map(text)
    expect(m('먹다', 'present')).toContain('먹아요')
    expect(m('앉다', 'present')).toContain('앉어요')
    expect(m('가다', 'present')).toContain('가아요')
    expect(m('하다', 'present')).toContain('하어요')
    expect(m('덥다', 'present')).toContain('덥어요')
    expect(m('듣다', 'present')).toContain('듣어요')
    expect(m('읽다', 'seyo')).toContain('읽세요')
    expect(m('살다', 'seyo')).toContain('살으세요')
    // 보아요, 주어요, 마시어요, 하여요 are correct (if bookish), so they must never be offered as wrong.
    const all = KO_VERB_FORMS.verbs.flatMap((v) => KO_VERB_FORMS.forms.flatMap((f) => KO_VERB_FORMS.mistakes(v, f.id).map(text)))
    for (const ok of ['보아요', '주어요', '마시어요', '하여요', '배우어요', '오아요']) expect(all).not.toContain(ok)
  })
})

describe('verb rounds', () => {
  for (const [name, sys] of [['ja', JA_VERB_FORMS], ['ko', KO_VERB_FORMS]] as const) {
    it(`${name}: every option set has the answer once and no repeats`, () => {
      for (const f of [...sys.forms.map((x) => x.id), MIXED]) {
        const rounds = verbRounds(sys, f, 40, seeded(7))
        expect(rounds.length).toBe(40)
        for (const r of rounds) {
          const texts = r.options.map(text)
          expect(new Set(texts).size).toBe(texts.length)
          expect(texts.filter((t) => t === text(r.answer)).length).toBe(1)
          expect(texts.length).toBe(4)
          expect(appliesTo(r.form, r.verb)).toBe(true)
        }
      }
    })

    it(`${name}: every verb comes up before repeats, never twice in a row`, () => {
      for (const f of [...sys.forms.map((x) => x.id), MIXED]) {
        const verbs = verbsFor(sys, f)
        const rounds = verbRounds(sys, f, verbs.length * 2, seeded(3))
        expect(new Set(rounds.slice(0, verbs.length).map((r) => r.verb)).size).toBe(verbs.length)
        for (let i = 1; i < rounds.length; i++) expect(rounds[i].verb).not.toBe(rounds[i - 1].verb)
      }
    })
  }
})
