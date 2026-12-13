import type { PathStage } from '../../core/types'

// Suggested order. Hangul first: it was designed to be learned quickly, and most people read it within a few days to a week.
// Sound changes come once you read, so spelling and speech line up from the start.
export const KO_PATH: PathStage[] = [
  {
    title: 'Hangul basics',
    what: 'Learn the basic consonants and vowels, then build them into syllable blocks. Listen to each one as you learn it, since the letters map closely to sounds.',
    where: [['Consonants', '/script/consonants'], ['Vowels', '/script/vowels'], ['Syllable builder', '/blocks']],
    next: 'You can read a simple block like 가, 무 or 노 without looking anything up.',
    scripts: ['consonants', 'vowels'],
  },
  {
    title: 'The rest of Hangul',
    what: 'Tense consonants (ㄲ, ㄸ), compound vowels (와, 의) and final consonants (batchim). Tense and plain consonants are hard to hear apart at first, so practice the pairs.',
    where: [['Tense consonants', '/script/tense'], ['Compound vowels', '/script/compound'], ['Batchim', '/script/batchim'], ['Hear the difference', '/hear']],
    next: 'You can read any Hangul word, even slowly.',
    scripts: ['tense', 'compound', 'batchim'],
  },
  {
    title: 'Sound changes',
    what: 'Korean is often said differently from how it is spelled: 국물 is said 궁물. Learn the main rules once you read Hangul, so spelling and speech match in your head.',
    where: [['Sound changes', '/shifts'], ['Sounds', '/sounds']],
    next: 'The common changes feel familiar. You will keep meeting them in words and stories.',
  },
  {
    title: 'Words, grammar and verb endings',
    what: 'Learn 5 to 10 new words a day and work through the grammar units in order. Korean grammar lives in verb endings, so practice building them.',
    where: [['Learn new words', '/learn'], ['Grammar', '/grammar'], ['Verb forms', '/verbs']],
    next: 'Units 1 to 3 are done and the polite present and past forms come easily.',
  },
  {
    title: 'Numbers',
    what: 'Korean has two number systems: native numbers (하나, 둘) for counting things and hours, and Sino-Korean (일, 이) for dates, money and minutes.',
    where: [['Numbers', '/numbers']],
    next: 'You can tell the time and say a price.',
  },
  {
    title: 'Reading and listening',
    what: 'Read the stories from beginner to intermediate, and tap words to look them up and save them. Stories read easily once you know about 95% of the words.',
    where: [['Read', '/read'], ['Listening', '/listen']],
    next: 'Start this as soon as you have a few dozen words, and keep it up from then on.',
  },
  {
    title: 'Fluency',
    what: 'Recall cards make you produce words, not just recognize them. Timed re-reads and shadowing make what you know quicker to use.',
    where: [['Flashcards', '/review'], ['Shadowing', '/shadow'], ['Read', '/read']],
    next: 'This runs alongside every stage once you have words and stories to practice with.',
  },
]
