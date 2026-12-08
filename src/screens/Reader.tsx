import { useState } from 'react'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { coverage, coverageLabel, lookup, type Entry } from '../core/lookup'
import { newCard } from '../core/srs'
import { parseSentence, type Token } from '../core/tokens'
import { AudioButton, Empty, PageTitle, Sentence, VoiceNotice } from '../ui/kit'

const COVER_COLOR = { good: 'bg-brand-100 text-brand-700', ok: 'bg-amber-100 text-amber-700', hard: 'bg-rose-100 text-rose-600' }
const LEVEL_COLOR = { beginner: 'bg-brand-100 text-brand-700', elementary: 'bg-sky-100 text-sky-700', intermediate: 'bg-violet-100 text-violet-700' }

export function ReaderList() {
  const { pack, lang } = useApp()
  return (
    <div>
      <PageTitle sub="Short stories at your level. Tap any word for its reading and meaning, then save it to your deck. The % shows how many of a story's words are already in your deck: 95%+ reads comfortably.">Read</PageTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        {pack.readings.map((r) => {
          const done = lang.readingsDone.includes(r.id)
          const deckEmpty = !Object.keys(lang.cards).length
          const cov = coverage(pack, r.lines.map((l) => l.s), (id) => !!lang.cards[id])
          const lbl = coverageLabel(cov.ratio)
          return (
            <a key={r.id} href={`#/read/${r.id}`} className="card flex flex-col gap-2 p-5 transition-transform hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase ${LEVEL_COLOR[r.level]}`}>{r.level}</span>
                {done && <span className="text-sm font-extrabold text-brand-600">✓ read</span>}
              </div>
              <div lang={pack.locale} className="text-lg font-black">{r.title}</div>
              <div className="flex items-center justify-between text-sm font-bold text-mute">
                <span>{r.lines.length} lines</span>
                {deckEmpty ? (
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-extrabold">{cov.total} words</span>
                ) : (
                  <span
                    title={`${cov.known} of ${cov.total} words are in your deck`}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${COVER_COLOR[lbl.tone]}`}
                  >
                    {Math.round(cov.ratio * 100)}% known · {lbl.label}
                  </span>
                )}
              </div>
            </a>
          )
        })}
      </div>
    </div>
  )
}

export function ReaderView({ id }: { id: string }) {
  const { pack, lang, updateLang, gainXp, p, setProgress } = useApp()
  const { finish, steps } = useSession()
  const r = pack.readings.find((x) => x.id === id)
  const [sel, setSel] = useState<{ tok: Token; entry: Entry | null; line: number } | null>(null)
  const [showEn, setShowEn] = useState<Record<number, boolean>>({})
  const [listen, setListen] = useState(false)
  const [heard, setHeard] = useState<Record<number, boolean>>({})
  if (!r) return <Empty>Unknown story.</Empty>
  const done = lang.readingsDone.includes(r.id)
  const plain = (s: string) => parseSentence(s).map((t) => t.text).join('')
  const lineText = r.lines.map((l) => plain(l.s)).join('')

  const tap = (line: number) => (tok: Token) => setSel({ tok, entry: lookup(pack, tok), line })
  const saved = sel?.entry?.id ? !!lang.cards[sel.entry.id] : false
  const save = () => {
    const vid = sel?.entry?.id
    if (!vid || lang.cards[vid]) return
    updateLang((l) => ({ ...l, cards: { ...l.cards, [vid]: newCard() } }))
    gainXp(1)
  }
  const complete = () => {
    if (!done) {
      updateLang((l) => ({ ...l, readingsDone: [...l.readingsDone, r.id] }))
      gainXp(10)
    }
    finish('/read')
  }

  return (
    <div className="pb-48">
      <PageTitle back="/read">
        <span lang={pack.locale}>{r.title}</span>
      </PageTitle>
      <VoiceNotice />
      <div className="my-4 flex flex-wrap items-center gap-2">
        <AudioButton text={lineText} label="Read the whole story aloud" />
        <span className="font-bold text-mute">Listen to the whole story</span>
        <button
          onClick={() => (setListen((x) => !x), setHeard({}))} aria-pressed={listen}
          className={`choice px-3 py-1.5 text-sm ${listen ? 'sel' : ''}`}
          title="Hide the text: play each line, try to understand it, then reveal it"
        >
          🎧 Listening mode
        </button>
        <label className="ml-auto flex cursor-pointer items-center gap-2 font-extrabold text-mute">
          <input
            type="checkbox"
            className="h-5 w-5 accent-emerald-500"
            checked={p.settings.showReadings}
            onChange={(e) => setProgress((q) => ({ ...q, settings: { ...q.settings, showReadings: e.target.checked } }))}
          />
          {pack.readingLabel}
        </label>
      </div>
      <div className="card flex flex-col gap-1 p-5">
        {r.lines.map((l, k) => (
          <div key={k} className="group flex items-start gap-3 rounded-2xl p-2 hover:bg-gray-50">
            {l.who && <span className="mt-3 w-6 shrink-0 text-center font-black text-sky-500">{l.who}</span>}
            <div className="flex-1">
              {listen && !heard[k] ? (
                <button
                  onClick={() => setHeard((h) => ({ ...h, [k]: true }))}
                  className="mt-1 w-full rounded-2xl border-2 border-dashed border-line px-4 py-3 text-left font-extrabold text-mute hover:bg-white"
                >
                  Line {k + 1}: play it, then tap to reveal
                </button>
              ) : (
                <div className="text-2xl">
                  <Sentence s={l.s} onTap={tap(k)} active={sel?.line === k ? sel.tok.raw : undefined} />
                </div>
              )}
              {showEn[k] && (!listen || heard[k]) && <div className="pop font-semibold text-mute">{l.en}</div>}
            </div>
            <div className="mt-2 flex shrink-0 gap-1">
              <AudioButton size="sm" text={plain(l.s)} />
              <button
                onClick={() => setShowEn((s) => ({ ...s, [k]: !s[k] }))}
                className="h-8 rounded-xl border-2 border-line px-2 text-xs font-extrabold text-mute hover:bg-white"
                aria-label="Show translation"
              >
                EN
              </button>
            </div>
          </div>
        ))}
      </div>
      <button className="btn btn-primary mt-5 w-full" onClick={complete}>
        {done ? (steps ? 'Continue' : 'Back to stories') : 'Finish story (+10 XP)'}
      </button>

      {sel && (
        <div className="pop fixed inset-x-0 bottom-16 z-20 mx-auto max-w-3xl px-4 md:bottom-4 md:pl-64">
          <div className="card flex items-center gap-4 p-4 shadow-xl">
            <AudioButton text={sel.tok.text} />
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <span lang={pack.locale} className="text-2xl font-bold">{sel.entry?.word ?? sel.tok.text}</span>
                <span className="font-extrabold text-brand-700">{sel.entry?.reading ?? sel.tok.reading}</span>
                {pack.romanize && sel.entry && <span className="text-sm font-bold text-mute">{pack.romanize(sel.entry.reading)}</span>}
              </div>
              <div className="font-semibold text-mute">{sel.entry?.meaning ?? 'No entry yet'}</div>
              {sel.entry && sel.entry.word !== sel.tok.text && (
                <div className="text-xs font-bold text-mute">
                  Here: <span lang={pack.locale}>{sel.tok.text}</span>
                </div>
              )}
            </div>
            {sel.entry?.id &&
              (saved ? (
                <span className="text-sm font-extrabold text-brand-600">✓ In deck</span>
              ) : (
                <button className="btn btn-primary px-3 py-2 text-sm" onClick={save}>+ Save</button>
              ))}
            <button onClick={() => setSel(null)} className="text-xl font-black text-gray-400" aria-label="Close">✕</button>
          </div>
        </div>
      )}
    </div>
  )
}
