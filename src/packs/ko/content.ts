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
  // added with grammar units 3-4
  { w: '안[an]', m: 'not (before a verb)', ex: '저는[jeoneun]=저 커피를[keopireul]=커피 안[an] 마셔요[masyeoyo]=마시다 .', exEn: 'I don\u2019t drink coffee.' },
  { w: '못[mot]', m: 'cannot (before a verb)', ex: '오늘[oneul] 학교에[hakgyoe]=학교 못[mot] 가요[gayo]=가다 .', exEn: 'I can\u2019t go to school today.' },
  { w: '공부[gongbu]', m: 'study (noun)' },
  { w: '싶다[sipda]', m: 'to want to (after verb + 고)' },
  { w: '수[su]', m: 'a way, ability (in -ㄹ 수 있다 "can")' },
  { w: '같이[gachi]', m: 'together' },
  { w: '주말[jumal]', m: 'weekend' },
  { w: '김치[gimchi]', m: 'kimchi' },
  { w: '한글[hangeul]', m: 'Hangul, the Korean alphabet' },
  { w: '싸다[ssada]', m: 'to be cheap' },
  { w: '비싸다[bissada]', m: 'to be expensive' },
  { w: '맵다[maepda]', m: 'to be spicy' },
  { w: '어렵다[eoryeopda]', m: 'to be difficult' },
  { w: '쉽다[swipda]', m: 'to be easy' },
  { w: '쉬다[swida]', m: 'to rest' },
  { w: '비[bi]', m: 'rain (비가 오다 = to rain)' },
  { w: '케이크[keikeu]', m: 'cake' },
  { w: '괜찮다[gwaenchanta]', m: "to be OK, fine; (괜찮아요 = I'm fine / no thanks)" },
  { w: '지난주[jinanju]', m: 'last week' },
  { w: '서울[seoul]', m: 'Seoul' },
  { w: '시장[sijang]', m: 'market' },
  { w: '떡볶이[tteokbokki]', m: 'tteokbokki (spicy rice cakes)' },
  { w: '물어보다[mureoboda]', m: 'to ask (a question)' },
  { w: '다음[daeum]', m: 'next; next time (다음에)' },
  { w: '토요일[toyoil]', m: 'Saturday' },
  { w: '생일[saengil]', m: 'birthday', ex: '오늘은[oneureun]=오늘 제[je] 생일이에요[saengirieyo]=생일 .', exEn: 'Today is my birthday.' },
  { w: '선물[seonmul]', m: 'present, gift' },
  { w: '만들다[mandeulda]', m: 'to make' },
  { w: '꽃[kkot]', m: 'flower' },
  { w: '노래하다[noraehada]', m: 'to sing' },
  { w: '전[jeon]', m: 'before (-기 전에 = before doing)' },
  { w: '후[hu]', m: 'after (-(으)ㄴ 후에 = after doing)' },
  { w: '제주도[jejudo]', m: 'Jeju Island' },
  { w: '작년[jangnyeon]', m: 'last year' },
  { w: '따뜻하다[ttatteutada]', m: 'to be warm' },
  { w: '도서관[doseogwan]', m: 'library' },
  { w: '빌리다[billida]', m: 'to borrow' },
  { w: '감기[gamgi]', m: 'a cold (illness)' },
  { w: '약[yak]', m: 'medicine' },
  { w: '아프다[apeuda]', m: 'to hurt, to be sick' },
  { w: '달리다[dallida]', m: 'to run' },
  // F28: everyday words, each with its own sentence. Unchecked by a native speaker (D3).
  { w: '남자[namja]', m: 'man', ex: '그[geu] 남자는[namjaneun]=남자 의사예요[uisayeyo]=의사 .', exEn: 'That man is a doctor.' },
  { w: '여자[yeoja]', m: 'woman', ex: '그[geu] 여자는[yeojaneun]=여자 선생님이에요[seonsaengnimieyo]=선생님 .', exEn: 'That woman is a teacher.' },
  { w: '할머니[halmeoni]', m: 'grandmother', ex: '할머니하고[halmeonihago]=할머니 시장에[sijange]=시장 갔어요[gasseoyo]=가다 .', exEn: 'I went to the market with my grandmother.' },
  { w: '할아버지[harabeoji]', m: 'grandfather', ex: '할아버지하고[harabeojihago]=할아버지 공원에[gongwone]=공원 가요[gayo]=가다 .', exEn: 'I go to the park with my grandfather.' },
  { w: '오빠[oppa]', m: 'older brother (said by a woman)', ex: '오빠는[oppaneun]=오빠 미국에[miguge]=미국 살아요[sarayo]=살다 .', exEn: 'My older brother lives in the USA.' },
  { w: '누나[nuna]', m: 'older sister (said by a man)', ex: '누나는[nunaneun]=누나 은행에서[eunhaengeseo]=은행 일해요[ilhaeyo]=일하다 .', exEn: 'My older sister works at a bank.' },
  { w: '앞[ap]', m: 'front, in front', ex: '역[yeok] 앞에서[apeseo]=앞 만나요[mannayo]=만나다 .', exEn: 'Let\'s meet in front of the station.' },
  { w: '호텔[hotel]', m: 'hotel', ex: '호텔은[hotereun]=호텔 역[yeok] 앞에[ape]=앞 있어요[isseoyo]=있다 .', exEn: 'The hotel is in front of the station.' },
  { w: '뒤[dwi]', m: 'back, behind', ex: '학교[hakgyo] 뒤에[dwie]=뒤 공원이[gongwoni]=공원 있어요[isseoyo]=있다 .', exEn: 'There is a park behind the school.' },
  { w: '옆[yeop]', m: 'side, next to', ex: '은행[eunhaeng] 옆에[yeope]=옆 병원이[byeongwoni]=병원 있어요[isseoyo]=있다 .', exEn: 'There is a hospital next to the bank.' },
  { w: '책상[chaeksang]', m: 'desk', ex: '제[je] 책상은[chaeksangeun]=책상 아주[aju] 작아요[jagayo]=작다 .', exEn: 'My desk is very small.' },
  { w: '위[wi]', m: 'on, above', ex: '고양이가[goyangiga]=고양이 책상[chaeksang] 위에[wie]=위 있어요[isseoyo]=있다 .', exEn: 'The cat is on the desk.' },
  { w: '의자[uija]', m: 'chair', ex: '의자에[uijae]=의자 앉으세요[anjeuseyo]=앉다 .', exEn: 'Please sit on the chair.' },
  { w: '아래[arae]', m: 'under, below', ex: '가방은[gabangeun]=가방 의자[uija] 아래에[araee]=아래 있어요[isseoyo]=있다 .', exEn: 'The bag is under the chair.' },
  { w: '닫다[datda]', m: 'to close', ex: '문을[muneul]=문 닫으세요[dadeuseyo]=닫다 .', exEn: 'Please close the door.' },
  { w: '문[mun]', m: 'door', ex: '문[mun] 앞에[ape]=앞 개가[gaega]=개 있어요[isseoyo]=있다 .', exEn: 'There is a dog in front of the door.' },
  { w: '열다[yeolda]', m: 'to open', ex: '창문을[changmuneul]=창문 열어도[yeoreodo]=열다 돼요[dwaeyo]=되다 ?', exEn: 'May I open the window?' },
  { w: '창문[changmun]', m: 'window', ex: '창문이[changmuni]=창문 아주[aju] 커요[keoyo]=크다 .', exEn: 'The window is very big.' },
  { w: '방[bang]', m: 'room', ex: '제[je] 방은[bangeun]=방 작아요[jagayo]=작다 .', exEn: 'My room is small.' },
  { w: '화장실[hwajangsil]', m: 'restroom', ex: '화장실은[hwajangsireun]=화장실 어디에[eodie]=어디 있어요[isseoyo]=있다 ?', exEn: 'Where is the restroom?' },
  { w: '자동차[jadongcha]', m: 'car', ex: '아빠[appa] 자동차는[jadongchaneun]=자동차 하얀색이에요[hayansaegieyo]=하얀색 .', exEn: 'Dad\'s car is white.' },
  { w: '비행기[bihaenggi]', m: 'airplane', ex: '비행기로[bihaenggiro]=비행기 제주도에[jejudoe]=제주도 갔어요[gasseoyo]=가다 .', exEn: 'I went to Jeju Island by plane.' },
  { w: '기차[gicha]', m: 'train', ex: '기차로[gicharo]=기차 서울에[seoure]=서울 가요[gayo]=가다 .', exEn: 'I go to Seoul by train.' },
  { w: '택시[taeksi]', m: 'taxi', ex: '택시로[taeksiro]=택시 호텔에[hotere]=호텔 가요[gayo]=가다 .', exEn: 'I\'m going to the hotel by taxi.' },
  { w: '공항[gonghang]', m: 'airport', ex: '공항에서[gonghangeseo]=공항 친구를[chingureul]=친구 만나요[mannayo]=만나다 .', exEn: 'I meet a friend at the airport.' },
  { w: '표[pyo]', m: 'ticket', ex: '영화[yeonghwa] 표를[pyoreul]=표 샀어요[sasseoyo]=사다 .', exEn: 'I bought movie tickets.' },
  { w: '사진[sajin]', m: 'photo', ex: '이것은[igeoseun]=이것 우리[uri] 가족[gajok] 사진이에요[sajinieyo]=사진 .', exEn: 'This is a photo of my family.' },
  { w: '숙제[sukje]', m: 'homework', ex: '오늘[oneul] 숙제가[sukjega]=숙제 많아요[manayo]=많다 .', exEn: 'I have a lot of homework today.' },
  { w: '시험[siheom]', m: 'exam, test', ex: '내일[naeil] 시험이[siheomi]=시험 있어요[isseoyo]=있다 .', exEn: 'I have an exam tomorrow.' },
  { w: '일[il]', m: 'work; matter', ex: '오늘은[oneureun]=오늘 일이[iri]=일 많아요[manayo]=많다 .', exEn: 'I have a lot of work today.' },
  { w: '고기[gogi]', m: 'meat', ex: '저는[jeoneun]=저 고기를[gogireul]=고기 안[an] 먹어요[meogeoyo]=먹다 .', exEn: 'I don\'t eat meat.' },
  { w: '생선[saengseon]', m: 'fish (as food)', ex: '시장에서[sijangeseo]=시장 생선을[saengseoneul]=생선 샀어요[sasseoyo]=사다 .', exEn: 'I bought fish at the market.' },
  { w: '과일[gwail]', m: 'fruit', ex: '저는[jeoneun]=저 매일[maeil] 과일을[gwaireul]=과일 먹어요[meogeoyo]=먹다 .', exEn: 'I eat fruit every day.' },
  { w: '사과[sagwa]', m: 'apple', ex: '이[i] 사과는[sagwaneun]=사과 맛있어요[masisseoyo]=맛있다 .', exEn: 'This apple is tasty.' },
  { w: '계란[gyeran]', m: 'egg', ex: '아침에[achime]=아침 계란을[gyeraneul]=계란 먹어요[meogeoyo]=먹다 .', exEn: 'I eat eggs in the morning.' },
  { w: '술[sul]', m: 'alcohol', ex: '아빠는[appaneun]=아빠 술을[sureul]=술 안[an] 마셔요[masyeoyo]=마시다 .', exEn: 'Dad doesn\'t drink alcohol.' },
  { w: '점심[jeomsim]', m: 'lunch; midday', ex: '식당에서[sikdangeseo]=식당 점심을[jeomsimeul]=점심 먹어요[meogeoyo]=먹다 .', exEn: 'I eat lunch at a restaurant.' },
  { w: '저녁[jeonyeok]', m: 'evening; dinner', ex: '저녁에[jeonyeoge]=저녁 영화를[yeonghwareul]=영화 봐요[bwayo]=보다 .', exEn: 'I watch a movie in the evening.' },
  { w: '밤[bam]', m: 'night', ex: '밤에[bame]=밤 커피를[keopireul]=커피 마시지[masiji]=마시다 마세요[maseyo]=말다 .', exEn: 'Don\'t drink coffee at night.' },
  { w: '오후[ohu]', m: 'afternoon, p.m.', ex: '오후에[ohue]=오후 도서관에[doseogwane]=도서관 가요[gayo]=가다 .', exEn: 'I go to the library in the afternoon.' },
  { w: '봄[bom]', m: 'spring', ex: '봄에[bome]=봄 꽃이[kkochi]=꽃 많아요[manayo]=많다 .', exEn: 'There are a lot of flowers in spring.' },
  { w: '여름[yeoreum]', m: 'summer', ex: '여름은[yeoreumeun]=여름 아주[aju] 더워요[deowoyo]=덥다 .', exEn: 'Summer is very hot.' },
  { w: '가을[gaeul]', m: 'autumn', ex: '저는[jeoneun]=저 가을을[gaeureul]=가을 좋아해요[joahaeyo]=좋아하다 .', exEn: 'I like autumn.' },
  { w: '겨울[gyeoul]', m: 'winter', ex: '서울[seoul] 겨울은[gyeoureun]=겨울 추워요[chuwoyo]=춥다 .', exEn: 'Winters in Seoul are cold.' },
  { w: '바다[bada]', m: 'sea', ex: '여름에[yeoreume]=여름 바다에[badae]=바다 가요[gayo]=가다 .', exEn: 'I go to the sea in summer.' },
  { w: '산[san]', m: 'mountain', ex: '주말에[jumare]=주말 산에[sane]=산 갔어요[gasseoyo]=가다 .', exEn: 'I went to the mountains on the weekend.' },
  { w: '월요일[woryoil]', m: 'Monday', ex: '월요일에[woryoire]=월요일 시험이[siheomi]=시험 있어요[isseoyo]=있다 .', exEn: 'I have an exam on Monday.' },
  { w: '금요일[geumyoil]', m: 'Friday', ex: '금요일에[geumyoire]=금요일 친구를[chingureul]=친구 만나요[mannayo]=만나다 .', exEn: 'I\'m meeting a friend on Friday.' },
  { w: '일요일[iryoil]', m: 'Sunday', ex: '일요일에[iryoire]=일요일 집에서[jibeseo]=집 쉬어요[swieoyo]=쉬다 .', exEn: 'I rest at home on Sundays.' },
  { w: '어떻게[eotteoke]', m: 'how', ex: '이것은[igeoseun]=이것 어떻게[eotteoke] 먹어요[meogeoyo]=먹다 ?', exEn: 'How do you eat this?' },
  { w: '왜[wae]', m: 'why', ex: '왜[wae] 한국어를[hangugeoreul]=한국어 배워요[baewoyo]=배우다 ?', exEn: 'Why are you learning Korean?' },
  { w: '언제[eonje]', m: 'when', ex: '생일이[saengiri]=생일 언제예요[eonjeyeyo]=언제 ?', exEn: 'When is your birthday?' },
  { w: '얼마[eolma]', m: 'how much (price)', ex: '이[i] 가방은[gabangeun]=가방 얼마예요[eolmayeyo]=얼마 ?', exEn: 'How much is this bag?' },
  { w: '조금[jogeum]', m: 'a little', ex: '한국어를[hangugeoreul]=한국어 조금[jogeum] 알아요[arayo]=알다 .', exEn: 'I know a little Korean.' },
  { w: '너무[neomu]', m: 'too, so', ex: '이[i] 신발은[sinbareun]=신발 너무[neomu] 작아요[jagayo]=작다 .', exEn: 'These shoes are too small.' },
  { w: '새[sae]', m: 'new (before a noun)', ex: '새[sae] 신발을[sinbareul]=신발 샀어요[sasseoyo]=사다 .', exEn: 'I bought new shoes.' },
  { w: '입다[ipda]', m: 'to wear, put on', ex: '오늘은[oneureun]=오늘 하얀색[hayansaek] 옷을[oseul]=옷 입었어요[ibeosseoyo]=입다 .', exEn: 'I\'m wearing white clothes today.' },
  { w: '요리하다[yorihada]', m: 'to cook', ex: '아빠는[appaneun]=아빠 주말에[jumare]=주말 요리해요[yorihaeyo]=요리하다 .', exEn: 'Dad cooks on weekends.' },
  { w: '가르치다[gareuchida]', m: 'to teach', ex: '엄마는[eommaneun]=엄마 영어를[yeongeoreul]=영어 가르쳐요[gareuchyeoyo]=가르치다 .', exEn: 'Mom teaches English.' },
  { w: '기다리다[gidarida]', m: 'to wait', ex: '역에서[yeogeseo]=역 친구를[chingureul]=친구 기다려요[gidaryeoyo]=기다리다 .', exEn: 'I\'m waiting for a friend at the station.' },
  { w: '전화하다[jeonhwahada]', m: 'to call (by phone)', ex: '내일[naeil] 전화할게요[jeonhwahalgeyo]=전화하다 .', exEn: 'I\'ll call you tomorrow.' },
  { w: '여행[yeohaeng]', m: 'trip, travel', ex: '저는[jeoneun]=저 여행을[yeohaengeul]=여행 좋아해요[joahaeyo]=좋아하다 .', exEn: 'I like traveling.' },
  { w: '길다[gilda]', m: 'to be long', ex: '이[i] 영화는[yeonghwaneun]=영화 너무[neomu] 길어요[gireoyo]=길다 .', exEn: 'This movie is too long.' },
  { w: '짧다[jjalda]', m: 'to be short (not long)', ex: '제[je] 머리는[meorineun]=머리 짧아요[jjalbayo]=짧다 .', exEn: 'My hair is short.' },
  { w: '높다[nopda]', m: 'to be high', ex: '이[i] 산은[saneun]=산 아주[aju] 높아요[nopayo]=높다 .', exEn: 'This mountain is very high.' },
  { w: '멀다[meolda]', m: 'to be far', ex: '공항은[gonghangeun]=공항 여기서[yeogiseo]=여기 멀어요[meoreoyo]=멀다 .', exEn: 'The airport is far from here.' },
  { w: '가깝다[gakkapda]', m: 'to be near', ex: '학교는[hakgyoneun]=학교 집에서[jibeseo]=집 가까워요[gakkawoyo]=가깝다 .', exEn: 'School is close to my home.' },
]

