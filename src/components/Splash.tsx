import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import logo from '../assets/ergates-logo.jpg'

export function Splash({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation()
  const [phase, setPhase] = useState<'show' | 'leave' | 'gone'>('show')

  useEffect(() => {
    const a = setTimeout(() => setPhase('leave'), 3200)
    const b = setTimeout(() => setPhase('gone'), 3900)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [])

  return (
    <>
      {children}
      {phase !== 'gone' && (
        <div className={`splash ${phase === 'leave' ? 'splash-leave' : ''}`} aria-hidden="true">
          <div className="splash-logo">
            <img src={logo} alt="" width={168} height={168} />
            <span className="splash-shine" />
          </div>
          <h1 className="splash-name font-display">{t('app.name')}</h1>
          <p className="splash-tag">{t('app.tagline')}</p>
          <span className="splash-beta">{t('app.beta')}</span>
          <p className="splash-credit">{t('app.builtBy')}</p>
        </div>
      )}
    </>
  )
}
