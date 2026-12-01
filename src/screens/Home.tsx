import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Logo } from '../components/Logo'

const schedule = [
  { time: '9:00 AM', title: 'Sunday Service', type: 'Service', place: 'Main Sanctuary' },
  { time: '1:00 PM', title: 'Hospital Visit', type: 'Visit', place: 'Bacolod City' },
  { time: '6:30 PM', title: 'Bible Study', type: 'Bible Study', place: 'Fellowship Hall' },
]
const sermons = ['The Good Shepherd (John 10)', 'Faith in the Storm (Mark 4)', 'Grace Upon Grace (John 1)']
const studies = ['Wednesday Bible Study · 4 questions', 'Youth Fellowship · 7 questions']

export default function Home() {
  const { t } = useTranslation()
  const quick = [
    { to: '/sermon', label: t('home.newSermon'), icon: '▤', style: 'bg-gold text-gold-ink' },
    { to: '/study?mode=listen', label: t('home.listen'), icon: '◉', style: 'bg-red text-white' },
    { to: '/bible', label: t('home.openBible'), icon: '✝', style: 'bg-card-2 text-text' },
    { to: '/study', label: t('home.askAi'), icon: '✦', style: 'bg-blue text-white' },
  ]
  return (
    <div className="space-y-6 p-4">
      <header className="flex items-center gap-3">
        <Logo />
        <div className="flex-1">
          <p className="text-lg font-semibold">{t('home.greeting', { name: 'Pastor' })}</p>
          <p className="text-sm text-muted">{t('app.tagline')}</p>
        </div>
        <Link to="/settings" className="flex min-h-11 items-center rounded-xl bg-card px-4 text-sm text-muted">{t('home.settings')}</Link>
      </header>

      <section className="rounded-2xl bg-gold p-4 text-gold-ink">
        <p className="text-xs font-semibold uppercase tracking-wide">{t('home.nextReminder')}</p>
        <p className="mt-1 text-xl font-bold">Sunday Service · in 1 hour</p>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t('home.quick')}</h2>
        <div className="grid grid-cols-2 gap-3">
          {quick.map((q) => (
            <Link key={q.label} to={q.to} className={`flex min-h-24 flex-col items-start justify-between rounded-2xl p-4 text-left font-semibold ${q.style}`}>
              <span className="text-2xl">{q.icon}</span>
              {q.label}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t('home.today')}</h2>
        <div className="space-y-2">
          {schedule.map((e) => (
            <div key={e.title} className="flex items-center gap-3 rounded-2xl bg-card p-4">
              <div className="flex-1">
                <p className="font-semibold">{e.title}</p>
                <p className="text-sm text-muted">{e.type} · {e.place}</p>
              </div>
              <p className="text-sm text-muted">{e.time}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t('home.recentSermons')}</h2>
        <div className="space-y-2">
          {sermons.map((s) => (
            <div key={s} className="rounded-2xl bg-card p-4">{s}</div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t('home.savedStudies')}</h2>
        <div className="space-y-2">
          {studies.map((s) => (
            <div key={s} className="rounded-2xl bg-card p-4">{s}</div>
          ))}
        </div>
      </section>
    </div>
  )
}
