// "Report a mistake" (F16): flags kept locally, exported as a plain list for a native-speaker reviewer.
import type { LangProgress, Report } from './progress'

export function addReport(lang: LangProgress, text: string, where: string, note: string, now = new Date()): LangProgress {
  const r: Report = { id: now.getTime().toString(36) + lang.reports.length, text, where, note: note.trim(), added: now.toISOString() }
  return { ...lang, reports: [r, ...lang.reports] }
}

export function removeReport(lang: LangProgress, id: string): LangProgress {
  return { ...lang, reports: lang.reports.filter((r) => r.id !== id) }
}

const plain = (s: string) => s.split(' ').map((t) => t.replace(/=.*$/, '').replace(/\{.*?\}$/, '')).join(' ')

/** A reviewer-friendly text list. */
export function reportsText(langName: string, reports: Report[]): string {
  if (!reports.length) return `No reported mistakes for ${langName}.`
  return [
    `LangHub: reported content mistakes (${langName}, ${reports.length})`,
    '',
    ...reports.map((r, i) => `${i + 1}. [${r.where}] ${plain(r.text)}\n   Note: ${r.note || '(no note)'}`),
  ].join('\n')
}
