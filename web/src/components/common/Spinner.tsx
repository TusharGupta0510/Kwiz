import clsx from 'clsx'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  fullScreen?: boolean
}

export default function Spinner({ size = 'md', fullScreen }: SpinnerProps) {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }

  const spinner = (
    <div
      className={clsx(
        'animate-spin rounded-full border-4 border-brand-100 border-t-brand-600 border-r-accent-amber',
        sizes[size]
      )}
    />
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-canvas/70 backdrop-blur-sm z-50">
        {spinner}
      </div>
    )
  }

  return spinner
}
