interface ProgressRingProps {
  done: number
  total: number
  label: string
  size?: number
}

export function ProgressRing({ done, total, label, size = 72 }: ProgressRingProps) {
  const stroke = 7
  const radius = (size - stroke) / 2
  const length = 2 * Math.PI * radius
  const part = total === 0 ? 0 : done / total
  return (
    <div
      role="img"
      aria-label={label}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-sand-200"
        />
        {part > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={length * (1 - part)}
            className="stroke-brown-600 transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none"
          />
        )}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold">
        {Math.round(part * 100)}%
      </span>
    </div>
  )
}
