import { StretchHorizontal } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AmountBar, Bar } from '@/components/charts/AmountBar'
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
  /** For the home screen: as low as possible. */
  short?: boolean
}

/** `short` keeps only the bottle in front; the other amounts open with a tap. */
export function WaterRow({ day, end, short }: RowProps) {
  const { t, i18n } = useTranslation()
  const save = useSaveBody()
  const [bottle, chooseBottle] = useBottle()
  const [open, setOpen] = useState(false)
  const liters = (ml: number) => new Intl.NumberFormat(i18n.language).format(ml / 1000)
  const add = (by: number) =>
    save.mutate({ ...day, waterMl: Math.min(MAX_WATER_ML, Math.max(0, day.waterMl + by)) })

  const amounts = (
    <>
      <Pill
        aria-label={t('body.lessWater', { ml: 250 })}
        disabled={day.waterMl === 0}
        onClick={() => add(-250)}
      >
        −250 {t('body.ml')}
      </Pill>
      {[250, 500].map((ml) => (
        <Pill key={ml} aria-label={t('body.moreWater', { ml })} onClick={() => add(ml)}>
          +{ml} {t('body.ml')}
        </Pill>
      ))}
    </>
  )
  const bottles = (
    <>
      <Pill
        aria-label={t('body.lessBottle')}
        disabled={day.waterMl === 0}
        onClick={() => add(-bottle)}
      >
        {t('body.bottleLess')}
      </Pill>
      <Pill aria-label={t('body.moreBottle')} onClick={() => add(bottle)}>
        {t('body.bottle')}
      </Pill>
    </>
  )
  const size = (
    <Select
      aria-label={t('body.bottleSize')}
      className="!w-auto !py-1 text-sm"
      value={bottle}
      onChange={(e) => chooseBottle(Number(e.target.value))}
    >
      {BOTTLE_SIZES_ML.map((ml) => (
        <option key={ml} value={ml}>
          {t('body.bottleLiters', { liters: liters(ml) })}
        </option>
      ))}
    </Select>
  )

  return (
    <BodyRow
      center={short}
      icon={<FillIcon shape="drop" value={day.waterMl} target={WATER_GOAL_ML} />}
      end={end}
    >
      <AmountBar
        label={t('body.water')}
        text={t('body.liters', { done: liters(day.waterMl), goal: liters(WATER_GOAL_ML) })}
        value={day.waterMl}
        target={WATER_GOAL_ML}
      />
      {short ? (
        <>
          <div className="flex flex-wrap gap-2">
            {bottles}
            <Pill aria-expanded={open} onClick={() => setOpen(!open)}>
              {t('body.otherAmount')}
            </Pill>
          </div>
          {open && (
            <div className="flex flex-wrap items-center gap-2">
              {amounts}
              {size}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">{amounts}</div>
          <div className="flex flex-wrap items-center gap-2">
            {bottles}
            {size}
          </div>
        </>
      )}
      <ErrorNote error={save.error} />
    </BodyRow>
  )
}

export function SleepRow({ day, end, short }: RowProps) {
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
      className={`${short && day.sleepHours !== null ? '!w-24' : '!w-auto'} ${short ? '!py-1' : '!py-1.5'}`}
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
      center={short}
      icon={<FillIcon shape="moon" value={day.sleepHours ?? 0} target={SLEEP_GOAL_HOURS} />}
      end={end}
    >
      {short ? (
        <>
          <BodyLine label={t('body.sleep')} text={text}>
            {select}
          </BodyLine>
          <Bar value={day.sleepHours ?? 0} target={SLEEP_GOAL_HOURS} />
        </>
      ) : (
        <AmountBar
          label={t('body.sleep')}
          text={text}
          value={day.sleepHours ?? 0}
          target={SLEEP_GOAL_HOURS}
        />
      )}
      {!short && select}
      <ErrorNote error={save.error} />
    </BodyRow>
  )
}

export function StretchRow({ day, end, short }: RowProps) {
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
    <BodyRow
      center={short}
      icon={<StretchHorizontal size={22} className="text-accent" aria-hidden />}
      end={end}
    >
      {short ? (
        <BodyLine label={t('body.stretch')} text={text}>
          {pills}
        </BodyLine>
      ) : (
        <>
          <AmountBar label={t('body.stretch')} text={text} value={0} target={null} />
          <div className="flex flex-wrap gap-2">{pills}</div>
        </>
      )}
      <ErrorNote error={save.error} />
    </BodyRow>
  )
}

/** Water, sleep and stretching of one day, each a tap or two. Reaching a goal ticks its habit. */
export function BodyTracker({ day }: { day: BodyDay }) {
  return (
    <div className="space-y-5">
      <WaterRow day={day} />
      <SleepRow day={day} />
      <StretchRow day={day} />
    </div>
  )
}