export const GLOSSARY: Record<string, string> = {
  그래서: 'so, therefore', 어서: 'quickly (어서 오세요 = welcome)', 아이스: 'iced', 드리다: 'to give (humble form of 주다)',
  사천오백: '4,500', 원: 'won (Korean currency)', 또: 'again', 이번: 'this (time, week)', 주: 'week',
  그런데: 'but; by the way', 우리: 'we, our', 제: 'my (humble)',
  더: 'more', 되다: 'to be OK, allowed (돼요); to become', 적: 'time, occasion (in -(으)ㄴ 적이 있다 = have done)',
  말다: 'to stop, not do (-지 마세요 = please don’t)', 같다: 'to be like; to seem (감기 같아요 = I think it’s a cold)',
  민수: 'Minsu (a name)',
  그리고: 'and, and then',
  이: 'this (before a noun)', 그: 'that (before a noun)', 명: 'counter for people', 시: 'o’clock',
  만나서: 'on meeting (you)',
  반갑습니다: 'I am glad (formal)',
  안녕하세요: 'hello',
  거: 'thing; after -(으)ㄹ, 거예요 marks the future ("will")',
  꼭: 'definitely, by all means',
  하지만: 'but, however (starts a sentence)',
  그럼: 'then, in that case',
  아직: 'yet, still',
  빨리: 'fast, quickly',
}

