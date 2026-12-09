// Study reminders without a server. Two parts:
// 1. A calendar file (.ics): a daily recurring event with an alarm. Calendars on every phone and
//    desktop fire it reliably, even with the app closed; that is the dependable reminder.
// 2. While LangHub is open (a tab or the installed app), a browser notification at the chosen
//    time if nothing has been studied yet today. Web push with the app fully closed would need a
//    push server, which this static app doesn't have.

/** "HH:MM" → [hours, minutes], or null if malformed. */
export function parseTime(t: string): [number, number] | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim())
  if (!m) return null
  const h = +m[1], min = +m[2]
  return h < 24 && min < 60 ? [h, min] : null
}

const pad = (n: number) => String(n).padStart(2, '0')
const icsDate = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
/** Escape text values per RFC 5545. */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

/** A daily 10-minute "Study" event at `time` (local, floating time) with an alarm at the start. */
export function reminderIcs(time: string, appUrl: string, now = new Date()): string {
  const hm = parseTime(time)
  if (!hm) throw new Error(`Bad time: ${time}`)
  const start = `${icsDate(now)}T${pad(hm[0])}${pad(hm[1])}00`
  const endMin = hm[0] * 60 + hm[1] + 10
  const end = `${icsDate(now)}T${pad(Math.floor(endMin / 60) % 24)}${pad(endMin % 60)}00`
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LangHub//Study reminder//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:langhub-daily-study-${pad(hm[0])}${pad(hm[1])}@langhub`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}`,
    `DTEND:${endMin >= 24 * 60 ? start : end}`,
    'RRULE:FREQ=DAILY',
    `SUMMARY:${esc('LangHub: daily study')}`,
    `DESCRIPTION:${esc(`Reviews, a new pattern and a story. ${appUrl}`)}`,
    `URL:${appUrl}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc('Time to study')}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n') + '\r\n'
}

/** Milliseconds from `now` until the next `time` today or tomorrow. */
export function msUntil(time: string, now = new Date()): number | null {
  const hm = parseTime(time)
  if (!hm) return null
  const next = new Date(now)
  next.setHours(hm[0], hm[1], 0, 0)
  if (next <= now) next.setDate(next.getDate() + 1)
  return next.getTime() - now.getTime()
}
