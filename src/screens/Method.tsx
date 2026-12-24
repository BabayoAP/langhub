import { useApp } from '../app/store'
import { setMastery } from '../core/exercises'
import { PageTitle, ProgressBar } from '../ui/kit'
import { MOBILE_NAV, navSections } from '../ui/Shell'

/** Phone "More" menu: everything that doesn't fit in the bottom bar. */
export function More() {
  const { pack } = useApp()
  const inBar = new Set(MOBILE_NAV.map((i) => i.path))
  const sections = navSections(!!pack.sounds, !!pack.tones, !!pack.builder, pack.strokes.type !== 'none', !!pack.numbers, !!pack.contrasts, !!pack.verbForms)
  return (
    <div>
      <PageTitle>More</PageTitle>
      <div className="flex flex-col gap-5">
        {sections.map((sec) => {
          const items = sec.items.filter((i) => !inBar.has(i.path))
          if (!items.length) return null
          return (
            <section key={sec.title}>
              <div className="mb-2 text-xs font-extrabold uppercase tracking-widest text-gray-400">{sec.title}</div>
              <div className="grid grid-cols-2 gap-3">
                {items.map((it) => (
                  <a key={it.path} href={'#' + it.path} className="card flex items-center gap-3 p-4 font-extrabold">
                    <span className="text-2xl">{it.icon}</span>
                    {it.label}
                  </a>
                ))}
              </div>
            </section>
          )
        })}
        <a href="#/settings" className="card flex items-center gap-3 p-4 font-extrabold">
          <span className="text-2xl">⚙️</span>Settings
        </a>
      </div>
    </div>
  )
}

interface Principle {
  icon: string
  title: string
  why: string
  how: string
  source: { label: string; url: string }
}

const PRINCIPLES: Principle[] = [
  {
    icon: '📖',
    title: 'Lots of input you can understand',
    why: 'You acquire a language mainly by understanding messages in it. Input that is mostly familiar, with a little new, is where learning happens.',
    how: 'Stories are graded and show what share of their words you already know. "Today" picks the story you can understand best. Tap any word to look it up.',
    source: { label: 'Krashen, The Input Hypothesis (1985)', url: 'https://en.wikipedia.org/wiki/Input_hypothesis' },
  },
  {
    icon: '🎯',
    title: '95–98% known words for comfortable reading',
    why: 'Below about 95% known words, comprehension drops sharply; about 98% is needed to read without help.',
    how: 'Each story is tagged Comfortable (95%+), Stretch or Challenging, based on the words in your deck.',
    source: { label: 'Hu & Nation (2000), Reading in a Foreign Language', url: 'https://nflrc.hawaii.edu/rfl/' },
  },
  {
    icon: '⚖️',
    title: 'Balance the four strands',
    why: 'A good course splits time between meaning-focused input, meaning-focused output, deliberate study of the language, and fluency practice with what you know. Deliberate study should be about a quarter, not all of it.',
    how: 'The daily session mixes review, a grammar pattern and new words (deliberate study), production drills (output) and a story (input). A timed re-read of a story you already know covers fluency.',
    source: { label: 'Nation, The Four Strands (2007)', url: 'https://en.wikipedia.org/wiki/Paul_Nation' },
  },
  {
    icon: '🧩',
    title: 'Explain grammar, then practice it',
    why: 'Explicit instruction followed by practice beats leaving learners to guess the rules. Meta-analyses find large, lasting effects for explicit grammar teaching.',
    how: 'Every pattern opens with a short explanation and real examples, plus the typical mistake learners make with it.',
    source: { label: 'Norris & Ortega (2000), Language Learning', url: 'https://doi.org/10.1111/0023-8333.00136' },
  },
  {
    icon: '✍️',
    title: 'Produce, don’t just recognize',
    why: 'Having to say or write something makes you notice gaps that reading alone hides.',
    how: 'Grammar lessons go from choosing (recognition) to building and typing the answer yourself (production). Once you know a word by sight, a recall card shows its meaning and you type the word.',
    source: { label: 'Swain, the Output Hypothesis (1985)', url: 'https://en.wikipedia.org/wiki/Comprehensible_output' },
  },
  {
    icon: '🔁',
    title: 'Retrieve it, spaced out over time',
    why: 'Recalling something from memory strengthens it more than re-reading it, and spacing reviews beats cramming. This holds for grammar, not just words.',
    how: 'Words and grammar patterns are both scheduled with FSRS. A miss brings a pattern back sooner; a clean review spaces it out. Answers you miss in Practice come back too, in Mistakes.',
    source: { label: 'Karpicke & Roediger (2008), Science', url: 'https://doi.org/10.1126/science.1152408' },
  },
  {
    icon: '🔀',
    title: 'Mix patterns in review',
    why: 'Interleaving similar items forces you to work out which one applies, which is the skill you need in real use.',
    how: 'Grammar reviews mix several patterns and don’t tell you which one each item tests until you answer.',
    source: { label: 'Rohrer & Taylor (2007), Instructional Science', url: 'https://doi.org/10.1007/s11251-007-9015-8' },
  },
  {
    icon: '👂',
    title: 'Train your ear on pairs of words',
    why: 'Sounds your first language doesn’t separate tend to blur together. Practice telling apart words that differ only in that sound, with feedback, sharpens hearing it, and that improvement carries over to new words.',
    how: 'Hear the difference plays one word of a pair (おばさん / おばあさん, 是 / 四, 불 / 뿔 / 풀), you pick which it was, and you can replay each to compare.',
    source: { label: 'Bradlow et al. (1997), J. Acoust. Soc. Am. 101, 2299', url: 'https://ui.adsabs.harvard.edu/abs/1997ASAJ..101.2299B/abstract' },
  },
]

