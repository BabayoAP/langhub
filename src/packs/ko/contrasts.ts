import type { ContrastSystem } from '../../core/types'

// F21: Korean words that differ by one sound: the plain / tense / aspirated consonants, and ㅓ vs ㅗ.
export const KO_CONTRASTS: ContrastSystem = {
  sets: [
    {
      id: 'stops',
      name: 'Plain, tense and aspirated',
      hint: 'Plain ㅂ ㄷ ㄱ ㅈ ㅅ are soft; tense ㅃ ㄸ ㄲ ㅉ ㅆ are tight with no puff; aspirated ㅍ ㅌ ㅋ ㅊ come with a strong puff of air.',
      groups: [
        [{ w: '불[bul]', m: 'fire' }, { w: '뿔[ppul]', m: 'horn' }, { w: '풀[pul]', m: 'grass' }],
        [{ w: '달[dal]', m: 'moon' }, { w: '딸[ttal]', m: 'daughter' }, { w: '탈[tal]', m: 'mask' }],
        [{ w: '자다[jada]', m: 'to sleep' }, { w: '짜다[jjada]', m: 'to be salty' }, { w: '차다[chada]', m: 'to be cold' }],
        [{ w: '방[bang]', m: 'room' }, { w: '빵[ppang]', m: 'bread' }],
        [{ w: '살[sal]', m: 'flesh' }, { w: '쌀[ssal]', m: 'uncooked rice' }],
        [{ w: '사다[sada]', m: 'to buy' }, { w: '싸다[ssada]', m: 'to be cheap' }],
        [{ w: '굴[gul]', m: 'oyster' }, { w: '꿀[kkul]', m: 'honey' }],
        [{ w: '개[gae]', m: 'dog' }, { w: '깨[kkae]', m: 'sesame' }],
      ],
    },
    {
      id: 'eo-o',
      name: 'ㅓ vs ㅗ',
      hint: 'ㅓ is open, with relaxed lips; ㅗ is rounded, with the lips pushed forward. 거기 (there) vs 고기 (meat).',
      groups: [
        [{ w: '거기[geogi]', m: 'there' }, { w: '고기[gogi]', m: 'meat' }],
        [{ w: '섬[seom]', m: 'island' }, { w: '솜[som]', m: 'cotton' }],
        [{ w: '벌[beol]', m: 'bee' }, { w: '볼[bol]', m: 'cheek' }],
        [{ w: '덜[deol]', m: 'less' }, { w: '돌[dol]', m: 'stone' }],
        [{ w: '정[jeong]', m: 'affection' }, { w: '종[jong]', m: 'bell' }],
      ],
    },
  ],
}
