import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon, ScreenHeader, SectionTitle, soon } from '../components/ui'

function Tabs({ mode }: { mode: string }) {
  const { t } = useTranslation()
  const cls = (on: boolean) => `flex min-h-12 flex-1 items-center justify-center rounded-xl font-semibold ${on ? 'btn3d btn3d-sm' : 'text-muted'}`
  return (
    <div className="inset mx-5 flex gap-1 p-1.5">
      <Link to="/study" className={cls(mode !== 'listen')}>{t('study.ask')}</Link>
      <Link to="/study?mode=listen" className={cls(mode === 'listen')}>{t('study.listen')}</Link>
    </div>
  )
}

function Ask() {
  const { t } = useTranslation()
  return (
    <div className="space-y-5 px-5">
      <div className="ml-12 rounded-2xl rounded-br-md bg-card-2 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.08)]">Who is the good shepherd?</div>
      <div className="surface mr-4 space-y-4 rounded-bl-md p-4">
        <p className="font-display text-lg leading-relaxed">Jesus calls himself the good shepherd, the one who lays down his life for his sheep and knows them by name.</p>
        <div className="flex flex-wrap gap-3 pb-1">
          {['John 10:11', 'John 10:14', 'Psalm 23:1', 'Ezekiel 34:11'].map((r) => (
            <button key={r} onClick={soon} className="btn3d btn3d-sm min-h-10 px-3 text-sm">{r}</button>
          ))}
        </div>
        <div className="flex gap-5 text-sm text-muted">
          <button onClick={soon} className="flex items-center gap-2"><Icon name="volume" size={18} />{t('study.readAloud')}</button>
          <button onClick={soon} className="flex items-center gap-2"><Icon name="bookmark" size={18} />{t('study.save')}</button>
        </div>
      </div>
      <div className="flex items-center gap-3 pt-2">
        <button onClick={soon} className="inset flex min-h-14 flex-1 items-center px-4 text-left text-muted">{t('study.askHint')}</button>
        <button onClick={soon} className="btn3d btn3d-blue h-14 w-14 rounded-full"><Icon name="mic" size={24} /></button>
      </div>
    </div>
  )
}

function Listen() {
  const { t } = useTranslation()
  return (
    <div className="space-y-7 px-5">
      <div className="flex flex-col items-center gap-5 py-4">
        <div className="relative grid h-44 w-44 place-items-center">
          <span className="pulse-ring absolute inset-0 rounded-full border-2 border-red/60" />
          <span className="pulse-ring absolute inset-0 rounded-full border-2 border-red/40" style={{ animationDelay: '1.2s' }} />
          <button onClick={soon} className="btn3d btn3d-red h-32 w-32 rounded-full"><Icon name="mic" size={52} /></button>
        </div>
        <p className="font-display text-2xl font-semibold">{t('study.start')}</p>
      </div>
      <div className="inset p-4 text-sm leading-relaxed text-muted">{t('study.listenNote')}</div>
      <section>
        <SectionTitle>{t('study.lastSession')}</SectionTitle>
        <div className="surface space-y-4 p-4">
          <p className="text-sm text-muted">{t('study.heard')}</p>
          <p className="font-display text-lg italic">“Ano ang buot silingon sang pagkabanhaw?”</p>
          <div className="inset p-4">
            <p className="text-sm font-semibold text-gold">{t('study.answer')}</p>
            <p className="mt-1 leading-relaxed">The resurrection is Jesus rising bodily from death, and the promise that believers will rise too.</p>
            <p className="mt-3 text-sm font-semibold text-gold">1 Corinthians 15:20 · John 11:25</p>
          </div>
        </div>
      </section>
      <section>
        <SectionTitle>{t('home.savedStudies')}</SectionTitle>
        <div className="space-y-3">
          {['Wednesday Bible Study · 4 questions', 'Youth Fellowship · 7 questions'].map((s) => (
            <div key={s} className="surface flex items-center justify-between p-4"><span>{s}</span><Icon name="chevron" size={20} /></div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default function Study() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const mode = params.get('mode') ?? 'ask'
  return (
    <div className="space-y-5 pb-6">
      <ScreenHeader title={t('tabs.study')} sub={t('study.sub')} />
      <Tabs mode={mode} />
      {mode === 'listen' ? <Listen /> : <Ask />}
    </div>
  )
}
