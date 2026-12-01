import { useTranslation } from 'react-i18next'
import { Icon, PrimaryButton, ScreenHeader, SectionTitle, soon, type IconName } from '../components/ui'

const sermons = [
  { title: 'The Good Shepherd', ref: 'John 10', slides: 12, date: 'Nov 29' },
  { title: 'Faith in the Storm', ref: 'Mark 4', slides: 9, date: 'Nov 22' },
  { title: 'Grace Upon Grace', ref: 'John 1', slides: 11, date: 'Nov 15' },
  { title: 'Walking on Water', ref: 'Matthew 14', slides: 8, date: 'Nov 8' },
]

export default function Sermon() {
  const { t } = useTranslation()
  const inputs: { icon: IconName; label: string; hint: string }[] = [
    { icon: 'keyboard', label: t('sermon.type'), hint: t('sermon.typeHint') },
    { icon: 'camera', label: t('sermon.photo'), hint: t('sermon.photoHint') },
    { icon: 'mic', label: t('sermon.voice'), hint: t('sermon.voiceHint') },
  ]
  return (
    <div className="space-y-8 pb-6">
      <ScreenHeader title={t('tabs.sermon')} sub={t('sermon.sub')} />
      <section className="space-y-5 px-5">
        <SectionTitle>{t('sermon.newFrom')}</SectionTitle>
        {inputs.map((i) => (
          <button key={i.label} onClick={soon} className="btn3d btn3d-steel min-h-20 w-full justify-start gap-4 px-4 text-left">
            <span className="disc disc-gold h-12 w-12"><Icon name={i.icon} size={24} /></span>
            <span>
              <span className="block text-base">{i.label}</span>
              <span className="block text-sm font-normal text-muted">{i.hint}</span>
            </span>
          </button>
        ))}
      </section>
      <section className="px-5">
        <SectionTitle>{t('sermon.saved')}</SectionTitle>
        <div className="grid grid-cols-2 gap-4">
          {sermons.map((s) => (
            <button key={s.title} onClick={soon} className="surface flex flex-col gap-3 p-3 text-left">
              <div className="inset flex aspect-video flex-col justify-between p-3">
                <span className="text-gold"><Icon name="sermon" size={16} /></span>
                <p className="font-display text-sm font-semibold leading-tight">{s.title}</p>
              </div>
              <div>
                <p className="text-sm font-semibold">{s.ref}</p>
                <p className="text-xs text-muted">{t('sermon.slides', { count: s.slides })} · {s.date}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
      <div className="px-5"><PrimaryButton icon="plus" onClick={soon}>{t('home.newSermon')}</PrimaryButton></div>
    </div>
  )
}
