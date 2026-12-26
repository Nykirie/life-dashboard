import type { ReactNode } from 'react'

interface Props {
  icon: ReactNode
  /** Shown at the end of the row, such as a check. */
  end?: ReactNode
  children: ReactNode
  /** Icon and check in the middle of the row, for a row of one line. */
  center?: boolean
}

interface LineProps {
  label: string
  text?: ReactNode
  /** The buttons at the end of the line. */
  children: ReactNode
}

/** Name, amount and buttons on one line. */
export function BodyLine({ label, text, children }: LineProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span>{label}</span>
      <span className="min-w-0 flex-1 break-words text-muted">{text}</span>
      <span className="flex shrink-0 gap-1.5">{children}</span>
    </div>
  )
}

/** One thing to track: its icon at the side, the rest next to it. */
export function BodyRow({ icon, end, children, center }: Props) {
  return (
    <div className={`flex gap-3 ${center ? 'items-center' : ''}`}>
      <span className="flex w-7 shrink-0 justify-center">{icon}</span>
      <div className="min-w-0 flex-1 space-y-2">{children}</div>
      {end}
    </div>
  )
}
