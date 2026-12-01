import type { CalEvent } from './store'

export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parse = (s: string) => new Date(`${s}T00:00:00`)
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d) }
export const addMonths = (s: string, n: number) => { const d = parse(s); d.setDate(1); d.setMonth(d.getMonth() + n); return ymd(d) }

export function occursOn(e: CalEvent, ds: string) {
  if (e.date === ds) return true
  return e.repeat === 'weekly' && ds > e.date && parse(ds).getDay() === parse(e.date).getDay()
}
export const eventsOn = (events: CalEvent[], ds: string) =>
  events.filter((e) => occursOn(e, ds)).sort((a, b) => a.time.localeCompare(b.time))

export function fmtTime(t: string) {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
export const fmtLong = (s: string) => parse(s).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })
export const fmtMonth = (s: string) => parse(s).toLocaleDateString('en', { month: 'long', year: 'numeric' })

export function nextEvent(events: CalEvent[], now = new Date()) {
  for (let i = 0; i < 90; i++) {
    const ds = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i))
    for (const e of eventsOn(events, ds)) {
      const [h, m] = e.time.split(':').map(Number)
      const at = new Date(parse(ds)); at.setHours(h, m, 0, 0)
      if (at.getTime() >= now.getTime()) return { event: e, date: ds, at }
    }
  }
  return null
}
