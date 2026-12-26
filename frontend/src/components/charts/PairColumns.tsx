export interface ColumnPair {
  label: string
  first: number
  second: number
  /** Shown when pointing at the pair. */
  title: string
}

interface Props {
  pairs: ColumnPair[]
  names: [string, string]
  /** Text alternative for the whole chart. */
  label: string
}

/** Two measures of the same kind side by side over time, on one scale. */
export function PairColumns({ pairs, names, label }: Props) {
  const max = Math.max(...pairs.flatMap((p) => [p.first, p.second]), 1)
  const height = (value: number) => ({ height: `${(value / max) * 100}%` })
  return (
    <div role="img" aria-label={label}>
      <div className="mb-3 flex gap-4 text-xs" aria-hidden>
        {names.map((name, i) => (
          <span key={name} className="flex items-center gap-1.5">
            <span className={`size-2.5 rounded-sm ${i === 0 ? 'bg-chart-in' : 'bg-chart-out'}`} />
            {name}
          </span>
        ))}
      </div>
      <div className="flex h-44 gap-1 border-b border-sand-200 sm:gap-2" aria-hidden>
        {pairs.map((p) => (
          <div
            key={p.label}
            title={p.title}
            className="flex min-w-0 flex-1 items-end justify-center gap-0.5 rounded-t hover:bg-sand-100"
          >
            <span className="w-full max-w-4 rounded-t bg-chart-in" style={height(p.first)} />
            <span className="w-full max-w-4 rounded-t bg-chart-out" style={height(p.second)} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1 text-center text-[11px] text-brown-600 sm:gap-2" aria-hidden>
        {pairs.map((p) => (
          <span key={p.label} className="min-w-0 flex-1 truncate">
            {p.label}
          </span>
        ))}
      </div>
    </div>
  )
}
