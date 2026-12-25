import { useState, type ReactNode } from 'react'
import { useApp } from '../app/store'
import { visibleStreak, dayKey } from '../core/progress'
import { loadPack, PACK_INFO } from '../packs'

export interface NavItem { path: string; label: string; icon: string }
export interface NavSection { title: string; items: NavItem[] }

/** Sidebar layout: learn new things, practice what you know, look things up. */
export function navSections(hasSounds: boolean, hasTones: boolean, hasLab = false, hasDraw = false, hasNumbers = false, hasHear = false, hasVerbs = false): NavSection[] {
  return [
    {
      title: 'Learn',
      items: [
        { path: '/', label: 'Today', icon: '🏠' },
        { path: '/grammar', label: 'Grammar', icon: '🧩' },
        { path: '/read', label: 'Read', icon: '📖' },
        { path: '/script', label: 'Script', icon: '✍️' },
      ],
    },
    {
      title: 'Practice',
      items: [
        { path: '/review', label: 'Flashcards', icon: '🧠' },
        { path: '/grammar/review/mixed', label: 'Grammar mix', icon: '🔀' },
        { path: '/mistakes', label: 'Mistakes', icon: '🩹' },
        { path: '/listen', label: 'Listening', icon: '🎧' },
        { path: '/shadow', label: 'Shadowing', icon: '🎙️' },
        ...(hasTones ? [{ path: '/tones', label: 'Tones', icon: '🎵' }] : []),
        ...(hasHear ? [{ path: '/hear', label: 'Hear the difference', icon: '👂' }] : []),
        ...(hasVerbs ? [{ path: '/verbs', label: 'Verb forms', icon: '🏃' }] : []),
        ...(hasNumbers ? [{ path: '/numbers', label: 'Numbers', icon: '🔢' }] : []),
        ...(hasDraw ? [{ path: '/write', label: 'Write from memory', icon: '✏️' }] : []),
        ...(hasSounds ? [{ path: '/sounds', label: 'Sounds', icon: '🔤' }] : []),
        ...(hasLab ? [{ path: '/blocks', label: 'Syllable builder', icon: '🧱' }, { path: '/shifts', label: 'Sound changes', icon: '🔊' }] : []),
      ],
    },
    {
      title: 'Library',
      items: [
        { path: '/words', label: 'My words', icon: '🗂️' },
        ...(hasDraw ? [{ path: '/draw', label: 'Draw to look up', icon: '🖌️' }] : []),
        { path: '/stats', label: 'Stats', icon: '📊' },
        { path: '/method', label: 'How it works', icon: '💡' },
      ],
    },
  ]
}

/** Bottom bar on phones: the four daily destinations + More. */
export const MOBILE_NAV: NavItem[] = [
  { path: '/', label: 'Today', icon: '🏠' },
  { path: '/grammar', label: 'Grammar', icon: '🧩' },
  { path: '/review', label: 'Cards', icon: '🧠' },
  { path: '/read', label: 'Read', icon: '📖' },
  { path: '/more', label: 'More', icon: '☰' },
]

