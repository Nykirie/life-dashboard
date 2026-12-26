import type { ReactNode } from 'react'

/** One thing to track: its icon at the side, the rest next to it. */
export function BodyRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="flex w-7 shrink-0 justify-center">{icon}</span>
      <div className="min-w-0 flex-1 space-y-2">{children}</div>
    </div>
  )
}
