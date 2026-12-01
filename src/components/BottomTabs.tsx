import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon, type IconName } from './ui'

const tabs: { to: string; key: string; icon: IconName }[] = [
  { to: '/', key: 'home', icon: 'home' },
  { to: '/calendar', key: 'calendar', icon: 'calendar' },
  { to: '/sermon', key: 'sermon', icon: 'sermon' },
  { to: '/bible', key: 'bible', icon: 'bible' },
  { to: '/study', key: 'study', icon: 'study' },
]

export function BottomTabs() {
  const { t } = useTranslation()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 mx-auto flex max-w-xl px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2"
      style={{ background: 'linear-gradient(180deg, #131a2b, #0b101d)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.1), 0 -10px 24px rgba(0,0,0,.55)' }}>
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end={tab.to === '/'} className="flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold">
          {({ isActive }) => (
            <>
              <span className={`flex h-9 w-12 items-center justify-center rounded-xl ${isActive ? 'btn3d btn3d-sm' : 'text-muted'}`}>
                <Icon name={tab.icon} size={22} />
              </span>
              <span className={isActive ? 'text-gold' : 'text-muted'}>{t(`tabs.${tab.key}`)}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
