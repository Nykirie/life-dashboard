export interface PercentBar {
  id: string
  label: string
  /** Whole percent, or null when nothing was planned. */
  value: number | null
  /** Written before the percent, such as "1 of 6". */
  detail?: string
}

/** Horizontal bars with the name and the value written out, so no axis or legend is needed. */
export function PercentBars({ bars }: { bars: PercentBar[] }) {
  return (
    <ul className="space-y-2.5">
      {bars.map((bar) => (
        <li key={bar.id} className="text-sm">
          <div className="mb-1 flex justify-between gap-3">
            <span className="truncate">{bar.label}</span>
            <span className="shrink-0 tabular-nums">
              {bar.detail && <span className="mr-2 text-muted">{bar.detail}</span>}
              {bar.value === null ? '—' : `${bar.value}%`}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-soft" aria-hidden>
            <div className="h-1.5 rounded-full bg-heat-3" style={{ width: `${bar.value ?? 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Vertical bars for a short series over time. */
export function PercentColumns({ bars }: { bars: PercentBar[] }) {
  return (
    <ol className="flex h-40 items-stretch gap-1.5">
      {bars.map((bar) => (
        <li key={bar.id} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-xs">
          <span className="tabular-nums">{bar.value === null ? '—' : bar.value}</span>
          <span className="flex w-full max-w-8 flex-1 items-end rounded bg-soft" aria-hidden>
            <span className="w-full rounded bg-heat-3" style={{ height: `${bar.value ?? 0}%` }} />
          </span>
          <span className="max-w-full truncate text-muted">{bar.label}</span>
        </li>
      ))}
    </ol>
  )
}
