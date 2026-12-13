import type { ContrastSystem } from '../../core/types'

// F21: Japanese words that differ by one beat (mora). Spoken as kana so the voice can't pick a wrong kanji reading.
export const JA_CONTRASTS: ContrastSystem = {
  speakReading: true,
  sets: [
    {
      id: 'long',
      name: 'Long and short vowels',
      hint: 'A long vowel lasts a whole extra beat: おばさん (aunt) has four beats, おばあさん (grandmother) five.',
      groups: [
        [{ w: 'おばさん', m: 'aunt' }, { w: 'おばあさん', m: 'grandmother' }],
        [{ w: 'おじさん', m: 'uncle' }, { w: 'おじいさん', m: 'grandfather' }],
        [{ w: '雪[ゆき]', m: 'snow' }, { w: '勇気[ゆうき]', m: 'courage' }],
        [{ w: '鳥[とり]', m: 'bird' }, { w: '通[とお]り', m: 'street' }],
        [{ w: 'ビル', m: 'building' }, { w: 'ビール', m: 'beer' }],
        [{ w: '絵[え]', m: 'picture' }, { w: 'ええ', m: 'yes' }],
      ],
    },
    {
      id: 'double',
      name: 'Small っ (double consonants)',
      hint: 'Small っ is a silent beat: you hold before the next sound. きて (come and…) vs きって (stamp).',
      groups: [
        [{ w: '来[き]て', m: 'come (and …)' }, { w: '切手[きって]', m: 'postage stamp' }],
        [{ w: '坂[さか]', m: 'slope' }, { w: '作家[さっか]', m: 'writer' }],
        [{ w: '音[おと]', m: 'sound' }, { w: '夫[おっと]', m: 'husband' }],
        [{ w: '肩[かた]', m: 'shoulder' }, { w: '勝[か]った', m: 'won' }],
        [{ w: '舌[した]', m: 'tongue' }, { w: '知[し]った', m: 'found out' }],
      ],
    },
    {
      id: 'small-y',
      name: 'Small ゃ ゅ ょ',
      hint: 'A small ゃゅょ joins the sound before it into one beat: びょういん (hospital) vs びよういん (hair salon).',
      groups: [
        [{ w: '病院[びょういん]', m: 'hospital' }, { w: '美容院[びよういん]', m: 'hair salon' }],
        [{ w: '十[じゅう]', m: 'ten' }, { w: '自由[じゆう]', m: 'freedom' }],
        [{ w: '寮[りょう]', m: 'dormitory' }, { w: '利用[りよう]', m: 'use' }],
        [{ w: '今日[きょう]', m: 'today' }, { w: '器用[きよう]', m: 'good with your hands' }],
      ],
    },
  ],
}
