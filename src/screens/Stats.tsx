import { useApp } from '../app/store'
import { allCards } from '../core/cloze'
import { forecast, maturity, recentReviews, retention } from '../core/stats'
import { PageTitle } from '../ui/kit'

function Bars({ values, labels }: { values: number[]; labels: string[] }) {
  const max = Math.max(1, ...values)
  return (
    <div className="flex h-32 items-end gap-1.5" role="img" aria-label={labels.map((l, i) => `${l}: ${values[i]}`).join(', ')}>
      {values.map((v, i) => (
        <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
          <div className="text-xs font-bold text-mute">{v || ''}</div>
          <div className="w-full rounded-t bg-emerald-500" style={{ height: `${Math.max(v ? 4 : 1, (v / max) * 88)}px`, opacity: v ? 1 : 0.25 }} />
          <div className="text-[10px] font-bold text-mute">{labels[i]}</div>
        </div>
      ))}
    </div>
  )
}

const WEEKDAY = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export function Stats() {
  const { lang } = useApp()
  const now = new Date()
  const fc = forecast(allCards(lang), now, 7)
  const ret = retention(lang, now, 30)
  const mat = maturity(allCards(lang))
  const recent = recentReviews(lang, now, 14)
  const total = Object.keys(allCards(lang)).length
  const dayLabel = (offset: number) => (offset === 0 ? 'Today' : WEEKDAY[new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset).getDay()])

  return (
    <div className="flex flex-col gap-5">
      <PageTitle sub="Your flashcards in numbers">Stats</PageTitle>
      {total === 0 ? (
        <div className="card p-6 text-center font-bold text-mute">No cards yet. Learn some words and your stats show up here.</div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="card p-4">
              <div className="text-xs font-extrabold uppercase tracking-widest text-mute">Retention · 30 days</div>
              <div className="text-3xl font-black">{ret.pct === null ? '–' : `${ret.pct}%`}</div>
              <div className="text-sm font-semibold text-mute">{ret.reviews} reviews, remembered ÷ total</div>
            </div>
            <div className="card p-4">
              <div className="text-xs font-extrabold uppercase tracking-widest text-mute">Cards in deck</div>
              <div className="text-3xl font-black">{total}</div>
              <div className="text-sm font-semibold text-mute">{mat.mature} mature · {mat.young} young · {mat.learning} learning · {mat.fresh} new</div>
            </div>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
          <section className="card p-4">
            <h2 className="mb-3 font-black">Due in the next 7 days</h2>
            <Bars values={fc} labels={fc.map((_, i) => dayLabel(i))} />
            <p className="mt-2 text-xs font-semibold text-mute">Today includes anything overdue. Daily cap: reviews beyond it wait a day.</p>
          </section>
          <section className="card p-4">
            <h2 className="mb-3 font-black">Reviews, last 14 days</h2>
            <Bars values={recent.map((r) => r.n)} labels={recent.map((r) => r.day.slice(8))} />
          </section>
          </div>
        </>
      )}
    </div>
  )
}
