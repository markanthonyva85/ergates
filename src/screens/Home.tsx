import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Logo } from '../components/Logo'
import { Icon, SectionTitle, type IconName } from '../components/ui'
import { SlideView } from '../components/SlideView'
import { eventsOn, fmtTime, nextEvent, ymd, parse } from '../dates'
import { useStore } from '../store'

export default function Home() {
  const { t } = useTranslation()
  const { events, profile, sermons, sessions } = useStore()
  const todayList = eventsOn(events, ymd(new Date()))
  const next = nextEvent(events)
  const nextWhen = next ? (next.date === ymd(new Date()) ? t('home.todayAt', { time: fmtTime(next.event.time) }) : `${parse(next.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })} · ${fmtTime(next.event.time)}`) : ''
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
          <p className="font-display text-xl font-semibold leading-tight">{t('home.greeting', { name: profile?.name ?? '' })}</p>
          <p className="text-sm text-muted">{profile?.church || t('app.tagline')}</p>
        </div>
        <Link to="/settings" aria-label={t('home.settings')} className="btn3d btn3d-steel btn3d-sm h-12 w-12">
          <Icon name="sliders" size={22} />
        </Link>
      </header>

      <Link to="/calendar" className="btn3d relative min-h-36 items-end justify-start overflow-hidden p-5 text-left">
        <span className="font-display pointer-events-none absolute -right-2 -top-8 select-none text-[11rem] font-semibold leading-none text-black/10">ε</span>
        <div className="relative w-full">
          <p className="flex items-center gap-2 text-sm font-semibold"><Icon name="bell" size={18} />{t('home.nextReminder')}</p>
          <p className="font-display mt-1 text-3xl font-semibold leading-tight">{next ? next.event.title : t('home.noneUpcoming')}</p>
          <p className="mt-1 font-semibold opacity-80">{next ? nextWhen : t('home.noneHint')}</p>
        </div>
      </Link>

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
        <Link to="/browser" className="btn3d btn3d-steel mt-6 min-h-14 w-full gap-3"><Icon name="external" size={20} />{t('home.browser', 'Open Browser')}</Link>
      </section>

      <section>
        <SectionTitle>{t('home.today')}</SectionTitle>
        {todayList.length === 0 ? (
          <Link to="/calendar" className="inset block p-5 text-center text-muted">{t('home.nothingToday')}</Link>
        ) : (
          <div className="surface divide-y divide-line">
            {todayList.map((e) => (
              <Link to="/calendar" key={e.id} className="flex items-center gap-4 p-4">
                <div className="w-16 text-center">
                  <p className="font-display text-xl font-semibold leading-none text-gold">{fmtTime(e.time).split(' ')[0]}</p>
                  <p className="mt-1 text-xs font-semibold text-muted">{fmtTime(e.time).split(' ')[1]}</p>
                </div>
                <div>
                  <p className="font-semibold">{e.title}</p>
                  <p className="text-sm text-muted">{e.type}{e.place && ` · ${e.place}`}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionTitle>{t('home.recentSermons')}</SectionTitle>
        {sermons.length === 0 ? <Link to="/sermon" className="inset block p-5 text-center text-muted">{t('sermon.none', 'No sermons yet. Tap New Sermon to start.')}</Link> : (
          <div className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-3">
            {sermons.slice(0, 6).map((x) => (
              <Link key={x.id} to={`/sermon/${x.id}`} className="surface w-56 shrink-0 p-3">
                <div className="overflow-hidden rounded-lg"><SlideView slide={x.slides[0] ?? { id: 'x', kind: 'title', title: x.title, body: '' }} theme={x.theme} font={x.font} /></div>
                <p className="mt-2 truncate font-semibold">{x.title}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionTitle>{t('home.savedStudies')}</SectionTitle>
        {sessions.length === 0 ? <Link to="/study?mode=listen" className="inset block p-5 text-center text-muted">{t('study.noSessions', 'Finished sessions appear here.')}</Link> : (
          <div className="space-y-3">
            {sessions.slice(0, 4).map((x) => (
              <Link key={x.id} to="/study?mode=listen" className="surface flex items-center justify-between p-4"><span>{x.title} · {x.qa.length} questions</span><Icon name="chevron" size={20} /></Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
