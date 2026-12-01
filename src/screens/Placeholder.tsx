import { useTranslation } from 'react-i18next'

export default function Placeholder({ tab }: { tab: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center">
      <p className="text-2xl font-semibold text-gold">{t(`tabs.${tab}`)}</p>
      <p className="text-muted">{t('soon')}</p>
    </div>
  )
}
