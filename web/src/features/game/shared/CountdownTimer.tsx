import { useEffect } from 'react'
import { useGameTimer } from '@hooks/useGameTimer'
import clsx from 'clsx'

interface CountdownTimerProps {
  seconds: number
  onExpire?: () => void
  size?: 'sm' | 'lg'
  resetKey?: string | number
}

export default function CountdownTimer({ seconds, onExpire, size = 'lg', resetKey }: CountdownTimerProps) {
  const { secondsLeft, progress, start, reset } = useGameTimer(seconds, onExpire)

  useEffect(() => {
    reset(seconds)
    start()
  }, [resetKey ?? seconds]) // eslint-disable-line react-hooks/exhaustive-deps

  const urgent = secondsLeft <= 5
  const circumference = 2 * Math.PI * 40

  return (
    <div className={clsx('relative flex items-center justify-center', size === 'lg' ? 'w-24 h-24' : 'w-12 h-12')}>
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle
          cx="50" cy="50" r="40" fill="none"
          stroke={urgent ? '#ef4444' : '#7c3aed'}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress / 100)}
          className="transition-all duration-1000"
        />
      </svg>
      <span className={clsx('font-black tabular-nums z-10', size === 'lg' ? 'text-2xl' : 'text-sm', urgent && 'text-danger')}>
        {secondsLeft}
      </span>
    </div>
  )
}
