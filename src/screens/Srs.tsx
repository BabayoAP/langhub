import { useEffect, useMemo, useState } from 'react'
import { go } from '../app/router'
import { useSession } from '../app/session'
import { useApp } from '../app/store'
import { newWordsLeft } from '../app/today'
import { deckIndex, vocabId } from '../core/lookup'
import { dayKey, type ClozeCard } from '../core/progress'
import { logReview } from '../core/stats'
import { CLOZE_PREFIX } from '../core/cloze'
import { checkRecall, maybeAddRecall, RECALL_PREFIX } from '../core/recall'
import { exampleFor } from '../core/examples'
import { checkTyped } from '../core/grammar'
import { countReview, isLeech, LEECH_LAPSES, reviewQueue } from '../core/load'
import { GRADES, formatInterval, newCard, previewIntervals, review } from '../core/srs'
import { parseSentence, parseToken, sentenceText } from '../core/tokens'
import type { VocabItem } from '../core/types'
import { AccentReading, AudioButton, Empty, PageTitle, ReportButton, Sentence, VoiceNotice, Word } from '../ui/kit'
import { Focus, Shell } from '../ui/Shell'

/** Card face shared by review and learn. `turn` is how often the card was reviewed: the example sentence changes with it (F27). */
function CardBack({ v, turn = 0 }: { v: VocabItem; turn?: number }) {
  const { pack, lang } = useApp()
  const t = parseToken(v.w)
  const ex = exampleFor(pack, v, (id) => !!lang.cards[id], turn)
  return (
    <div className="pop flex flex-col items-center gap-3 text-center">
      <AccentReading text={t.text} reading={t.reading} className="text-2xl font-black text-brand-700" />
      {pack.romanize && t.reading !== t.text && <div className="-mt-2 text-sm font-bold text-mute">{pack.romanize(t.reading)}</div>}
      <div className="text-xl font-bold">{v.m}</div>
      <ReportButton text={v.w} where="Word card" />
      {ex && (
        <div className="mt-2 w-full rounded-2xl bg-gray-50 p-4">
          <div className="flex items-center justify-center gap-2 text-xl">
            <Sentence s={ex.s} mark={ex.at} />
            <AudioButton size="sm" text={parseSentenceText(ex.s, pack.spaced)} />
          </div>
          {ex.en && <div className="font-semibold text-mute">{ex.en}</div>}
          <ReportButton text={ex.s} where={`Example: ${t.text}`} />
        </div>
      )}
    </div>
  )
}

function ClozeFace({ c, flipped, typed, setTyped, reveal }: { c: ClozeCard; flipped: boolean; typed: string; setTyped: (s: string) => void; reveal: () => void }) {
  const { pack, textLocale } = useApp()
  const toks = parseSentence(c.s)
  const target = toks[c.at]
  const ok = flipped && typed.trim() !== '' && checkTyped(pack, target, typed)
  return (
    <div className="flex w-full flex-col items-center gap-4 text-center">
      <div className="text-3xl leading-[2.4]">
        {toks.map((t, i) => [
          pack.spaced && i && !t.punct ? ' ' : null,
          i === c.at && !flipped ? (
            <span key={i} className="mx-1 inline-block min-w-16 border-b-4 border-sky-400 align-bottom">&nbsp;</span>
          ) : (
            <span key={i} className={i === c.at ? 'rounded-lg bg-brand-100 px-1' : ''}><Word t={t} readings={flipped} /></span>
          ),
        ])}
      </div>
      {c.en && <div className="font-semibold text-mute">{c.en}</div>}
      {!flipped && c.hint && <div className="rounded-full bg-gray-100 px-3 py-1 text-sm font-bold text-mute">Hint: {c.hint}</div>}
      {!flipped ? (
        <input
          value={typed} lang={textLocale} autoFocus onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), reveal())}
          placeholder="Type the word (optional), Enter"
          className="w-full max-w-sm rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-center font-bold outline-none focus:border-sky-300"
        />
      ) : (
        <div className="pop flex flex-col items-center gap-1">
          {typed.trim() !== '' && <div className={`font-extrabold ${ok ? 'text-brand-600' : 'text-rose-500'}`}>{ok ? '✓ Correct' : `✗ You typed ${typed}`}</div>}
          <div className="text-xl font-black text-brand-700">{target.reading}</div>
          <AudioButton size="sm" text={parseSentenceText(c.s, pack.spaced)} />
        </div>
      )}
    </div>
  )
}

