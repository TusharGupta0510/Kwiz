import clsx from 'clsx'
import brainstormLogo from '@assets/brainstorm-logo.png'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Show the brain+lightning mark before the wordmark. Default true. */
  mark?: boolean
  className?: string
}

/*
  BrainStorm wordmark — the brain+lightning illustration, followed by the
  wordmark in a retro video-game pixel font (Press Start 2P), with a subtle
  blinking cursor at the end. Reads as a real product logo rather than a
  heading in a font.
*/
const SIZES = {
  sm: { img: 'h-6',  word: 'text-xs',  cursor: 'h-3 w-[3px] ml-1' },
  md: { img: 'h-9',  word: 'text-base', cursor: 'h-4 w-1 ml-1.5' },
  lg: { img: 'h-12', word: 'text-xl',  cursor: 'h-6 w-1.5 ml-2' },
  xl: { img: 'h-20', word: 'text-3xl', cursor: 'h-8 w-2 ml-2.5' },
}

export default function Logo({ size = 'md', mark = true, className }: LogoProps) {
  const s = SIZES[size]
  return (
    <span className={clsx('inline-flex items-center gap-2.5 select-none', className)}>
      {mark && (
        <img src={brainstormLogo} alt="" className={clsx('w-auto object-contain', s.img)} aria-hidden="true" />
      )}
      <span className="inline-flex items-end leading-none">
        <span className={clsx('brand-text', s.word)}>BrainStorm</span>
        {/* Subtle blinking cursor — smooth fade, not a hard terminal blink. */}
        <span
          className={clsx('inline-block bg-accent-amber rounded-[1px] logo-cursor', s.cursor)}
          aria-hidden="true"
        />
      </span>
    </span>
  )
}
