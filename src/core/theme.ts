import type { ThemePref } from './progress'

/** The scheme to show: the user's choice, or the device setting when it is 'system'. */
export function resolveTheme(pref: ThemePref | undefined, prefersDark: boolean): 'light' | 'dark' {
  if (pref === 'light' || pref === 'dark') return pref
  return prefersDark ? 'dark' : 'light'
}

/** Browser-bar colour per scheme (matches the page background). */
export const THEME_COLOR = { light: '#10b981', dark: '#111815' } as const
