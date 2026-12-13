import type { PathStage } from '../../core/types'

// Suggested order. Kana first, because each kana is one sound: pronunciation is learned with them, not after.
// Kanji then come through words you already know (as Genki and most courses do), not as a list learned up front.
export const JA_PATH: PathStage[] = [
  {
    title: 'Hiragana and its sounds',
    what: 'Hiragana spells every Japanese sound, and each letter is one sound, so learning it is also how you learn pronunciation. Listen to each one as you learn it.',
    where: [['Hiragana', '/script/hiragana']],
    next: 'You can read any hiragana word slowly without guessing. Speed comes later, from reading.',
    scripts: ['hiragana'],
  },
  {
    title: 'Katakana and your first words',
    what: 'Katakana is the same sounds in a second script, used for words like コーヒー (coffee). Start it once hiragana is solid, and start 5 to 10 new words a day at the same time.',
    where: [['Katakana', '/script/katakana'], ['Learn new words', '/learn'], ['Hear the difference', '/hear']],
    next: 'Both kana scripts feel familiar, and you can hear long vowels and small っ apart.',
    scripts: ['katakana'],
  },
  {
    title: 'Basic sentences',
    what: 'Grammar units 1 and 2: saying what things are, asking questions, and ます verbs with を, に, で and と. Particles are needed for even short sentences, so they come early.',
    where: [['Grammar', '/grammar'], ['Flashcards', '/review']],
    next: 'Units 1 and 2 are done and your daily reviews are under control.',
  },
  {
    title: 'Kanji through words you know',
    what: 'Learn each kanji as it shows up in your words, like 日 in 日本 and 今日. A kanji is easier to keep when you already know a word that uses it.',
    where: [['Kanji', '/script/kanji'], ['Write from memory', '/write']],
    next: 'Kanji keep going alongside everything else. There is no point where you stop.',
    scripts: ['kanji'],
  },
  {
    title: 'Verb forms, numbers and more grammar',
    what: 'Units 3 to 6 add adjectives, the て form and plain forms. Practice building those forms, and numbers with counters, until they come without thinking.',
    where: [['Grammar', '/grammar'], ['Verb forms', '/verbs'], ['Numbers', '/numbers']],
    next: 'You can build the main verb forms and count things without a table.',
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