const KEPT = [
  'Short sessions with one clear "start" button',
  'A daily goal and a streak, with freezes so one missed day doesn’t wipe it out',
  'Instant feedback on every answer; missed items come back at the end',
  'A visible path through units',
]

const DROPPED = [
  'Hearts or lives that stop you practicing after mistakes',
  'Leagues and pressure mechanics that reward XP over learning',
  'Grammar left unexplained, to be guessed from examples',
  'Translation drills on isolated sentences as the main activity, with no real reading',
]

/** How to use LangHub day to day. */
const USE: [string, string][] = [
  ['Press Start today', 'It strings together what is due, in order: card reviews, grammar review, mistakes to fix, new words, a script lesson, one new pattern and a story. Finish it and the day is covered.'],
  ['Grade cards honestly', 'Press Again when you forgot, even if it was close. The schedule decides when to show each card from your grades, so true grades mean fewer wasted reviews.'],
  ['Read, and save words as you go', 'Tap any word in a story to see what it means, and save the ones you want to learn. They join your flashcards.'],
  ['Use Practice for weak spots', 'Listening, shadowing, sound contrasts, verb forms and numbers are there for extra time or for whatever feels shaky. What you miss in tones, numbers, verb forms and sound drills comes back in Mistakes.'],
  ['Keep the pace steady', 'Each new word adds reviews for weeks, so 5 to 10 new words a day (in Settings) is easier to keep up than a big burst. On a busy day, press Light day for reviews only; your streak stays.'],
]

/** How progress builds over weeks. */
const PROGRESS: [string, string][] = [
  ['Cards spread out', 'A new word comes back the next day, then after a few days, then weeks and months, each time you remember it. The schedule aims for you to remember about 90% of cards when they come due.'],
  ['Recognize first, then produce', 'Once you know a word by sight, a recall card shows its meaning and you type the word. Saying a word is harder than recognizing it, so it comes second.'],
  ['Grammar comes in units', 'Patterns open one at a time, in order. Each one you learn comes back later in grammar review and in the Grammar mix.'],
  ['Mistakes get fixed', 'An answer you miss in Practice comes back the next day, then after 3, 7 and 16 days. Right every time and it is fixed; another miss starts it over.'],
  ['Stories get harder', 'Today picks the next story that fits what you know, from beginner to elementary to intermediate.'],
  ['Speed gets measured', 'Once you finish a story, a timed re-read tracks how many characters a minute you read, as long as you still answer the meaning checks.'],
  ['Stats show the trend', 'Stats shows how many cards you remember, how your deck is maturing and what is due this week. Today shows your XP for the week.'],
]

