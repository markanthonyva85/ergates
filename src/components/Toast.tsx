import { useEffect, useState } from 'react'

export function Toast() {
  const [msg, setMsg] = useState('')
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const on = (e: Event) => { setMsg((e as CustomEvent<string>).detail); clearTimeout(t); t = setTimeout(() => setMsg(''), 2200) }
    window.addEventListener('ergates-toast', on)
    return () => { window.removeEventListener('ergates-toast', on); clearTimeout(t) }
  }, [])
  if (!msg) return null
  return <div className="surface fixed inset-x-6 bottom-28 z-50 mx-auto max-w-sm px-5 py-4 text-center font-semibold text-gold">{msg}</div>
}
