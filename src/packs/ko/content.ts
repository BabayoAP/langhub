import { parseSentence } from '../../core/tokens'
import type { GrammarExercise, GrammarPoint, GrammarUnit, Reading, SoundChart, VocabItem } from '../../core/types'

// Korean tokens: "word[romanization]". Particles and endings stay attached to their word, as in
// real Korean writing; "=lemma" points a conjugated or particle-bearing token at its vocab entry.
// Romanization is the Revised Romanization of how the word is *said* (국물 = gungmul).

export const VOCAB: VocabItem[] = [
  // greetings and basics
  { w: '안녕하세요[annyeonghaseyo]', m: 'hello (polite)', ex: '안녕하세요[annyeonghaseyo] .', exEn: 'Hello.' },
  { w: '감사합니다[gamsahamnida]', m: 'thank you (formal)' },
  { w: '죄송합니다[joesonghamnida]', m: 'I am sorry (formal)' },
  { w: '네[ne]', m: 'yes' },
  { w: '아니요[aniyo]', m: 'no' },
  { w: '이름[ireum]', m: 'name' },
  // people
  { w: '저[jeo]', m: 'I, me (polite)', ex: '저는[jeoneun]=저 학생이에요[haksaengieyo]=학생 .', exEn: 'I am a student.' },
  { w: '사람[saram]', m: 'person', ex: '저는[jeoneun]=저 한국[hanguk] 사람이에요[saramieyo]=사람 .', exEn: 'I am Korean (a Korean person).' },
  { w: '학생[haksaeng]', m: 'student' },
  { w: '선생님[seonsaengnim]', m: 'teacher' },
  { w: '친구[chingu]', m: 'friend', ex: '친구를[chingureul]=친구 만나요[mannayo]=만나다 .', exEn: 'I meet a friend.' },
  { w: '의사[uisa]', m: 'doctor' },
  // countries and languages
  { w: '한국[hanguk]', m: 'Korea' },
  { w: '한국어[hangugeo]', m: 'Korean (language)' },
  { w: '미국[miguk]', m: 'the USA' },
  { w: '영어[yeongeo]', m: 'English (language)' },
  // things
  { w: '이것[igeot]', m: 'this (thing)' },
  { w: '그것[geugeot]', m: 'that (thing)' },
  { w: '저것[jeogeot]', m: 'that over there (thing)' },
  { w: '책[chaek]', m: 'book' },
  { w: '가방[gabang]', m: 'bag' },
  { w: '물[mul]', m: 'water' },
  { w: '밥[bap]', m: 'cooked rice; a meal' },
  { w: '빵[ppang]', m: 'bread' },
  { w: '커피[keopi]', m: 'coffee' },
  { w: '차[cha]', m: 'tea' },
  { w: '우유[uyu]', m: 'milk' },
  { w: '돈[don]', m: 'money' },
  { w: '시간[sigan]', m: 'time' },
  { w: '영화[yeonghwa]', m: 'movie', ex: '오늘[oneul] 영화를[yeonghwareul]=영화 봐요[bwayo]=보다 .', exEn: 'Today I watch a movie.' },
  { w: '음악[eumak]', m: 'music' },
  // places
  { w: '집[jip]', m: 'house, home' },
  { w: '학교[hakgyo]', m: 'school', ex: '저는[jeoneun]=저 학교에[hakgyoe]=학교 가요[gayo]=가다 .', exEn: 'I go to school.' },
  { w: '회사[hoesa]', m: 'company, workplace' },
  { w: '식당[sikdang]', m: 'restaurant' },
  { w: '가게[gage]', m: 'shop' },
  { w: '공원[gongwon]', m: 'park' },
  { w: '역[yeok]', m: 'station' },
  { w: '지하철[jihacheol]', m: 'subway' },
  { w: '버스[beoseu]', m: 'bus' },
  { w: '여기[yeogi]', m: 'here' },
  { w: '어디[eodi]', m: 'where' },
  // animals
  { w: '고양이[goyangi]', m: 'cat', ex: '집에[jibe]=집 고양이가[goyangiga]=고양이 있어요[isseoyo]=있다 .', exEn: 'There is a cat at home.' },
  { w: '개[gae]', m: 'dog' },
  // time
  { w: '오늘[oneul]', m: 'today' },
  { w: '내일[naeil]', m: 'tomorrow' },
  { w: '어제[eoje]', m: 'yesterday' },
  { w: '지금[jigeum]', m: 'now' },
  { w: '아침[achim]', m: 'morning; breakfast' },
  { w: '매일[maeil]', m: 'every day' },
  // question and degree words
  { w: '뭐[mwo]', m: 'what' },
  { w: '누구[nugu]', m: 'who' },
  { w: '아주[aju]', m: 'very' },
  { w: '정말[jeongmal]', m: 'really' },
  { w: '많이[mani]', m: 'a lot' },
  // numbers (native Korean, 1-3)
  { w: '하나[hana]', m: 'one (native Korean number)' },
  { w: '둘[dul]', m: 'two (native Korean number)' },
  { w: '셋[set]', m: 'three (native Korean number)' },
  // verbs (dictionary form)
  { w: '가다[gada]', m: 'to go', ex: '내일[naeil] 한국에[hanguge]=한국 가요[gayo]=가다 .', exEn: 'Tomorrow I go to Korea.' },
  { w: '오다[oda]', m: 'to come' },
  { w: '먹다[meokda]', m: 'to eat', ex: '저는[jeoneun]=저 밥을[babeul]=밥 먹어요[meogeoyo]=먹다 .', exEn: 'I eat a meal.' },
  { w: '마시다[masida]', m: 'to drink' },
  { w: '보다[boda]', m: 'to see, to watch' },
  { w: '읽다[ikda]', m: 'to read' },
  { w: '자다[jada]', m: 'to sleep' },
  { w: '사다[sada]', m: 'to buy' },
  { w: '만나다[mannada]', m: 'to meet' },
  { w: '배우다[baeuda]', m: 'to learn' },
  { w: '하다[hada]', m: 'to do' },
  { w: '공부하다[gongbuhada]', m: 'to study', ex: '학교에서[hakgyoeseo]=학교 공부해요[gongbuhaeyo]=공부하다 .', exEn: 'I study at school.' },
  { w: '좋아하다[joahada]', m: 'to like' },
  { w: '있다[itda]', m: 'to exist, to have' },
  { w: '없다[eopda]', m: 'not to exist, not to have' },
  { w: '아니다[anida]', m: 'to not be' },
  // adjectives
  { w: '좋다[jota]', m: 'to be good' },
  { w: '크다[keuda]', m: 'to be big' },
  { w: '작다[jakda]', m: 'to be small' },
  { w: '맛있다[masitda]', m: 'to be tasty' },
  { w: '재미있다[jaemiitda]', m: 'to be fun' },
  { w: '예쁘다[yeppeuda]', m: 'to be pretty' },
  // family
  { w: '가족[gajok]', m: 'family' },
  { w: '엄마[eomma]', m: 'mom' },
  { w: '아빠[appa]', m: 'dad' },
  { w: '형[hyeong]', m: 'older brother (said by a man)' },
  { w: '언니[eonni]', m: 'older sister (said by a woman)' },
  { w: '동생[dongsaeng]', m: 'younger sibling' },
  { w: '아이[ai]', m: 'child' },
  // colors
  { w: '색[saek]', m: 'color' },
  { w: '빨간색[ppalgansaek]', m: 'red' },
  { w: '파란색[paransaek]', m: 'blue' },
  { w: '노란색[noransaek]', m: 'yellow' },
  { w: '하얀색[hayansaek]', m: 'white' },
  { w: '검은색[geomeunsaek]', m: 'black' },
  // numbers (native Korean, 4-10)
  { w: '넷[net]', m: 'four (native Korean number)' },
  { w: '다섯[daseot]', m: 'five (native Korean number)' },
  { w: '여섯[yeoseot]', m: 'six (native Korean number)' },
  { w: '일곱[ilgop]', m: 'seven (native Korean number)' },
  { w: '여덟[yeodeol]', m: 'eight (native Korean number)' },
  { w: '아홉[ahop]', m: 'nine (native Korean number)' },
  { w: '열[yeol]', m: 'ten (native Korean number)' },
  // body
  { w: '몸[mom]', m: 'body' },
  { w: '머리[meori]', m: 'head; hair' },
  { w: '눈[nun]', m: 'eye' },
  { w: '코[ko]', m: 'nose' },
  { w: '입[ip]', m: 'mouth' },
  { w: '손[son]', m: 'hand' },
  { w: '발[bal]', m: 'foot' },
  // more things and places
  { w: '옷[ot]', m: 'clothes' },
  { w: '신발[sinbal]', m: 'shoes' },
  { w: '전화[jeonhwa]', m: 'phone; phone call' },
  { w: '날씨[nalssi]', m: 'weather' },
  { w: '병원[byeongwon]', m: 'hospital' },
  { w: '은행[eunhaeng]', m: 'bank' },
  { w: '길[gil]', m: 'road, way' },
  // more adjectives
  { w: '나쁘다[nappeuda]', m: 'to be bad' },
  { w: '많다[manta]', m: 'to be many, much' },
  { w: '적다[jeokda]', m: 'to be few, little' },
  { w: '덥다[deopda]', m: 'to be hot (weather)' },
  { w: '춥다[chupda]', m: 'to be cold (weather)' },
  { w: '바쁘다[bappeuda]', m: 'to be busy' },
  { w: '피곤하다[pigonhada]', m: 'to be tired' },
  { w: '행복하다[haengbokada]', m: 'to be happy' },
  // more verbs
  { w: '쓰다[sseuda]', m: 'to write; to use' },
  { w: '듣다[deutda]', m: 'to listen, to hear' },
  { w: '말하다[malhada]', m: 'to speak, to say' },
  { w: '일하다[ilhada]', m: 'to work' },
  { w: '주다[juda]', m: 'to give' },
  { w: '앉다[antda]', m: 'to sit' },
  { w: '일어나다[ireonada]', m: 'to get up' },
  { w: '살다[salda]', m: 'to live' },
  { w: '알다[alda]', m: 'to know' },
  { w: '운동하다[undonghada]', m: 'to exercise' },
]

