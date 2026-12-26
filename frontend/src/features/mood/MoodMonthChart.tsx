import { TrendingUp } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useWidth } from '@/lib/useWidth'
import { RATINGS, SCALES } from './api'
import type { MoodDay, Scale } from './api'
import { average, formatAverage } from './average'
import { ICONS } from './icons'

const HEIGHT = 130
const PAD = { top: 10, right: 10, bottom: 22, left: 30 }
const BASE = HEIGHT - PAD.bottom

interface Props {
  /** How many days the month has. */
  length: number
  /** The rated days of the month. */
  entries: MoodDay[]
}

const y = (rating: number) => BASE - 8 - ((rating - 1) / 4) * (BASE - PAD.top - 8)

/** One scale through the month: from the lowest rating at the bottom to the highest at the top. */
function ScaleLine({ scale, length, entries }: Props & { scale: Scale }) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const [box, width] = useWidth(460)
  const x = (day: number) => PAD.left + ((day - 1) / (length - 1)) * (width - PAD.left - PAD.right)
  const points = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((d) => {
      const rating = d[scale]
      return rating ? [{ date: d.date, rating, x: x(Number(d.date.slice(8))), y: y(rating) }] : []
    })
  const line = points.map((p) => `${p.x},${p.y}`).join(' ')
  const mean = formatAverage(average(entries, scale), i18n.language)
  const name = t(`mood.${scale}.name`)
  const Lowest = ICONS[scale][0]
  const Highest = ICONS[scale][4]

  return (
    <div ref={box}>
      <div className="flex justify-between text-sm">
        <h3 className="font-medium">{name}</h3>
        {points.length > 0 && (
          <span className="text-muted">{t('mood.average', { value: mean })}</span>
        )}
      </div>
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        aria-label={t('mood.monthSummary', { scale: name, days: points.length, value: mean })}
        height={HEIGHT}
        className="block w-full"
      >
        {RATINGS.map((rating) => (
          <line
            key={rating}
            x1={PAD.left}
            x2={width - PAD.right}
            y1={y(rating)}
            y2={y(rating)}
            className="stroke-line"
          />
        ))}
        <g className="text-muted">
          <Highest x={4} y={y(5) - 8} size={16} strokeWidth={1.75} />
          <Lowest x={4} y={y(1) - 8} size={16} strokeWidth={1.75} />
        </g>
        <g className="fill-muted text-xs">
          {[1, 8, 15, 22, length].map((day) => (
            <text key={day} x={x(day)} y={HEIGHT - 4} textAnchor="middle">
              {day}
            </text>
          ))}
        </g>
        {points.length > 1 && (
          <polygon
            points={`${points[0].x},${y(1)} ${line} ${points[points.length - 1].x},${y(1)}`}
            className="fill-sage-soft/70"
          />
        )}
        <polyline
          points={line}
          fill="none"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          className="stroke-heat-3"
        />
        {points.map((p) => (
          <g key={p.date}>
            <circle
              cx={p.x}
              cy={p.y}
              r={3.5}
              strokeWidth={1.5}
              className="fill-heat-4 stroke-white"
            />
            <circle cx={p.x} cy={p.y} r={9} fill="transparent">
              <title>
                {`${formatDay(p.date, 'd MMMM', locale)}: ${t(`mood.${scale}.${p.rating}`)}`}
              </title>
            </circle>
          </g>
        ))}
      </svg>
    </div>
  )
}

/** How mood and energy moved through the month, one above the other over the same days. */
export function MoodMonthChart({ entries, length }: Props) {
  const { t } = useTranslation()
  return (
    <Card title={t('mood.monthTitle')} icon={TrendingUp} className="flex flex-col">
      <div className="flex flex-1 flex-col justify-evenly gap-3">
        {SCALES.map((scale) => (
          <ScaleLine key={scale} scale={scale} length={length} entries={entries} />
        ))}
        {entries.length < 3 && (
          <p className="text-center text-sm text-muted">{t('mood.fewDays')}</p>
        )}
      </div>
    </Card>
  )
}
