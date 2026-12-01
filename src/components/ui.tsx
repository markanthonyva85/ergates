import type { ReactNode } from 'react'

export function ScreenHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-3 px-4 pb-2 pt-5">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </header>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{children}</h2>
}

export function Chip({ active, children }: { active?: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium ${active ? 'bg-gold text-gold-ink' : 'bg-card-2 text-muted'}`}>
      {children}
    </span>
  )
}

export function PrimaryButton({ children, tone = 'gold' }: { children: ReactNode; tone?: 'gold' | 'red' | 'blue' }) {
  const t = { gold: 'bg-gold text-gold-ink', red: 'bg-red text-white', blue: 'bg-blue text-white' }[tone]
  return <button className={`flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold ${t}`}>{children}</button>
}
