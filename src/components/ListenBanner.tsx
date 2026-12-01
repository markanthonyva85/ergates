import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../store'

export function ListenBanner() {
  const { live } = useStore()
  const { pathname, search } = useLocation()
  if (!live.on || (pathname === '/study' && search.includes('listen'))) return null
  return (
    <Link to="/study?mode=listen" className="fixed inset-x-0 top-0 z-30 flex min-h-10 items-center justify-center gap-2 bg-red px-4 pt-[env(safe-area-inset-top)] text-sm font-bold text-white">
      <span className={live.paused ? '' : 'animate-pulse'}>●</span>{live.paused ? 'Listening paused' : 'Listening'} · tap to open
    </Link>
  )
}
