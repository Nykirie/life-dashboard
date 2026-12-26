import { StretchHorizontal } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar } from '@/components/charts/AmountBar'
import { FillIcon } from '@/components/charts/FillIcon'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Select } from '@/components/ui/Field'
import { Pill } from '@/components/ui/Pill'
import { formatNumber } from '@/lib/numbers'
import { SLEEP_GOAL_HOURS, WATER_GOAL_ML } from './api'
import type { BodyDay } from './api'
import { BodyLine, BodyRow } from './BodyRow'
import { BOTTLE_SIZES_ML, useBottle } from './bottle'
import { useSaveBody } from './hooks'

const MAX_WATER_ML = 10_000
const MAX_STRETCH_MINUTES = 600
/** From 0 to 14 hours, every half hour. */
const SLEEP_CHOICES = Array.from({ length: 29 }, (_, i) => i / 2)

interface RowProps {
  day: BodyDay
  /** The check of the habit that belongs to the row. */
  end?: ReactNode
  /** Only shows the amount. */
  readOnly?: boolean
}

export function WaterRow({ day, end, readOnly }: RowProps) {
  const { t, i18n } = useTranslation()
  const save = useSaveBody()
  const [bottle, chooseBottle] = useBottle()
  const liters = (ml: number) => new Intl.NumberFormat(i18n.language).format(ml / 1000)
  const add = (by: number) =>
    save.mutate({ ...day, waterMl: Math.min(MAX_WATER_ML, Math.max(0, day.waterMl + by)) })

  return (
    <BodyRow icon={<FillIcon shape="drop" value={day.waterMl} target={WATER_GOAL_ML} />} end={end}>
      <BodyLine
        label={t('body.water')}
        text={t('body.liters', { done: liters(day.waterMl), goal: liters(WATER_GOAL_ML) })}
      >
        {!readOnly && (
          <>
            <span className="text-muted">{t('body.bottle')}</span>
            <Select
              aria-label={t('body.bottleSize')}
              className="!w-auto !py-1 text-sm"
              value={bottle}
              onChange={(e) => chooseBottle(Number(e.target.value))}
            >
              {BOTTLE_SIZES_ML.map((ml) => (
                <option key={ml} value={ml}>
                  {ml} {t('body.ml')}
                </option>
              ))}
            </Select>
            <Pill
              aria-label={t('body.lessBottle')}
              disabled={day.waterMl === 0}
              onClick={() => add(-bottle)}
            >
              −1
            </Pill>
            <Pill aria-label={t('body.moreBottle')} onClick={() => add(bottle)}>
              +1
            </Pill>
          </>
        )}
      </BodyLine>
      <Bar value={day.waterMl} target={WATER_GOAL_ML} />
      <ErrorNote error={save.error} />
    </BodyRow>
  )
}

export function SleepRow({ day, end, readOnly }: RowProps) {
  const { t, i18n } = useTranslation()
  const save = useSaveBody()
  const choices =
    day.sleepHours === null || SLEEP_CHOICES.includes(day.sleepHours)
      ? SLEEP_CHOICES
      : [...SLEEP_CHOICES, day.sleepHours].toSorted((a, b) => a - b)
  const text =
    day.sleepHours === null
      ? t('body.notEntered')
      : t('body.hoursOf', {
          done: formatNumber(day.sleepHours, i18n.language),
          goal: SLEEP_GOAL_HOURS,
        })
  const select = (
    <Select
      aria-label={t('body.chooseSleep')}
      className={`!py-1 ${day.sleepHours === null ? '!w-auto' : '!w-24'}`}
      value={day.sleepHours ?? ''}
      onChange={(e) =>
        save.mutate({ ...day, sleepHours: e.target.value ? Number(e.target.value) : null })
      }
    >
      <option value="">{t('body.chooseSleep')}</option>
      {choices.map((hours) => (
        <option key={hours} value={hours}>
          {t('body.hours', { hours: formatNumber(hours, i18n.language) })}
        </option>
      ))}
    </Select>
  )
  return (
    <BodyRow
      icon={<FillIcon shape="moon" value={day.sleepHours ?? 0} target={SLEEP_GOAL_HOURS} />}
      end={end}
    >
      <BodyLine label={t('body.sleep')} text={text}>
        {!readOnly && select}
      </BodyLine>
      <Bar value={day.sleepHours ?? 0} target={SLEEP_GOAL_HOURS} />
      <ErrorNote error={save.error} />
    </BodyRow>
  )
}

export function StretchRow({ day, end, readOnly }: RowProps) {
  const { t } = useTranslation()
  const save = useSaveBody()
  const add = (by: number) =>
    save.mutate({
      ...day,
      stretchMinutes: Math.min(MAX_STRETCH_MINUTES, Math.max(0, day.stretchMinutes + by)),
    })
  const text = t('body.minutes', { count: day.stretchMinutes })
  const pills = (
    <>
      <Pill
        aria-label={t('body.lessStretch', { minutes: 5 })}
        disabled={day.stretchMinutes === 0}
        onClick={() => add(-5)}
      >
        −5 {t('body.min')}
      </Pill>
      {[5, 10].map((minutes) => (
        <Pill
          key={minutes}
          aria-label={t('body.moreStretch', { minutes })}
          onClick={() => add(minutes)}
        >
          +{minutes} {t('body.min')}
        </Pill>
      ))}
    </>
  )
  return (
    <BodyRow icon={<StretchHorizontal size={22} className="text-accent" aria-hidden />} end={end}>
      <BodyLine label={t('body.stretch')} text={text}>
        {!readOnly && pills}
      </BodyLine>
      <ErrorNote error={save.error} />
    </BodyRow>
  )
}
