import clsx from 'clsx'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Show the terminal ">_" chip mark before the wordmark. Default true. */
  mark?: boolean
  className?: string
}

/*
  MxKahoot wordmark — a retro-terminal identity:
    [>_]  MxKahoot▮
  A Mendix-blue rounded chip with a monospace prompt glyph, the blocky
  Archivo Black wordmark, and a blinking amber "cursor" block. Reads as a
  real product logo rather than a heading in a font.
*/
const SIZES = {
  sm: { chip: 'h-6 w-6 text-[11px] rounded-md', word: 'text-lg',  cursor: 'h-4 w-[3px] ml-1' },
  md: { chip: 'h-9 w-9 text-sm rounded-lg',      word: 'text-2xl', cursor: 'h-5 w-1 ml-1' },
  lg: { chip: 'h-12 w-12 text-lg rounded-xl',    word: 'text-4xl', cursor: 'h-7 w-1.5 ml-1.5' },
  xl: { chip: 'h-16 w-16 text-2xl rounded-2xl',  word: 'text-6xl', cursor: 'h-10 w-2 ml-2' },
}

export default function Logo({ size = 'md', mark = true, className }: LogoProps) {
  const s = SIZES[size]
  return (
    <span className={clsx('inline-flex items-center gap-2.5 select-none', className)}>
      {mark && (
        <span
          className={clsx(
            'grid place-items-center gradient-brand text-white font-mono font-bold shadow-[var(--shadow-glow)]',
            s.chip
          )}
          aria-hidden="true"
        >
          {'>_'}
        </span>
      )}
      <span className="inline-flex items-end leading-none">
        <span className={clsx('brand-text', s.word)}>MxKahoot</span>
        {/* blinking amber terminal cursor */}
        <span
          className={clsx('inline-block bg-accent-amber rounded-[1px] logo-cursor', s.cursor)}
          aria-hidden="true"
        />
      </span>
    </span>
  )
}
