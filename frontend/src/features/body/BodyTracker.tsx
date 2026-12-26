import { StretchHorizontal } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AmountBar } from '@/components/charts/AmountBar'
import { FillIcon } from '@/components/charts/FillIcon'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Select } from '@/components/ui/Field'
import { formatNumber } from '@/lib/numbers'
import { SLEEP_GOAL_HOURS, WATER_GOAL_ML } from './api'
import type { BodyDay } from './api'
import { BOTTLE_SIZES_ML, useBottle } from './bottle'
import { useSaveBody } from './hooks'

const MAX_WATER_ML = 10_000
const MAX_STRETCH_MINUTES = 600
/** From 0 to 14 hours, every half hour. */
const SLEEP_CHOICES = Array.from({ length: 29 }, (_, i) => i / 2)

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="flex w-7 shrink-0 justify-center">{icon}</span>
      <div className="min-w-0 flex-1 space-y-2">{children}</div>
    </div>
  )
}

function Tap({ label, disabled, onClick, children }: TapProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="rounded-full border border-line bg-white px-3 py-1 text-sm tabular-nums hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40"
    >
      {children}
    </button>
  )
}

interface TapProps {
  label: string
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}

/** Water, sleep and stretching of one day, each a tap or two. Reaching a goal ticks its habit. */
export function BodyTracker({ day }: { day: BodyDay }) {
  const { t, i18n } = useTranslation()
  const save = useSaveBody()
  const [bottle, chooseBottle] = useBottle()
  const liters = (ml: number) => new Intl.NumberFormat(i18n.language).format(ml / 1000)
  const water = (by: number) =>
    save.mutate({ ...day, waterMl: Math.min(MAX_WATER_ML, Math.max(0, day.waterMl + by)) })
  const stretch = (by: number) =>
    save.mutate({
      ...day,
      stretchMinutes: Math.min(MAX_STRETCH_MINUTES, Math.max(0, day.stretchMinutes + by)),
    })
  const sleepChoices =
    day.sleepHours === null || SLEEP_CHOICES.includes(day.sleepHours)
      ? SLEEP_CHOICES
      : [...SLEEP_CHOICES, day.sleepHours].toSorted((a, b) => a - b)

  return (
    <div className="space-y-5">
      <Row icon={<FillIcon shape="drop" value={day.waterMl} target={WATER_GOAL_ML} />}>
        <AmountBar
          label={t('body.water')}
          text={t('body.liters', { done: liters(day.waterMl), goal: liters(WATER_GOAL_ML) })}
          value={day.waterMl}
          target={WATER_GOAL_ML}
        />
        <div className="flex flex-wrap gap-2">
          <Tap
            label={t('body.lessWater', { ml: 250 })}
            disabled={day.waterMl === 0}
            onClick={() => water(-250)}
          >
            −250 {t('body.ml')}
          </Tap>
          {[250, 500].map((ml) => (
            <Tap key={ml} label={t('body.moreWater', { ml })} onClick={() => water(ml)}>
              +{ml} {t('body.ml')}
            </Tap>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tap
            label={t('body.lessBottle')}
            disabled={day.waterMl === 0}
            onClick={() => water(-bottle)}
          >
            {t('body.bottleLess')}
          </Tap>
          <Tap label={t('body.moreBottle')} onClick={() => water(bottle)}>
            {t('body.bottle')}
          </Tap>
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
        </div>
      </Row>
      <Row icon={<FillIcon shape="moon" value={day.sleepHours ?? 0} target={SLEEP_GOAL_HOURS} />}>
        <AmountBar
          label={t('body.sleep')}
          text={
            day.sleepHours === null
              ? t('body.notEntered')
              : t('body.hoursOf', {
                  done: formatNumber(day.sleepHours, i18n.language),
                  goal: SLEEP_GOAL_HOURS,
                })
          }
          value={day.sleepHours ?? 0}
          target={SLEEP_GOAL_HOURS}
        />
        <Select
          aria-label={t('body.chooseSleep')}
          className="!w-auto"
          value={day.sleepHours ?? ''}
          onChange={(e) =>
            save.mutate({ ...day, sleepHours: e.target.value ? Number(e.target.value) : null })
          }
        >
          <option value="">{t('body.chooseSleep')}</option>
          {sleepChoices.map((hours) => (
            <option key={hours} value={hours}>
              {t('body.hours', { hours: formatNumber(hours, i18n.language) })}
            </option>
          ))}
        </Select>
      </Row>
      <Row icon={<StretchHorizontal size={22} className="text-accent" aria-hidden />}>
        <AmountBar
          label={t('body.stretch')}
          text={t('body.minutes', { count: day.stretchMinutes })}
          value={0}
          target={null}
        />
        <div className="flex flex-wrap gap-2">
          <Tap
            label={t('body.lessStretch', { minutes: 5 })}
            disabled={day.stretchMinutes === 0}
            onClick={() => stretch(-5)}
          >
            −5 {t('body.min')}
          </Tap>
          {[5, 10].map((minutes) => (
            <Tap
              key={minutes}
              label={t('body.moreStretch', { minutes })}
              onClick={() => stretch(minutes)}
            >
              +{minutes} {t('body.min')}
            </Tap>
          ))}
        </div>
      </Row>
      <ErrorNote error={save.error} />
    </div>
  )
}
