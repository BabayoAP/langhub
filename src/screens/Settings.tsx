import { useRef, useState } from 'react'
import { useApp } from '../app/store'
import type { Settings as S } from '../core/progress'
import { exportJson, importJson } from '../core/storage'
import { PACK_INFO } from '../packs'
import { removeReport, reportsText } from '../core/report'
import { AudioButton, PageTitle, Sentence } from '../ui/kit'
import { deckToAnki, importNotes, parseAnkiText, type AnkiNote } from '../core/anki'
import { newCard } from '../core/srs'
import { reminderIcs } from '../core/reminder'
import type { Dictionary } from '../core/types'

export function Settings() {
  const { p, pack, lang, setProgress, updateLang } = useApp()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const set = <K extends keyof S>(k: K, v: S[K]) => setProgress((q) => ({ ...q, settings: { ...q.settings, [k]: v } }))

  const download = () => {
    const blob = new Blob([exportJson(p)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `langhub-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const upload = async (f: File) => {
    try {
      const next = importJson(await f.text())
      setProgress(() => next)
      setMsg('Progress imported ✓')
    } catch (e) {
      setMsg(`Import failed: ${(e as Error).message}`)
    }
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <PageTitle>Settings</PageTitle>

      <Section title="Daily goal">
        <div className="grid grid-cols-4 gap-2">
          {[20, 50, 100, 150].map((g) => (
            <button key={g} onClick={() => set('dailyGoal', g)} className={`choice ${p.settings.dailyGoal === g ? 'sel' : ''}`}>
              {g} XP
              <div className="text-xs font-bold text-mute">{g === 20 ? 'casual' : g === 50 ? 'regular' : g === 100 ? 'serious' : 'intense'}</div>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Study">
        <Row label="New words per day" hint="Fewer new cards = fewer reviews later. 5–10 is sustainable.">
          <input
            type="number" min={0} max={50} value={p.settings.newPerDay}
            onChange={(e) => set('newPerDay', Math.max(0, Math.min(50, +e.target.value || 0)))}
            className="w-20 rounded-xl border-2 border-line px-3 py-2 font-bold"
          />
        </Row>
        <Row label="Review cap per day" hint="Most word reviews a day. Extra due cards wait; the most overdue come first.">
          <input
            type="number" min={10} max={999} value={p.settings.reviewCap}
            onChange={(e) => set('reviewCap', Math.max(10, Math.min(999, +e.target.value || 10)))}
            className="w-20 rounded-xl border-2 border-line px-3 py-2 font-bold"
          />
        </Row>
        <Row label="Recall cards" hint="Once you know a word by sight, a second card shows its meaning and you type the word. Producing a word is harder than recognizing it, and practicing it is what makes it come to mind when you speak.">
          <Toggle on={p.settings.recallCards} set={(v) => set('recallCards', v)} />
        </Row>
        <Row label="Appearance" hint="Dark mode is easier on the eyes at night. Auto follows your device.">
          <div className="flex gap-2">
            {(['system', 'light', 'dark'] as const).map((t) => (
              <button key={t} onClick={() => set('theme', t)} className={`choice py-2 ${p.settings.theme === t ? 'sel' : ''}`}>
                {t === 'system' ? 'Auto' : t === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
        </Row>
        <Row label={`Show ${pack.readingLabel.toLowerCase()}`} hint="Reading aids above characters. Turn off to test yourself.">
          <Toggle on={p.settings.showReadings} set={(v) => set('showReadings', v)} />
        </Row>
        {pack.accents && (
          <Row label="Pitch accent marks" hint="A line over the high syllables and a hook where the pitch drops, on word cards and in stories. The faint が shows whether a particle after the word is high or low.">
            <Toggle on={p.settings.showAccent} set={(v) => set('showAccent', v)} />
          </Row>
        )}
        {pack.variants && (
          <Row label="Character set" hint="Applies to every character on screen.">
            <div className="flex gap-2">
              {pack.variants.map((v, k) => (
                <button key={v} onClick={() => set('useVariant', k === 1)} className={`choice py-2 ${p.settings.useVariant === (k === 1) ? 'sel' : ''}`}>
                  {v}
                </button>
              ))}
            </div>
          </Row>
        )}
        <Row label="Speech speed" hint="Slower is easier for tones and new sounds.">
          <div className="flex items-center gap-3">
            <input
              type="range" min={0.5} max={1.2} step={0.05} value={p.settings.speechRate}
              onChange={(e) => set('speechRate', +e.target.value)} className="accent-emerald-500"
            />
            <span className="w-10 font-bold">{p.settings.speechRate.toFixed(2)}</span>
            <AudioButton size="sm" text={pack.vocab[0] ? pack.vocab[0].w.replace(/\[.*?\]/g, '') : ''} />
          </div>
        </Row>
      </Section>

      <Section title="Your data">
        <p className="mb-3 text-sm font-semibold text-mute">
          Progress lives only in this browser. Export a backup now and then, or to move to another device.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost" onClick={download}>⬇ Export</button>
          <button className="btn btn-ghost" onClick={() => file.current?.click()}>⬆ Import</button>
          <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </div>
        {msg && <p className="mt-2 font-bold">{msg}</p>}
      </Section>

      <ReminderSection />

      <AnkiSection />

      <Section title={`Reported mistakes (${lang.reports.length})`}>
        <p className="mb-3 text-sm font-semibold text-mute">
          Tap 🚩 next to a sentence, word or story line to flag it. Flags stay in this browser and are included in the export. Copy the list to send to a native speaker or teacher.
        </p>
        {lang.reports.length === 0 ? (
          <p className="text-sm font-bold text-mute">No flags for {pack.name} yet.</p>
        ) : (
          <>
            <ul className="mb-3 flex flex-col divide-y-2 divide-line">
              {lang.reports.map((r) => (
                <li key={r.id} className="flex items-start gap-3 py-2">
                  <div className="flex-1">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-mute">{r.where}</div>
                    <div lang={pack.locale} className="font-bold"><Sentence s={r.text} /></div>
                    <div className="text-sm font-semibold text-mute">{r.note || '(no note)'}</div>
                  </div>
                  <button className="text-sm font-extrabold text-rose-500 hover:underline" onClick={() => updateLang((l) => removeReport(l, r.id))}>Remove</button>
                </li>
              ))}
            </ul>
            <button
              className="btn btn-ghost"
              onClick={() => navigator.clipboard?.writeText(reportsText(pack.name, lang.reports)).then(() => setMsg('List copied ✓'), () => setMsg('Copy failed'))}
            >
              📋 Copy list
            </button>
          </>
        )}
      </Section>

      <Section title="About">
        <p className="text-sm font-semibold text-mute">
          LangHub: script, SRS flashcards (FSRS via ts-fsrs, MIT), grammar and reading in one place. Anki import uses sql.js, fflate and fzstd (all MIT). Audio uses your browser's built-in voices.
        </p>
        <p className="mt-2 text-sm font-semibold text-mute">
          Works offline after the first visit. To install it as an app, use your browser's "Install" or "Add to Home Screen". Chinese stroke animations need a connection the first time each character is shown.
        </p>
        <ul className="mt-2 list-disc pl-5 text-sm font-semibold text-mute">
          {PACK_INFO.flatMap((pk) => pk.credits ?? []).map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-5">
      <h2 className="mb-3 font-black">{title}</h2>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="font-extrabold">{label}</div>
        {hint && <div className="text-sm font-semibold text-mute">{hint}</div>}
      </div>
      {children}
    </div>
  )
}

function Toggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button
      role="switch" aria-checked={on} onClick={() => set(!on)}
      className={`relative h-8 w-14 rounded-full transition-colors ${on ? 'bg-brand-500' : 'bg-gray-300'}`}
    >
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-surface shadow transition-all ${on ? 'left-7' : 'left-1'}`} />
    </button>
  )
}

/** Anki: export the deck as a text file Anki imports; import .apkg packages or Anki text exports. */
function AnkiSection() {
  const { pack, lang, updateLang } = useApp()
  const file = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const carded = Object.keys(lang.cards).length

  const exportDeck = () => {
    const blob = new Blob([deckToAnki(pack, lang)], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `langhub-${pack.id}-anki.txt`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importFile = async (f: File) => {
    setBusy(true)
    setMsg('Reading the deck…')
    try {
      let notes: AnkiNote[]
      if (/\.(apkg|colpkg)$/i.test(f.name)) {
        const { readApkg } = await import('../core/apkg')
        notes = await readApkg(new Uint8Array(await f.arrayBuffer()))
      } else notes = parseAnkiText(await f.text())
      let dict: Dictionary | null = null
      if (pack.dictionary) {
        setMsg('Loading the dictionary for readings…')
        dict = await pack.dictionary.load().catch(() => null)
      }
      const r = importNotes(pack, lang, notes, dict)
      updateLang((l) => {
        const now = importNotes(pack, l, notes, dict)
        const cards = { ...l.cards }
        for (const id of now.card) if (!cards[id]) cards[id] = newCard()
        return { ...l, cards, myWords: [...l.myWords, ...now.add] }
      })
      const parts = [`Added ${r.card.length} word${r.card.length === 1 ? '' : 's'} to your ${pack.name} deck`]
      if (r.add.length) parts.push(`${r.add.length} new to LangHub`)
      if (r.already) parts.push(`${r.already} already there`)
      if (r.skipped) parts.push(`${r.skipped} skipped (no ${pack.name} text)`)
      setMsg(`${parts.join(' · ')} ✓`)
    } catch (e) {
      setMsg(`Import failed: ${(e as Error).message}`)
    } finally {
      setBusy(false)
      if (file.current) file.current.value = ''
    }
  }

  return (
    <Section title="Anki">
      <p className="mb-3 text-sm font-semibold text-mute">
        Take your {pack.name} deck to Anki (File → Import in Anki), or bring an Anki deck here: .apkg packages or text exports. Imported words get
        {pack.dictionary ? ' readings from the dictionary and' : ''} a flashcard each; review load is still capped per day.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-ghost" onClick={exportDeck} disabled={!carded}>⬇ Export deck for Anki ({carded})</button>
        <button className="btn btn-ghost" onClick={() => file.current?.click()} disabled={busy}>⬆ Import from Anki</button>
        <input ref={file} type="file" accept=".apkg,.colpkg,.txt,.tsv,.csv" hidden onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
      </div>
      {msg && <p className="mt-2 font-bold">{msg}</p>}
    </Section>
  )
}

/** Daily reminder: a calendar event (reliable, app closed) and an optional notification while the app is open. */
function ReminderSection() {
  const { p, setProgress } = useApp()
  const [msg, setMsg] = useState('')
  const time = p.settings.reminderTime ?? '19:00'
  const setS = (patch: Partial<S>) => setProgress((q) => ({ ...q, settings: { ...q.settings, ...patch } }))
  const canNotify = typeof Notification !== 'undefined'

  const addToCalendar = () => {
    setS({ reminderTime: time })
    const url = location.href.split('#')[0]
    const blob = new Blob([reminderIcs(time, url)], { type: 'text/calendar' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'langhub-reminder.ics'
    a.click()
    URL.revokeObjectURL(a.href)
    setMsg('Open the downloaded file to add a daily event with an alert to your calendar.')
  }
  const toggleNotify = async (on: boolean) => {
    if (!on) return setS({ reminderNotify: false })
    const perm = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission
    if (perm !== 'granted') return setMsg('Notifications are blocked for this site. Allow them in your browser settings, or use the calendar reminder.')
    setS({ reminderNotify: true, reminderTime: time })
    setMsg('')
  }

  return (
    <Section title="Daily reminder">
      <Row label="Time" hint="The calendar reminder works on every device, even with LangHub closed.">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="time" value={time} onChange={(e) => e.target.value && setS({ reminderTime: e.target.value })}
            className="rounded-xl border-2 border-line px-3 py-2 font-bold"
          />
          <button className="btn btn-ghost" onClick={addToCalendar}>📅 Add to calendar</button>
        </div>
      </Row>
      {canNotify && (
        <Row label="Notify while open" hint="A browser notification at that time if you haven’t studied yet today. Only fires while LangHub is open in a tab or installed app.">
          <Toggle on={p.settings.reminderNotify} set={toggleNotify} />
        </Row>
      )}
      {msg && <p className="mt-2 font-bold">{msg}</p>}
    </Section>
  )
}
