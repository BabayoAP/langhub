import type { PathStage } from '../../core/types'

// Suggested order. Sounds and tones first, because every word is learned by its sound and a wrong tone is a different word.
// Characters then come through words, not as a separate list.
export const ZH_PATH: PathStage[] = [
  {
    title: 'Pinyin and the four tones',
    what: 'Pinyin spells each syllable in Latin letters, and the tone changes the word: mā is mother, mǎ is horse. Learn the sounds and single tones before anything else.',
    where: [['Pinyin sounds', '/sounds'], ['Tones', '/tones']],
    next: 'You hear single tones right most of the time.',
  },
  {
    title: 'Tone pairs and tone changes',
    what: 'Real words are mostly two syllables, and tones shift next to each other: 你好 is said ní hǎo. Practice pairs and hard sound contrasts.',
    where: [['Tones', '/tones'], ['Hear the difference', '/hear']],
    next: 'Tone pairs feel steady. Keep a few minutes of tones in your week after that.',
  },
  {
    title: 'Words with their characters',
    what: 'Learn 5 to 10 new words a day, each with its characters and sound. A character sticks better when it belongs to a word you use.',
    where: [['Learn new words', '/learn'], ['Hanzi', '/script/hanzi'], ['Write from memory', '/write']],
    next: 'Characters keep growing alongside everything else.',
    scripts: ['hanzi'],
  },
  {
    title: 'Grammar, numbers and measure words',
    what: 'Work through the grammar units in order. Chinese grammar has no verb endings, so most of it is word order and small words like 了 and 过. Numbers come with measure words (一个人, 两本书).',
    where: [['Grammar', '/grammar'], ['Numbers', '/numbers']],
    next: 'Units 1 to 3 are done and you can count things with the right measure word.',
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
