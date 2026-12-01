import { useTranslation } from 'react-i18next'
import { Logo } from '../components/Logo'

const schedule = [
  { time: '9:00 AM', title: 'Sunday Service', place: 'Main Sanctuary', color: 'bg-blue' },
  { time: '1:00 PM', title: 'Hospital Visit', place: 'Bacolod City', color: 'bg-green' },
  { time: '6:30 PM', title: 'Bible Study', place: 'Fellowship Hall', color: 'bg-purple' },
]
const sermons = ['The Good Shepherd (John 10)', 'Faith in the Storm (Mark 4)', 'Grace Upon Grace (John 1)']
const studies = ['Wednesday Bible Study · 4 questions', 'Youth Fellowship · 7 questions']

export default function Home() {
  const { t } = useTranslation()
  const quick = [
    { label: t('home.newSermon'), icon: '▤', style: 'bg-gold text-gold-ink' },
    { label: t('home.listen'), icon: '◉', style: 'bg-red text-white' },
    { label: t('home.openBible'), icon: '✝', style: 'bg-card-2 text-text' },
    { label: t('home.askAi'), icon: '✦', style: 'bg-blue text-white' },
  ]
  return (
    <div className="space-y-6 p-4">
      <header className="flex items-center gap-3">
        <Logo />
        <div className="flex-1">
          <p className="text-lg font-semibold">{t('home.greeting', { name: 'Pastor' })}</p>
          <p className="text-sm text-muted">{t('app.tagline')}</p>
        </div>
        <button className="min-h-11 rounded-xl bg-card px-4 text-sm text-muted">{t('home.settings')}</button>
      </header>

      <section className="rounded-2xl bg-gold p-4 text-gold-ink">
        <p className="text-xs font-semibold uppercase tracking-wide">{t('home.nextReminder')}</p>
        <p className="mt-1 text-xl font-bold">Sunday Service · in 1 hour</p>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t('home.quick')}</h2>
        <div className="grid grid-cols-2 gap-3">
          {quick.map((q) => (
            <button key={q.label} className={`flex min-h-24 flex-col items-start justify-between rounded-2xl p-4 text-left font-semibold ${q.style}`}>
              <span className="text-2xl">{q.icon}</span>
              {q.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t('home.today')}</h2>
        <div className="space-y-2">
          {schedule.map((e) => (
            <div key={e.title} className="flex items-center gap-3 rounded-2xl bg-card p-4">
              <span className={`h-10 w-1.5 rounded-full ${e.color}`} />
              <div className="flex-1">
                <p className="font-semibold">{e.title}</p>
                <p className="text-sm text-muted">{e.place}</p>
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
