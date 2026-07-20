// Lightweight inline-SVG icon set (no icon dependency). Stroke-based, 24px grid.
export type IconName =
  | 'quizzes' | 'discover' | 'join' | 'reports' | 'orgs' | 'admin'
  | 'plus' | 'play' | 'share' | 'trophy' | 'users' | 'sparkles' | 'logout'

const paths: Record<IconName, string> = {
  quizzes:  'M4 5h16M4 12h16M4 19h10',
  discover: 'M12 2a10 10 0 100 20 10 10 0 000-20zm3.5 6.5l-2 5-5 2 2-5 5-2z',
  join:     'M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3',
  reports:  'M4 20V10M10 20V4M16 20v-6M22 20H2',
  orgs:     'M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6',
  admin:    'M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-4z',
  plus:     'M12 5v14M5 12h14',
  play:     'M6 4l14 8-14 8V4z',
  share:    'M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v14',
  trophy:   'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4zM7 5H4v2a3 3 0 003 3M17 5h3v2a3 3 0 01-3 3',
  users:    'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75',
  sparkles: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z',
  logout:   'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
}

interface IconProps {
  name: IconName
  className?: string
}

export default function Icon({ name, className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
