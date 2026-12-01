import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PrimaryButton, ScreenHeader, SectionTitle } from '../components/ui'

function Tabs({ mode }: { mode: string }) {
  const { t } = useTranslation()
  const cls = (on: boolean) => `flex min-h-12 flex-1 items-center justify-center rounded-xl font-semibold ${on ? 'bg-gold text-gold-ink' : 'text-muted'}`
  return (
    <div className="mx-4 flex gap-1 rounded-2xl bg-card p-1">
      <Link to="/study" className={cls(mode !== 'listen')}>{t('study.ask')}</Link>
      <Link to="/study?mode=listen" className={cls(mode === 'listen')}>{t('study.listen')}</Link>
    </div>
  )
}

function Ask() {
  const { t } = useTranslation()
  return (
    <div className="space-y-4 px-4">
      <div className="ml-10 rounded-2xl bg-card-2 p-4">Who is the good shepherd?</div>
      <div className="mr-4 space-y-3 rounded-2xl bg-card p-4">
        <p className="leading-relaxed">Jesus calls himself the good shepherd, the one who lays down his life for his sheep and knows them by name.</p>
        <div className="flex flex-wrap gap-2">
          {['John 10:11', 'John 10:14', 'Psalm 23:1', 'Ezekiel 34:11'].map((r) => (
            <span key={r} className="rounded-full bg-gold px-3 py-1.5 text-sm font-semibold text-gold-ink">{r}</span>
          ))}
        </div>
        <div className="flex gap-4 text-sm text-muted">
          <span>🔊 {t('study.readAloud')}</span><span>{t('study.save')}</span>
        </div>
      </div>
      <div className="flex gap-2">
        <div className="flex min-h-14 flex-1 items-center rounded-2xl bg-card px-4 text-muted">{t('study.askHint')}</div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue text-xl text-white">●</div>
      </div>
    </div>
  )
}

function Listen() {
  const { t } = useTranslation()
  return (
    <div className="space-y-5 px-4">
      <PrimaryButton tone="red">◉ {t('study.start')}</PrimaryButton>
      <div className="rounded-2xl bg-card p-4 text-sm text-muted">{t('study.listenNote')}</div>
      <section>
        <SectionTitle>{t('study.lastSession')}</SectionTitle>
        <div className="space-y-3 rounded-2xl bg-card p-4">
          <p className="text-sm text-muted">{t('study.heard')}</p>
          <p className="italic">“Ano ang buot silingon sang pagkabanhaw?”</p>
          <div className="rounded-xl bg-card-2 p-3">
            <p className="text-sm font-semibold text-gold">{t('study.answer')}</p>
            <p className="mt-1">The resurrection is Jesus rising bodily from death, and the promise that believers will rise too.</p>
            <p className="mt-2 text-sm text-gold">1 Corinthians 15:20 · John 11:25</p>
          </div>
        </div>
      </section>
      <section>
        <SectionTitle>{t('home.savedStudies')}</SectionTitle>
        <div className="space-y-2">
          {['Wednesday Bible Study · 4 questions', 'Youth Fellowship · 7 questions'].map((s) => (
            <div key={s} className="rounded-2xl bg-card p-4">{s}</div>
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
    <div className="space-y-4 pb-4">
      <ScreenHeader title={t('tabs.study')} sub={t('study.sub')} />
      <Tabs mode={mode} />
      {mode === 'listen' ? <Listen /> : <Ask />}
    </div>
  )
}
