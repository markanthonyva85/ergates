import { useEffect } from 'react'
import i18n from '../i18n'
import Welcome from '../screens/Welcome'
import { useStore } from '../store'

export function Gate({ children }: { children: React.ReactNode }) {
  const { profile, unlocked } = useStore()
  useEffect(() => { if (profile?.lang) i18n.changeLanguage(profile.lang) }, [profile?.lang])
  const open = profile && (!profile.hash || unlocked)
  return open ? <>{children}</> : <Welcome />
}
