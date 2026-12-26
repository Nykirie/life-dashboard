import type { ReactNode } from 'react'

interface ChipProps {
  on: boolean
  onClick: () => void
  children: ReactNode
}

/** A round button that is either chosen or not, for filters and tabs. */
export function Chip({ on, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-brown-600 ${
        on
          ? 'border-brown-600 bg-brown-600 text-white'
          : 'border-sand-200 bg-white hover:bg-sand-100'
      }`}
    >
      {children}
    </button>
  )
}
