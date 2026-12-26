import { useId } from 'react'
import type { ReactNode } from 'react'

interface CardProps {
  title: string
  /** Link or button shown at the end of the title row. */
  action?: ReactNode
  className?: string
  children: ReactNode
}

export function Card({ title, action, className = '', children }: CardProps) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className={`min-w-0 rounded-2xl border border-sand-200 bg-white p-4 md:p-5 ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={titleId} className="font-display text-lg">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}
