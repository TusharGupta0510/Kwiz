import { NavLink } from 'react-router-dom'
import clsx from 'clsx'
import { useAuthStore } from '@app/store'
import Icon, { type IconName } from '@components/common/Icon'
import type { Role } from '@apptypes/user.types'

const navItems: { to: string; label: string; icon: IconName; roles: Role[] }[] = [
  { to: '/quizzes',       label: 'Quizzes',  icon: 'quizzes',  roles: ['CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/discover',      label: 'Discover', icon: 'discover', roles: ['CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/join',          label: 'Join',     icon: 'join',     roles: ['PLAYER','CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/reports',       label: 'Reports',  icon: 'reports',  roles: ['CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/organizations', label: 'Orgs',     icon: 'orgs',     roles: ['PLAYER','CREATOR','ORG_ADMIN','SUPER_ADMIN'] },
  { to: '/admin',         label: 'Admin',    icon: 'admin',    roles: ['SUPER_ADMIN'] },
]

export default function BottomNav() {
  const role = useAuthStore((s) => s.role)

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[color:var(--color-surface)]/80 backdrop-blur-xl border-t border-[color:var(--color-hairline)] flex justify-around py-2 z-40">
      {navItems
        .filter((item) => role && item.roles.includes(role))
        .map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              clsx('flex flex-col items-center gap-0.5 text-[10px] font-semibold px-3 py-1 transition-colors',
                isActive ? 'text-brand-400' : 'text-slate-500')
            }
          >
            {({ isActive }) => (
              <>
                <span className={clsx('grid place-items-center rounded-xl px-3 py-1 transition-all',
                  isActive && 'bg-brand-500/20')}>
                  <Icon name={item.icon} className="w-5 h-5" />
                </span>
                {item.label}
              </>
            )}
          </NavLink>
        ))}
    </nav>
  )
}
