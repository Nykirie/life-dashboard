import type { ReactNode } from 'react'

interface Props {
  icon: ReactNode
  /** Shown at the end of the row, such as a check. */
  end?: ReactNode
  children: ReactNode
}

interface LineProps {
  label: string
  text?: ReactNode
  /** The buttons at the end of the line. */
  children?: ReactNode
}

/** Name, amount and buttons on one line; the buttons go below when there is no room. */
export function BodyLine({ label, text, children }: LineProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <p className="min-w-0 grow break-words">
        <span className="mr-2 font-medium">{label}</span>
        <span className="tabular-nums text-sage">{text}</span>
      </p>
      {children && <span className="flex shrink-0 items-center gap-1.5">{children}</span>}
    </div>
  )
}

/** One thing to track: its icon at the side, the rest next to it. */
export function BodyRow({ icon, end, children }: Props) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex w-7 shrink-0 justify-center">{icon}</span>
      <div className="min-w-0 flex-1 space-y-2">{children}</div>
      {end}
    </div>
  )
}
