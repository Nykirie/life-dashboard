import { CalendarDays, Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyNote } from '@/components/ui/EmptyNote'
import type { WeekStart } from '@/features/auth/api'
import { formatDay, weekDays } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { KindIcon } from './KindIcon'
import { useNames } from './hooks'
import { SlotForm } from './SlotForm'
import type { TrainingItem, TrainingSlot, Workout } from './api'
import { doneAs, itemName, plannedOn, sameItem, slotsOn } from './schedule'
import type { Schedule } from './schedule'

interface Props {
  today: string
  weekStart: WeekStart
  schedule: Schedule
  workouts: Workout[]
}

const BLOCK = 'block w-full rounded-lg border px-1.5 py-1.5 text-left text-sm'
const SURE = 'border-sage-soft bg-sage-soft'
const MAYBE = 'border-dashed border-sage/50'

/** The usual week with what was really done in it. */
export function WeekCard({ today, weekStart, schedule, workouts }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { show } = useNames()
  const [form, setForm] = useState<{ slot?: TrainingSlot } | null>(null)

  const content = (item: TrainingItem, done: boolean, name = itemName(t, item, show)) => (
    <>
      <span className="flex h-4 items-center gap-1.5">
        {done ? (
          <Check
            size={16}
            role="img"
            className="shrink-0 text-accent"
            aria-label={t('fitness.done')}
          />
        ) : (
          <KindIcon kind={item.kind} size={15} />
        )}
        <span className="text-xs tabular-nums">{item.startTime}</span>
      </span>
      <span className="mt-1 block break-words md:max-xl:-mr-1 md:max-xl:text-xs md:max-xl:tracking-tight">
        {name}
      </span>
    </>
  )

  return (
    <Card
      title={t('fitness.myWeek')}
      icon={CalendarDays}
      action={
        <Button
          variant="secondary"
          className="inline-flex shrink-0 items-center gap-1 !px-3 !py-1.5"
          onClick={() => setForm({})}
        >
          <Plus size={16} aria-hidden /> {t('fitness.addSlot')}
        </Button>
      }
    >
      {schedule.slots.length === 0 && (
        <EmptyNote
          text={t('fitness.noSlots')}
          action={t('fitness.newSlot')}
          onAction={() => setForm({})}
        />
      )}
      {schedule.slots.length > 0 && (
        <>
          <ol className="grid gap-1.5 md:grid-cols-7">
            {weekDays(today, weekStart).map((date) => {
              const ofDay = workouts.filter((w) => w.date === date)
              const planned = plannedOn(schedule, date)
              const usual = slotsOn(schedule.slots, date)
              const extra = planned.filter((p) => !usual.some((s) => sameItem(s.item, p)))
              // A training day chosen for the gym takes the place of the gym.
              const gym = extra.some((item) => item.kind === 'GYM')
              const slots = usual.filter((s) => !(gym && s.item.kind === 'GYM'))
              const shown = [...slots.map((s) => s.item), ...extra].map((i) => doneAs(i, ofDay))
              const others = ofDay.filter((w) => !shown.includes(w))
              return (
                <li
                  key={date}
                  aria-current={date === today ? 'date' : undefined}
                  className={`min-w-0 space-y-1.5 rounded-xl border p-1.5 ${date === today ? 'border-accent' : 'border-line'}`}
                >
                  <p className="text-sm font-medium first-letter:uppercase">
                    {formatDay(date, 'EEE d', locale)}
                  </p>
                  {slots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      title={t('fitness.editSlot')}
                      onClick={() => setForm({ slot })}
                      className={`${BLOCK} hover:border-accent focus-visible:outline-2 focus-visible:outline-accent ${planned.some((p) => sameItem(p, slot.item)) || doneAs(slot.item, ofDay) ? SURE : MAYBE}`}
                    >
                      {content(slot.item, Boolean(doneAs(slot.item, ofDay)))}
                    </button>
                  ))}
                  {extra.map((item, i) => (
                    <div key={i} className={`${BLOCK} ${SURE}`}>
                      {content(item, Boolean(doneAs(item, ofDay)))}
                    </div>
                  ))}
                  {others.map((w) => (
                    <div key={w.id} className={`${BLOCK} ${SURE}`}>
                      {content(
                        { kind: w.kind, title: w.title, startTime: null },
                        true,
                        show(w.title),
                      )}
                    </div>
                  ))}
                </li>
              )
            })}
          </ol>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className={`size-3.5 rounded border ${SURE}`} aria-hidden /> {t('fitness.sure')}
            </span>
            <span className="flex items-center gap-1.5">
              <span className={`size-3.5 rounded border ${MAYBE}`} aria-hidden />{' '}
              {t('fitness.maybe')}
            </span>
            <span className="flex items-center gap-1.5">
              <Check size={14} className="text-accent" aria-hidden /> {t('fitness.done')}
            </span>
          </p>
        </>
      )}
      {form && <SlotForm {...form} weekStart={weekStart} onClose={() => setForm(null)} />}
    </Card>
  )
}