/** Recall card (F8): the meaning is shown, the learner types the word. */
function RecallFace({ v, turn, flipped, typed, setTyped, reveal }: { v: VocabItem; turn: number; flipped: boolean; typed: string; setTyped: (s: string) => void; reveal: () => void }) {
  const { pack, textLocale } = useApp()
  const t = parseToken(v.w)
  const res = flipped ? checkRecall(pack, t, typed) : 'none'
  const preview = pack.typing?.preview?.(typed)
  if (flipped)
    return (
      <div className="flex w-full flex-col items-center gap-3 text-center">
        {res !== 'none' && (
          <div className={`font-extrabold ${res === 'right' ? 'text-brand-600' : res === 'tones' ? 'text-amber-600' : 'text-rose-500'}`}>
            {res === 'right' ? '✓ Correct' : res === 'tones' ? `Right word, but the tones are off (you typed ${typed})` : `✗ You typed ${typed}`}
          </div>
        )}
        <Word t={v.w} readings={false} className="text-5xl font-bold" />
        <CardBack v={v} turn={turn} />
      </div>
    )
  return (
    <div className="flex w-full flex-col items-center gap-4 text-center">
      <div className="text-xs font-extrabold uppercase tracking-wide text-sky-600">Say it in {pack.name}</div>
      <div className="text-3xl font-black">{v.m}</div>
      <input
        value={typed} lang={textLocale} autoFocus onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), reveal())}
        placeholder="Type the word, then Enter"
        className="w-full max-w-sm rounded-2xl border-2 border-line bg-surface px-4 py-2.5 text-center font-bold outline-none focus:border-sky-300"
      />
      {preview && preview !== typed && <div className="-mt-2 text-xl font-bold text-mute">{preview}</div>}
      {pack.typing && <div className="max-w-sm text-sm font-semibold text-mute">{pack.typing.hint}</div>}
    </div>
  )
}

const parseSentenceText = (s: string, spaced?: boolean) => sentenceText(s, undefined, spaced)

