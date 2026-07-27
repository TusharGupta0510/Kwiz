import { NavLink } from 'react-router-dom'
import clsx from 'clsx'
import { useAuthStore } from '@app/store'
import Icon, { type IconName } from '@components/common/Icon'
import type { Role } from '@apptypes/user.types'

const navItems: { to: string; label: string; icon: IconName; roles: Role[] }[] = [
  { to: '/quizzes',       label: 'My Quizzes',    icon: 'quizzes',  roles: ['CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/discover',      label: 'Discover',      icon: 'discover', roles: ['CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/join',          label: 'Join Game',     icon: 'join',     roles: ['PLAYER','CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/reports',       label: 'Reports',       icon: 'reports',  roles: ['CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/organizations', label: 'Organizations', icon: 'orgs',     roles: ['PLAYER','CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/admin',         label: 'Admin',         icon: 'admin',    roles: ['SUPER_ADMIN'] },
]

export default function Sidebar() {
  const role = useAuthStore((s) => s.role)

  return (
    <aside className="hidden md:flex flex-col w-60 border-r border-[color:var(--color-hairline)] bg-[color:var(--color-canvas)]/40 backdrop-blur-sm pt-5 shrink-0">
      <nav className="flex flex-col gap-1 px-3">
        {navItems
          .filter((item) => role && item.roles.includes(role))
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  'group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200',
                  isActive
                    ? 'gradient-brand text-white shadow-[var(--shadow-glow)]'
                    : 'text-slate-400 hover:text-brand-300 hover:bg-brand-500/10'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    name={item.icon}
                    className={clsx('w-5 h-5 transition-transform group-hover:scale-110', !isActive && 'text-slate-500 group-hover:text-brand-400')}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
      </nav>

      <div className="mt-auto p-4">
        <div className="card p-4 bg-gradient-to-br from-brand-500/10 to-accent-amber/10 border-brand-500/30">
          <p className="text-sm font-bold font-display text-brand-200">Level up your quizzes ✨</p>
          <p className="text-xs text-slate-400 mt-1">Share with your org and track how everyone does.</p>
        </div>
      </div>
    </aside>
  )
}
