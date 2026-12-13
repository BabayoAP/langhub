import type { ContrastSystem } from '../../core/types'

// F21: Mandarin syllables that differ by one sound and share the same tone.
export const ZH_CONTRASTS: ContrastSystem = {
  sets: [
    {
      id: 'retroflex',
      name: 'zh ch sh vs z c s',
      hint: 'For zh ch sh the tongue tip curls back; for z c s it stays behind the teeth. 是 shì vs 四 sì.',
      groups: [
        [{ w: '是[shì]', m: 'to be' }, { w: '四[sì]', m: 'four' }],
        [{ w: '山[shān]', m: 'mountain' }, { w: '三[sān]', m: 'three' }],
        [{ w: '纸[zhǐ]{紙}', m: 'paper' }, { w: '紫[zǐ]', m: 'purple' }],
        [{ w: '出[chū]', m: 'to go out' }, { w: '粗[cū]', m: 'thick' }],
        [{ w: '诗[shī]{詩}', m: 'poem' }, { w: '丝[sī]{絲}', m: 'silk' }],
        [{ w: '找[zhǎo]', m: 'to look for' }, { w: '早[zǎo]', m: 'early' }],
      ],
    },
    {
      id: 'nasal',
      name: '-n vs -ng',
      hint: 'Final -n ends with the tongue tip up behind the teeth; -ng ends at the back, as in "sing". 心 xīn vs 星 xīng.',
      groups: [
        [{ w: '心[xīn]', m: 'heart' }, { w: '星[xīng]', m: 'star' }],
        [{ w: '饭[fàn]{飯}', m: 'meal' }, { w: '放[fàng]', m: 'to put' }],
        [{ w: '盘[pán]{盤}', m: 'plate' }, { w: '旁[páng]', m: 'side' }],
        [{ w: '金[jīn]', m: 'gold' }, { w: '京[jīng]', m: 'capital city' }],
        [{ w: '山[shān]', m: 'mountain' }, { w: '伤[shāng]{傷}', m: 'wound' }],
      ],
    },
    {
      id: 'aspiration',
      name: 'b d g vs p t k',
      hint: 'p t k come with a puff of air; b d g have none (and are not voiced like English b d g). 肚子 dùzi vs 兔子 tùzi.',
      groups: [
        [{ w: '肚子[dùzi]', m: 'belly' }, { w: '兔子[tùzi]', m: 'rabbit' }],
        [{ w: '爸[bà]', m: 'dad' }, { w: '怕[pà]', m: 'to be afraid' }],
        [{ w: '哥[gē]', m: 'older brother' }, { w: '科[kē]', m: 'school subject' }],
        [{ w: '半[bàn]', m: 'half' }, { w: '盼[pàn]', m: 'to look forward to' }],
        [{ w: '打[dǎ]', m: 'to hit' }, { w: '塔[tǎ]', m: 'tower' }],
        [{ w: '宝[bǎo]{寶}', m: 'treasure' }, { w: '跑[pǎo]', m: 'to run' }],
      ],
    },
  ],
}
