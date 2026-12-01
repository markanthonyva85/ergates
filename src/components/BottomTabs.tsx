import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

const tabs = [
  { to: '/', key: 'home', icon: '⌂' },
  { to: '/calendar', key: 'calendar', icon: '▦' },
  { to: '/sermon', key: 'sermon', icon: '▤' },
  { to: '/bible', key: 'bible', icon: '✝' },
  { to: '/study', key: 'study', icon: '✦' },
]

export function BottomTabs() {
  const { t } = useTranslation()
  return (
    <nav className="fixed inset-x-0 bottom-0 flex border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.to === '/'}
          className={({ isActive }) =>
            `flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium ${
              isActive ? 'text-gold' : 'text-muted'
            }`
          }
        >
          <span className="text-xl leading-none">{tab.icon}</span>
          {t(`tabs.${tab.key}`)}
        </NavLink>
      ))}
    </nav>
  )
}
