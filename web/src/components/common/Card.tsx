import clsx from 'clsx'
import type { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
  as?: 'div' | 'button'
}

/** Consistent elevated surface. `interactive` adds hover-lift + press feedback. */
export default function Card({ interactive, as = 'div', className, children, ...props }: CardProps) {
  const Comp = as as 'div'
  return (
    <Comp
      className={clsx(interactive ? 'card-interactive text-left w-full' : 'card', className)}
      {...props}
    >
      {children}
    </Comp>
  )
}
