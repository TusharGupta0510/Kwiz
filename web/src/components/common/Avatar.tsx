import clsx from 'clsx'
import { useState } from 'react'

interface AvatarProps {
  /** Preset path (/avatars/av-N.svg) or uploaded media URL. Empty → initial-letter fallback. */
  src?: string | null
  name?: string | null
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  ring?: boolean
}

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-9 w-9 text-sm',
  md: 'h-11 w-11 text-base',
  lg: 'h-16 w-16 text-2xl',
  xl: 'h-24 w-24 text-4xl',
}

/** User avatar: shows the chosen image, else a Mendix-blue initial-letter chip. */
export default function Avatar({ src, name, size = 'sm', className, ring }: AvatarProps) {
  const [broken, setBroken] = useState(false)
  const initial = (name ?? '?').charAt(0).toUpperCase()
  const base = clsx(
    'shrink-0 rounded-full overflow-hidden grid place-items-center',
    SIZES[size],
    ring && 'ring-1 ring-brand-500/40',
    className
  )

  if (src && !broken) {
    return (
      <img
        src={src}
        alt={name ?? 'avatar'}
        className={clsx(base, 'object-cover bg-[color:var(--color-surface-2)]')}
        onError={() => setBroken(true)}
      />
    )
  }
  return (
    <span className={clsx(base, 'gradient-brand text-white font-bold')} aria-label={name ?? 'avatar'}>
      {initial}
    </span>
  )
}

/** The 12 bundled preset avatars (served statically from /public/avatars). */
export const PRESET_AVATARS = Array.from({ length: 12 }, (_, i) => `/avatars/av-${i + 1}.svg`)