function Numbered({ n }: { n: number }) {
  return <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-black text-white">{n}</span>
}

function Heading({ n, title, sub }: { n: number; title: string; sub?: string }) {
  return (
    <div className="mb-3 mt-8 first:mt-0">
      <h2 className="text-xl font-black">{n}. {title}</h2>
      {sub && <p className="mt-1 max-w-3xl text-sm font-semibold text-mute">{sub}</p>}
    </div>
  )
}

function Steps({ items }: { items: [string, string][] }) {
  return (
    <ol className="card flex flex-col divide-y divide-line p-2">
      {items.map(([t, d], i) => (
        <li key={t} className="flex gap-4 p-3">
          <Numbered n={i + 1} />
          <div>
            <div className="font-extrabold">{t}</div>
            <p className="text-sm font-semibold text-mute">{d}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Method() {
  const { pack, lang } = useApp()
  const path = pack.path ?? []
  let n = 0
  return (
    <div className="max-w-4xl">
      <PageTitle sub={`How to use LangHub each day, the order to learn ${pack.name} in, and the research behind it.`}>How it works</PageTitle>

      <Heading n={++n} title="How to use LangHub" />
      <Steps items={USE} />

      {path.length > 0 && (
        <>
          <Heading n={++n} title={`Your path in ${pack.name}`} sub="A suggested order. Stages overlap: you keep reviewing earlier ones while you start the next, and reading starts early." />
          <ol className="flex flex-col gap-3">
            {path.map((st, i) => (
              <li key={st.title} className="card flex gap-4 p-5">
                <Numbered n={i + 1} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-black">{st.title}</h3>
                  <p className="mt-1 text-sm font-semibold">{st.what}</p>
                  {st.scripts?.map((id) => {
                    const set = pack.scripts.find((x) => x.id === id)
                    if (!set) return null
                    return (
                      <div key={id} className="mt-2 flex items-center gap-3 text-xs font-extrabold text-mute">
                        <span className="w-28 shrink-0">{set.name}</span>
                        <ProgressBar value={setMastery(set, lang.chars)} className="h-2 flex-1" />
                      </div>
                    )
                  })}
                  <p className="mt-2 text-sm font-semibold text-mute"><span className="font-extrabold text-ink">Move on when:</span> {st.next}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {st.where.map(([label, route]) => (
                      <a key={route} href={'#' + route} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-extrabold text-brand-700 hover:bg-brand-100">
                        {label} →
                      </a>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      <Heading n={++n} title="How you progress" />
      <Steps items={PROGRESS} />

      <Heading n={++n} title="Why it works" sub="What the research and experienced teachers say works, and where each idea lives in LangHub." />
      <div className="grid gap-3 lg:grid-cols-2">
        {PRINCIPLES.map((p) => (
          <section key={p.title} className="card flex gap-4 p-5">
            <span className="text-3xl">{p.icon}</span>
            <div>
              <h3 className="font-black">{p.title}</h3>
              <p className="mt-1 text-sm font-semibold">{p.why}</p>
              <p className="mt-2 rounded-xl bg-brand-50 px-3 py-2 text-sm font-bold text-brand-700">In LangHub: {p.how}</p>
              <a href={p.source.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-bold text-sky-600 hover:underline">
                {p.source.label} ↗
              </a>
            </div>
          </section>
        ))}
      </div>

      <Heading n={++n} title="What we kept and left out" />
      <div className="grid gap-3 sm:grid-cols-2">
        <section className="card p-5">
          <h3 className="mb-2 font-black">Kept from gamified apps</h3>
          <ul className="flex flex-col gap-1.5 text-sm font-semibold">
            {KEPT.map((k) => <li key={k}>✓ {k}</li>)}
          </ul>
        </section>
        <section className="card p-5">
          <h3 className="mb-2 font-black">Left out on purpose</h3>
          <ul className="flex flex-col gap-1.5 text-sm font-semibold text-mute">
            {DROPPED.map((k) => <li key={k}>✗ {k}</li>)}
          </ul>
        </section>
      </div>
    </div>
  )
}
