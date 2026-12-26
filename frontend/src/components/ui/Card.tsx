import { useId } from 'react'
import type { ReactNode } from 'react'

export type Tint = 'peach' | 'rose' | 'mint' | 'lavender' | 'sky' | 'yellow'

const TINTS: Record<Tint, string> = {
  peach: 'bg-tint-peach',
  rose: 'bg-tint-rose',
  mint: 'bg-tint-mint',
  lavender: 'bg-tint-lavender',
  sky: 'bg-tint-sky',
  yellow: 'bg-tint-yellow',
}

interface CardProps {
  title: string
  /** Link or button shown at the end of the title row. */
  action?: ReactNode
  /** Pastel background; white with a border without it. */
  tint?: Tint
  className?: string
  children: ReactNode
}

export function Card({ title, action, tint, className = '', children }: CardProps) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      data-tint={tint}
      className={`min-w-0 rounded-xl p-4 md:p-5 ${tint ? TINTS[tint] : 'border border-line bg-white'} ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={titleId} className="font-semibold tracking-tight text-lg">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}
