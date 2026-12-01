import type { ReactNode } from 'react'
import i18n from '../i18n'

export function toast(msg: string) {
  window.dispatchEvent(new CustomEvent('ergates-toast', { detail: msg }))
}

export function soon() {
  window.dispatchEvent(new CustomEvent('ergates-toast', { detail: i18n.t('common.soon') }))
}

const paths: Record<string, ReactNode> = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  calendar: (<><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>),
  sermon: (<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M12 16v4M8 20h8" /></>),
  bible: (<><path d="M5 4h13a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1z" /><path d="M12 8v6M9.5 10.5h5" /></>),
  study: (<><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>),
  mic: (<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>),
  camera: (<><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.5" r="3.5" /></>),
  keyboard: (<><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" /></>),
  search: (<><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>),
  sliders: (<><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>),
  chevron: <path d="M9 6l6 6-6 6" />,
  back: <path d="M15 6l-6 6 6 6" />,
  bookmark: <path d="M7 4h10v17l-5-4-5 4z" />,
  note: <path d="M5 4h14v12l-4 4H5zM15 20v-4h4" />,
  compare: (<><rect x="3" y="5" width="8" height="14" rx="1.5" /><rect x="13" y="5" width="8" height="14" rx="1.5" /></>),
  send: <path d="M4 12l16-8-6 16-2-7z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  volume: <path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6" />,
  bell: <path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" />,
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>),
  lock: (<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>),
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  heart: <path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" />,
  copy: (<><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>),
  highlight: <path d="M4 20h8M14 4l6 6-8 8H8v-4zM13 5l6 6" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  play: <path d="M7 4l13 8-13 8z" />,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  pause: <path d="M7 4v16M17 4v16" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="1" />,
  file: <path d="M6 3h8l4 4v14H6zM14 3v4h4" />,
  book: <path d="M5 4h13a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1z" />,
}

export type IconName = keyof typeof paths

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

export function ScreenHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-3 px-5 pb-2 pt-6">
      <div>
        <h1 className="font-display text-4xl font-semibold leading-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </header>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-display mb-3 text-xl font-semibold text-gold">{children}</h2>
}

export function Chip({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`btn3d btn3d-sm ${active ? '' : 'btn3d-steel'} inline-flex min-h-10 shrink-0 px-4 text-sm font-semibold`}>
      {children}
    </button>
  )
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/65" onClick={onClose}>
      <div className="surface max-h-[92%] w-full max-w-xl overflow-y-auto rounded-b-none p-5 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn3d btn3d-steel btn3d-sm h-11 w-11"><span className="text-xl leading-none">×</span></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-muted">{label}</span>
      {children}
    </label>
  )
}

export const inputCls = 'inset block min-h-12 w-full bg-transparent px-4 text-base text-text outline-none placeholder:text-muted/70 focus:shadow-[inset_0_0_0_2px_var(--color-gold)]'

export function PrimaryButton({ children, tone = 'gold', icon, onClick, type = 'button' }: { children: ReactNode; tone?: 'gold' | 'red' | 'blue' | 'steel'; icon?: IconName; onClick?: () => void; type?: 'button' | 'submit' }) {
  const t = { gold: '', red: 'btn3d-red', blue: 'btn3d-blue', steel: 'btn3d-steel' }[tone]
  return (
    <button type={type} onClick={onClick} className={`btn3d ${t} min-h-16 w-full px-5 text-lg`}>
      {icon && <Icon name={icon} size={22} />}
      {children}
    </button>
  )
}
