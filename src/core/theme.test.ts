import { describe, expect, it } from 'vitest'
import { resolveTheme } from './theme'
import { migrate } from './storage'
import { initialProgress } from './progress'

describe('theme', () => {
  it('follows the device on system, otherwise the choice', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme(undefined, true)).toBe('dark')
  })
  it('old saves without a theme get system', () => {
    const old = initialProgress() as unknown as { settings: Record<string, unknown> }
    delete old.settings.theme
    expect(migrate(old).settings.theme).toBe('system')
  })
})
