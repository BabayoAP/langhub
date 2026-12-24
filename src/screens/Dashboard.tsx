import { useApp } from '../app/store'
import { useSession } from '../app/session'
import { buildToday, newWordsLeft } from '../app/today'
import { setMastery } from '../core/exercises'
import { byUnit, dueGrammar, learnedGrammar } from '../core/grammar'
import { dayKey, visibleStreak } from '../core/progress'
import { dueSlips, waitingSlips } from '../core/slips'
import { isLightDay, reviewQueue } from '../core/load'
import { ProgressBar, Ring, VoiceNotice } from '../ui/kit'

function lastDays(n: number): string[] {
  const out: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    out.push(dayKey(d))
  }
  return out
}

const CHEERS = ['Small steps, every day.', 'Consistency beats intensity.', 'A few minutes counts.', 'Your future self says thanks.']

export function Dashboard() {
  const { p, pack, lang, todayXp, setProgress } = useApp()
  const { start } = useSession()
  const goal = p.settings.dailyGoal
  const { queue, deferred } = reviewQueue(lang, p.settings)
  const due = queue.length
  const light = isLightDay(p.settings)
  const toggleLight = () => setProgress((q) => ({ ...q, settings: { ...q.settings, lightDay: light ? null : dayKey() } }))
  const newLeft = newWordsLeft(pack, lang, p.settings)
  const steps = buildToday(pack, lang, p.settings)
  const streak = visibleStreak(p.streak, dayKey())
  const week = lastDays(7)
  const maxXp = Math.max(goal, ...week.map((d) => p.xpByDay[d] ?? 0))
  const cards = Object.keys(lang.cards).length
  const grammarDone = learnedGrammar(pack, lang).length
  const grammarDue = dueGrammar(pack, lang).length
  const units = byUnit(pack)
  const unit = units.find((u) => u.points.some((g) => !lang.grammarCards[g.id])) ?? units[units.length - 1]
  const mistakes = waitingSlips(pack, lang).length
  const mistakesDue = dueSlips(pack, lang).length
  const cheer = CHEERS[new Date().getDate() % CHEERS.length]

  return (
    <div className="flex flex-col gap-5">
      <VoiceNotice />
      <section className="card flex flex-col items-center gap-6 p-6 sm:flex-row">
        <Ring value={todayXp / goal} size={140} stroke={14}>
          <div className="text-3xl font-black">{todayXp}</div>
          <div className="text-xs font-extrabold uppercase text-mute">/ {goal} XP</div>
        </Ring>
        <div className="flex-1 text-center sm:text-left">
          <div className="text-sm font-extrabold uppercase tracking-wide text-brand-600">
            {pack.name} <span lang={pack.locale}>{pack.native}</span>
          </div>
          <h1 className="mt-1 text-2xl font-black">
            {todayXp >= goal ? 'Goal done. Anything more is a bonus!' : todayXp ? 'Keep it going!' : 'Ready for today?'}
          </h1>
          <p className="font-semibold text-mute">
            {streak ? `🔥 ${streak}-day streak` : 'Start a streak today'} · {cheer}
          </p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
            {steps.map((s) => (
              <li key={s.route} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-extrabold text-mute">{s.label}</li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button className="btn btn-primary w-full sm:w-auto" onClick={() => start(steps)} disabled={!steps.length}>
              ▶ Start today
            </button>
            <button
              className={`btn w-full sm:w-auto ${light ? 'btn-sky' : 'btn-ghost'}`} onClick={toggleLight} aria-pressed={light}
              title="Reviews only, no new words or patterns. Keeps the streak alive on a busy day."
            >
              {light ? '☁️ Light day on' : '☁️ Light day'}
            </button>
          </div>
          {deferred > 0 && (
            <p className="mt-2 text-sm font-semibold text-mute">
              {deferred} more cards are due but wait for tomorrow (daily cap {p.settings.reviewCap}).
            </p>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile href="#/review" icon="🧠" value={due} label="due now" accent={due ? 'text-rose-500' : ''} />
        <Tile href="#/learn" icon="🌱" value={newLeft} label="new today" />
        <Tile href="#/words" icon="🗂️" value={cards} label="words in deck" />
        <Tile href="#/grammar" icon="🧩" value={grammarDue ? grammarDue : `${grammarDone}/${pack.grammar.length}`} label={grammarDue ? 'patterns due' : 'patterns'} accent={grammarDue ? 'text-rose-500' : ''} />
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          {unit && (
            <a href="#/grammar" className="card block p-5 transition-transform hover:-translate-y-0.5">
              <div className="text-xs font-extrabold uppercase tracking-wide text-brand-600">Grammar · Unit {unit.n}</div>
              <div className="text-lg font-black">{unit.title}</div>
              <p className="text-sm font-semibold text-mute">{unit.goal}</p>
              <div className="mt-3 flex gap-1.5">
                {unit.points.map((g) => (
                  <span key={g.id} title={g.title} className={`h-3 flex-1 rounded-full ${lang.grammarCards[g.id] ? 'bg-brand-500' : 'bg-gray-200'}`} />
                ))}
              </div>
            </a>
          )}

          <section className="grid gap-3 sm:grid-cols-2">
            <Module href="#/read" icon="📖" title="Read" text={`${lang.readingsDone.length}/${pack.readings.length} stories read. Tap any word to look it up and save it.`} />
            <Module href="#/listen" icon="🎧" title="Listening" text="Hear a sentence, then arrange or type it. Text and translation appear only after you check." />
            {mistakes > 0 && (
              <Module href="#/mistakes" icon="🩹" title="Mistakes" text={`${mistakesDue ? `${mistakesDue} to fix today` : 'None due today'}, ${mistakes} waiting. Practice answers you missed come back until they stick.`} />
            )}
            {pack.tones && <Module href="#/tones" icon="🎵" title="Tone trainer" text="Hear it, pick the tone. Singles and pairs." />}
            {pack.sounds && <Module href="#/sounds" icon="🔤" title={pack.sounds.title} text={pack.sounds.description} />}
            <Module href="#/method" icon="💡" title="How it works" text="How to use LangHub, the order to learn in, and the research behind it." />
          </section>
        </div>
        <div className="flex flex-col gap-5">
          <section className="card p-5">
            <h2 className="mb-3 font-black">Scripts</h2>
            <div className="flex flex-col gap-3">
              {pack.scripts.map((s) => {
                const m = setMastery(s, lang.chars)
                const seen = s.items.filter((c) => lang.chars[c.id]).length
                return (
                  <a key={s.id} href={`#/script/${s.id}`} className="flex items-center gap-4 rounded-2xl p-2 hover:bg-gray-50">
                    <span lang={pack.locale} className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl font-black text-brand-600">
                      {s.badge}
                    </span>
                    <div className="flex-1">
                      <div className="flex justify-between font-extrabold">
                        <span>{s.name}</span>
                        <span className="text-sm text-mute">{seen}/{s.items.length}</span>
                      </div>
                      <ProgressBar value={m} className="mt-1 h-3" />
                    </div>
                  </a>
                )
              })}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-black">This week</h2>
            <div className="flex h-28 items-end justify-between gap-2">
              {week.map((d) => {
                const xp = p.xpByDay[d] ?? 0
                const label = new Date(d + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'narrow' })
                return (
                  <div key={d} className="flex flex-1 flex-col items-center gap-1">
                    <div className="text-[10px] font-extrabold text-mute">{xp || ''}</div>
                    <div
                      className={`w-full rounded-lg ${xp >= goal ? 'bg-brand-500' : xp ? 'bg-brand-200' : 'bg-gray-100'}`}
                      style={{ height: `${Math.max(6, (xp / maxXp) * 80)}px` }}
                    />
                    <div className={`text-xs font-extrabold ${d === dayKey() ? 'text-ink' : 'text-mute'}`}>{label}</div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function Tile({ href, icon, value, label, accent = '' }: { href: string; icon: string; value: number | string; label: string; accent?: string }) {
  return (
    <a href={href} className="card flex flex-col items-center p-4 transition-transform hover:-translate-y-0.5">
      <span className="text-2xl">{icon}</span>
      <span className={`text-2xl font-black ${accent}`}>{value}</span>
      <span className="text-xs font-extrabold uppercase text-mute">{label}</span>
    </a>
  )
}

function Module({ href, icon, title, text }: { href: string; icon: string; title: string; text: string }) {
  return (
    <a href={href} className="card flex gap-4 p-5 transition-transform hover:-translate-y-0.5">
      <span className="text-3xl">{icon}</span>
      <div>
        <div className="font-black">{title}</div>
        <div className="text-sm font-semibold text-mute">{text}</div>
      </div>
    </a>
  )
}
