interface AmountBarProps {
  label: string
  /** The value written out, such as "820 of 1700 kcal". */
  text: string
  value: number
  target: number | null
}

/** How much of a target is reached. Without a target only the text is shown. */
export function AmountBar({ label, text, value, target }: AmountBarProps) {
  return (
    <div className="text-sm">
      <div className="mb-1 flex justify-between gap-3">
        <span>{label}</span>
        <span className="tabular-nums text-muted">{text}</span>
      </div>
      <Bar value={value} target={target} />
    </div>
  )
}

/** The bar alone; nothing when there is no target. */
export function Bar({ value, target }: Pick<AmountBarProps, 'value' | 'target'>) {
  if (target === null || target <= 0) return null
  return (
    <div className="h-1 overflow-hidden rounded-full bg-soft" aria-hidden>
      <div
        className="h-1 rounded-full bg-heat-3 transition-[width] motion-reduce:transition-none"
        style={{ width: `${Math.min(100, (value / target) * 100)}%` }}
      />
    </div>
  )
}
