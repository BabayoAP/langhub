import { useEffect, useRef, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { dictLookup, segmentText } from '../core/byotext'
import { coverage, coverageLabel, deckIndex, lookup, type Entry } from '../core/lookup'
import { newCard } from '../core/srs'
import { parseSentence, sentenceText, type Token } from '../core/tokens'
import type { Dictionary, Reading } from '../core/types'
import { addCloze, hasCloze } from '../core/cloze'
import { storyGrammar } from '../core/grammar'
import { meaningChecks, perMinute, recordRun, storyChars } from '../core/fluency'
import { AccentReading, AudioButton, Empty, PageTitle, ReportButton, Sentence, VoiceNotice } from '../ui/kit'
import { Focus } from '../ui/Shell'

const COVER_COLOR = { good: 'bg-brand-100 text-brand-700', ok: 'bg-amber-100 text-amber-700', hard: 'bg-rose-100 text-rose-600' }
const LEVEL_COLOR = { beginner: 'bg-brand-100 text-brand-700', elementary: 'bg-sky-100 text-sky-700', intermediate: 'bg-violet-100 text-violet-700' }

export function ReaderList() {
  const { pack, lang } = useApp()
  return (
    <div>
      <PageTitle sub="Short stories at your level. Tap any word for its reading and meaning, then save it to your deck. The % shows how many of a story's words are already in your deck: 95%+ reads comfortably.">Read</PageTitle>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {pack.readings.map((r) => {
          const done = lang.readingsDone.includes(r.id)
          const deckEmpty = !Object.keys(lang.cards).length
          const cov = coverage(pack, r.lines.map((l) => l.s), (id) => !!lang.cards[id])
          const lbl = coverageLabel(cov.ratio)
          const gram = storyGrammar(pack, r)
          const gramNew = gram.filter((g) => !lang.grammarCards?.[g.id]).length
          return (
            <a key={r.id} href={`#/read/${r.id}`} className="card flex flex-col gap-2 p-5 transition-transform hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase ${LEVEL_COLOR[r.level]}`}>{r.level}</span>
                {done && <span className="text-sm font-extrabold text-brand-600">✓ read</span>}
              </div>
              <div lang={pack.locale} className="text-lg font-black">{r.title}</div>
              <div className="flex items-center justify-between text-sm font-bold text-mute">
                <span>
                  {r.lines.length} lines
                  {gram.length > 0 && (
                    <span title={gram.map((g) => g.title).join(' · ')}>
                      {' · '}
                      {gramNew ? `${gramNew} new grammar point${gramNew > 1 ? 's' : ''}` : '✓ grammar learned'}
                    </span>
                  )}
                </span>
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
      <MyTexts />
    </div>
  )
}

function MyTexts() {
  const { pack, lang } = useApp()
  const deck = deckIndex(pack, lang)
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-black">Your texts</h2>
          <p className="text-sm font-semibold text-mute">Paste anything you want to read: an article, lyrics, a message. Every word gets a reading and a tap-to-look-up.</p>
        </div>
        {pack.dictionary && <a href="#/read/new" className="btn btn-primary shrink-0">+ Paste text</a>}
      </div>
      {!pack.dictionary ? (
        <Empty>Pasting your own texts isn't available for {pack.name} yet.</Empty>
      ) : !lang.texts.length ? (
        <Empty>No texts yet.</Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {lang.texts.map((t) => {
            const cov = coverage(pack, t.lines, (id) => !!lang.cards[id])
            const saved = new Set(t.lines.flatMap((l) => parseSentence(l).map((x) => x.lemma)).filter((w) => deck.has(w) && lang.cards[w]))
            return (
              <a key={t.id} href={`#/read/my/${t.id}`} className="card flex flex-col gap-1 p-5 transition-transform hover:-translate-y-0.5">
                <div lang={pack.locale} className="text-lg font-black">{t.title}</div>
                <div className="text-sm font-bold text-mute">
                  {t.lines.length} lines · {saved.size} of its words in your deck
                  {cov.total > 0 && ` · ${Math.round(cov.ratio * 100)}% of course words known`}
                </div>
              </a>
            )
          })}
        </div>
      )}
    </section>
  )
}

/** Loads the pack's dictionary (fetched once, then cached for offline use). */
function useDictionary(): { dict: Dictionary | null; error: string | null } {
  const { pack } = useApp()
  const [state, setState] = useState<{ dict: Dictionary | null; error: string | null }>({ dict: null, error: null })
  useEffect(() => {
    let live = true
    pack.dictionary
      ?.load()
      .then((d) => live && setState({ dict: d, error: null }))
      .catch((e: Error) => live && setState({ dict: null, error: e.message }))
    return () => {
      live = false
    }
  }, [pack])
  return state
}

const MAX_CHARS = 20000

export function TextImport() {
  const { pack, updateLang, textLocale } = useApp()
  const { dict, error } = useDictionary()
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  if (!pack.dictionary) return <Empty>Pasting your own texts isn't available for {pack.name} yet.</Empty>
  const open = () => {
    if (!dict || !text.trim()) return
    const lines = segmentText(text.slice(0, MAX_CHARS), dict, pack.dictionary!, pack.locale.split('-')[0])
    const id = Date.now().toString(36)
    const name = title.trim() || text.trim().slice(0, 16)
    updateLang((l) => ({ ...l, texts: [{ id, title: name, lines, added: new Date().toISOString() }, ...l.texts] }))
    go(`/read/my/${id}`)
  }
  return (
    <div>
      <PageTitle back="/read" sub="Paste Chinese or Japanese text. It's split into words using a dictionary and saved in this browser.">
        Paste a text
      </PageTitle>
      <div className="card flex flex-col gap-3 p-5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (optional)"
          className="rounded-2xl border-2 border-line px-4 py-2.5 font-bold outline-none focus:border-sky-300"
        />
        <textarea
          value={text}
          lang={textLocale}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          placeholder={pack.id === 'ja' ? '例：私は毎朝コーヒーを飲みます。' : '例：我每天早上喝咖啡。'}
          className="rounded-2xl border-2 border-line px-4 py-3 text-xl outline-none focus:border-sky-300"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-mute">
          <span>
            {text.length > MAX_CHARS ? `Only the first ${MAX_CHARS.toLocaleString()} characters will be kept.` : `${text.length.toLocaleString()} characters`}
          </span>
          <span>{error ? `Dictionary failed to load: ${error}` : dict ? 'Dictionary ready' : 'Loading dictionary… (first time only)'}</span>
        </div>
        <button className="btn btn-primary" disabled={!dict || !text.trim()} onClick={open}>Open in reader</button>
        <p className="text-xs font-semibold text-mute">{pack.dictionary.credit} Word splitting is automatic and can be wrong for names and rare words.</p>
      </div>
    </div>
  )
}

export function MyTextView({ id }: { id: string }) {
  const { lang } = useApp()
  const t = lang.texts.find((x) => x.id === id)
  if (!t) return <Empty>That text was deleted.</Empty>
  return <ReaderView id={id} story={{ id: t.id, title: t.title, level: 'beginner', lines: t.lines.map((s) => ({ s, en: '' })) }} mine />
}

export function ReaderView({ id, story, mine }: { id: string; story?: Reading; mine?: boolean }) {
  const { pack, lang, updateLang, gainXp, p, setProgress } = useApp()
  const { finish, steps } = useSession()
  const r = story ?? pack.readings.find((x) => x.id === id)
  const { dict } = useDictionary()
  const [sel, setSel] = useState<{ tok: Token; entry: Entry | null; line: number; at: number } | null>(null)
  const [showEn, setShowEn] = useState<Record<number, boolean>>({})
  const [listen, setListen] = useState(false)
  const [heard, setHeard] = useState<Record<number, boolean>>({})
  if (!r) return <Empty>Unknown story.</Empty>
  const done = lang.readingsDone.includes(r.id)
  const plain = (s: string) => sentenceText(s, undefined, pack.spaced)
  const lineText = r.lines.map((l) => plain(l.s)).join(pack.spaced ? ' ' : '')

  const tap = (line: number) => (tok: Token, at: number) => {
    let entry = lookup(pack, tok)
    if (!entry && mine && dict && pack.dictionary) {
      const found = dictLookup(dict, pack.dictionary, tok)
      if (found.length) entry = { id: found[0].word, word: found[0].word, reading: found[0].reading, meaning: found[0].meaning, dict: found }
    }
    setSel({ tok, entry, line, at })
  }
  const saved = sel?.entry?.id ? !!lang.cards[sel.entry.id] : false
  const save = () => {
    const e = sel?.entry
    const vid = e?.id
    if (!e || !vid || lang.cards[vid]) return
    updateLang((l) => {
      const next = { ...l, cards: { ...l.cards, [vid]: newCard() } }
      // A dictionary word becomes one of your own cards, with the sentence you found it in.
      if (e.dict && pack.dictionary && !deckIndex(pack, l).has(vid))
        next.myWords = [...l.myWords, { w: pack.dictionary.token(e.word, e.dict[0]), m: e.meaning, ex: r!.lines[sel!.line].s, pos: e.dict[0].pos?.join(',') }]
      return next
    })
    gainXp(1)
  }
  const sentenceSaved = sel ? hasCloze(lang, r.lines[sel.line].s, sel.at) : false
  const saveSentence = () => {
    if (!sel) return
    const line = r.lines[sel.line]
    const hint = sel.entry?.meaning ?? ''
    updateLang((l) => addCloze(l, line.s, line.en, sel.at, hint))
    gainXp(1)
  }
  const remove = () => {
    if (!confirm('Delete this text? Words you saved from it stay in your deck.')) return
    updateLang((l) => ({ ...l, texts: l.texts.filter((t) => t.id !== id) }))
    go('/read')
  }
  const complete = () => {
    if (mine) return go('/read')
    if (!done) {
      updateLang((l) => ({ ...l, readingsDone: [...l.readingsDone, r.id] }))
      gainXp(10)
    }
    finish('/read')
  }

  return (
    <div className="max-w-4xl pb-48">
      <PageTitle back="/read">
        <span lang={pack.locale}>{r.title}</span>
      </PageTitle>
      <VoiceNotice />
      <StoryGrammar r={r} />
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
                  className="mt-1 w-full rounded-2xl border-2 border-dashed border-line px-4 py-3 text-left font-extrabold text-mute hover:bg-surface"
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
              {!mine && <ReportButton text={l.s} where={`Story: ${r.title}`} />}
              {l.en && <button
                onClick={() => setShowEn((s) => ({ ...s, [k]: !s[k] }))}
                className="h-8 rounded-xl border-2 border-line px-2 text-xs font-extrabold text-mute hover:bg-surface"
                aria-label="Show translation"
              >
                EN
              </button>}
            </div>
          </div>
        ))}
      </div>
      {done && !mine && (
        <a href={`#/read/${r.id}/timed`} className="choice mt-5 flex w-full items-center justify-between py-3">
          <span>⏱️ Timed re-read: read it again a little faster</span>
          {lang.fluency[r.id]?.length ? <span className="text-sm text-mute">last {lang.fluency[r.id].at(-1)} chars/min</span> : null}
        </a>
      )}
      <button className="btn btn-primary mt-5 w-full" onClick={complete}>
        {mine ? 'Back to texts' : done ? (steps ? 'Continue' : 'Back to stories') : 'Finish story (+10 XP)'}
      </button>
      {mine && (
        <div className="mt-3 flex items-center justify-between text-xs font-semibold text-mute">
          <span>{pack.dictionary?.credit}{!dict && ' Loading dictionary for look-ups…'}</span>
          <button className="font-extrabold text-rose-500 hover:underline" onClick={remove}>Delete text</button>
        </div>
      )}

      {sel && (
        <div className="pop fixed inset-x-0 bottom-16 z-20 mx-auto max-w-3xl px-4 md:bottom-4 md:pl-64">
          <div className="card flex items-center gap-4 p-4 shadow-xl">
            <AudioButton text={sel.tok.text} />
            <div className="flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span lang={pack.locale} className="whitespace-nowrap text-2xl font-bold">{sel.entry?.word ?? sel.tok.text}</span>
                <AccentReading text={sel.entry?.word ?? sel.tok.text} reading={sel.entry?.reading ?? sel.tok.reading} label={false} className="font-extrabold text-brand-700" />
                {pack.romanize && sel.entry && <span className="text-sm font-bold text-mute">{pack.romanize(sel.entry.reading)}</span>}
              </div>
              <div className="font-semibold text-mute">{sel.entry?.meaning ?? (mine && !dict ? 'Loading dictionary…' : 'Not in the dictionary')}</div>
              {sel.entry?.dict && sel.entry.dict.length > 1 && (
                <div className="mt-1 text-xs font-semibold text-mute">
                  Also: {sel.entry.dict.slice(1, 3).map((d) => `${d.reading}: ${d.meaning}`).join(' · ')}
                </div>
              )}
              {sel.entry && sel.entry.word !== sel.tok.text && (
                <div className="text-xs font-bold text-mute">
                  Here: <span lang={pack.locale}>{sel.tok.text}</span>
                </div>
              )}
            </div>
            {parseSentence(r.lines[sel.line].s).filter((x) => !x.punct).length >= 2 &&
              (sentenceSaved ? (
                <span className="text-sm font-extrabold text-brand-600">✓ Sentence saved</span>
              ) : (
                <button className="btn btn-ghost px-3 py-2 text-sm" onClick={saveSentence} title="Make a card with this word blanked out">+ Sentence</button>
              ))}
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

/** The grammar points a story features, each linking to its lesson; learned ones are ticked. */
function StoryGrammar({ r }: { r: Reading }) {
  const { pack, lang } = useApp()
  const points = storyGrammar(pack, r)
  if (!points.length) return null
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
      <span className="font-extrabold uppercase text-mute">Grammar in this story</span>
      {points.map((g) => {
        const learned = !!lang.grammarCards?.[g.id]
        return (
          <a
            key={g.id} href={`#/grammar/${g.id}`} lang={pack.locale}
            title={learned ? 'Learned' : 'Not learned yet: open the lesson'}
            className={`rounded-xl px-2.5 py-1 font-bold ${learned ? 'bg-brand-100 text-brand-700' : 'bg-gray-100 hover:bg-gray-200'}`}
          >
            {learned ? '✓ ' : ''}{g.title}
          </a>
        )
      })}
    </div>
  )
}

/** Timed re-read (fluency): read a known story against the clock, then 3 meaning checks. */
export function TimedRead({ id }: { id: string }) {
  const { pack, lang, updateLang, gainXp } = useApp()
  const r = pack.readings.find((x) => x.id === id)
  const [stage, setStage] = useState<'ready' | 'reading' | 'check' | 'done'>('ready')
  const [checks, setChecks] = useState(() => (r ? meaningChecks(r) : []))
  const [k, setK] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [cpm, setCpm] = useState(0)
  const started = useRef(0)
  if (!r) return <Empty>Unknown story.</Empty>
  const runs = lang.fluency[r.id] ?? []
  const close = () => go(`/read/${r.id}`)
  const start = () => {
    started.current = Date.now()
    setStage('reading')
  }
  const stop = () => {
    setCpm(perMinute(storyChars(r), Date.now() - started.current))
    setStage(checks.length ? 'check' : 'done')
  }
  const answer = (o: string) => {
    if (picked) return
    setPicked(o)
    if (o === checks[k].answer) setScore((n) => n + 1)
  }
  const next = () => {
    setPicked(null)
    if (k + 1 < checks.length) return setK(k + 1)
    // A run counts only with 2 of 3 understood: speed without meaning isn't fluency.
    if (score >= Math.ceil((checks.length * 2) / 3)) updateLang((l) => recordRun(l, r.id, cpm))
    gainXp(5)
    setStage('done')
  }
  const again = () => {
    setChecks(meaningChecks(r))
    setK(0)
    setScore(0)
    setPicked(null)
    setStage('ready')
  }

  if (stage === 'ready')
    return (
      <Focus progress={0} onClose={close}>
        <div className="flex flex-col items-center gap-4 pt-8 text-center">
          <div className="text-6xl">⏱️</div>
          <h1 lang={pack.locale} className="text-3xl font-black">{r.title}</h1>
          <p className="max-w-md font-semibold text-mute">
            Read the whole story for meaning at a comfortable pace, a little faster than last time, then tap Done. Three quick questions check that you understood.
          </p>
          {runs.length > 0 && (
            <p className="font-bold text-mute">Last {runs.at(-1)} chars/min · best {Math.max(...runs)} · first {runs[0]}</p>
          )}
          <button className="btn btn-primary mt-4 min-w-48" onClick={start}>Start reading</button>
        </div>
      </Focus>
    )

  if (stage === 'reading')
    return (
      <Focus progress={0.3} onClose={close}>
        <div className="card mt-4 flex flex-col gap-3 p-5">
          {r.lines.map((l, i) => (
            <div key={i} className="flex gap-3 text-2xl">
              {l.who && <span className="w-6 shrink-0 text-center font-black text-sky-500">{l.who}</span>}
              <Sentence s={l.s} />
            </div>
          ))}
        </div>
        <div className="fixed inset-x-0 bottom-0 border-t-2 border-line bg-surface">
          <div className="mx-auto max-w-3xl px-4 py-4">
            <button className="btn btn-primary w-full" onClick={stop}>Done reading</button>
          </div>
        </div>
      </Focus>
    )

  if (stage === 'check') {
    const c = checks[k]
    return (
      <Focus progress={0.6 + (0.4 * k) / checks.length} onClose={close}>
        <div className="mt-6 flex flex-col items-center gap-5 text-center">
          <div className="text-xs font-extrabold uppercase tracking-wide text-sky-600">What does this line mean? {k + 1}/{checks.length}</div>
          <div className="text-2xl"><Sentence s={r.lines[c.line].s} /></div>
          <div className="flex w-full max-w-md flex-col gap-2">
            {c.options.map((o) => (
              <button
                key={o} onClick={() => answer(o)}
                className={`choice text-left ${picked && o === c.answer ? 'border-brand-400 bg-brand-50' : picked === o ? 'border-rose-300 bg-rose-50' : ''}`}
              >
                {o}
              </button>
            ))}
          </div>
          {picked && <button className="btn btn-primary min-w-48" onClick={next}>Continue</button>}
        </div>
      </Focus>
    )
  }

  const counted = !checks.length || score >= Math.ceil((checks.length * 2) / 3)
  const prev = counted ? runs.at(-2) : runs.at(-1)
  return (
    <Focus progress={1} onClose={close}>
      <div className="pop flex flex-col items-center gap-3 pt-8 text-center">
        <div className="text-7xl">{counted ? '🏃' : '🐢'}</div>
        <h1 className="text-3xl font-black">{cpm} characters a minute</h1>
        {checks.length > 0 && <p className="font-bold text-mute">{score}/{checks.length} understood · +5 XP</p>}
        <p className="max-w-md font-semibold text-mute">
          {!counted
            ? "This run isn't saved: slow down a little, since speed only counts when you follow the meaning."
            : prev
              ? cpm > prev ? `${cpm - prev} faster than last time.` : 'About your usual pace. Re-reading the same story a few times is how speed builds.'
              : 'Your first timed run of this story. Read it again another day and watch the number climb.'}
        </p>
        <div className="mt-6 flex gap-3">
          <button className="btn btn-sky min-w-36" onClick={again}>Read again</button>
          <button className="btn btn-primary min-w-36" onClick={close}>Back to story</button>
        </div>
      </div>
    </Focus>
  )
}
