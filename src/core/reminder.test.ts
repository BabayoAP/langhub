import { describe, expect, it } from 'vitest'
import { msUntil, parseTime, reminderIcs } from './reminder'

describe('reminders', () => {
  it('parses times', () => {
    expect(parseTime('7:05')).toEqual([7, 5])
    expect(parseTime('19:30')).toEqual([19, 30])
    expect(parseTime('24:00')).toBeNull()
    expect(parseTime('7pm')).toBeNull()
  })
  it('builds a daily calendar event with an alarm', () => {
    const ics = reminderIcs('19:30', 'https://example.org/langhub/', new Date(2026, 11, 9, 8, 0))
    const lines = ics.split('\r\n')
    expect(lines[0]).toBe('BEGIN:VCALENDAR')
    expect(lines).toContain('DTSTART:20261209T193000')
    expect(lines).toContain('DTEND:20261209T194000')
    expect(lines).toContain('RRULE:FREQ=DAILY')
    expect(lines).toContain('BEGIN:VALARM')
    expect(lines).toContain('URL:https://example.org/langhub/')
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })
  it('waits until today’s time, or tomorrow’s once it has passed', () => {
    const now = new Date(2026, 11, 9, 8, 0)
    expect(msUntil('09:00', now)).toBe(60 * 60 * 1000)
    expect(msUntil('07:00', now)).toBe(23 * 60 * 60 * 1000)
  })
})
