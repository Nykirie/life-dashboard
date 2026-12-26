import { useId } from 'react'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface CardProps {
  title: string
  icon?: LucideIcon
  /** Link or button shown at the end of the title row. */
  action?: ReactNode
  className?: string
  children: ReactNode
}

export function Card({ title, icon: Icon, action, className = '', children }: CardProps) {
  const titleId = useId()
  return (
    <section
      aria-labelledby={titleId}
      className={`min-w-0 rounded-2xl border border-line bg-white p-4 shadow-xs md:p-5 ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {Icon && (
            <Icon size={20} strokeWidth={1.75} className="shrink-0 text-accent" aria-hidden />
          )}
          <h2 id={titleId} className="min-w-0 break-words text-lg font-medium leading-snug">
            {title}
          </h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
