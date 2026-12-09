import { useEffect, useRef } from 'react'
import { useApp } from './store'
import { reviewQueue } from '../core/load'
import { dayKey } from '../core/progress'
import { msUntil } from '../core/reminder'

/** While the app is open: at the reminder time, notify if nothing has been studied today. */
export function ReminderTimer() {
  const { p, lang, pack } = useApp()
  const latest = useRef({ p, lang, pack })
  latest.current = { p, lang, pack }
  const { reminderTime, reminderNotify } = p.settings

  useEffect(() => {
    if (!reminderTime || !reminderNotify || typeof Notification === 'undefined') return
    let timer: number | undefined
    const arm = () => {
      const ms = msUntil(reminderTime)
      if (ms == null) return
      timer = window.setTimeout(fire, ms)
    }
    const fire = async () => {
      const { p, lang, pack } = latest.current
      if (Notification.permission === 'granted' && !(p.xpByDay[dayKey()] > 0)) {
        const due = reviewQueue(lang, p.settings).queue.length
        const body = due ? `${due} ${pack.name} card${due === 1 ? '' : 's'} due. A few minutes keeps the streak going.` : `Today's ${pack.name} session is waiting.`
        const reg = await navigator.serviceWorker?.getRegistration().catch(() => undefined)
        if (reg) reg.showNotification('LangHub', { body, icon: 'icon-192.png', tag: 'langhub-daily' })
        else new Notification('LangHub', { body, tag: 'langhub-daily' })
      }
      arm()
    }
    arm()
    return () => window.clearTimeout(timer)
  }, [reminderTime, reminderNotify])
  return null
}