export const GLOSSARY: Record<string, string> = {
  민수: 'Minsu (a name)',
  그리고: 'and, and then',
  만나서: 'on meeting (you)',
  반갑습니다: 'I am glad (formal)',
  안녕하세요: 'hello',
}

export const GRAMMAR_UNITS: GrammarUnit[] = [
  { n: 1, title: 'Saying what things are', goal: 'Say who or what something is, and that it is not something else.' },
  { n: 2, title: 'Doing things', goal: 'Say what you do, where, and what there is, in polite everyday Korean.' },
]

/** A drill item with an explicit choice: `answer` is the token text to blank, `wrong` are raw wrong options.
 *  (Korean endings carry a reading, so wrong forms can't be derived mechanically.) */
function px(s: string, en: string, answer: string, wrong: string[], extra: Partial<GrammarExercise> = {}): GrammarExercise {
  const at = parseSentence(s).findIndex((t) => !t.punct && t.text === answer)
  if (at < 0) throw new Error(`ko content: "${answer}" not in "${s}"`)
  return { s, en, pick: { at, wrong }, ...extra }
}

export const GRAMMAR: GrammarPoint[] = [
  // ---- Unit 1 ----
  {
    id: 'eun-neun', unit: 1, title: 'Topic: 은 / 는', pattern: 'A는/은 B이에요',
    explain: [
      '는 or 은 attaches to the end of a word and marks it as the topic: what the sentence is about. "저는 학생이에요" = "As for me, I am a student."',
      'Use 는 after a word that ends in a vowel (저, 친구), and 은 after a word that ends in a consonant (책, 학생). The consonant at the end is called the batchim.',
    ],
    examples: [
      { s: '저는[jeoneun]=저 학생이에요[haksaengieyo]=학생 .', en: 'I am a student.' },
      { s: '책은[chaegeun]=책 가방에[gabange]=가방 있어요[isseoyo]=있다 .', en: 'As for the book, it is in the bag.' },
    ],
    exercises: [
      px('저는[jeoneun]=저 미국[miguk] 학생이에요[haksaengieyo]=학생 .', 'I am an American student.', '저는', ['저은[jeoeun]=저', '저를[jeoreul]=저']),
      px('친구는[chinguneun]=친구 한국어[hangugeo] 선생님이에요[seonsaengnimieyo]=선생님 .', 'My friend is a Korean teacher.', '친구는', ['친구은[chinguieun]=친구', '친구를[chingureul]=친구']),
      px('책은[chaegeun]=책 아주[aju] 재미있어요[jaemiisseoyo]=재미있다 .', 'The book is very fun.', '책은', ['책는[chaengneun]=책', '책을[chaegeul]=책'], { distract: ['도[do]'] }),
      px('물은[mureun]=물 많이[mani] 있어요[isseoyo]=있다 .', 'There is a lot of water.', '물은', ['물는[mulneun]=물', '물을[mureul]=물']),
      px('한국어는[hangugeoneun]=한국어 정말[jeongmal] 재미있어요[jaemiisseoyo]=재미있다 .', 'Korean is really fun.', '한국어는', ['한국어은[hangugeoeun]=한국어', '한국어를[hangugeoreul]=한국어']),
    ],
    focus: ['～는', '～은'],
    mistakes: [
      {
        wrong: '저은[jeoeun]=저 학생이에요[haksaengieyo]=학생 .',
        right: '저는[jeoneun]=저 학생이에요[haksaengieyo]=학생 .',
        why: '저 ends in a vowel, so the topic marker is 는. 은 is only for words that end in a consonant.',
      },
    ],
    related: ['ieyo', 'eul-reul'],
  },
  {
    id: 'ieyo', unit: 1, title: 'To be: 이에요 / 예요', pattern: 'A이에요 / A예요',
    explain: [
      '이에요 or 예요 means "is / am / are" and attaches directly to the noun. It is the polite style used with strangers, shop staff and elders.',
      'After a word ending in a consonant use 이에요 (학생이에요). After a word ending in a vowel use 예요 (커피예요).',
      'A question is the same sentence with rising intonation: 학생이에요? There is no change in word order. 뭐예요? = "What is it?"',
    ],
    examples: [
      { s: '이것은[igeoseun]=이것 책이에요[chaegieyo]=책 .', en: 'This is a book.' },
      { s: '그것은[geugeoseun]=그것 커피예요[keopiyeyo]=커피 .', en: 'That is coffee.' },
    ],
    exercises: [
      px('이것은[igeoseun]=이것 한국어[hangugeo] 책이에요[chaegieyo]=책 .', 'This is a Korean book.', '책이에요', ['책예요[chaegyeyo]=책', '책이요[chaegiyo]=책']),
      px('그것은[geugeoseun]=그것 미국[miguk] 커피예요[keopiyeyo]=커피 .', 'That is American coffee.', '커피예요', ['커피이에요[keopiieyo]=커피', '커피요[keopiyo]=커피']),
      px('저는[jeoneun]=저 한국[hanguk] 사람이에요[saramieyo]=사람 .', 'I am Korean.', '사람이에요', ['사람예요[saramyeyo]=사람', '사람이요[saramiyo]=사람']),
      px('저는[jeoneun]=저 한국[hanguk] 의사예요[uisayeyo]=의사 .', 'I am a Korean doctor.', '의사예요', ['의사이에요[uisaieyo]=의사', '의사요[uisayo]=의사']),
      px('저것은[jeogeoseun]=저것 영어[yeongeo] 책이에요[chaegieyo]=책 .', 'That is an English book.', '책이에요', ['책예요[chaegyeyo]=책', '책이요[chaegiyo]=책']),
    ],
    focus: ['～이에요', '～예요'],
    mistakes: [
      {
        wrong: '그것은[geugeoseun]=그것 커피이에요[keopiieyo]=커피 .',
        right: '그것은[geugeoseun]=그것 커피예요[keopiyeyo]=커피 .',
        why: '커피 ends in a vowel (ㅣ), so it takes 예요. 이에요 follows a consonant: 책이에요.',
      },
    ],
    related: ['eun-neun', 'anieyo'],
  },
  {
    id: 'anieyo', unit: 1, title: 'Is not: 이 / 가 아니에요', pattern: 'A이/가 아니에요',
    explain: [
      '아니에요 means "is not". The word before it takes 이 (after a consonant) or 가 (after a vowel): 학생이 아니에요, 의사가 아니에요.',
      'Do not add 이에요 as well: 아니에요 already carries the "to be" part. 아니요 (no) and 아니에요 (is not) are different words.',
    ],
    examples: [
      { s: '저는[jeoneun]=저 학생이[haksaengi]=학생 아니에요[anieyo]=아니다 .', en: 'I am not a student.' },
      { s: '이것은[igeoseun]=이것 커피가[keopiga]=커피 아니에요[anieyo]=아니다 .', en: 'This is not coffee.' },
    ],
    exercises: [
      px('저는[jeoneun]=저 학생이[haksaengi]=학생 아니에요[anieyo]=아니다 .', 'I am not a student.', '학생이', ['학생가[haksaengga]=학생', '학생은[haksaengeun]=학생']),
      px('이것은[igeoseun]=이것 커피가[keopiga]=커피 아니에요[anieyo]=아니다 .', 'This is not coffee.', '커피가', ['커피이[keopii]=커피', '커피은[keopieun]=커피']),
      px('그것은[geugeoseun]=그것 책이[chaegi]=책 아니에요[anieyo]=아니다 .', 'That is not a book.', '책이', ['책가[chaekga]=책', '책를[chaengreul]=책']),
      px('친구는[chinguneun]=친구 선생님이[seonsaengnimi]=선생님 아니에요[anieyo]=아니다 .', 'My friend is not a teacher.', '선생님이', ['선생님가[seonsaengnimga]=선생님', '선생님를[seonsaengnimreul]=선생님']),
    ],
    focus: ['아니에요'],
    mistakes: [
      {
        wrong: '저는[jeoneun]=저 학생이에요[haksaengieyo]=학생 아니에요[anieyo]=아니다 .',
        right: '저는[jeoneun]=저 학생이[haksaengi]=학생 아니에요[anieyo]=아니다 .',
        why: '아니에요 already means "is not". The noun before it takes only 이/가, not 이에요.',
      },
    ],
    related: ['ieyo', 'eun-neun'],
  },
  // ---- Unit 2 ----
  {
    id: 'yo-polite', unit: 2, title: 'Polite verbs: -아요 / -어요', pattern: 'verb stem + 아요/어요',
    explain: [
      'Dictionary forms end in 다 (가다 = to go). In everyday polite speech, drop 다 and add 요 with a connecting vowel: 가다 → 가요, 먹다 → 먹어요, 하다 → 해요.',
      'If the last vowel of the stem is ㅏ or ㅗ the ending is 아요 (좋아요), otherwise 어요 (먹어요). Many common verbs contract: 마시다 → 마셔요, 보다 → 봐요, 오다 → 와요, 공부하다 → 공부해요. Learn each as a chunk.',
      'One form serves for I, you, he and she. The subject is dropped whenever it is clear.',
    ],
    examples: [
      { s: '저는[jeoneun]=저 학교에[hakgyoe]=학교 가요[gayo]=가다 .', en: 'I go to school.' },
      { s: '저는[jeoneun]=저 커피를[keopireul]=커피 마셔요[masyeoyo]=마시다 .', en: 'I drink coffee.' },
    ],
    exercises: [
      px('저는[jeoneun]=저 학교에[hakgyoe]=학교 가요[gayo]=가다 .', 'I go to school.', '가요', ['가다[gada]', '가어요[gaeoyo]=가다']),
      px('친구는[chinguneun]=친구 책을[chaegeul]=책 읽어요[ilgeoyo]=읽다 .', 'My friend reads a book.', '읽어요', ['읽다[ikda]', '읽아요[ilgayo]=읽다']),
      px('저는[jeoneun]=저 커피를[keopireul]=커피 마셔요[masyeoyo]=마시다 .', 'I drink coffee.', '마셔요', ['마시다[masida]', '마시어요[masieoyo]=마시다']),
      px('오늘[oneul] 영화를[yeonghwareul]=영화 봐요[bwayo]=보다 .', 'Today I watch a movie.', '봐요', ['보다[boda]', '보아요[boayo]=보다']),
      px('저는[jeoneun]=저 매일[maeil] 한국어를[hangugeoreul]=한국어 공부해요[gongbuhaeyo]=공부하다 .', 'I study Korean every day.', '공부해요', ['공부하다[gongbuhada]', '공부하어요[gongbuhaeoyo]=공부하다']),
    ],
    focus: ['～요'],
    mistakes: [
      {
        wrong: '저는[jeoneun]=저 학교에[hakgyoe]=학교 가다[gada] .',
        right: '저는[jeoneun]=저 학교에[hakgyoe]=학교 가요[gayo]=가다 .',
        why: 'The dictionary form (…다) is what you look up, not what you say. In polite speech end the verb with 요.',
      },
    ],
    related: ['eul-reul', 'e'],
  },
  {
    id: 'eul-reul', unit: 2, title: 'Object: 을 / 를', pattern: 'A를/을 verb',
    explain: [
      '를 or 을 marks the object: the thing the verb acts on. 커피를 마셔요 = "(I) drink coffee".',
      'Use 를 after a vowel (커피를) and 을 after a consonant (밥을, 책을).',
      'Word order is: topic, object, verb. The verb always comes last.',
    ],
    examples: [
      { s: '저는[jeoneun]=저 물을[mureul]=물 마셔요[masyeoyo]=마시다 .', en: 'I drink water.' },
      { s: '친구는[chinguneun]=친구 영화를[yeonghwareul]=영화 봐요[bwayo]=보다 .', en: 'My friend watches a movie.' },
    ],
    exercises: [
      px('저는[jeoneun]=저 물을[mureul]=물 마셔요[masyeoyo]=마시다 .', 'I drink water.', '물을', ['물를[mulreul]=물', '물이[muri]=물']),
      px('저는[jeoneun]=저 커피를[keopireul]=커피 마셔요[masyeoyo]=마시다 .', 'I drink coffee.', '커피를', ['커피을[keopieul]=커피', '커피가[keopiga]=커피']),
      px('친구는[chinguneun]=친구 책을[chaegeul]=책 읽어요[ilgeoyo]=읽다 .', 'My friend reads a book.', '책을', ['책를[chaengreul]=책', '책이[chaegi]=책']),
      px('저는[jeoneun]=저 밥을[babeul]=밥 먹어요[meogeoyo]=먹다 .', 'I eat a meal.', '밥을', ['밥를[bapreul]=밥', '밥이[bapi]=밥']),
      px('저는[jeoneun]=저 빵을[ppangeul]=빵 사요[sayo]=사다 .', 'I buy bread.', '빵을', ['빵를[ppangreul]=빵', '빵이[ppangi]=빵']),
    ],
    focus: ['～를', '～을'],
    mistakes: [
      {
        wrong: '저는[jeoneun]=저 물를[mulreul]=물 마셔요[masyeoyo]=마시다 .',
        right: '저는[jeoneun]=저 물을[mureul]=물 마셔요[masyeoyo]=마시다 .',
        why: '물 ends in a consonant (ㄹ), so the object marker is 을. 를 follows a vowel.',
      },
    ],
    related: ['yo-polite', 'eun-neun'],
  },
  {
    id: 'e', unit: 2, title: 'To / at: 에', pattern: 'place/time에 가다',
    explain: [
      '에 marks the destination of 가다 (go) and 오다 (come): 학교에 가요 = "I go to school". It also marks a point in time or the place where something is: 아침에 = "in the morning", 집에 있어요 = "(someone) is at home".',
      'It is the same for vowel and consonant endings: 학교에, 집에, 한국에.',
    ],
    examples: [
      { s: '저는[jeoneun]=저 집에[jibe]=집 가요[gayo]=가다 .', en: 'I go home.' },
      { s: '내일[naeil] 한국에[hanguge]=한국 가요[gayo]=가다 .', en: 'Tomorrow I go to Korea.' },
    ],
    exercises: [
      px('저는[jeoneun]=저 학교에[hakgyoe]=학교 가요[gayo]=가다 .', 'I go to school.', '학교에', ['학교를[hakgyoreul]=학교', '학교는[hakgyoneun]=학교']),
      px('저는[jeoneun]=저 집에[jibe]=집 가요[gayo]=가다 .', 'I go home.', '집에', ['집을[jibeul]=집', '집이[jibi]=집']),
      px('내일[naeil] 한국에[hanguge]=한국 가요[gayo]=가다 .', 'Tomorrow I go to Korea.', '한국에', ['한국을[hangugeul]=한국', '한국이[hangugi]=한국']),
      px('친구는[chinguneun]=친구 공원에[gongwone]=공원 가요[gayo]=가다 .', 'My friend goes to the park.', '공원에', ['공원을[gongwoneul]=공원', '공원이[gongwoni]=공원']),
    ],
    focus: ['～에'],
    mistakes: [
      {
        wrong: '저는[jeoneun]=저 학교를[hakgyoreul]=학교 가요[gayo]=가다 .',
        right: '저는[jeoneun]=저 학교에[hakgyoe]=학교 가요[gayo]=가다 .',
        why: 'A destination takes 에, not the object marker 를. (In English "go school" is also wrong without "to".)',
      },
    ],
    related: ['eseo', 'yo-polite'],
  },
  {
    id: 'eseo', unit: 2, title: 'Where it happens: 에서', pattern: 'place에서 verb',
    explain: [
      '에서 marks the place where an action happens: 식당에서 먹어요 = "I eat at a restaurant", 학교에서 공부해요 = "I study at school".',
      'Compare: 에 is for going to a place or being at a place (있어요). 에서 is for doing something at a place.',
    ],
    examples: [
      { s: '저는[jeoneun]=저 학교에서[hakgyoeseo]=학교 공부해요[gongbuhaeyo]=공부하다 .', en: 'I study at school.' },
      { s: '식당에서[sikdangeseo]=식당 친구를[chingureul]=친구 만나요[mannayo]=만나다 .', en: 'I meet a friend at the restaurant.' },
    ],
    exercises: [
      px('저는[jeoneun]=저 학교에서[hakgyoeseo]=학교 공부해요[gongbuhaeyo]=공부하다 .', 'I study at school.', '학교에서', ['학교에[hakgyoe]=학교', '학교를[hakgyoreul]=학교']),
      px('저는[jeoneun]=저 집에서[jibeseo]=집 밥을[babeul]=밥 먹어요[meogeoyo]=먹다 .', 'I eat a meal at home.', '집에서', ['집에[jibe]=집', '집을[jibeul]=집']),
      px('식당에서[sikdangeseo]=식당 친구를[chingureul]=친구 만나요[mannayo]=만나다 .', 'I meet a friend at the restaurant.', '식당에서', ['식당에[sikdange]=식당', '식당을[sikdangeul]=식당']),
      px('공원에서[gongwoneseo]=공원 책을[chaegeul]=책 읽어요[ilgeoyo]=읽다 .', 'I read a book at the park.', '공원에서', ['공원에[gongwone]=공원', '공원을[gongwoneul]=공원']),
    ],
    focus: ['～에서'],
    mistakes: [
      {
        wrong: '저는[jeoneun]=저 학교에[hakgyoe]=학교 공부해요[gongbuhaeyo]=공부하다 .',
        right: '저는[jeoneun]=저 학교에서[hakgyoeseo]=학교 공부해요[gongbuhaeyo]=공부하다 .',
        why: 'Studying is an action that happens at the school, so the place takes 에서. 에 would mean you go to school.',
      },
    ],
    related: ['e', 'isseoyo'],
  },
  {
    id: 'isseoyo', unit: 2, title: 'There is / there isn’t: 있어요 / 없어요', pattern: 'A이/가 있어요 · 없어요',
    explain: [
      '있어요 means "there is / (someone) has"; 없어요 means "there is not / (someone) does not have". The thing that exists takes 이 (after a consonant) or 가 (after a vowel).',
      '집에 고양이가 있어요 = "There is a cat at home." 시간이 없어요 = "(I) have no time."',
    ],
    examples: [
      { s: '집에[jibe]=집 고양이가[goyangiga]=고양이 있어요[isseoyo]=있다 .', en: 'There is a cat at home.' },
      { s: '지금[jigeum] 시간이[sigani]=시간 없어요[eopseoyo]=없다 .', en: 'I have no time now.' },
    ],
    exercises: [
      px('집에[jibe]=집 고양이가[goyangiga]=고양이 있어요[isseoyo]=있다 .', 'There is a cat at home.', '있어요', ['없어요[eopseoyo]=없다', '있다[itda]']),
      px('가방에[gabange]=가방 책이[chaegi]=책 있어요[isseoyo]=있다 .', 'There is a book in the bag.', '있어요', ['없어요[eopseoyo]=없다', '아니에요[anieyo]=아니다']),
      px('지금[jigeum] 시간이[sigani]=시간 없어요[eopseoyo]=없다 .', 'I have no time now.', '없어요', ['있어요[isseoyo]=있다', '아니에요[anieyo]=아니다']),
      px('지금[jigeum] 우유가[uyuga]=우유 없어요[eopseoyo]=없다 .', 'There is no milk now.', '없어요', ['있어요[isseoyo]=있다', '없다[eopda]']),
    ],
    focus: ['있어요', '없어요'],
    mistakes: [
      {
        wrong: '집에[jibe]=집 고양이를[goyangireul]=고양이 있어요[isseoyo]=있다 .',
        right: '집에[jibe]=집 고양이가[goyangiga]=고양이 있어요[isseoyo]=있다 .',
        why: '있어요 says what exists, so the thing takes 이/가. 를 is for the object of an action verb.',
      },
    ],
    related: ['e', 'anieyo'],
  },
]

