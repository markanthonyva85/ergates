import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Logo } from '../components/Logo'
import { Icon, SectionTitle, type IconName } from '../components/ui'

const schedule = [
  { time: '9:00', ap: 'AM', title: 'Sunday Service', type: 'Service', place: 'Main Sanctuary' },
  { time: '1:00', ap: 'PM', title: 'Hospital Visit', type: 'Visit', place: 'Bacolod City' },
  { time: '6:30', ap: 'PM', title: 'Bible Study', type: 'Bible Study', place: 'Fellowship Hall' },
]
const sermons = [
  { title: 'The Good Shepherd', ref: 'John 10' },
  { title: 'Faith in the Storm', ref: 'Mark 4' },
  { title: 'Grace Upon Grace', ref: 'John 1' },
]
const studies = ['Wednesday Bible Study · 4 questions', 'Youth Fellowship · 7 questions']

export default function Home() {
  const { t } = useTranslation()
  const quick: { to: string; label: string; icon: IconName; cls: string }[] = [
    { to: '/sermon', label: t('home.newSermon'), icon: 'sermon', cls: '' },
    { to: '/study?mode=listen', label: t('home.listen'), icon: 'mic', cls: 'btn3d-red' },
    { to: '/bible', label: t('home.openBible'), icon: 'bible', cls: 'btn3d-steel' },
    { to: '/study', label: t('home.askAi'), icon: 'study', cls: 'btn3d-blue' },
  ]
  return (
    <div className="space-y-8 px-5 pb-6 pt-5">
      <header className="flex items-center gap-3">
        <Logo size={48} />
        <div className="flex-1">
          <p className="font-display text-xl font-semibold leading-tight">{t('home.greeting', { name: 'Pastor' })}</p>
          <p className="text-sm text-muted">{t('app.tagline')}</p>
        </div>
        <Link to="/settings" aria-label={t('home.settings')} className="btn3d btn3d-steel btn3d-sm h-12 w-12">
          <Icon name="sliders" size={22} />
        </Link>
      </header>

      <section className="btn3d relative min-h-36 items-end justify-start overflow-hidden p-5 text-left">
        <span className="font-display pointer-events-none absolute -right-2 -top-8 select-none text-[11rem] font-semibold leading-none text-black/10">ε</span>
        <div className="relative w-full">
          <p className="flex items-center gap-2 text-sm font-semibold"><Icon name="bell" size={18} />{t('home.nextReminder')}</p>
          <p className="font-display mt-1 text-3xl font-semibold leading-tight">Sunday Service</p>
          <p className="mt-1 font-semibold opacity-80">in 1 hour · 9:00 AM</p>
        </div>
      </section>

      <section>
        <SectionTitle>{t('home.quick')}</SectionTitle>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6">
          {quick.map((q) => (
            <Link key={q.label} to={q.to} className={`btn3d ${q.cls} min-h-28 flex-col items-start justify-between gap-3 p-4 text-left text-base`}>
              <span className="disc h-11 w-11"><Icon name={q.icon} size={24} /></span>
              {q.label}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>{t('home.today')}</SectionTitle>
        <div className="surface divide-y divide-line">
          {schedule.map((e) => (
            <div key={e.title} className="flex items-center gap-4 p-4">
              <div className="w-14 text-center">
                <p className="font-display text-xl font-semibold leading-none text-gold">{e.time}</p>
                <p className="mt-1 text-xs font-semibold text-muted">{e.ap}</p>
              </div>
              <div>
                <p className="font-semibold">{e.title}</p>
                <p className="text-sm text-muted">{e.type} · {e.place}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>{t('home.recentSermons')}</SectionTitle>
        <div className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-3">
          {sermons.map((s) => (
            <div key={s.title} className="surface flex aspect-video w-56 shrink-0 flex-col justify-between p-4">
              <Icon name="sermon" size={20} />
              <div>
                <p className="font-display text-lg font-semibold leading-tight">{s.title}</p>
                <p className="text-sm text-gold">{s.ref}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>{t('home.savedStudies')}</SectionTitle>
        <div className="space-y-3">
          {studies.map((s) => (
            <div key={s} className="surface flex items-center justify-between p-4">
              <span>{s}</span>
              <span className="text-muted"><Icon name="chevron" size={20} /></span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
