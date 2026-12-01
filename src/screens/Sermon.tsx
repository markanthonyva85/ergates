import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon, PrimaryButton, ScreenHeader, SectionTitle } from '../components/ui'
import { SlideView } from '../components/SlideView'
import { deleteSermon, useStore } from '../store'

export default function Sermon() {
  const { t } = useTranslation()
  const { sermons } = useStore()
  const nav = useNavigate()
  return (
    <div className="space-y-8 pb-6">
      <ScreenHeader title={t('tabs.sermon')} sub={t('sermon.sub')} />
      <div className="px-5"><PrimaryButton icon="plus" onClick={() => nav('/sermon/new')}>{t('home.newSermon')}</PrimaryButton></div>
      <section className="px-5">
        <SectionTitle>{t('sermon.saved')}</SectionTitle>
        {sermons.length === 0 ? <div className="inset p-5 text-center text-muted">{t('sermon.none', 'No sermons yet. Tap New Sermon to start.')}</div> : (
          <div className="grid grid-cols-2 gap-4">
            {sermons.map((s) => (
              <div key={s.id} className="surface flex flex-col gap-3 p-3">
                <Link to={`/sermon/${s.id}`} className="block">
                  <div className="overflow-hidden rounded-lg"><SlideView slide={s.slides[0] ?? { id: 'x', kind: 'title', title: s.title, body: '' }} theme={s.theme} font={s.font} /></div>
                  <p className="mt-3 font-semibold leading-tight">{s.title}</p>
                  <p className="text-xs text-muted">{t('sermon.slides', { count: s.slides.length })} · {new Date(s.ts).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>
                </Link>
                <button aria-label="Delete sermon" onClick={() => { if (window.confirm(`Delete "${s.title}"?`)) deleteSermon(s.id) }} className="self-end text-muted"><Icon name="trash" size={18} /></button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
