import clsx from 'clsx'

interface SkeletonProps {
  className?: string
}

/** Shimmering placeholder for loading states. Compose with width/height utilities. */
export default function Skeleton({ className }: SkeletonProps) {
  return <div className={clsx('skeleton', className)} />
}

/** A card-shaped skeleton, handy for grids while data loads. */
export function SkeletonCard() {
  return (
    <div className="card p-5">
      <Skeleton className="h-4 w-2/3 mb-3" />
      <Skeleton className="h-3 w-full mb-2" />
      <Skeleton className="h-3 w-4/5 mb-5" />
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-16" />
      </div>
    </div>
  )
}
