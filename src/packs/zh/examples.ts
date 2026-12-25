import type { ExampleSentences, HelperUses } from '../../core/types'

// Sentences for the words that no grammar point or story uses, plus a few hand picks (F27). Only course words. Unchecked by a native speaker (D3).
export const ZH_EXAMPLES: ExampleSentences = {
  // Course sentences picked by hand: the easiest borrowed ones used 我的 and 你爸爸 (my, your).
  我: ['我[wǒ] 是[shì] 学生[xuésheng] 。', 'I am a student.'],
  你: ['你[nǐ] 是[shì] 学生[xuésheng] 吗[ma] ？', 'Are you a student?'],
  少: ['今天[jīntiān] 地铁[dìtiě] 上[shang] 人[rén] 很[hěn] 少[shǎo] 。', 'There are few people on the subway today.'],
  再见: ['老师[lǎoshī] ， 再见[zàijiàn] ！', 'Goodbye, teacher!'],
  哥哥: ['我[wǒ] 哥哥[gēge] 是[shì] 医生[yīshēng] 。', 'My older brother is a doctor.'],
  姐姐: ['我[wǒ] 姐姐[jiějie] 会[huì] 开车[kāichē] 。', 'My older sister can drive.'],
  星期: ['我[wǒ] 等[děng] 了[le] 一[yí] 个[gè] 星期[xīngqī] 。', 'I waited for a week.'],
  七: ['我[wǒ] 早上[zǎoshang] 七[qī] 点[diǎn] 去[qù] 学校[xuéxiào] 。', 'I go to school at seven in the morning.'],
  红: ['她[tā] 的[de] 鞋[xié] 是[shì] 红[hóng] 的[de] 。', 'Her shoes are red.'],
  白: ['我[wǒ] 的[de] 猫[māo] 是[shì] 白[bái] 的[de] 。', 'My cat is white.'],
  黑: ['他[tā] 的[de] 狗[gǒu] 是[shì] 黑[hēi] 的[de] 。', 'His dog is black.'],
  绿: ['我[wǒ] 喜欢[xǐhuan] 喝[hē] 绿[lǜ] 茶[chá] 。', 'I like to drink green tea.'],
  蓝: ['他[tā] 的[de] 手机[shǒujī] 是[shì] 蓝[lán] 的[de] 。', 'His phone is blue.'],
  牛奶: ['我[wǒ] 早上[zǎoshang] 喝[hē] 牛奶[niúnǎi] 。', 'I drink milk in the morning.'],
  水果: ['我[wǒ] 每天[měitiān] 吃[chī] 水果[shuǐguǒ] 。', 'I eat fruit every day.'],
  衣服: ['我[wǒ] 想[xiǎng] 买[mǎi] 新[xīn] 衣服[yīfu] 。', 'I want to buy new clothes.'],
  鞋: ['我[wǒ] 的[de] 鞋[xié] 很[hěn] 旧[jiù] 。', 'My shoes are old.'],
  电脑: ['我[wǒ] 的[de] 电脑[diànnǎo] 很[hěn] 慢[màn] 。', 'My computer is slow.'],
  房间: ['我[wǒ] 的[de] 房间[fángjiān] 很[hěn] 小[xiǎo] 。', 'My room is small.'],
  洗手间: ['洗手间[xǐshǒujiān] 在[zài] 哪儿[nǎr] ？', 'Where is the restroom?'],
  手: ['我[wǒ] 的[de] 手[shǒu] 很[hěn] 疼[téng] 。', 'My hand hurts a lot.'],
  眼睛: ['她[tā] 的[de] 眼睛[yǎnjing] 很[hěn] 漂亮[piàoliang] 。', 'Her eyes are pretty.'],
  累: ['我[wǒ] 今天[jīntiān] 很[hěn] 累[lèi] 。', 'I am tired today.'],
  新: ['这[zhè] 是[shì] 我[wǒ] 的[de] 新[xīn] 手机[shǒujī] 。', 'This is my new phone.'],
  旧: ['这[zhè] 本[běn] 书[shū] 很[hěn] 旧[jiù] 。', 'This book is old.'],
  漂亮: ['你[nǐ] 的[de] 衣服[yīfu] 很[hěn] 漂亮[piàoliang] 。', 'Your clothes are pretty.'],
  知道: ['我[wǒ] 不[bù] 知道[zhīdào] 他[tā] 的[de] 名字[míngzi] 。', "I don't know his name."],
  问: ['我[wǒ] 去[qù] 问[wèn] 老师[lǎoshī] 。', "I'll go and ask the teacher."],
  洗: ['妈妈[māma] 在[zài] 洗[xǐ] 衣服[yīfu] 。', 'Mom is washing clothes.'],
  跑步: ['他[tā] 每天[měitiān] 早上[zǎoshang] 跑步[pǎobù] 。', 'He runs every morning.'],
  游泳: ['你[nǐ] 会[huì] 游泳[yóuyǒng] 吗[ma] ？', 'Can you swim?'],
  打电话: ['我[wǒ] 给[gěi] 妈妈[māma] 打电话[dǎdiànhuà] 。', 'I call my mom.'],
  交: ['我[wǒ] 想[xiǎng] 交[jiāo] 中国[Zhōngguó] 朋友[péngyou] 。', 'I want to make Chinese friends.'],
}

/** 在 + verb is "-ing"; 快 … 了 is "about to". */
export const ZH_HELPER_USES: HelperUses = {
  在: { after: /^(吃|喝|看|做|玩|洗|听|学|学习|工作|下雨|睡觉) / },
  快: { before: /^(|\S+ )$/, after: /了 $/ },
}
