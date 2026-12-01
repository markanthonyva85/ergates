import { LocalNotifications } from '@capacitor/local-notifications'
import { addDays, eventsOn, parse, ymd } from '../dates'
import type { CalEvent, Settings } from '../store'
import { isNative } from './native'

const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) % 2147483000 + 1 }

export async function ensurePermission() {
  if (!isNative()) return false
  const cur = await LocalNotifications.checkPermissions()
  if (cur.display === 'granted') return true
  const r = await LocalNotifications.requestPermissions()
  return r.display === 'granted'
}

export const offsetLabel = (m: number) => (m % 1440 === 0 ? `${m / 1440} day${m === 1440 ? '' : 's'} before` : m % 60 === 0 ? `${m / 60} hour${m === 60 ? '' : 's'} before` : `${m} minutes before`)

export async function syncReminders(events: CalEvent[], s: Pick<Settings, 'reminderOffsets' | 'reminderSound' | 'reminderVibrate'>) {
  if (!isNative()) return
  try {
    const cur = await LocalNotifications.checkPermissions()
    if (cur.display !== 'granted' && events.length === 0) return
    if (!(await ensurePermission())) return
    const channelId = `reminders-s${+s.reminderSound}-v${+s.reminderVibrate}`
    await LocalNotifications.createChannel({ id: channelId, name: 'Event reminders', importance: 4, vibration: s.reminderVibrate, sound: s.reminderSound ? undefined : '' })
    const pending = await LocalNotifications.getPending()
    if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) })
    const now = Date.now(); const items: Parameters<typeof LocalNotifications.schedule>[0]['notifications'] = []
    for (const e of events) {
      for (const off of s.reminderOffsets) {
        let at: Date | null = null
        for (let i = 0; i < 400 && !at; i++) {
          const ds = addDays(ymd(new Date()), i)
          if (!eventsOn([e], ds).length) continue
          const [h, m] = e.time.split(':').map(Number)
          const t = parse(ds); t.setHours(h, m, 0, 0)
          const fire = new Date(t.getTime() - off * 60000)
          if (fire.getTime() > now) at = fire
          if (e.repeat === 'none' && i > 0) break
        }
        if (!at) continue
        items.push({
          id: hash(`${e.id}:${off}`), title: e.title, body: `${e.time} ${e.place ? '· ' + e.place : ''}`.trim(),
          channelId, schedule: { at, allowWhileIdle: true, ...(e.repeat === 'weekly' ? { repeats: true, every: 'week' as const } : {}) },
          extra: { eventId: e.id },
        })
      }
    }
    if (items.length) await LocalNotifications.schedule({ notifications: items.slice(0, 60) })
  } catch (err) { console.warn('reminders', err) }
}
