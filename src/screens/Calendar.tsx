import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { EventSheet } from '../components/EventSheet'
import { Chip, Icon, PrimaryButton, ScreenHeader } from '../components/ui'
import { addDays, addMonths, eventsOn, fmtLong, fmtMonth, fmtTime, occursOn, parse, ymd } from '../dates'
import { useStore, type CalEvent } from '../store'

type View = 'day' | 'week' | 'month'

function EventCard({ e, onOpen }: { e: CalEvent; onOpen: () => void }) {
  const { t } = useTranslation()
  const done = e.tasks.filter((x) => x.done).length
  return (
    <button type="button" onClick={onOpen} className="surface w-full p-4 text-left">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-semibold">{e.title}</p>
        <p className="shrink-0 text-sm font-semibold text-gold">{fmtTime(e.time)}</p>
      </div>
      <p className="mt-1 text-sm text-muted">{e.type}{e.place && ` · ${e.place}`}{e.repeat === 'weekly' && ` · ${t('calendar.weekly')}`}</p>
      {e.tasks.length > 0 && (
        <div className="mt-3 flex items-center gap-3">
          <div className="inset h-2.5 flex-1 overflow-hidden rounded-full"><div className="h-full rounded-full bg-gold" style={{ width: `${(done / e.tasks.length) * 100}%` }} /></div>
          <span className="text-sm text-muted">{t('calendar.tasks', { done, total: e.tasks.length })}</span>
        </div>
      )}
    </button>
  )
}

export default function Calendar() {
  const { t } = useTranslation()
  const { events } = useStore()
  const today = ymd(new Date())
  const [view, setView] = useState<View>('month')
  const [sel, setSel] = useState(today)
  const [sheet, setSheet] = useState<{ event?: CalEvent } | null>(null)

  const step = (dir: number) => setSel(view === 'month' ? addMonths(sel, dir) : addDays(sel, dir * (view === 'week' ? 7 : 1)))

  const first = parse(sel); first.setDate(1)
  const blanks = first.getDay()
  const dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const monthDay = (n: number) => ymd(new Date(first.getFullYear(), first.getMonth(), n))

  const weekStart = addDays(sel, -parse(sel).getDay())
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const Day = ({ ds, label }: { ds: string; label: string }) => {
    const on = ds === sel
    const has = events.some((e) => occursOn(e, ds))
    return (
      <button type="button" onClick={() => setSel(ds)} className="flex h-12 flex-col items-center justify-center">
        <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm ${on ? 'coin' : ds === today ? 'text-gold ring-1 ring-gold' : ''}`}>{label}</span>
        <span className={`mt-0.5 h-1.5 w-1.5 rounded-full ${has ? 'bg-gold' : 'bg-transparent'}`} />
      </button>
    )
  }

  const List = ({ days }: { days: string[] }) => {
    const rows = days.map((ds) => ({ ds, list: eventsOn(events, ds) })).filter((r) => r.list.length)
    if (!rows.length) return <div className="inset p-5 text-center text-muted">{t('calendar.empty')}</div>
    return (
      <div className="space-y-4">
        {rows.map((r) => (
          <div key={r.ds} className="space-y-3">
            {days.length > 1 && <p className="font-display text-lg font-semibold text-gold">{fmtLong(r.ds)}</p>}
            {r.list.map((e) => <EventCard key={e.id} e={e} onOpen={() => setSheet({ event: e })} />)}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-6">
      <ScreenHeader title={t('tabs.calendar')} sub={view === 'month' ? fmtMonth(sel) : fmtLong(sel)} action={
        <div className="flex gap-2">
          <button type="button" aria-label="Previous" onClick={() => step(-1)} className="btn3d btn3d-steel btn3d-sm h-11 w-11"><Icon name="back" size={20} /></button>
          <button type="button" aria-label="Next" onClick={() => step(1)} className="btn3d btn3d-steel btn3d-sm h-11 w-11"><Icon name="chevron" size={20} /></button>
        </div>
      } />
      <div className="flex gap-3 px-5 pb-1">
        <Chip active={view === 'day'} onClick={() => setView('day')}>{t('calendar.day')}</Chip>
        <Chip active={view === 'week'} onClick={() => setView('week')}>{t('calendar.week')}</Chip>
        <Chip active={view === 'month'} onClick={() => setView('month')}>{t('calendar.month')}</Chip>
        <Chip onClick={() => setSel(today)}>{t('calendar.todayBtn')}</Chip>
      </div>

      {view === 'month' && (
        <section className="surface mx-5 p-3">
          <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-muted">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: dim }, (_, i) => <Day key={i} ds={monthDay(i + 1)} label={String(i + 1)} />)}
          </div>
        </section>
      )}
      {view === 'week' && (
        <section className="surface mx-5 p-3">
          <div className="grid grid-cols-7 text-center">
            {weekDays.map((ds) => (
              <div key={ds}>
                <p className="text-xs font-semibold text-muted">{parse(ds).toLocaleDateString('en', { weekday: 'narrow' })}</p>
                <Day ds={ds} label={String(parse(ds).getDate())} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="px-5">
        {view === 'month' && <p className="font-display mb-3 text-xl font-semibold text-gold">{fmtLong(sel)}</p>}
        <List days={view === 'week' ? weekDays : [sel]} />
      </section>
      <div className="px-5 pt-1"><PrimaryButton icon="plus" onClick={() => setSheet({})}>{t('calendar.add')}</PrimaryButton></div>
      {sheet && <EventSheet event={sheet.event} date={sel} onClose={() => setSheet(null)} />}
    </div>
  )
}