export const READINGS: Reading[] = [
  {
    id: 'jagisogae', title: '자기소개 · Introducing myself', level: 'beginner',
    lines: [
      { s: '안녕하세요[annyeonghaseyo] .', en: 'Hello.' },
      { s: '저는[jeoneun]=저 민수예요[minsuyeyo]=민수 .', en: 'I am Minsu.' },
      { s: '저는[jeoneun]=저 학생이에요[haksaengieyo]=학생 .', en: 'I am a student.' },
      { s: '한국어를[hangugeoreul]=한국어 공부해요[gongbuhaeyo]=공부하다 .', en: 'I study Korean.' },
      { s: '고양이를[goyangireul]=고양이 좋아해요[joahaeyo]=좋아하다 .', en: 'I like cats.' },
      { s: '만나서[mannaseo] 반갑습니다[bangapseumnida] .', en: 'Nice to meet you.' },
    ],
  },
  {
    id: 'achim', title: '아침 · My morning', level: 'beginner',
    lines: [
      { s: '저는[jeoneun]=저 아침에[achime]=아침 커피를[keopireul]=커피 마셔요[masyeoyo]=마시다 .', en: 'In the morning I drink coffee.' },
      { s: '그리고[geurigo] 빵을[ppangeul]=빵 먹어요[meogeoyo]=먹다 .', en: 'And I eat bread.' },
      { s: '학교에[hakgyoe]=학교 가요[gayo]=가다 .', en: 'I go to school.' },
      { s: '학교에서[hakgyoeseo]=학교 친구를[chingureul]=친구 만나요[mannayo]=만나다 .', en: 'I meet my friend at school.' },
      { s: '친구는[chinguneun]=친구 아주[aju] 좋아요[joayo]=좋다 .', en: 'My friend is very nice.' },
    ],
  },
  {
    id: 'sikdang', title: '식당에서 · At the restaurant', level: 'beginner',
    lines: [
      { who: 'A', s: '오늘[oneul] 뭐[mwo] 먹어요[meogeoyo]=먹다 ?', en: 'What do you eat today?' },
      { who: 'B', s: '저는[jeoneun]=저 밥을[babeul]=밥 먹어요[meogeoyo]=먹다 .', en: 'I eat a meal (rice).' },
      { who: 'A', s: '여기[yeogi] 커피가[keopiga]=커피 맛있어요[masisseoyo]=맛있다 ?', en: 'Is the coffee tasty here?' },
      { who: 'B', s: '네[ne] , 아주[aju] 맛있어요[masisseoyo]=맛있다 .', en: 'Yes, it is very tasty.' },
      { who: 'A', s: '감사합니다[gamsahamnida] .', en: 'Thank you.' },
    ],
  },
]

