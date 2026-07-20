import clsx from 'clsx'
import type { ReactNode } from 'react'

interface PageWrapperProps {
  children: ReactNode
  className?: string
  title?: string
  subtitle?: string
  actions?: ReactNode
}

export default function PageWrapper({ children, className, title, subtitle, actions }: PageWrapperProps) {
  return (
    <main className={clsx('flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full animate-in', className)}>
      {title && (
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-black font-display tracking-tight text-[color:var(--color-ink)]">{title}</h1>
            {subtitle && <p className="text-slate-400 mt-1">{subtitle}</p>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      )}
      {children}
    </main>
  )
}
