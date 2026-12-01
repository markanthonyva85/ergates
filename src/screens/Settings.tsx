import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon, ScreenHeader, type IconName } from '../components/ui'

const rows: [string, IconName, string][] = [
  ['profile', 'user', 'Pastor · Feleo Worship Center'],
  ['language', 'globe', 'English'],
  ['bibleVersion', 'book', 'KJV'],
  ['reminders', 'bell', '1 hour before'],
  ['ai', 'study', 'Short answers · English'],
  ['teaching', 'heart', 'Church teaching notes'],
  ['security', 'lock', 'App lock on'],
  ['privacy', 'shield', 'What is stored and how to delete it'],
  ['usage', 'chart', '12% of this month used'],
  ['feedback', 'chat', 'Tell us what to fix'],
]

export default function Settings() {
  const { t } = useTranslation()
  return (
    <div className="space-y-4 pb-6">
      <ScreenHeader title={t('home.settings')} action={<Link to="/" aria-label={t('settings.back')} className="btn3d btn3d-steel btn3d-sm h-12 w-12"><Icon name="back" size={22} /></Link>} />
      <div className="space-y-4 px-5">
        {rows.map(([k, icon, v]) => (
          <div key={k} className="surface flex min-h-20 items-center gap-4 px-4">
            <span className="disc disc-gold h-11 w-11 shrink-0"><Icon name={icon} size={22} /></span>
            <div className="flex-1">
              <p className="font-semibold">{t(`settings.${k}`)}</p>
              <p className="text-sm text-muted">{v}</p>
            </div>
            <span className="text-muted"><Icon name="chevron" size={20} /></span>
          </div>
        ))}
      </div>
      <p className="px-5 pt-2 text-center text-xs text-muted">Ergates 0.1 · build {__BUILD__}</p>
    </div>
  )
}
