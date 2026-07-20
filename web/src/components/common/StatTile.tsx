import clsx from 'clsx'
import type { ReactNode } from 'react'

interface StatTileProps {
  label: string
  value: ReactNode
  icon?: ReactNode
  tone?: 'brand' | 'cyan' | 'fuchsia' | 'amber' | 'success'
  className?: string
}

const tones: Record<NonNullable<StatTileProps['tone']>, string> = {
  brand:   'from-brand-500/15 to-transparent text-brand-300',
  cyan:    'from-accent-cyan/15 to-transparent text-cyan-300',
  fuchsia: 'from-accent-amber/15 to-transparent text-amber-300',
  amber:   'from-accent-amber/20 to-transparent text-amber-300',
  success: 'from-success/15 to-transparent text-emerald-300',
}

/** Compact metric tile with a soft gradient wash and optional icon. */
export default function StatTile({ label, value, icon, tone = 'brand', className }: StatTileProps) {
  return (
    <div className={clsx('card p-4 bg-gradient-to-br', tones[tone], className)}>
      <div className="flex items-center justify-between">
        <p className="text-3xl font-black font-display leading-none text-slate-100">{value}</p>
        {icon && <span className="text-2xl opacity-90">{icon}</span>}
      </div>
      <p className="text-xs font-medium text-slate-400 mt-2">{label}</p>
    </div>
  )
}