export function LangSwitcher() {
  const { pack, setProgress } = useApp()
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-2xl border-2 border-line bg-surface px-3 py-1.5 font-extrabold hover:bg-gray-50"
        aria-label="Switch language"
      >
        <span lang={pack.locale} className="text-xl">{pack.badge}</span>
        <span className="hidden sm:inline">{pack.name}</span>
        <span className="text-mute">▾</span>
      </button>
      {open && (
        <div className="pop absolute left-0 z-30 mt-2 w-56 rounded-2xl border-2 border-line bg-surface p-2 shadow-lg">
          {PACK_INFO.map((pk) => (
            <button
              key={pk.id}
              onClick={() => {
                setOpen(false)
                // Load the pack first so the switch doesn't flash a loading screen (a failed load shows its message).
                const go = () => setProgress((p) => ({ ...p, settings: { ...p.settings, activeLang: pk.id } }))
                loadPack(pk.id).then(go, go)
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left font-bold hover:bg-gray-50 ${pk.id === pack.id ? 'bg-brand-50 text-brand-700' : ''}`}
            >
              <span lang={pk.locale} className="text-2xl">{pk.badge}</span>
              <span>
                {pk.name} <span lang={pk.locale} className="text-mute">{pk.native}</span>
                {pk.beta && <span className="ml-1 rounded bg-amber-100 px-1.5 text-xs text-amber-700">preview</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Stats() {
  const { p, todayXp } = useApp()
  const streak = visibleStreak(p.streak, dayKey())
  return (
    <div className="flex items-center gap-3 font-black">
      <span title={`Streak: ${streak} day(s). Freezes: ${p.streak.freezes}`} className={streak ? 'text-orange-500' : 'text-gray-300'}>
        🔥 {streak}
      </span>
      <span title="Streak freezes" className="text-sky-500">🧊 {p.streak.freezes}</span>
      <span title="XP today" className="text-amber-500">⚡ {todayXp}</span>
    </div>
  )
}

export function Shell({ route, children }: { route: string[]; children: ReactNode }) {
  const { pack, toast } = useApp()
  const sections = navSections(!!pack.sounds, !!pack.tones, !!pack.builder, pack.strokes.type !== 'none', !!pack.numbers, !!pack.contrasts, !!pack.verbForms)
  const current = '/' + (route[0] ?? '')
  return (
    <div className="min-h-screen pb-24 md:pb-8 md:pl-60">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col gap-1 overflow-y-auto [scrollbar-width:none] border-r-2 border-line bg-surface px-4 py-6 md:flex">
        <a href="#/" className="mb-5 px-3 text-3xl font-black tracking-tight text-brand-500">langhub</a>
        {sections.map((sec) => (
          <div key={sec.title} className="mb-3">
            <div className="mb-1 px-3 text-xs font-extrabold uppercase tracking-widest text-gray-400">{sec.title}</div>
            {sec.items.map((it) => (
              <a
                key={it.path}
                href={'#' + it.path}
                className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-1.5 font-extrabold ${
                  current === it.path ? 'border-sky-300 bg-sky-50 text-sky-600' : 'border-transparent text-mute hover:bg-gray-50'
                }`}
              >
                <span className="text-xl">{it.icon}</span>
                {it.label}
              </a>
            ))}
          </div>
        ))}
        <a
          href="#/settings"
          className={`mt-auto flex items-center gap-3 rounded-2xl border-2 px-3 py-1.5 font-extrabold ${
            current === '/settings' ? 'border-sky-300 bg-sky-50 text-sky-600' : 'border-transparent text-mute hover:bg-gray-50'
          }`}
        >
          <span className="text-xl">⚙️</span>Settings
        </a>
      </aside>

      <header className="sticky top-0 z-10 border-b-2 border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 md:px-8">
          <LangSwitcher />
          <div className="flex items-center gap-3">
            <Stats />
            <a href="#/settings" className="text-xl md:hidden" aria-label="Settings">⚙️</a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t-2 border-line bg-surface py-1.5 md:hidden">
        {MOBILE_NAV.map((it) => (
          <a
            key={it.path}
            href={'#' + it.path}
            className={`flex flex-col items-center rounded-xl px-2 py-1 text-[10px] font-extrabold uppercase ${current === it.path ? 'text-sky-600' : 'text-mute'}`}
          >
            <span className="text-xl">{it.icon}</span>
            {it.label}
          </a>
        ))}
      </nav>

      {toast && (
        <div className="pop fixed left-1/2 top-16 z-40 -translate-x-1/2 rounded-2xl bg-ink px-5 py-3 font-extrabold text-white shadow-lg">{toast}</div>
      )}
    </div>
  )
}

/** Full-screen frame for lessons: progress bar + close button, no nav. */
export function Focus({ progress, onClose, children }: { progress: number; onClose: () => void; children: ReactNode }) {
  const { toast } = useApp()
  return (
    <div className="min-h-screen bg-surface pb-40">
      <div className="mx-auto flex max-w-3xl items-center gap-4 px-4 pt-6">
        <button onClick={onClose} className="text-2xl font-black text-gray-400 hover:text-ink" aria-label="Close">✕</button>
        <div className="flex-1">
          <div className="h-4 w-full overflow-hidden rounded-full bg-gray-200">
            <div className="h-full rounded-full bg-brand-500 transition-all duration-500" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 pt-8">{children}</div>
      {toast && (
        <div className="pop fixed left-1/2 top-16 z-40 -translate-x-1/2 rounded-2xl bg-ink px-5 py-3 font-extrabold text-white shadow-lg">{toast}</div>
      )}
    </div>
  )
}