export const SOUNDS: SoundChart = {
  id: 'hangul-sounds',
  title: 'Korean sounds',
  description: 'The tricky part of Hangul is not the letters but how syllables change when they meet. Tap a card to hear an example.',
  sections: [
    {
      title: 'Three-way consonants',
      items: [
        { label: 'ㄱ', example: '가[ga]', note: 'plain: soft, like "g"' },
        { label: 'ㅋ', example: '카[ka]', note: 'aspirated: strong puff of air' },
        { label: 'ㄲ', example: '까[kka]', note: 'tense: tight throat, no puff' },
        { label: 'ㄷ', example: '다[da]', note: 'plain' },
        { label: 'ㅌ', example: '타[ta]', note: 'aspirated' },
        { label: 'ㄸ', example: '따[tta]', note: 'tense' },
        { label: 'ㅂ', example: '바[ba]', note: 'plain' },
        { label: 'ㅍ', example: '파[pa]', note: 'aspirated' },
        { label: 'ㅃ', example: '빠[ppa]', note: 'tense' },
        { label: 'ㅈ', example: '자[ja]', note: 'plain' },
        { label: 'ㅊ', example: '차[cha]', note: 'aspirated' },
        { label: 'ㅉ', example: '짜[jja]', note: 'tense' },
      ],
    },
    {
      title: 'Batchim: seven final sounds',
      items: [
        { label: '[k]', example: '국[guk]', note: 'ㄱ ㅋ ㄲ at the end. The mouth closes, no release.' },
        { label: '[n]', example: '산[san]', note: 'ㄴ' },
        { label: '[t]', example: '옷[ot]', note: 'ㄷ ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ all end up as [t]' },
        { label: '[l]', example: '물[mul]', note: 'ㄹ' },
        { label: '[m]', example: '밤[bam]', note: 'ㅁ' },
        { label: '[p]', example: '밥[bap]', note: 'ㅂ ㅍ at the end' },
        { label: '[ng]', example: '강[gang]', note: 'ㅇ at the end' },
      ],
    },
    {
      title: 'Linking: a final consonant moves forward',
      items: [
        { label: '책+을', example: '책을[chaegeul]', note: 'When a syllable ending in a consonant is followed by 을/이/어… (a vowel, ㅇ), the consonant moves over: 책을 is said "채글".' },
        { label: '밥+을', example: '밥을[babeul]', note: '밥을 is said "바블", which is why 밥 + 을 sounds smooth.' },
        { label: '한국어', example: '한국어[hangugeo]', note: '한국 + 어 is said "한구거".' },
        { label: '음악이', example: '음악이[eumagi]', note: '음악 + 이 is said "으마기".' },
      ],
    },
    {
      title: 'Nasalization: ㄱ ㄷ ㅂ before ㄴ or ㅁ',
      items: [
        { label: 'ㄱ+ㅁ', example: '국물[gungmul]', note: 'ㄱ turns into ㅇ [ng] before ㅁ.' },
        { label: 'ㄱ+ㄴ', example: '작년[jangnyeon]', note: 'ㄱ turns into [ng] before ㄴ: 작년 is said "장년".' },
        { label: 'ㅂ+ㅁ', example: '밥맛[bammat]', note: 'ㅂ turns into [m] before ㅁ.' },
        { label: 'ㅂ+ㄴ', example: '입니다[imnida]', note: 'ㅂ turns into [m] before ㄴ: this is why 감사합니다 is said "감사함니다".' },
      ],
    },
  ],
}
