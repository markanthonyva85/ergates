import { useTranslation } from 'react-i18next'
import { Chip, PrimaryButton, ScreenHeader, SectionTitle } from '../components/ui'

const eventDays = [2, 6, 9, 13, 16, 20, 23, 27, 30]
const events = [
  { time: '9:00 AM', title: 'Sunday Service', type: 'Service', place: 'Main Sanctuary', done: 2, total: 4, repeat: 'Every Sunday' },
  { time: '1:00 PM', title: 'Hospital Visit', type: 'Visit', place: 'Bacolod City', done: 0, total: 2, repeat: '' },
  { time: '6:30 PM', title: 'Bible Study', type: 'Bible Study', place: 'Fellowship Hall', done: 1, total: 3, repeat: 'Every Wednesday' },
]

export default function Calendar() {
  const { t } = useTranslation()
  const blanks = 2 // Dec 1, 2026 is a Tuesday
  const cells = [...Array(blanks).fill(0), ...Array.from({ length: 31 }, (_, i) => i + 1)]
  return (
    <div className="space-y-5 pb-4">
      <ScreenHeader title={t('tabs.calendar')} sub="December 2026" />
      <div className="flex gap-2 px-4">
        <Chip>{t('calendar.day')}</Chip>
        <Chip>{t('calendar.week')}</Chip>
        <Chip active>{t('calendar.month')}</Chip>
      </div>
      <section className="mx-4 rounded-2xl bg-card p-3">
        <div className="mb-2 grid grid-cols-7 text-center text-xs text-muted">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i}>{d}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {cells.map((d, i) => (
            <div key={i} className="flex h-11 flex-col items-center justify-center">
              {d > 0 && (
                <>
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${d === 1 ? 'bg-gold font-bold text-gold-ink' : ''}`}>{d}</span>
                  <span className={`mt-0.5 h-1 w-1 rounded-full ${eventDays.includes(d) ? 'bg-gold' : 'bg-transparent'}`} />
                </>
              )}
            </div>
          ))}
        </div>
      </section>
      <section className="px-4">
        <SectionTitle>{t('calendar.todayEvents')}</SectionTitle>
        <div className="space-y-2">
          {events.map((e) => (
            <div key={e.title} className="rounded-2xl bg-card p-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{e.title}</p>
                <p className="text-sm text-muted">{e.time}</p>
              </div>
              <p className="mt-1 text-sm text-muted">{e.type} · {e.place}{e.repeat && ` · ${e.repeat}`}</p>
              <p className="mt-3 text-sm text-gold">{t('calendar.tasks', { done: e.done, total: e.total })}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="px-4"><PrimaryButton>＋ {t('calendar.add')}</PrimaryButton></div>
    </div>
  )
}
