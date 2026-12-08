import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { addXp, dayKey, initialProgress, langOf, withLang, type LangProgress, type Progress } from '../core/progress'
import { localStorageAdapter, type StorageAdapter } from '../core/storage'
import { parseToken, variantText, type Token } from '../core/tokens'
import type { LanguagePack } from '../core/types'
import { resolveTheme, THEME_COLOR } from '../core/theme'
import { speak } from '../core/tts'
import { getPack } from '../packs'

interface AppState {
  p: Progress
  pack: LanguagePack
  lang: LangProgress
  setProgress: (fn: (p: Progress) => Progress) => void
  updateLang: (fn: (l: LangProgress) => LangProgress) => void
  gainXp: (n: number) => void
  todayXp: number
  /** Text of a token in the user's chosen script variant. */
  show: (t: Token | string) => string
  /** Locale for displayed CJK text (affects glyph shapes). */
  textLocale: string
  say: (text: string) => void
  toast: string | null
}

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children, storage = localStorageAdapter }: { children: ReactNode; storage?: StorageAdapter }) {
  const [p, setP] = useState<Progress>(() => storage.load() ?? initialProgress())
  const [toast, setToast] = useState<string | null>(null)
  useEffect(() => storage.save(p), [p, storage])

  // Colour scheme: class on <html> drives the dark palette in index.css.
  const themePref = p.settings.theme
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    const apply = () => {
      const t = resolveTheme(themePref, !!mq?.matches)
      document.documentElement.classList.toggle('dark', t === 'dark')
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[t])
    }
    apply()
    mq?.addEventListener?.('change', apply)
    return () => mq?.removeEventListener?.('change', apply)
  }, [themePref])

  const pack = getPack(p.settings.activeLang)
  const setProgress = useCallback((fn: (p: Progress) => Progress) => setP(fn), [])
  const updateLang = useCallback((fn: (l: LangProgress) => LangProgress) => setP((q) => withLang(q, q.settings.activeLang, fn)), [])
  const gainXp = useCallback((n: number) => {
    setP((q) => {
      const before = q.xpByDay[dayKey()] ?? 0
      const next = addXp(q, n)
      const after = next.xpByDay[dayKey()]
      if (before < q.settings.dailyGoal && after >= q.settings.dailyGoal) setToast('Daily goal reached! 🎉')
      return next
    })
  }, [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const useVariant = p.settings.useVariant && !!pack.variants
  const value = useMemo<AppState>(
    () => ({
      p,
      pack,
      lang: langOf(p, pack.id),
      setProgress,
      updateLang,
      gainXp,
      todayXp: p.xpByDay[dayKey()] ?? 0,
      show: (t) => {
        const tok = typeof t === 'string' ? parseToken(t) : t
        return useVariant ? variantText(tok, pack.variantMap) : tok.text
      },
      textLocale: useVariant && pack.altLocale ? pack.altLocale : pack.locale,
      say: (text) => speak(text, pack.locale, p.settings.speechRate),
      toast,
    }),
    [p, pack, setProgress, updateLang, gainXp, useVariant, toast],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp(): AppState {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp outside AppProvider')
  return v
}
