import { Link } from 'react-router-dom'
import { useAuth } from '@hooks/useAuth'
import Button from '@components/common/Button'
import Logo from '@components/common/Logo'

export default function Navbar() {
  const { displayName, logout } = useAuth()
  const initial = (displayName ?? '?').charAt(0).toUpperCase()

  return (
    <header className="h-16 bg-[color:var(--color-canvas)]/80 backdrop-blur-xl border-b border-[color:var(--color-hairline)] flex items-center justify-between px-4 md:px-6 shrink-0 z-30">
      <Link to="/quizzes" className="group transition-transform hover:-translate-y-px">
        <Logo size="md" />
      </Link>

      <div className="flex items-center gap-3">
        <span className="hidden md:block text-sm font-medium text-slate-300">{displayName}</span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500/20 text-brand-300 font-bold text-sm ring-1 ring-brand-500/40 shadow-[var(--shadow-soft)]">
          {initial}
        </span>
        <Button variant="ghost" size="sm" onClick={logout}>Sign out</Button>
      </div>
    </header>
  )
}