export function Review() {
  const { p, lang, pack, updateLang, gainXp, say } = useApp()
  const { finish, stop, steps } = useSession()
  const [{ queue, deferred }] = useState(() => reviewQueue(lang, p.settings))
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [again, setAgain] = useState<string[]>([])
  const idx = deckIndex(pack, lang)
  const all = useMemo(() => [...queue, ...again], [queue, again])
  const id = all[i]
  const clozeCard = id?.startsWith(CLOZE_PREFIX) ? lang.cloze[id.slice(CLOZE_PREFIX.length)] : undefined
  const recallId = id?.startsWith(RECALL_PREFIX) ? id.slice(RECALL_PREFIX.length) : undefined
  const v = recallId ? idx.get(recallId) : id && !clozeCard ? idx.get(id) : undefined
  const card = clozeCard ? clozeCard.card : recallId ? lang.recall[recallId] : id ? lang.cards[id] : undefined
  const [typed, setTyped] = useState('')

  useEffect(() => {
    if (flipped && v) say(parseToken(v.w).text)
    if (flipped && clozeCard) say(parseSentenceText(clozeCard.s, pack.spaced))
  }, [flipped]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!v && !clozeCard) return
      if ((clozeCard || recallId) && !flipped && (e.target as HTMLElement)?.tagName === 'INPUT') return
      if (!flipped && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault()
        setFlipped(true)
      } else if (flipped) {
        const g = GRADES.find((x) => x.key === e.key)
        if (g) grade(g.grade)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!queue.length)
    return (
      <Shell route={['review']}>
        <PageTitle sub="Spaced repetition (FSRS): cards come back right before you'd forget them.">Review</PageTitle>
        <Empty>
          <div className="text-5xl">🌤️</div>
          <div className="mt-2 text-xl text-ink">{deferred ? "You've hit today's review cap." : 'Nothing due right now.'}</div>
          <div className="mt-1">
            {deferred ? `${deferred} due cards wait until tomorrow (raise the cap in Settings).` : 'Add new words, or save words while reading.'}
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <a className="btn btn-primary" href="#/learn">Learn new words</a>
            {steps && <button className="btn btn-ghost" onClick={() => finish('/')}>Next step</button>}
          </div>
        </Empty>
      </Shell>
    )

  const total = all.length
  if ((!v && !clozeCard) || !card) {
    return (
      <Focus progress={1} onClose={() => (stop(), go('/'))}>
        <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
          <div className="text-7xl">🧠</div>
          <h1 className="text-3xl font-black">Reviews done!</h1>
          <p className="font-bold text-mute">{queue.length} cards reviewed</p>
          {deferred > 0 && <p className="font-semibold text-mute">{deferred} more were due; they wait for tomorrow so today stays light.</p>}
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/')}>Continue</button>
        </div>
      </Focus>
    )
  }

  const intervals = previewIntervals(card)
  function grade(g: (typeof GRADES)[number]['grade']) {
    // Only a card's first grading today counts against the cap; "Again" repeats are free.
    const first = i < queue.length
    updateLang((l) => {
      const cz = clozeCard && l.cloze[clozeCard.id]
      const next = cz
        ? { ...l, cloze: { ...l.cloze, [cz.id]: { ...cz, card: review(cz.card, g) } } }
        : recallId
          ? { ...l, recall: { ...l.recall, [recallId]: review(l.recall[recallId], g) } }
          : maybeAddRecall({ ...l, cards: { ...l.cards, [id]: review(l.cards[id], g) } }, id, p.settings.recallCards)
      return logReview(first ? countReview(next) : next, g !== GRADES[0].grade)
    })
    gainXp(2)
    // "Again" cards come back once more in this session.
    if (g === GRADES[0].grade && !again.includes(id)) setAgain((a) => [...a, id])
    setFlipped(false)
    setTyped('')
    setI((n) => n + 1)
  }

  return (
    <Focus progress={i / total} onClose={() => (stop(), go('/'))}>
      <div className="mb-2 text-right text-sm font-extrabold text-mute">{total - i} left</div>
      <div className="card relative flex min-h-80 flex-col items-center justify-center gap-6 p-8">
        {isLeech(card) && (
          <div className="absolute top-3 left-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-700" title={`Forgotten ${card.lapses} times`}>
            🐛 Leech: try a mnemonic or an example sentence
          </div>
        )}
        {clozeCard ? (
          <ClozeFace c={clozeCard} flipped={flipped} typed={typed} setTyped={setTyped} reveal={() => setFlipped(true)} />
        ) : v && recallId ? (
          <RecallFace v={v} turn={card.reps} flipped={flipped} typed={typed} setTyped={setTyped} reveal={() => setFlipped(true)} />
        ) : v ? (
          <>
            <Word t={v.w} readings={false} className="text-6xl font-bold" />
            {flipped ? <CardBack v={v} turn={card.reps} /> : <div className="font-bold text-mute">Recall the reading and meaning, then flip.</div>}
          </>
        ) : null}
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t-2 border-line bg-surface">
        <div className="mx-auto max-w-3xl px-4 py-4">
          {!flipped ? (
            <button className="btn btn-sky w-full" onClick={() => setFlipped(true)}>Show answer (space)</button>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {GRADES.map((g, k) => (
                <button
                  key={g.label}
                  onClick={() => grade(g.grade)}
                  className={`btn flex-col gap-0 px-2 py-2 text-sm ${['btn-danger', 'btn-ghost', 'btn-primary', 'btn-sky'][k]}`}
                >
                  {g.label}
                  <span className="text-[11px] font-bold normal-case opacity-80">{intervals[g.grade]} · {g.key}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Focus>
  )
}

export function Learn() {
  const { p, pack, lang, updateLang, gainXp, say } = useApp()
  const { finish, stop } = useSession()
  const [batch] = useState(() => {
    const n = newWordsLeft(pack, lang, p.settings)
    return pack.vocab.filter((v) => !lang.cards[vocabId(v)]).slice(0, n)
  })
  const [i, setI] = useState(0)
  const v = batch[i]
  useEffect(() => {
    if (v) say(parseToken(v.w).text)
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!batch.length)
    return (
      <Shell route={['learn']}>
        <PageTitle back="/">New words</PageTitle>
        <Empty>
          <div className="text-5xl">✅</div>
          <div className="mt-2 text-xl text-ink">You've added today's new words.</div>
          <div className="mt-1">Come back tomorrow, raise the daily limit in Settings, or save words from the reader.</div>
          <button className="btn btn-primary mt-4" onClick={() => finish('/')}>Continue</button>
        </Empty>
      </Shell>
    )

  if (!v)
    return (
      <Focus progress={1} onClose={() => (stop(), go('/'))}>
        <div className="pop flex flex-col items-center gap-3 pt-10 text-center">
          <div className="text-7xl">🌱</div>
          <h1 className="text-3xl font-black">{batch.length} new words planted</h1>
          <p className="font-bold text-mute">They'll show up in Review when it's time.</p>
          <button className="btn btn-primary mt-6 min-w-48" onClick={() => finish('/')}>Continue</button>
        </div>
      </Focus>
    )

  const add = (known: boolean) => {
    const id = vocabId(v)
    updateLang((l) => {
      let c = newCard()
      // "I know this" schedules it out with an Easy rating right away.
      if (known) c = review(c, GRADES[3].grade)
      const today = dayKey()
      return { ...maybeAddRecall({ ...l, cards: { ...l.cards, [id]: c } }, id, p.settings.recallCards), newByDay: { ...l.newByDay, [today]: (l.newByDay[today] ?? 0) + 1 } }
    })
    gainXp(3)
    setI((n) => n + 1)
  }

  return (
    <Focus progress={i / batch.length} onClose={() => (stop(), go('/'))}>
      <VoiceNotice />
      <div className="mt-2 mb-2 text-center text-xs font-extrabold uppercase tracking-wide text-sky-600">New word</div>
      <div className="card flex flex-col items-center gap-5 p-8">
        <div className="flex items-center gap-3">
          <Word t={v.w} readings={false} className="text-6xl font-bold" />
          <AudioButton text={parseToken(v.w).text} />
        </div>
        <CardBack v={v} />
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t-2 border-line bg-surface">
        <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3 px-4 py-4">
          <button className="btn btn-ghost" onClick={() => add(true)}>I know this</button>
          <button className="btn btn-primary" onClick={() => add(false)} autoFocus>Add to deck</button>
        </div>
      </div>
    </Focus>
  )
}

export function Words() {
  const { pack, lang, updateLang } = useApp()
  const [q, setQ] = useState('')
  const [leechOnly, setLeechOnly] = useState(false)
  const now = Date.now()
  const leeches = [...pack.vocab, ...lang.myWords].filter((v) => isLeech(lang.cards[vocabId(v)])).length
  const all = [...pack.vocab, ...lang.myWords.filter((v) => !pack.vocab.some((x) => vocabId(x) === vocabId(v)))]
  const rows = all.filter((v) => {
    if (leechOnly && !isLeech(lang.cards[vocabId(v)])) return false
    const t = parseToken(v.w)
    const s = q.trim().toLowerCase()
    return !s || t.text.includes(s) || t.reading.toLowerCase().includes(s) || v.m.toLowerCase().includes(s)
  })
  return (
    <div className="max-w-4xl">
      <PageTitle back="/" sub={`${Object.keys(lang.cards).length} words in your deck${lang.myWords.length ? `, ${lang.myWords.length} saved from your own texts` : ''}`}>Words</PageTitle>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search word, reading or meaning"
        className="mb-4 w-full rounded-2xl border-2 border-line bg-surface px-4 py-3 font-bold outline-none focus:border-sky-300"
      />
      {leeches > 0 && (
        <button onClick={() => setLeechOnly((x) => !x)} className={`choice mb-4 py-2 text-sm ${leechOnly ? 'sel' : ''}`} title={`Forgotten ${LEECH_LAPSES}+ times`}>
          🐛 {leeches} leech{leeches === 1 ? '' : 'es'}: words you keep forgetting
        </button>
      )}
      <ul className="card divide-y-2 divide-line">
        {rows.map((v) => {
          const id = vocabId(v)
          const c = lang.cards[id]
          return (
            <li key={id} className="flex items-center gap-3 px-4 py-3">
              <AudioButton size="sm" text={parseToken(v.w).text} />
              <Word t={v.w} className="text-xl" readings />
              <span className="flex-1 font-semibold text-mute">{v.m}</span>
              {isLeech(c) && <span title={`Forgotten ${c.lapses} times`}>🐛</span>}
              {c ? (
                <span className="text-xs font-extrabold text-brand-600">
                  {new Date(c.due).getTime() <= now ? 'due' : 'in ' + formatInterval(new Date(c.due).getTime() - now)}
                </span>
              ) : (
                <button
                  className="rounded-xl border-2 border-line px-2 py-1 text-xs font-extrabold text-sky-600 hover:bg-sky-50"
                  onClick={() => updateLang((l) => ({ ...l, cards: { ...l.cards, [id]: newCard() } }))}
                >
                  + Add
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
