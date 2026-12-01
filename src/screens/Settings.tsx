import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ScreenHeader } from '../components/ui'

const rows: [string, string][] = [
  ['profile', 'Pastor · Feleo Worship Center'],
  ['language', 'English'],
  ['bibleVersion', 'KJV'],
  ['reminders', '1 hour before'],
  ['ai', 'Short answers · English'],
  ['teaching', 'Church teaching notes'],
  ['security', 'App lock on'],
  ['privacy', 'What is stored and how to delete it'],
  ['usage', '12% of this month used'],
  ['feedback', 'Tell us what to fix'],
]

export default function Settings() {
  const { t } = useTranslation()
  return (
    <div className="space-y-3 pb-4">
      <ScreenHeader title={t('home.settings')} action={<Link to="/" className="flex min-h-11 items-center rounded-xl bg-card px-4 text-sm text-muted">{t('settings.back')}</Link>} />
      <div className="space-y-2 px-4">
        {rows.map(([k, v]) => (
          <div key={k} className="flex min-h-16 items-center justify-between rounded-2xl bg-card px-4">
            <div>
              <p className="font-semibold">{t(`settings.${k}`)}</p>
              <p className="text-sm text-muted">{v}</p>
            </div>
            <span className="text-muted">›</span>
          </div>
        ))}
      </div>
    </div>
  )
}