export const GRAMMAR_UNITS: GrammarUnit[] = [
  { n: 1, title: 'Saying what things are', goal: 'Say who or what something is, and that it is not something else.' },
  { n: 2, title: 'Doing things', goal: 'Say what you do and did, where, with whom, what there is, and what you don\u2019t do.' },
  { n: 3, title: 'Wants and abilities', goal: 'Say what you want to do, can and can\u2019t do, what is happening now, and ask politely.' },
  { n: 4, title: 'Connecting ideas', goal: 'Link actions, give reasons and contrasts, talk about plans and suggest doing things together.' },
  { n: 5, title: 'More patterns', goal: 'Say what happens if…, compare two things, ask permission, talk about experiences, and order events.' },
  { n: 6, title: 'Going further', goal: 'Tell people not to do things, say what you must and plan to do, promise, and do two things at once.' },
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
  {
    id: 'do', unit: 1, title: 'Also / too: 도', pattern: 'A도',
    explain: [
      '도 means "also, too". It attaches to the word it adds: 저도 학생이에요 = "I am a student too."',
      '도 replaces 는/은, 이/가 and 을/를. Never stack them: 저도, not 저는도. It is the same after a vowel or a consonant.',
    ],
    examples: [
      { s: '저도[jeodo]=저 학생이에요[haksaengieyo]=학생 .', en: 'I am a student too.' },
      { s: '고양이도[goyangido]=고양이 좋아해요[joahaeyo]=좋아하다 .', en: 'I like cats too.' },
    ],
    exercises: [
      px('저도[jeodo]=저 한국[hanguk] 학생이에요[haksaengieyo]=학생 .', 'I am a Korean student too.', '저도', ['저는도[jeoneundo]=저', '저를[jeoreul]=저']),
      px('친구도[chingudo]=친구 한국어를[hangugeoreul]=한국어 공부해요[gongbuhaeyo]=공부하다 .', 'My friend studies Korean too.', '친구도', ['친구는도[chinguneundo]=친구', '친구를[chingureul]=친구']),
      px('저는[jeoneun]=저 커피도[keopido]=커피 마셔요[masyeoyo]=마시다 .', 'I drink coffee too.', '커피도', ['커피를도[keopireuldo]=커피', '커피가[keopiga]=커피']),
      px('집에[jibe]=집 개도[gaedo]=개 있어요[isseoyo]=있다 .', 'There is also a dog at home.', '개도', ['개가도[gaegado]=개', '개를[gaereul]=개']),
    ],
    mistakes: [
      {
        wrong: '저는도[jeoneundo]=저 학생이에요[haksaengieyo]=학생 .',
        right: '저도[jeodo]=저 학생이에요[haksaengieyo]=학생 .',
        why: '도 takes the place of 는. A word gets one of these markers, not two.',
      },
    ],
    related: ['eun-neun', 'hago'],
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
  {
    id: 'past', unit: 2, title: 'Past: -았어요 / -었어요', pattern: 'verb stem + 았어요/었어요',
    explain: [
      'For the past, take the polite present and swap the final 요 for ㅆ어요: 가요 → 갔어요, 먹어요 → 먹었어요, 봐요 → 봤어요, 해요 → 했어요.',
      'The same vowel rule as -아요/-어요: ㅏ or ㅗ in the last syllable of the stem gives 았어요, anything else gives 었어요. Korean marks the past on the verb even when 어제 (yesterday) is already there.',
    ],
    examples: [
      { s: '어제[eoje] 영화를[yeonghwareul]=영화 봤어요[bwasseoyo]=보다 .', en: 'Yesterday I watched a movie.' },
      { s: '아침에[achime]=아침 빵을[ppangeul]=빵 먹었어요[meogeosseoyo]=먹다 .', en: 'In the morning I ate bread.' },
    ],
    exercises: [
      px('어제[eoje] 친구를[chingureul]=친구 만났어요[mannasseoyo]=만나다 .', 'Yesterday I met a friend.', '만났어요', ['만나요[mannayo]=만나다', '만나었어요[mannaeosseoyo]=만나다']),
      px('어제[eoje] 밥을[babeul]=밥 먹었어요[meogeosseoyo]=먹다 .', 'Yesterday I ate a meal.', '먹었어요', ['먹어요[meogeoyo]=먹다', '먹았어요[meogasseoyo]=먹다']),
      px('어제[eoje] 학교에[hakgyoe]=학교 갔어요[gasseoyo]=가다 .', 'Yesterday I went to school.', '갔어요', ['가요[gayo]=가다', '가었어요[gaeosseoyo]=가다']),
      px('어제[eoje] 한국어를[hangugeoreul]=한국어 공부했어요[gongbuhaesseoyo]=공부하다 .', 'Yesterday I studied Korean.', '공부했어요', ['공부해요[gongbuhaeyo]=공부하다', '공부하았어요[gongbuhaasseoyo]=공부하다']),
      px('어제[eoje] 우유를[uyureul]=우유 샀어요[sasseoyo]=사다 .', 'Yesterday I bought milk.', '샀어요', ['사요[sayo]=사다', '사었어요[saeosseoyo]=사다']),
    ],
    mistakes: [
      {
        wrong: '어제[eoje] 영화를[yeonghwareul]=영화 봐요[bwayo]=보다 .',
        right: '어제[eoje] 영화를[yeonghwareul]=영화 봤어요[bwasseoyo]=보다 .',
        why: '어제 does not make the sentence past by itself. The verb has to change too: 봐요 → 봤어요.',
      },
    ],
    related: ['yo-polite', 'geoyeyo'],
  },
  {
    id: 'an', unit: 2, title: 'Not: 안', pattern: '안 + verb',
    explain: [
      'Put 안 right before the verb or adjective to say "don’t / doesn’t": 안 가요, 안 먹어요, 안 비싸요.',
      'For verbs made of a noun + 하다 (공부하다, 운동하다), 안 goes between the two: 공부 안 해요. 안 is a choice ("I don’t"); for "can’t", see 못.',
    ],
    examples: [
      { s: '저는[jeoneun]=저 커피를[keopireul]=커피 안[an] 마셔요[masyeoyo]=마시다 .', en: 'I don’t drink coffee.' },
      { s: '오늘[oneul] 학교에[hakgyoe]=학교 안[an] 가요[gayo]=가다 .', en: 'I am not going to school today.' },
    ],
    exercises: [
      px('저는[jeoneun]=저 우유를[uyureul]=우유 안[an] 마셔요[masyeoyo]=마시다 .', 'I don’t drink milk.', '안', ['아니요[aniyo]', '없어요[eopseoyo]=없다']),
      px('오늘[oneul] 학교에[hakgyoe]=학교 안[an] 가요[gayo]=가다 .', 'I am not going to school today.', '안', ['아니요[aniyo]', '없어요[eopseoyo]=없다']),
      px('친구는[chinguneun]=친구 영화를[yeonghwareul]=영화 안[an] 봐요[bwayo]=보다 .', 'My friend doesn’t watch movies.', '안', ['아니요[aniyo]', '아니에요[anieyo]=아니다']),
      px('오늘은[oneureun]=오늘 공부[gongbu] 안[an] 해요[haeyo]=하다 .', 'I am not studying today.', '해요', ['공부해요[gongbuhaeyo]=공부하다', '하다[hada]']),
    ],
    mistakes: [
      {
        wrong: '오늘은[oneureun]=오늘 안[an] 공부해요[gongbuhaeyo]=공부하다 .',
        right: '오늘은[oneureun]=오늘 공부[gongbu] 안[an] 해요[haeyo]=하다 .',
        why: 'With noun + 하다 verbs, 안 sits between the noun and 해요. "안 공부해요" is heard in casual talk but is not standard.',
      },
    ],
    focus: ['안'],
    related: ['mot', 'anieyo'],
  },
  {
    id: 'hago', unit: 2, title: 'And / with: 하고', pattern: 'A하고 B',
    explain: [
      '하고 joins two nouns: 빵하고 우유 = "bread and milk". It is the same after a vowel or a consonant.',
      'It also means "with": 친구하고 = "with a friend". 하고 only joins nouns; to join two actions use the verb ending -고 (unit 4).',
    ],
    examples: [
      { s: '빵하고[ppanghago]=빵 우유를[uyureul]=우유 샀어요[sasseoyo]=사다 .', en: 'I bought bread and milk.' },
      { s: '친구하고[chinguhago]=친구 영화를[yeonghwareul]=영화 봐요[bwayo]=보다 .', en: 'I watch a movie with a friend.' },
    ],
    exercises: [
      px('빵하고[ppanghago]=빵 우유를[uyureul]=우유 사요[sayo]=사다 .', 'I buy bread and milk.', '빵하고', ['빵고[ppanggo]=빵', '빵를[ppangreul]=빵']),
      px('엄마하고[eommahago]=엄마 아빠는[appaneun]=아빠 의사예요[uisayeyo]=의사 .', 'Mom and Dad are doctors.', '엄마하고', ['엄마고[eommago]=엄마', '엄마를[eommareul]=엄마']),
      px('친구하고[chinguhago]=친구 식당에[sikdange]=식당 가요[gayo]=가다 .', 'I go to the restaurant with a friend.', '친구하고', ['친구고[chingugo]=친구', '친구를[chingureul]=친구']),
      px('가방에[gabange]=가방 책하고[chaekago]=책 전화가[jeonhwaga]=전화 있어요[isseoyo]=있다 .', 'There is a book and a phone in the bag.', '책하고', ['책고[chaekgo]=책', '책을[chaegeul]=책']),
    ],
    related: ['go', 'do'],
  },
  // ---- Unit 3 ----
  {
    id: 'go-sipeoyo', unit: 3, title: 'Want to: -고 싶어요', pattern: 'verb stem + 고 싶어요',
    explain: [
      'Drop 다 and add 고 싶어요: 가다 → 가고 싶어요 = "I want to go". There is no vowel rule; every verb works the same way.',
      'Ask with rising intonation: 뭐 먹고 싶어요? = "What do you want to eat?"',
    ],
    examples: [
      { s: '한국에[hanguge]=한국 가고[gago]=가다 싶어요[sipeoyo]=싶다 .', en: 'I want to go to Korea.' },
      { s: '오늘[oneul] 뭐[mwo] 먹고[meokgo]=먹다 싶어요[sipeoyo]=싶다 ?', en: 'What do you want to eat today?' },
    ],
    exercises: [
      px('한국에[hanguge]=한국 가고[gago]=가다 싶어요[sipeoyo]=싶다 .', 'I want to go to Korea.', '가고', ['가요[gayo]=가다', '가다[gada]']),
      px('커피를[keopireul]=커피 마시고[masigo]=마시다 싶어요[sipeoyo]=싶다 .', 'I want to drink coffee.', '마시고', ['마셔요[masyeoyo]=마시다', '마시다[masida]']),
      px('저는[jeoneun]=저 영화를[yeonghwareul]=영화 보고[bogo]=보다 싶어요[sipeoyo]=싶다 .', 'I want to watch a movie.', '보고', ['봐요[bwayo]=보다', '보다[boda]']),
      px('한국어를[hangugeoreul]=한국어 배우고[baeugo]=배우다 싶어요[sipeoyo]=싶다 .', 'I want to learn Korean.', '배우고', ['배워요[baewoyo]=배우다', '배우다[baeuda]']),
    ],
    mistakes: [
      {
        wrong: '한국에[hanguge]=한국 가요[gayo]=가다 싶어요[sipeoyo]=싶다 .',
        right: '한국에[hanguge]=한국 가고[gago]=가다 싶어요[sipeoyo]=싶다 .',
        why: '싶어요 hangs on the bare stem + 고, not on a finished verb like 가요.',
      },
    ],
    focus: ['싶어요'],
    related: ['go-isseoyo', 'su-isseoyo'],
  },
  {
    id: 'su-isseoyo', unit: 3, title: 'Can: -(으)ㄹ 수 있어요 / 없어요', pattern: 'stem + ㄹ/을 수 있어요',
    explain: [
      'After a vowel stem, ㄹ joins the last syllable: 가다 → 갈 수 있어요 = "I can go". After a consonant stem add 을: 먹다 → 먹을 수 있어요.',
      'Swap 있어요 for 없어요 to say "cannot": 갈 수 없어요. Stems that already end in ㄹ just add 수: 살다 → 살 수 있어요.',
    ],
    examples: [
      { s: '저는[jeoneun]=저 한국어를[hangugeoreul]=한국어 읽을[ilgeul]=읽다 수[su] 있어요[isseoyo]=있다 .', en: 'I can read Korean.' },
      { s: '내일[naeil] 갈[gal]=가다 수[su] 없어요[eopseoyo]=없다 .', en: 'I can’t go tomorrow.' },
    ],
    exercises: [
      px('내일[naeil] 만날[mannal]=만나다 수[su] 있어요[isseoyo]=있다 ?', 'Can we meet tomorrow?', '만날', ['만나을[mannaeul]=만나다', '만나고[mannago]=만나다']),
      px('저는[jeoneun]=저 김치를[gimchireul]=김치 먹을[meogeul]=먹다 수[su] 있어요[isseoyo]=있다 .', 'I can eat kimchi.', '먹을', ['먹[meok]=먹다', '먹고[meokgo]=먹다']),
      px('저는[jeoneun]=저 영어를[yeongeoreul]=영어 읽을[ilgeul]=읽다 수[su] 있어요[isseoyo]=있다 .', 'I can read English.', '읽을', ['읽[ik]=읽다', '읽고[ilkko]=읽다']),
      px('내일[naeil] 갈[gal]=가다 수[su] 없어요[eopseoyo]=없다 .', 'I can’t go tomorrow.', '없어요', ['아니에요[anieyo]=아니다', '있어요[isseoyo]=있다']),
    ],
    mistakes: [
      {
        wrong: '내일[naeil] 가을[gaeul]=가다 수[su] 있어요[isseoyo]=있다 ?',
        right: '내일[naeil] 갈[gal]=가다 수[su] 있어요[isseoyo]=있다 ?',
        why: '가 ends in a vowel, so ㄹ joins it: 갈. 을 is only for consonant stems (먹을). (가을 is a real word: "autumn".)',
      },
    ],
    focus: ['수'],
    related: ['mot', 'geoyeyo'],
  },
  {
    id: 'mot', unit: 3, title: 'Can’t: 못', pattern: '못 + verb',
    explain: [
      '못 before a verb means "can’t" (you are unable), while 안 means "don’t" (you choose not to). 못 가요 = "I can’t go"; 안 가요 = "I’m not going".',
      'It sits where 안 sits, including 공부 못 해요. Before ㄴ or ㅁ it is said [몬]: 못 먹어요 sounds like [몬 머거요].',
    ],
    examples: [
      { s: '오늘[oneul] 학교에[hakgyoe]=학교 못[mot] 가요[gayo]=가다 .', en: 'I can’t go to school today.' },
      { s: '저는[jeoneun]=저 김치를[gimchireul]=김치 못[mot] 먹어요[meogeoyo]=먹다 .', en: 'I can’t eat kimchi.' },
    ],
    exercises: [
      px('오늘[oneul] 학교에[hakgyoe]=학교 못[mot] 가요[gayo]=가다 .', 'I can’t go to school today.', '못', ['안[an]', '없어요[eopseoyo]=없다']),
      px('저는[jeoneun]=저 영어를[yeongeoreul]=영어 못[mot] 읽어요[ilgeoyo]=읽다 .', 'I can’t read English.', '못', ['안[an]', '아니요[aniyo]']),
      px('내일[naeil] 친구를[chingureul]=친구 못[mot] 만나요[mannayo]=만나다 .', 'I can’t meet my friend tomorrow.', '못', ['안[an]', '아니에요[anieyo]=아니다']),
      px('저는[jeoneun]=저 커피를[keopireul]=커피 안[an] 마셔요[masyeoyo]=마시다 .', 'I don’t drink coffee (by choice).', '안', ['못[mot]', '없어요[eopseoyo]=없다']),
    ],
    mistakes: [
      {
        wrong: '오늘은[oneureun]=오늘 못[mot] 공부해요[gongbuhaeyo]=공부하다 .',
        right: '오늘은[oneureun]=오늘 공부[gongbu] 못[mot] 해요[haeyo]=하다 .',
        why: 'Like 안, 못 goes between the noun and 해요 in noun + 하다 verbs.',
      },
    ],
    focus: ['못'],
    related: ['an', 'su-isseoyo'],
  },
  {
    id: 'go-isseoyo', unit: 3, title: 'Doing now: -고 있어요', pattern: 'verb stem + 고 있어요',
    explain: [
      'Drop 다 and add 고 있어요 for something in progress: 먹다 → 먹고 있어요 = "I am eating".',
      'The plain present (먹어요) can also mean "now"; -고 있어요 stresses that it is going on at this moment or these days.',
    ],
    examples: [
      { s: '지금[jigeum] 밥을[babeul]=밥 먹고[meokgo]=먹다 있어요[isseoyo]=있다 .', en: 'I am eating now.' },
      { s: '친구는[chinguneun]=친구 지금[jigeum] 자고[jago]=자다 있어요[isseoyo]=있다 .', en: 'My friend is sleeping now.' },
    ],
    exercises: [
      px('지금[jigeum] 책을[chaegeul]=책 읽고[ilkko]=읽다 있어요[isseoyo]=있다 .', 'I am reading a book now.', '읽고', ['읽어[ilgeo]=읽다', '읽다[ikda]']),
      px('지금[jigeum] 음악을[eumageul]=음악 듣고[deutgo]=듣다 있어요[isseoyo]=있다 .', 'I am listening to music now.', '듣고', ['들어[deureo]=듣다', '듣다[deutda]']),
      px('동생은[dongsaengeun]=동생 지금[jigeum] 공부하고[gongbuhago]=공부하다 있어요[isseoyo]=있다 .', 'My younger sibling is studying now.', '공부하고', ['공부해[gongbuhae]=공부하다', '공부하다[gongbuhada]']),
      px('엄마는[eommaneun]=엄마 지금[jigeum] 일하고[ilhago]=일하다 있어요[isseoyo]=있다 .', 'Mom is working now.', '일하고', ['일해[ilhae]=일하다', '일하다[ilhada]']),
    ],
    related: ['go-sipeoyo', 'go'],
  },
  {
    id: 'seyo', unit: 3, title: 'Please: -(으)세요 · 주세요', pattern: 'stem + 세요/으세요 · noun 주세요',
    explain: [
      'To ask someone politely to do something, add 세요 to a vowel stem (가다 → 가세요, 쓰다 → 쓰세요) or 으세요 to a consonant stem (읽다 → 읽으세요, 앉다 → 앉으세요).',
      'To ask for a thing, say the noun + 주세요 ("please give"): 물 주세요 = "Water, please." 커피 하나 주세요 = "One coffee, please."',
    ],
    examples: [
      { s: '여기[yeogi] 앉으세요[anjeuseyo]=앉다 .', en: 'Please sit here.' },
      { s: '물[mul] 주세요[juseyo]=주다 .', en: 'Water, please.' },
    ],
    exercises: [
      px('여기[yeogi] 이름을[ireumeul]=이름 쓰세요[sseuseyo]=쓰다 .', 'Please write your name here.', '쓰세요', ['쓰으세요[sseueuseyo]=쓰다', '쓰다[sseuda]']),
      px('책을[chaegeul]=책 많이[mani] 읽으세요[ilgeuseyo]=읽다 .', 'Please read a lot of books.', '읽으세요', ['읽세요[ikseyo]=읽다', '읽다[ikda]']),
      px('커피[keopi] 하나[hana] 주세요[juseyo]=주다 .', 'One coffee, please.', '주세요', ['주으세요[jueuseyo]=주다', '주다[juda]']),
      px('내일[naeil] 학교에[hakgyoe]=학교 오세요[oseyo]=오다 .', 'Please come to school tomorrow.', '오세요', ['오으세요[oeuseyo]=오다', '오다[oda]']),
    ],
    mistakes: [
      {
        wrong: '책을[chaegeul]=책 읽세요[ikseyo]=읽다 .',
        right: '책을[chaegeul]=책 읽으세요[ilgeuseyo]=읽다 .',
        why: '읽 ends in a consonant, so it takes 으세요. Plain 세요 is for vowel stems: 가세요, 쓰세요.',
      },
    ],
    related: ['lkkayo', 'yo-polite'],
  },
  // ---- Unit 4 ----
  {
    id: 'go', unit: 4, title: 'And then: -고', pattern: 'stem + 고, next clause',
    explain: [
      'To join two actions or descriptions, drop 다 from the first verb and add 고: 밥을 먹고 학교에 가요 = "I eat and go to school." 싸고 맛있어요 = "cheap and tasty".',
      'Only the last verb shows tense and politeness: 밥을 먹고 학교에 갔어요 = "I ate and went to school."',
    ],
    examples: [
      { s: '밥을[babeul]=밥 먹고[meokgo]=먹다 학교에[hakgyoe]=학교 가요[gayo]=가다 .', en: 'I eat and then go to school.' },
      { s: '여기는[yeogineun]=여기 싸고[ssago]=싸다 맛있어요[masisseoyo]=맛있다 .', en: 'This place is cheap and tasty.' },
    ],
    exercises: [
      px('커피를[keopireul]=커피 마시고[masigo]=마시다 책을[chaegeul]=책 읽어요[ilgeoyo]=읽다 .', 'I drink coffee and read a book.', '마시고', ['마셔요[masyeoyo]=마시다', '마시하고[masihago]=마시다']),
      px('친구를[chingureul]=친구 만나고[mannago]=만나다 영화를[yeonghwareul]=영화 봤어요[bwasseoyo]=보다 .', 'I met a friend and watched a movie.', '만나고', ['만났어요[mannasseoyo]=만나다', '만나하고[mannahago]=만나다']),
      px('가방이[gabangi]=가방 크고[keugo]=크다 예뻐요[yeppeoyo]=예쁘다 .', 'The bag is big and pretty.', '크고', ['커요[keoyo]=크다', '크하고[keuhago]=크다']),
      px('아침에[achime]=아침 운동하고[undonghago]=운동하다 학교에[hakgyoe]=학교 가요[gayo]=가다 .', 'In the morning I exercise and go to school.', '운동하고', ['운동해요[undonghaeyo]=운동하다', '운동했어요[undonghaesseoyo]=운동하다']),
    ],
    mistakes: [
      {
        wrong: '밥을[babeul]=밥 먹하고[meokago]=먹다 학교에[hakgyoe]=학교 가요[gayo]=가다 .',
        right: '밥을[babeul]=밥 먹고[meokgo]=먹다 학교에[hakgyoe]=학교 가요[gayo]=가다 .',
        why: '하고 joins nouns (빵하고 우유). A verb takes 고 straight on its stem: 먹고.',
      },
    ],
    related: ['hago', 'jiman'],
  },
  {
    id: 'jiman', unit: 4, title: 'But: -지만', pattern: 'stem + 지만',
    explain: [
      'Drop 다 and add 지만 = "but": 비싸지만 맛있어요 = "It is expensive but tasty."',
      'For the past, add 지만 to the past stem: 바빴지만 = "I was busy, but". At the start of a sentence, "But…" is 하지만.',
    ],
    examples: [
      { s: '김치는[gimchineun]=김치 맵지만[maepjiman]=맵다 맛있어요[masisseoyo]=맛있다 .', en: 'Kimchi is spicy but tasty.' },
      { s: '한국어는[hangugeoneun]=한국어 어렵지만[eoryeopjiman]=어렵다 재미있어요[jaemiisseoyo]=재미있다 .', en: 'Korean is hard but fun.' },
    ],
    exercises: [
      px('커피는[keopineun]=커피 비싸지만[bissajiman]=비싸다 맛있어요[masisseoyo]=맛있다 .', 'The coffee is expensive but tasty.', '비싸지만', ['비싸고[bissago]=비싸다', '비싸요[bissayo]=비싸다']),
      px('한국어는[hangugeoneun]=한국어 어렵지만[eoryeopjiman]=어렵다 재미있어요[jaemiisseoyo]=재미있다 .', 'Korean is hard but fun.', '어렵지만', ['어렵고[eoryeopgo]=어렵다', '어려워요[eoryeowoyo]=어렵다']),
      px('가방은[gabangeun]=가방 작지만[jakjiman]=작다 예뻐요[yeppeoyo]=예쁘다 .', 'The bag is small but pretty.', '작지만', ['작고[jakgo]=작다', '작아요[jagayo]=작다']),
      px('어제[eoje] 바빴지만[bappatjiman]=바쁘다 운동했어요[undonghaesseoyo]=운동하다 .', 'I was busy yesterday, but I exercised.', '바빴지만', ['바쁘지만[bappeujiman]=바쁘다', '바빴고[bappatgo]=바쁘다']),
    ],
    mistakes: [
      {
        wrong: '커피는[keopineun]=커피 비싸요지만[bissayojiman]=비싸다 맛있어요[masisseoyo]=맛있다 .',
        right: '커피는[keopineun]=커피 비싸지만[bissajiman]=비싸다 맛있어요[masisseoyo]=맛있다 .',
        why: '지만 attaches to the bare stem (비싸-), not to the polite 요 form.',
      },
    ],
    related: ['go', 'aseo'],
  },
  {
    id: 'aseo', unit: 4, title: 'Because / so: -아서 / -어서', pattern: 'stem + 아서/어서',
    explain: [
      'The first clause gives the reason: 피곤해서 쉬어요 = "I am tired, so I rest." Make it from the polite form by swapping 요 for 서: 바빠요 → 바빠서, 먹어요 → 먹어서, 피곤해요 → 피곤해서.',
      'Stems ending in ㅂ like 춥다 and 덥다 change: 추워요 → 추워서, 더워요 → 더워서.',
      'Never put the past before 서: 어제 바빠서 못 갔어요, not 바빴어서. The last verb carries the tense.',
    ],
    examples: [
      { s: '오늘은[oneureun]=오늘 피곤해서[pigonhaeseo]=피곤하다 집에서[jibeseo]=집 쉬어요[swieoyo]=쉬다 .', en: 'I am tired today, so I rest at home.' },
      { s: '어제[eoje] 바빠서[bappaseo]=바쁘다 못[mot] 갔어요[gasseoyo]=가다 .', en: 'I was busy yesterday, so I couldn’t go.' },
    ],
    exercises: [
      px('오늘은[oneureun]=오늘 피곤해서[pigonhaeseo]=피곤하다 집에서[jibeseo]=집 쉬어요[swieoyo]=쉬다 .', 'I am tired today, so I rest at home.', '피곤해서', ['피곤하서[pigonhaseo]=피곤하다', '피곤했어서[pigonhaesseoseo]=피곤하다']),
      px('어제[eoje] 바빠서[bappaseo]=바쁘다 못[mot] 갔어요[gasseoyo]=가다 .', 'I was busy yesterday, so I couldn’t go.', '바빠서', ['바쁘어서[bappeueoseo]=바쁘다', '바빴어서[bappasseoseo]=바쁘다']),
      px('날씨가[nalssiga]=날씨 추워서[chuwoseo]=춥다 집에[jibe]=집 있어요[isseoyo]=있다 .', 'It is cold, so I am staying home.', '추워서', ['춥어서[chubeoseo]=춥다', '춥고[chupgo]=춥다']),
      px('김치가[gimchiga]=김치 맛있어서[masisseoseo]=맛있다 많이[mani] 먹었어요[meogeosseoyo]=먹다 .', 'The kimchi was tasty, so I ate a lot.', '맛있어서', ['맛있아서[masissaseo]=맛있다', '맛있었어서[masisseosseoseo]=맛있다']),
    ],
    mistakes: [
      {
        wrong: '어제[eoje] 바빴어서[bappasseoseo]=바쁘다 못[mot] 갔어요[gasseoyo]=가다 .',
        right: '어제[eoje] 바빠서[bappaseo]=바쁘다 못[mot] 갔어요[gasseoyo]=가다 .',
        why: '-아서/-어서 never takes the past. 갔어요 at the end already says it was yesterday.',
      },
    ],
    related: ['jiman', 'past'],
  },
  {
    id: 'geoyeyo', unit: 4, title: 'Will: -(으)ㄹ 거예요', pattern: 'stem + ㄹ/을 거예요',
    explain: [
      'For plans and predictions: vowel stem + ㄹ 거예요 (가다 → 갈 거예요, 하다 → 할 거예요), consonant stem + 을 거예요 (먹다 → 먹을 거예요).',
      'Same ㄹ/을 rule as -(으)ㄹ 수 있어요. In speech 거예요 sounds like [꺼예요].',
    ],
    examples: [
      { s: '내일[naeil] 친구를[chingureul]=친구 만날[mannal]=만나다 거예요[geoyeyo]=거 .', en: 'Tomorrow I will meet a friend.' },
      { s: '주말에[jumare]=주말 뭐[mwo] 할[hal]=하다 거예요[geoyeyo]=거 ?', en: 'What will you do on the weekend?' },
    ],
    exercises: [
      px('내일[naeil] 영화를[yeonghwareul]=영화 볼[bol]=보다 거예요[geoyeyo]=거 .', 'Tomorrow I will watch a movie.', '볼', ['보을[boeul]=보다', '봐[bwa]=보다']),
      px('주말에[jumare]=주말 한국어를[hangugeoreul]=한국어 공부할[gongbuhal]=공부하다 거예요[geoyeyo]=거 .', 'I will study Korean on the weekend.', '공부할', ['공부하을[gongbuhaeul]=공부하다', '공부해[gongbuhae]=공부하다']),
      px('내일[naeil] 김치를[gimchireul]=김치 먹을[meogeul]=먹다 거예요[geoyeyo]=거 .', 'Tomorrow I will eat kimchi.', '먹을', ['먹[meok]=먹다', '먹고[meokgo]=먹다']),
      px('내일[naeil] 학교에[hakgyoe]=학교 안[an] 갈[gal]=가다 거예요[geoyeyo]=거 .', 'I won’t go to school tomorrow.', '갈', ['가을[gaeul]=가다', '가[ga]=가다']),
    ],
    mistakes: [
      {
        wrong: '어제[eoje] 영화를[yeonghwareul]=영화 볼[bol]=보다 거예요[geoyeyo]=거 .',
        right: '어제[eoje] 영화를[yeonghwareul]=영화 봤어요[bwasseoyo]=보다 .',
        why: '거예요 points to the future. For something that already happened, use the past: 봤어요.',
      },
    ],
    focus: ['거예요'],
    related: ['past', 'su-isseoyo'],
  },
  {
    id: 'lkkayo', unit: 4, title: 'Shall we?: -(으)ㄹ까요?', pattern: 'stem + ㄹ까요/을까요?',
    explain: [
      'Suggest doing something together: vowel stem + ㄹ까요? (갈까요? = "Shall we go?"), consonant stem + 을까요? (먹을까요?). It often comes with 같이 (together).',
      'Say yes with 네, 좋아요! ("Yes, sounds good!")',
    ],
    examples: [
      { s: '같이[gachi] 영화를[yeonghwareul]=영화 볼까요[bolkkayo]=보다 ?', en: 'Shall we watch a movie together?' },
      { s: '네[ne] , 좋아요[joayo]=좋다 !', en: 'Yes, sounds good!' },
    ],
    exercises: [
      px('같이[gachi] 커피를[keopireul]=커피 마실까요[masilkkayo]=마시다 ?', 'Shall we drink coffee together?', '마실까요', ['마시을까요[masieulkkayo]=마시다', '마시고[masigo]=마시다']),
      px('내일[naeil] 같이[gachi] 공원에[gongwone]=공원 갈까요[galkkayo]=가다 ?', 'Shall we go to the park together tomorrow?', '갈까요', ['가을까요[gaeulkkayo]=가다', '가고[gago]=가다']),
      px('식당에서[sikdangeseo]=식당 같이[gachi] 밥을[babeul]=밥 먹을까요[meogeulkkayo]=먹다 ?', 'Shall we eat together at the restaurant?', '먹을까요', ['먹까요[meokkkayo]=먹다', '먹고[meokgo]=먹다']),
      px('같이[gachi] 한국어를[hangugeoreul]=한국어 공부할까요[gongbuhalkkayo]=공부하다 ?', 'Shall we study Korean together?', '공부할까요', ['공부하을까요[gongbuhaeulkkayo]=공부하다', '공부하고[gongbuhago]=공부하다']),
    ],
    mistakes: [
      {
        wrong: '같이[gachi] 공원에[gongwone]=공원 가을까요[gaeulkkayo]=가다 ?',
        right: '같이[gachi] 공원에[gongwone]=공원 갈까요[galkkayo]=가다 ?',
        why: '가 ends in a vowel, so ㄹ joins the syllable: 갈까요. 을까요 follows consonant stems (먹을까요).',
      },
    ],
    related: ['seyo', 'geoyeyo'],
  },

  // ---- Unit 5 ----
  {
    id: 'myeon', unit: 5, title: 'If / when: -(으)면', pattern: 'stem + 면/으면',
    explain: [
      'Drop 다 and add 면 after a vowel, 으면 after a consonant: 오다 → 오면, 먹다 → 먹으면. It means "if" or "when".',
      'Stems ending in ㄹ just add 면: 살다 → 살면.',
    ],
    examples: [
      { s: '비가[biga]=비 오면[omyeon]=오다 집에[jibe]=집 있어요[isseoyo]=있다 .', en: 'If it rains, I stay home.' },
      { s: '시간이[sigani]=시간 있으면[isseumyeon]=있다 같이[gachi] 가요[gayo]=가다 .', en: 'If you have time, let’s go together.' },
    ],
    exercises: [
      px('피곤하면[pigonhamyeon]=피곤하다 집에서[jibeseo]=집 쉬세요[swiseyo]=쉬다 .', 'If you’re tired, rest at home.', '피곤하면', ['피곤하고[pigonhago]=피곤하다', '피곤해서[pigonhaeseo]=피곤하다']),
      px('돈이[doni]=돈 있으면[isseumyeon]=있다 가방을[gabangeul]=가방 사고[sago]=사다 싶어요[sipeoyo]=싶다 .', 'If I have money, I want to buy a bag.', '있으면', ['있면[itmyeon]=있다', '있으요[isseuyo]=있다']),
      px('한국에[hanguge]=한국 가면[gamyeon]=가다 김치를[gimchireul]=김치 먹을[meogeul]=먹다 거예요[geoyeyo]=거 .', 'When I go to Korea, I will eat kimchi.', '가면', ['가으면[gaeumyeon]=가다', '가지만[gajiman]=가다']),
    ],
    focus: ['～면'],
    mistakes: [
      {
        wrong: '책을[chaegeul]=책 읽면[ingmyeon]=읽다 한국어를[hangugeoreul]=한국어 배울[baeul]=배우다 수[su] 있어요[isseoyo]=있다 .',
        right: '책을[chaegeul]=책 읽으면[ilgeumyeon]=읽다 한국어를[hangugeoreul]=한국어 배울[baeul]=배우다 수[su] 있어요[isseoyo]=있다 .',
        why: '읽다 ends in a consonant, so it takes 으면: 읽으면. Plain 면 is for vowel stems (가면, 오면).',
      },
    ],
    related: ['aseo'],
  },
  {
    id: 'boda', unit: 5, title: 'Comparing: 보다 (더)', pattern: 'A이/가 B보다 (더) adjective',
    explain: [
      '보다 = "than". It attaches to the thing you compare against: 차보다 = "than tea".',
      '더 ("more") is often added but not required: 오늘이 어제보다 (더) 추워요.',
    ],
    examples: [
      { s: '커피가[keopiga]=커피 차보다[chaboda]=차 비싸요[bissayo]=비싸다 .', en: 'Coffee is more expensive than tea.' },
      { s: '오늘이[oneuri]=오늘 어제보다[eojeboda]=어제 더[deo] 추워요[chuwoyo]=춥다 .', en: 'Today is colder than yesterday.' },
    ],
    exercises: [
      px('한국어가[hangugeoga]=한국어 영어보다[yeongeoboda]=영어 어려워요[eoryeowoyo]=어렵다 .', 'Korean is harder than English.', '영어보다', ['영어하고[yeongeohago]=영어', '영어에서[yeongeoeseo]=영어']),
      px('개가[gaega]=개 고양이보다[goyangiboda]=고양이 커요[keoyo]=크다 .', 'Dogs are bigger than cats.', '고양이보다', ['고양이하고[goyangihago]=고양이', '고양이를[goyangireul]=고양이']),
      px('떡볶이가[tteokbokkiga]=떡볶이 김치보다[gimchiboda]=김치 더[deo] 매워요[maewoyo]=맵다 .', 'Tteokbokki is spicier than kimchi.', '김치보다', ['김치도[gimchido]=김치', '김치에[gimchie]=김치']),
    ],
    focus: ['～보다'],
    mistakes: [
      {
        wrong: '커피보다[keopiboda]=커피 차가[chaga]=차 비싸요[bissayo]=비싸다 .',
        right: '커피가[keopiga]=커피 차보다[chaboda]=차 비싸요[bissayo]=비싸다 .',
        why: 'For "coffee is more expensive than tea", 보다 goes on tea. 커피보다 차가 비싸요 says the opposite: tea costs more.',
      },
    ],
    related: ['jiman'],
  },
  {
    id: 'ado-dwaeyo', unit: 5, title: 'Asking permission: -아/어도 돼요?', pattern: 'stem + 아도/어도 돼요?',
    explain: [
      'Take the polite form, swap 요 for 도, and add 돼요: 앉아요 → 앉아도 돼요? "May I sit?"',
      'Yes: 네, 돼요 (or 네, 앉으세요). No: 안 돼요.',
    ],
    examples: [
      { s: '여기[yeogi] 앉아도[anjado]=앉다 돼요[dwaeyo]=되다 ?', en: 'May I sit here?' },
      { s: '물을[mureul]=물 마셔도[masyeodo]=마시다 돼요[dwaeyo]=되다 ?', en: 'May I drink some water?' },
    ],
    exercises: [
      px('지금[jigeum] 집에[jibe]=집 가도[gado]=가다 돼요[dwaeyo]=되다 ?', 'May I go home now?', '가도', ['가서[gaseo]=가다', '가고[gago]=가다']),
      px('음악을[eumageul]=음악 들어도[deureodo]=듣다 돼요[dwaeyo]=되다 ?', 'May I listen to music?', '들어도', ['듣어도[deudeodo]=듣다', '들어서[deureoseo]=듣다']),
      px('여기서[yeogiseo]=여기 책을[chaegeul]=책 읽어도[ilgeodo]=읽다 돼요[dwaeyo]=되다 ?', 'May I read a book here?', '읽어도', ['읽어서[ilgeoseo]=읽다', '읽고[ilkko]=읽다']),
    ],
    focus: ['돼요'],
    mistakes: [
      {
        wrong: '여기[yeogi] 앉아요도[anjayodo]=앉다 돼요[dwaeyo]=되다 ?',
        right: '여기[yeogi] 앉아도[anjado]=앉다 돼요[dwaeyo]=되다 ?',
        why: '도 replaces 요: 앉아요 → 앉아도. Don’t keep the 요.',
      },
    ],
    related: ['seyo'],
  },
  {
    id: 'jeok', unit: 5, title: 'Experiences: -(으)ㄴ 적이 있어요', pattern: 'stem + ㄴ/은 적이 있어요',
    explain: [
      'Past modifier ㄴ/은 + 적이 있어요 = "have done (before)": 가다 → 간 적이 있어요 "I have been".',
      '"Never" = 적이 없어요. You will often hear it with 보다 "try": 가 본 적이 있어요.',
    ],
    examples: [
      { s: '한국에[hanguge]=한국 간[gan]=가다 적이[jeogi]=적 있어요[isseoyo]=있다 .', en: 'I have been to Korea.' },
      { s: '김치를[gimchireul]=김치 먹은[meogeun]=먹다 적이[jeogi]=적 없어요[eopseoyo]=없다 .', en: 'I have never eaten kimchi.' },
    ],
    exercises: [
      px('한국[hanguk] 영화를[yeonghwareul]=영화 본[bon]=보다 적이[jeogi]=적 있어요[isseoyo]=있다 .', 'I have seen a Korean movie.', '본', ['보은[boeun]=보다', '볼[bol]=보다']),
      px('서울에[seoure]=서울 간[gan]=가다 적이[jeogi]=적 있어요[isseoyo]=있다 ?', 'Have you been to Seoul?', '간', ['가은[gaeun]=가다', '갈[gal]=가다']),
      px('떡볶이를[tteokbokkireul]=떡볶이 먹은[meogeun]=먹다 적이[jeogi]=적 없어요[eopseoyo]=없다 .', 'I have never eaten tteokbokki.', '먹은', ['먹는[meongneun]=먹다', '먹을[meogeul]=먹다']),
    ],
    focus: ['적'],
    mistakes: [
      {
        wrong: '한국에[hanguge]=한국 가는[ganeun]=가다 적이[jeogi]=적 있어요[isseoyo]=있다 .',
        right: '한국에[hanguge]=한국 간[gan]=가다 적이[jeogi]=적 있어요[isseoyo]=있다 .',
        why: 'Experience needs the past modifier ㄴ/은 (간, 먹은), not the present 는.',
      },
    ],
    related: ['past'],
  },
  {
    id: 'jeone-hue', unit: 5, title: 'Before and after: -기 전에 / -(으)ㄴ 후에', pattern: 'stem + 기 전에 · stem + ㄴ/은 후에',
    explain: [
      'Stem + 기 전에 = "before doing": 자기 전에 "before going to sleep".',
      'Past modifier ㄴ/은 + 후에 = "after doing": 먹은 후에 "after eating". After a noun, just 전에 / 후에.',
    ],
    examples: [
      { s: '자기[jagi]=자다 전에[jeone]=전 책을[chaegeul]=책 읽어요[ilgeoyo]=읽다 .', en: 'I read before going to sleep.' },
      { s: '밥을[babeul]=밥 먹은[meogeun]=먹다 후에[hue]=후 커피를[keopireul]=커피 마셔요[masyeoyo]=마시다 .', en: 'I drink coffee after eating.' },
    ],
    exercises: [
      px('학교에[hakgyoe]=학교 가기[gagi]=가다 전에[jeone]=전 아침을[achimeul]=아침 먹어요[meogeoyo]=먹다 .', 'I eat breakfast before going to school.', '가기', ['간[gan]=가다', '가고[gago]=가다']),
      px('영화를[yeonghwareul]=영화 본[bon]=보다 후에[hue]=후 친구를[chingureul]=친구 만났어요[mannasseoyo]=만나다 .', 'After the movie, I met a friend.', '본', ['보기[bogi]=보다', '보는[boneun]=보다']),
      px('운동한[undonghan]=운동하다 후에[hue]=후 집에서[jibeseo]=집 쉬어요[swieoyo]=쉬다 .', 'After exercising, I rest at home.', '운동한', ['운동하기[undonghagi]=운동하다', '운동해요[undonghaeyo]=운동하다']),
    ],
    focus: ['전', '후'],
    mistakes: [
      {
        wrong: '자는[janeun]=자다 전에[jeone]=전 책을[chaegeul]=책 읽어요[ilgeoyo]=읽다 .',
        right: '자기[jagi]=자다 전에[jeone]=전 책을[chaegeul]=책 읽어요[ilgeoyo]=읽다 .',
        why: '전에 takes 기 (자기 전에); 후에 takes ㄴ/은 (잔 후에).',
      },
    ],
    related: ['jeok'],
  },

  // ---- Unit 6 ----
  {
    id: 'ji-maseyo', unit: 6, title: 'Please don’t: -지 마세요', pattern: 'stem + 지 마세요',
    explain: [
      'Stem + 지 마세요 = "please don’t …": 가지 마세요 "please don’t go".',
      'It works the same on every verb: 먹지 마세요, 자지 마세요.',
    ],
    examples: [
      { s: '여기서[yeogiseo]=여기 먹지[meokji]=먹다 마세요[maseyo]=말다 .', en: 'Please don’t eat here.' },
      { s: '지금[jigeum] 가지[gaji]=가다 마세요[maseyo]=말다 .', en: 'Please don’t go now.' },
    ],
    exercises: [
      px('도서관에서[doseogwaneseo]=도서관 커피를[keopireul]=커피 마시지[masiji]=마시다 마세요[maseyo]=말다 .', 'Please don’t drink coffee in the library.', '마시지', ['마셔[masyeo]=마시다', '마시고[masigo]=마시다']),
      px('지금[jigeum] 자지[jaji]=자다 마세요[maseyo]=말다 .', 'Don’t go to sleep now.', '자지', ['자고[jago]=자다', '자요[jayo]=자다']),
      px('김치를[gimchireul]=김치 많이[mani] 먹지[meokji]=먹다 마세요[maseyo]=말다 .', 'Don’t eat too much kimchi.', '먹지', ['먹고[meokgo]=먹다', '먹어[meogeo]=먹다']),
    ],
    focus: ['마세요'],
    mistakes: [
      {
        wrong: '여기서[yeogiseo]=여기 안[an] 먹으세요[meogeuseyo]=먹다 .',
        right: '여기서[yeogiseo]=여기 먹지[meokji]=먹다 마세요[maseyo]=말다 .',
        why: 'To tell someone not to do something, use -지 마세요, not 안 + -(으)세요.',
      },
    ],
    related: ['seyo', 'an'],
  },
  {
    id: 'aya-dwaeyo', unit: 6, title: 'Must: -아/어야 돼요', pattern: 'stem + 아야/어야 돼요',
    explain: [
      'Take the polite form, swap 요 for 야, add 돼요 = "have to": 가요 → 가야 돼요, 먹어요 → 먹어야 돼요.',
      '하다 verbs: 해야 돼요. 해야 해요 means the same.',
    ],
    examples: [
      { s: '내일[naeil] 학교에[hakgyoe]=학교 가야[gaya]=가다 돼요[dwaeyo]=되다 .', en: 'I have to go to school tomorrow.' },
      { s: '오늘[oneul] 공부해야[gongbuhaeya]=공부하다 돼요[dwaeyo]=되다 .', en: 'I have to study today.' },
    ],
    exercises: [
      px('지금[jigeum] 집에[jibe]=집 가야[gaya]=가다 돼요[dwaeyo]=되다 .', 'I have to go home now.', '가야', ['가요[gayo]=가다', '가고[gago]=가다']),
      px('물을[mureul]=물 많이[mani] 마셔야[masyeoya]=마시다 돼요[dwaeyo]=되다 .', 'You have to drink a lot of water.', '마셔야', ['마시야[masiya]=마시다', '마셔요[masyeoyo]=마시다']),
      px('오늘[oneul] 일해야[ilhaeya]=일하다 돼요[dwaeyo]=되다 .', 'I have to work today.', '일해야', ['일하야[ilhaya]=일하다', '일해서[ilhaeseo]=일하다']),
    ],
    focus: ['～야'],
    mistakes: [
      {
        wrong: '내일[naeil] 학교에[hakgyoe]=학교 가요야[gayoya]=가다 돼요[dwaeyo]=되다 .',
        right: '내일[naeil] 학교에[hakgyoe]=학교 가야[gaya]=가다 돼요[dwaeyo]=되다 .',
        why: '야 replaces 요: 가요 → 가야 돼요.',
      },
    ],
    related: ['ado-dwaeyo'],
  },
  {
    id: 'ryeogo', unit: 6, title: 'Planning to: -(으)려고 해요', pattern: 'stem + 려고/으려고 해요',
    explain: [
      'Stem + 려고 해요 (after a vowel) or 으려고 해요 (after a consonant) = "I’m planning to": 가려고 해요, 읽으려고 해요.',
      'Stems ending in ㄹ just add 려고: 만들려고 해요.',
    ],
    examples: [
      { s: '주말에[jumare]=주말 영화를[yeonghwareul]=영화 보려고[boryeogo]=보다 해요[haeyo]=하다 .', en: 'I’m planning to see a movie on the weekend.' },
      { s: '내일[naeil] 김치를[gimchireul]=김치 만들려고[mandeullyeogo]=만들다 해요[haeyo]=하다 .', en: 'I’m going to make kimchi tomorrow.' },
    ],
    exercises: [
      px('다음[daeum] 주에[jue]=주 서울에[seoure]=서울 가려고[garyeogo]=가다 해요[haeyo]=하다 .', 'I’m planning to go to Seoul next week.', '가려고', ['가으려고[gaeuryeogo]=가다', '가고[gago]=가다']),
      px('오늘[oneul] 책을[chaegeul]=책 읽으려고[ilgeuryeogo]=읽다 해요[haeyo]=하다 .', 'I’m going to read a book today.', '읽으려고', ['읽려고[ingnyeogo]=읽다', '읽어서[ilgeoseo]=읽다']),
      px('친구를[chingureul]=친구 만나려고[mannaryeogo]=만나다 해요[haeyo]=하다 .', 'I’m planning to meet a friend.', '만나려고', ['만나으려고[mannaeuryeogo]=만나다', '만나서[mannaseo]=만나다']),
    ],
    focus: ['～려고'],
    mistakes: [
      {
        wrong: '책을[chaegeul]=책 읽려고[ingnyeogo]=읽다 해요[haeyo]=하다 .',
        right: '책을[chaegeul]=책 읽으려고[ilgeuryeogo]=읽다 해요[haeyo]=하다 .',
        why: '읽다 ends in a consonant, so it takes 으려고: 읽으려고.',
      },
    ],
    related: ['geoyeyo'],
  },
  {
    id: 'myeonseo', unit: 6, title: 'While: -(으)면서', pattern: 'stem + 면서/으면서',
    explain: [
      'Stem + 면서 (after a vowel) or 으면서 (after a consonant) = "while …": 커피를 마시면서 책을 읽어요.',
      'One person does both actions at the same time.',
    ],
    examples: [
      { s: '음악을[eumageul]=음악 들으면서[deureumyeonseo]=듣다 공부해요[gongbuhaeyo]=공부하다 .', en: 'I study while listening to music.' },
      { s: '커피를[keopireul]=커피 마시면서[masimyeonseo]=마시다 책을[chaegeul]=책 읽어요[ilgeoyo]=읽다 .', en: 'I read while drinking coffee.' },
    ],
    exercises: [
      px('영화를[yeonghwareul]=영화 보면서[bomyeonseo]=보다 밥을[babeul]=밥 먹어요[meogeoyo]=먹다 .', 'I eat while watching a movie.', '보면서', ['보으면서[boeumyeonseo]=보다', '봐면서[bwamyeonseo]=보다']),
      px('엄마는[eommaneun]=엄마 노래하면서[noraehamyeonseo]=노래하다 일해요[ilhaeyo]=일하다 .', 'Mom sings while she works.', '노래하면서', ['노래하으면서[noraehaeumyeonseo]=노래하다', '노래해면서[noraehaemyeonseo]=노래하다']),
      px('빵을[ppangeul]=빵 먹으면서[meogeumyeonseo]=먹다 커피를[keopireul]=커피 마셔요[masyeoyo]=마시다 .', 'I drink coffee while eating bread.', '먹으면서', ['먹면서[meongmyeonseo]=먹다', '먹어면서[meogeomyeonseo]=먹다']),
    ],
    focus: ['～면서'],
    mistakes: [
      {
        wrong: '음악을[eumageul]=음악 듣으면서[deudeumyeonseo]=듣다 공부해요[gongbuhaeyo]=공부하다 .',
        right: '음악을[eumageul]=음악 들으면서[deureumyeonseo]=듣다 공부해요[gongbuhaeyo]=공부하다 .',
        why: '듣다 is irregular: its ㄷ becomes ㄹ before a vowel, so 들으면서 (like 들어요).',
      },
    ],
    related: ['go'],
  },
  {
    id: 'lgeyo', unit: 6, title: 'I’ll do it: -(으)ㄹ게요', pattern: 'stem + ㄹ게요/을게요',
    explain: [
      'Stem + ㄹ게요 (after a vowel) or 을게요 (after a consonant) = "I’ll … (for you, I promise)": 제가 할게요 "I’ll do it".',
      'Only for your own actions, said with the listener in mind. For a neutral plan, -(으)ㄹ 거예요 fits better.',
    ],
    examples: [
      { s: '제가[jega]=저 할게요[halgeyo]=하다 .', en: 'I’ll do it.' },
      { s: '내일[naeil] 또[tto] 올게요[olgeyo]=오다 .', en: 'I’ll come again tomorrow.' },
    ],
    exercises: [
      px('제가[jega]=저 커피를[keopireul]=커피 살게요[salgeyo]=사다 .', 'I’ll buy the coffee.', '살게요', ['사을게요[saeulgeyo]=사다', '사게요[sageyo]=사다']),
      px('제가[jega]=저 빨리[ppalli] 올게요[olgeyo]=오다 .', 'I’ll come quickly.', '올게요', ['오을게요[oeulgeyo]=오다', '오게요[ogeyo]=오다']),
      px('오늘은[oneureun]=오늘 제가[jega]=저 밥을[babeul]=밥 만들게요[mandeulgeyo]=만들다 .', 'Today I’ll make dinner.', '만들게요', ['만들을게요[mandeureulgeyo]=만들다', '만드을게요[mandeueulgeyo]=만들다']),
    ],
    focus: ['～게요'],
    mistakes: [
      {
        wrong: '제가[jega]=저 김치를[gimchireul]=김치 먹게요[meokgeyo]=먹다 .',
        right: '제가[jega]=저 김치를[gimchireul]=김치 먹을게요[meogeulgeyo]=먹다 .',
        why: '먹다 ends in a consonant, so it takes 을게요: 먹을게요.',
      },
    ],
    related: ['geoyeyo'],
  },
]

export const READINGS: Reading[] = [
  {
    id: 'jagisogae', title: '자기소개 · Introducing myself', level: 'beginner', grammar: ['eun-neun', 'ieyo', 'eul-reul', 'yo-polite'],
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
    id: 'achim', title: '아침 · My morning', level: 'beginner', grammar: ['e', 'eseo', 'eul-reul', 'yo-polite'],
    lines: [
      { s: '저는[jeoneun]=저 아침에[achime]=아침 커피를[keopireul]=커피 마셔요[masyeoyo]=마시다 .', en: 'In the morning I drink coffee.' },
      { s: '그리고[geurigo] 빵을[ppangeul]=빵 먹어요[meogeoyo]=먹다 .', en: 'And I eat bread.' },
      { s: '학교에[hakgyoe]=학교 가요[gayo]=가다 .', en: 'I go to school.' },
      { s: '학교에서[hakgyoeseo]=학교 친구를[chingureul]=친구 만나요[mannayo]=만나다 .', en: 'I meet my friend at school.' },
      { s: '친구는[chinguneun]=친구 아주[aju] 좋아요[joayo]=좋다 .', en: 'My friend is very nice.' },
    ],
  },
  {
    id: 'sikdang', title: '식당에서 · At the restaurant', level: 'beginner', grammar: ['eul-reul', 'yo-polite'],
    lines: [
      { who: 'A', s: '오늘[oneul] 뭐[mwo] 먹어요[meogeoyo]=먹다 ?', en: 'What do you eat today?' },
      { who: 'B', s: '저는[jeoneun]=저 밥을[babeul]=밥 먹어요[meogeoyo]=먹다 .', en: 'I eat a meal (rice).' },
      { who: 'A', s: '여기[yeogi] 커피가[keopiga]=커피 맛있어요[masisseoyo]=맛있다 ?', en: 'Is the coffee tasty here?' },
      { who: 'B', s: '네[ne] , 아주[aju] 맛있어요[masisseoyo]=맛있다 .', en: 'Yes, it is very tasty.' },
      { who: 'A', s: '감사합니다[gamsahamnida] .', en: 'Thank you.' },
    ],
  },
  {
    id: 'jumal', title: '주말 · My weekend', level: 'beginner', grammar: ['past', 'eseo', 'go', 'jiman'],
    lines: [
      { s: '주말에[jumare]=주말 친구를[chingureul]=친구 만났어요[mannasseoyo]=만나다 .', en: 'On the weekend I met a friend.' },
      { s: '같이[gachi] 공원에[gongwone]=공원 갔어요[gasseoyo]=가다 .', en: 'We went to the park together.' },
      { s: '날씨가[nalssiga]=날씨 아주[aju] 좋았어요[joasseoyo]=좋다 .', en: 'The weather was very nice.' },
      { s: '공원에서[gongwoneseo]=공원 커피를[keopireul]=커피 마시고[masigo]=마시다 음악을[eumageul]=음악 들었어요[deureosseoyo]=듣다 .', en: 'At the park we drank coffee and listened to music.' },
      { s: '그리고[geurigo] 식당에서[sikdangeseo]=식당 김치를[gimchireul]=김치 먹었어요[meogeosseoyo]=먹다 .', en: 'Then we ate kimchi at a restaurant.' },
      { s: '김치는[gimchineun]=김치 맵지만[maepjiman]=맵다 맛있었어요[masisseosseoyo]=맛있다 .', en: 'The kimchi was spicy but tasty.' },
      { s: '정말[jeongmal] 재미있었어요[jaemiisseosseoyo]=재미있다 .', en: 'It was really fun.' },
    ],
  },
  {
    id: 'yaksok', title: '약속 · Making plans', level: 'beginner', grammar: ['isseoyo', 'lkkayo', 'go-sipeoyo', 'do', 'go'],
    lines: [
      { who: 'A', s: '내일[naeil] 시간이[sigani]=시간 있어요[isseoyo]=있다 ?', en: 'Do you have time tomorrow?' },
      { who: 'B', s: '네[ne] , 있어요[isseoyo]=있다 .', en: 'Yes, I do.' },
      { who: 'A', s: '같이[gachi] 영화를[yeonghwareul]=영화 볼까요[bolkkayo]=보다 ?', en: 'Shall we watch a movie together?' },
      { who: 'B', s: '좋아요[joayo]=좋다 ! 저도[jeodo]=저 영화를[yeonghwareul]=영화 보고[bogo]=보다 싶어요[sipeoyo]=싶다 .', en: 'Great! I want to see a movie too.' },
      { who: 'A', s: '영화를[yeonghwareul]=영화 보고[bogo]=보다 같이[gachi] 밥을[babeul]=밥 먹을까요[meogeulkkayo]=먹다 ?', en: 'Shall we see the movie and then eat together?' },
      { who: 'B', s: '네[ne] , 좋아요[joayo]=좋다 .', en: 'Yes, sounds good.' },
      { who: 'A', s: '그럼[geureom] 내일[naeil] 역에서[yeogeseo]=역 만나요[mannayo]=만나다 .', en: 'Then let\u2019s meet at the station tomorrow.' },
    ],
  },
  {
    id: 'hangugeo', title: '한국어 공부 · Learning Korean', level: 'beginner', grammar: ['go-isseoyo', 'jiman', 'su-isseoyo', 'aseo', 'mot', 'geoyeyo', 'go-sipeoyo'],
    lines: [
      { s: '저는[jeoneun]=저 한국어를[hangugeoreul]=한국어 배우고[baeugo]=배우다 있어요[isseoyo]=있다 .', en: 'I am learning Korean.' },
      { s: '한국어는[hangugeoneun]=한국어 어렵지만[eoryeopjiman]=어렵다 재미있어요[jaemiisseoyo]=재미있다 .', en: 'Korean is hard but fun.' },
      { s: '한글은[hangeureun]=한글 쉬워요[swiwoyo]=쉽다 .', en: 'Hangul is easy.' },
      { s: '지금[jigeum] 한국어[hangugeo] 책을[chaegeul]=책 읽을[ilgeul]=읽다 수[su] 있어요[isseoyo]=있다 .', en: 'Now I can read Korean books.' },
      { s: '저는[jeoneun]=저 영화를[yeonghwareul]=영화 좋아해서[joahaeseo]=좋아하다 한국[hanguk] 영화를[yeonghwareul]=영화 많이[mani] 봐요[bwayo]=보다 .', en: 'I like movies, so I watch a lot of Korean movies.' },
      { s: '하지만[hajiman] 아직[ajik] 빨리[ppalli] 못[mot] 말해요[malhaeyo]=말하다 .', en: 'But I can\u2019t speak fast yet.' },
      { s: '내일도[naeildo]=내일 공부할[gongbuhal]=공부하다 거예요[geoyeyo]=거 .', en: 'I will study tomorrow too.' },
      { s: '한국에[hanguge]=한국 꼭[kkok] 가고[gago]=가다 싶어요[sipeoyo]=싶다 .', en: 'I really want to go to Korea.' },
    ],
  },
  {
    id: 'nalssi', title: '날씨 · The weather', level: 'elementary', grammar: ['past', 'aseo', 'an', 'jiman', 'geoyeyo'],
    lines: [
      { s: '어제는[eojeneun]=어제 날씨가[nalssiga]=날씨 추웠어요[chuwosseoyo]=춥다 .', en: 'Yesterday the weather was cold.' },
      { s: '그래서[geuraeseo] 집에서[jibeseo]=집 쉬었어요[swieosseoyo]=쉬다 .', en: 'So I rested at home.' },
      { s: '오늘은[oneureun]=오늘 날씨가[nalssiga]=날씨 아주[aju] 좋아요[joayo]=좋다 .', en: 'Today the weather is really nice.' },
      { s: '하지만[hajiman] 저는[jeoneun]=저 바빠서[bappaseo]=바쁘다 공원에[gongwone]=공원 안[an] 가요[gayo]=가다 .', en: "But I'm busy, so I'm not going to the park." },
      { s: '내일은[naeireun]=내일 비가[biga]=비 와요[wayo]=오다 .', en: "Tomorrow it's going to rain." },
      { s: '비가[biga]=비 오지만[ojiman]=오다 친구를[chingureul]=친구 만날[mannal]=만나다 거예요[geoyeyo]=거 .', en: "It'll rain, but I'm going to meet a friend." },
    ],
  },
  {
    id: 'kape', title: '카페에서 · At the café', level: 'elementary', grammar: ['seyo', 'lkkayo', 'isseoyo'],
    lines: [
      { who: 'A', s: '어서[eoseo] 오세요[oseyo]=오다 .', en: 'Welcome!' },
      { who: 'B', s: '아이스[aiseu] 커피[keopi] 하나[hana] 주세요[juseyo]=주다 .', en: 'One iced coffee, please.' },
      { who: 'A', s: '케이크도[keikeudo]=케이크 드릴까요[deurilkkayo]=드리다 ?', en: 'Would you like some cake too?' },
      { who: 'B', s: '아니요[aniyo] , 괜찮아요[gwaenchanayo]=괜찮다 .', en: "No, I'm fine, thanks." },
      { who: 'A', s: '사천오백[sacheonobaek] 원이에요[wonieyo]=원 .', en: "That's 4,500 won." },
      { who: 'B', s: '여기[yeogi] 있어요[isseoyo]=있다 .', en: 'Here you are.' },
    ],
  },
  {
    id: 'seoul', title: '서울 여행 · A trip to Seoul', level: 'intermediate', grammar: ['past', 'go', 'jiman', 'su-isseoyo', 'go-sipeoyo'],
    lines: [
      { s: '지난주에[jinanjue]=지난주 서울에[seoure]=서울 갔어요[gasseoyo]=가다 .', en: 'Last week I went to Seoul.' },
      { s: '서울은[seoureun]=서울 정말[jeongmal] 크고[keugo]=크다 사람이[sarami]=사람 많았어요[manasseoyo]=많다 .', en: 'Seoul was really big, and there were a lot of people.' },
      { s: '아침에[achime]=아침 시장에서[sijangeseo]=시장 떡볶이를[tteokbokkireul]=떡볶이 먹었어요[meogeosseoyo]=먹다 .', en: 'In the morning I ate tteokbokki at a market.' },
      { s: '떡볶이는[tteokbokkineun]=떡볶이 맵지만[maepjiman]=맵다 싸고[ssago]=싸다 맛있었어요[masisseosseoyo]=맛있다 .', en: 'The tteokbokki was spicy, but cheap and tasty.' },
      { s: '한국어로[hangugeoro]=한국어 길을[gireul]=길 물어볼[mureobol]=물어보다 수[su] 있었어요[isseosseoyo]=있다 .', en: 'I could ask for directions in Korean.' },
      { s: '다음에[daeume]=다음 또[tto] 가고[gago]=가다 싶어요[sipeoyo]=싶다 .', en: 'I want to go again next time.' },
    ],
  },
  {
    id: 'saengil', title: '생일 · A birthday', level: 'intermediate', grammar: ['go-sipeoyo', 'mot', 'go-isseoyo', 'geoyeyo', 'lkkayo'],
    lines: [
      { s: '이번[ibeon] 주[ju] 토요일은[toyoireun]=토요일 언니[eonni] 생일이에요[saengirieyo]=생일 .', en: "This Saturday is my older sister's birthday." },
      { s: '저는[jeoneun]=저 선물을[seonmureul]=선물 사고[sago]=사다 싶어요[sipeoyo]=싶다 .', en: 'I want to buy a present.' },
      { s: '그런데[geureonde] 아직[ajik] 선물을[seonmureul]=선물 못[mot] 샀어요[sasseoyo]=사다 .', en: "But I haven't been able to buy one yet." },
      { s: '엄마는[eommaneun]=엄마 지금[jigeum] 케이크를[keikeureul]=케이크 만들고[mandeulgo]=만들다 있어요[isseoyo]=있다 .', en: 'Mom is making a cake right now.' },
      { s: '동생은[dongsaengeun]=동생 꽃을[kkocheul]=꽃 살[sal]=사다 거예요[geoyeyo]=거 .', en: 'My younger sibling is going to buy flowers.' },
      { s: '우리[uri] 같이[gachi] 노래할까요[noraehalkkayo]=노래하다 ?', en: 'Shall we sing together?' },
      { s: '언니가[eonniga]=언니 정말[jeongmal] 좋아할[joahal]=좋아하다 거예요[geoyeyo]=거 .', en: 'My sister is really going to love it.' },
    ],
  },
  {
    id: 'yeohaeng', title: '여행 이야기 · Talking about travel', level: 'intermediate', grammar: ['jeok', 'boda', 'myeon', 'past'],
    lines: [
      { who: 'A', s: '제주도에[jejudoe]=제주도 간[gan]=가다 적이[jeogi]=적 있어요[isseoyo]=있다 ?', en: 'Have you ever been to Jeju Island?' },
      { who: 'B', s: '네[ne] , 작년에[jangnyeone]=작년 갔어요[gasseoyo]=가다 .', en: 'Yes, I went last year.' },
      { who: 'A', s: '제주도가[jejudoga]=제주도 서울보다[seoulboda]=서울 따뜻해요[ttatteutaeyo]=따뜻하다 ?', en: 'Is Jeju warmer than Seoul?' },
      { who: 'B', s: '네[ne] , 서울보다[seoulboda]=서울 더[deo] 따뜻해요[ttatteutaeyo]=따뜻하다 .', en: "Yes, it's warmer than Seoul." },
      { who: 'B', s: '시간이[sigani]=시간 있으면[isseumyeon]=있다 같이[gachi] 가요[gayo]=가다 !', en: "If you have time, let's go together!" },
      { who: 'A', s: '좋아요[joayo]=좋다 ! 다음에[daeume]=다음 꼭[kkok] 가요[gayo]=가다 .', en: "Great! Let's definitely go next time." },
    ],
  },
  {
    id: 'doseogwan', title: '도서관에서 · At the library', level: 'intermediate', grammar: ['ado-dwaeyo', 'jeone-hue', 'seyo', 'an'],
    lines: [
      { who: 'A', s: '여기서[yeogiseo]=여기 공부해도[gongbuhaedo]=공부하다 돼요[dwaeyo]=되다 ?', en: 'May I study here?' },
      { who: 'B', s: '네[ne] , 앉으세요[anjeuseyo]=앉다 .', en: 'Yes, have a seat.' },
      { who: 'A', s: '커피를[keopireul]=커피 마셔도[masyeodo]=마시다 돼요[dwaeyo]=되다 ?', en: 'May I drink coffee?' },
      { who: 'B', s: '아니요[aniyo] , 안[an] 돼요[dwaeyo]=되다 . 물은[mureun]=물 괜찮아요[gwaenchanayo]=괜찮다 .', en: "No, you can't. Water is fine." },
      { who: 'A', s: '책을[chaegeul]=책 빌려도[billyeodo]=빌리다 돼요[dwaeyo]=되다 ?', en: 'May I borrow books?' },
      { who: 'B', s: '네[ne] , 가기[gagi]=가다 전에[jeone]=전 여기에[yeogie]=여기 오세요[oseyo]=오다 .', en: 'Yes, come here before you leave.' },
    ],
  },
  {
    id: 'gamgi', title: '감기 · Feeling sick', level: 'intermediate', grammar: ['aya-dwaeyo', 'ji-maseyo', 'ryeogo', 'lgeyo'],
    lines: [
      { who: 'A', s: '어디[eodi] 아파요[apayo]=아프다 ?', en: 'Where does it hurt?' },
      { who: 'B', s: '머리가[meoriga]=머리 아파요[apayo]=아프다 . 감기[gamgi] 같아요[gatayo]=같다 .', en: 'My head hurts. I think it’s a cold.' },
      { who: 'A', s: '오늘은[oneureun]=오늘 집에서[jibeseo]=집 쉬어야[swieoya]=쉬다 돼요[dwaeyo]=되다 .', en: 'You have to rest at home today.' },
      { who: 'A', s: '커피를[keopireul]=커피 마시지[masiji]=마시다 마세요[maseyo]=말다 .', en: "Don't drink coffee." },
      { who: 'B', s: '네[ne] , 약을[yageul]=약 먹고[meokgo]=먹다 자려고[jaryeogo]=자다 해요[haeyo]=하다 .', en: "OK, I'm going to take some medicine and sleep." },
      { who: 'A', s: '제가[jega]=저 내일[naeil] 또[tto] 올게요[olgeyo]=오다 .', en: "I'll come again tomorrow." },
    ],
  },
  {
    id: 'undong', title: '아침 운동 · Morning exercise', level: 'intermediate', grammar: ['myeonseo', 'aya-dwaeyo', 'ryeogo', 'go-isseoyo', 'lgeyo'],
    lines: [
      { s: '저는[jeoneun]=저 매일[maeil] 아침에[achime]=아침 운동해요[undonghaeyo]=운동하다 .', en: 'I exercise every morning.' },
      { s: '음악을[eumageul]=음악 들으면서[deureumyeonseo]=듣다 공원에서[gongwoneseo]=공원 달려요[dallyeoyo]=달리다 .', en: 'I run in the park while listening to music.' },
      { s: '운동한[undonghan]=운동하다 후에[hue]=후 물을[mureul]=물 많이[mani] 마셔야[masyeoya]=마시다 돼요[dwaeyo]=되다 .', en: 'After exercising, you have to drink a lot of water.' },
      { s: '친구도[chingudo]=친구 같이[gachi] 하려고[haryeogo]=하다 해요[haeyo]=하다 .', en: 'My friend is planning to join me too.' },
      { s: '그런데[geureonde] 친구는[chinguneun]=친구 아직[ajik] 자고[jago]=자다 있어요[isseoyo]=있다 .', en: 'But my friend is still sleeping.' },
      { s: '내일은[naeireun]=내일 제가[jega]=저 친구[chingu] 집에[jibe]=집 갈게요[galgeyo]=가다 .', en: "Tomorrow I'll go to my friend's house." },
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
