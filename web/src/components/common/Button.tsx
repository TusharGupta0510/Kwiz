import clsx from 'clsx'
import type { ButtonHTMLAttributes } from 'react'
import Spinner from './Spinner'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  fullWidth?: boolean
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading,
  fullWidth,
  disabled,
  children,
  className,
  ...props
}: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--color-canvas)] disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97] select-none'

  const variants = {
    primary: 'gradient-brand text-white shadow-[var(--shadow-glow)] hover:brightness-110 hover:-translate-y-0.5 focus-visible:ring-brand-500',
    secondary: 'bg-white/5 text-brand-200 border border-brand-500/40 hover:border-brand-400 hover:bg-brand-500/15 focus-visible:ring-brand-400',
    danger: 'bg-danger text-white hover:brightness-110 hover:-translate-y-0.5 focus-visible:ring-red-400',
    ghost: 'bg-transparent text-slate-300 hover:bg-white/5 hover:text-brand-200 focus-visible:ring-brand-400',
  }

  const sizes = {
    sm: 'px-3.5 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-7 py-3.5 text-lg',
  }

  return (
    <button
      className={clsx(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  )
}
