import { Sprout } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import type { TrainingItem } from '@/features/fitness/api'
import { useNames } from '@/features/fitness/hooks'
import { itemInText } from '@/features/fitness/schedule'
import type { MealWeek } from '@/features/meals/api'
import { useMealWeek } from '@/features/meals/hooks'
import { useNow } from '@/lib/useToday'
import { DrinkAction, EatAction, TrainAction } from './BuddyActions'
import { BuddyFigure } from './BuddyFigure'
import type { BodyDay } from './api'
import { foodShare, isGreatDay, justAte, needsOf } from './needs'

interface Props {
  today: string
  body: BodyDay
  /** Where I am going on the day, without the stretching. */
  planned: TrainingItem[]
  workedOut: boolean
}

interface BuddyProps extends Props {
  food?: MealWeek['days'][number]
  calorieGoal?: number | null
}

/** With a corner towards the little person where there is room beside it. */
const BUBBLE =
  'relative max-w-full rounded-2xl bg-sage-soft px-3.5 py-2.5 text-sm break-words before:absolute before:top-1/2 before:hidden before:size-3 before:-translate-y-1/2 before:rotate-45 before:bg-sage-soft sm:before:block'

/** A bubble with what can be done about it below. */
const SPEECH = 'flex max-w-44 flex-col items-center gap-2'

const FEELINGS = ['sleepy', 'thirsty', 'hungry'] as const

const WAVE_MS = 1500

/** Waves back for a moment. */
function useWave() {
  const [waving, setWaving] = useState(false)
  useEffect(() => {
    if (!waving) return
    const timer = setTimeout(() => setWaving(false), WAVE_MS)
    return () => clearTimeout(timer)
  }, [waving])
  return [waving, () => setWaving(true)] as const
}

function Buddy({ today, body, planned, workedOut, food: foodDay, calorieGoal = null }: BuddyProps) {
  const { t, i18n } = useTranslation()
  const { show } = useNames()
  const now = useNow()
  const [waving, wave] = useWave()
  const isToday = body.date === today
  const hour = new Date(now).getHours()
  const day = {
    body,
    planned: planned.length > 0,
    workedOut,
    food: foodDay ? foodShare(foodDay, calorieGoal) : null,
  }
  const needs = needsOf({
    ...day,
    justAte: foodDay && justAte(foodDay.entries, now),
    hour: isToday ? hour : null,
  })
  const great = isGreatDay(day)
  const feelings = FEELINGS.filter((f) => needs[f]).map((f) => t(`body.buddy.${f}`))
  // An old day without water, sleep and food says nothing about how it went.
  const unknown = !isToday && !body.waterMl && body.sleepHours === null && !day.food
  const when = isToday ? 'now' : 'then'
  const list = (items: string[]) => new Intl.ListFormat(i18n.language).format(items)
  const well = unknown ? 'unknown' : great ? 'great' : (`${when}.well` as const)
  const training = workedOut
    ? t('body.buddy.workedOut')
    : needs.workout &&
      t(`body.buddy.${when}.ready`, {
        name: list(planned.map((item) => itemInText(t, item, show))),
      })
  return (
    <Card title={t('body.buddy.title')} icon={Sprout} className="flex flex-col">
      <div className="grid flex-1 content-center justify-items-center gap-x-4 gap-y-3 sm:grid-cols-[1fr_auto_1fr]">
        {/* What it is dressed for is said by the hand with the dumbbell, how it feels by the head. */}
        {training && (
          <div
            className={`${SPEECH} order-3 sm:order-none sm:mb-4 sm:items-end sm:self-end sm:justify-self-end`}
          >
            <p className={`${BUBBLE} sm:before:-right-1.5`}>
              <span className="relative">{training}</span>
            </p>
            {isToday && needs.workout && <TrainAction item={planned[0]} today={today} />}
          </div>
        )}
        <button
          type="button"
          aria-label={t('body.buddy.sayHi')}
          onClick={wave}
          className="rounded-2xl focus-visible:outline-2 focus-visible:outline-accent sm:col-start-2"
        >
          <BuddyFigure needs={needs} waving={waving} cheering={great} />
        </button>
        <div
          className={`${SPEECH} max-sm:order-first sm:col-start-3 sm:mt-8 sm:items-start sm:self-start sm:justify-self-start`}
        >
          <p className={`${BUBBLE} font-medium sm:before:-left-1.5`}>
            <span className="relative">
              {feelings.length > 0
                ? t(`body.buddy.${when}.feels`, { feelings: list(feelings) })
                : t(`body.buddy.${well}`)}
            </span>
          </p>
          {isToday && needs.thirsty && <DrinkAction body={body} />}
          {isToday && needs.hungry && (
            <EatAction date={today} hour={hour} entries={foodDay?.entries ?? []} />
          )}
        </div>
      </div>
    </Card>
  )
}

function BuddyWithFood(props: Props) {
  const { data } = useMealWeek(props.body.date)
  const day = data?.days.find((d) => d.date === props.body.date)
  return <Buddy {...props} food={day} calorieGoal={data?.targets?.calories} />
}

/** A little person who feels the way the day went. */
export function BuddyCard({ meals, ...props }: Props & { meals: boolean }) {
  return meals ? <BuddyWithFood {...props} /> : <Buddy {...props} />
}
