import { useWidth } from '@/lib/useWidth'

export interface LinePoint {
  label: string
  value: number
  /** Shown on hover. */
  title: string
}

const HEIGHT = 180
const PAD = { top: 24, right: 24, bottom: 26, left: 24 }

/** One measure over time. The first and the last value are written out; the rest show on hover. */
export function LineChart({ points, label }: { points: LinePoint[]; label: string }) {
  const [box, width] = useWidth(600)
  const values = points.map((p) => p.value)
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  const x = (i: number) =>
    points.length === 1
      ? width / 2
      : PAD.left + (i / (points.length - 1)) * (width - PAD.left - PAD.right)
  const y = (value: number) =>
    HEIGHT - PAD.bottom - 8 - ((value - min) / range) * (HEIGHT - PAD.top - PAD.bottom - 8)
  const ends = points.length === 1 ? [0] : [0, points.length - 1]
  const anchor = (i: number) => (points.length === 1 ? 'middle' : i === 0 ? 'start' : 'end')

  return (
    <div ref={box}>
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        height={HEIGHT}
        role="img"
        aria-label={label}
        className="block w-full"
      >
        <line
          x1={PAD.left}
          x2={width - PAD.right}
          y1={HEIGHT - PAD.bottom}
          y2={HEIGHT - PAD.bottom}
          className="stroke-line"
        />
        <polyline
          points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}
          fill="none"
          strokeWidth={2}
          strokeLinejoin="round"
          className="stroke-heat-3"
        />
        {points.map((p, i) => (
          <g key={p.label + i}>
            <circle
              cx={x(i)}
              cy={y(p.value)}
              r={4.5}
              strokeWidth={2}
              className="fill-heat-4 stroke-white"
            />
            <circle cx={x(i)} cy={y(p.value)} r={14} fill="transparent">
              <title>{p.title}</title>
            </circle>
          </g>
        ))}
        {ends.map((i) => (
          <g key={i} className="fill-ink text-[13px]" textAnchor={anchor(i)}>
            <text x={x(i)} y={y(points[i].value) - 11}>
              {points[i].title.split(' · ')[1]}
            </text>
            <text x={x(i)} y={HEIGHT - 8} className="fill-muted">
              {points[i].label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}
