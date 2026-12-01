import { useTranslation } from 'react-i18next'
import { PrimaryButton, ScreenHeader, SectionTitle } from '../components/ui'

const sermons = [
  { title: 'The Good Shepherd', ref: 'John 10', slides: 12, date: 'Nov 29' },
  { title: 'Faith in the Storm', ref: 'Mark 4', slides: 9, date: 'Nov 22' },
  { title: 'Grace Upon Grace', ref: 'John 1', slides: 11, date: 'Nov 15' },
]

export default function Sermon() {
  const { t } = useTranslation()
  const inputs = [
    { icon: '⌨', label: t('sermon.type'), hint: t('sermon.typeHint') },
    { icon: '◙', label: t('sermon.photo'), hint: t('sermon.photoHint') },
    { icon: '●', label: t('sermon.voice'), hint: t('sermon.voiceHint') },
  ]
  return (
    <div className="space-y-6 pb-4">
      <ScreenHeader title={t('tabs.sermon')} sub={t('sermon.sub')} />
      <section className="space-y-2 px-4">
        <SectionTitle>{t('sermon.newFrom')}</SectionTitle>
        {inputs.map((i) => (
          <div key={i.label} className="flex min-h-20 items-center gap-4 rounded-2xl bg-card p-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-card-2 text-xl text-gold">{i.icon}</span>
            <div>
              <p className="font-semibold">{i.label}</p>
              <p className="text-sm text-muted">{i.hint}</p>
            </div>
          </div>
        ))}
      </section>
      <section className="px-4">
        <SectionTitle>{t('sermon.saved')}</SectionTitle>
        <div className="space-y-2">
          {sermons.map((s) => (
            <div key={s.title} className="flex items-center justify-between rounded-2xl bg-card p-4">
              <div>
                <p className="font-semibold">{s.title}</p>
                <p className="text-sm text-muted">{s.ref} · {t('sermon.slides', { count: s.slides })}</p>
              </div>
              <p className="text-sm text-muted">{s.date}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="px-4"><PrimaryButton>＋ {t('home.newSermon')}</PrimaryButton></div>
    </div>
  )
}
