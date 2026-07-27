import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@hooks/useAuth'
import { useAuthStore } from '@app/store'
import Logo from '@components/common/Logo'
import Icon from '@components/common/Icon'
import Avatar from '@components/common/Avatar'

export default function Navbar() {
  const { displayName, logout } = useAuth()
  const avatarUrl = useAuthStore((s) => s.avatarUrl)
  const navigate = useNavigate()

  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close the dropdown on outside click or Escape.
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKey) }
  }, [open])

  const go = (path: string) => { setOpen(false); navigate(path) }

  return (
    <header className="h-16 bg-[color:var(--color-canvas)]/80 backdrop-blur-xl border-b border-[color:var(--color-hairline)] flex items-center justify-between px-4 md:px-6 shrink-0 z-30">
      <Link to="/quizzes" className="group transition-transform hover:-translate-y-px">
        <Logo size="md" />
      </Link>

      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2.5 rounded-full pl-2.5 pr-1.5 py-1 hover:bg-white/5 transition-colors"
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <span className="hidden md:block text-sm font-medium text-slate-300 max-w-[12rem] truncate">{displayName}</span>
          <Avatar src={avatarUrl} name={displayName} size="sm" ring />
          <Icon name="discover" className={`w-4 h-4 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div
            className="absolute right-0 mt-2 w-52 rounded-2xl border border-[color:var(--color-hairline)] bg-[color:var(--color-surface-2)] shadow-[var(--shadow-lift)] p-1.5 origin-top-right"
            style={{ animation: 'var(--animate-pop)' }}
            role="menu"
          >
            <div className="px-3 py-2 border-b border-[color:var(--color-hairline)] mb-1">
              <p className="text-sm font-semibold text-slate-100 truncate">{displayName}</p>
              <p className="text-xs text-slate-500">Signed in</p>
            </div>
            <button
              onClick={() => go('/profile')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-200 hover:bg-brand-500/15 hover:text-brand-200 transition-colors"
              role="menuitem"
            >
              <Icon name="users" className="w-4 h-4" /> Profile
            </button>
            <button
              onClick={() => { setOpen(false); logout() }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5 transition-colors"
              role="menuitem"
            >
              <Icon name="logout" className="w-4 h-4" /> Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
