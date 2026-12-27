import { differenceInCalendarDays, parseISO } from 'date-fns'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { emptyDay } from '@/features/body/api'
import { useBodyRange, useSaveBody } from '@/features/body/hooks'
import { StretchItem } from './StretchItem'
import type { Muscle } from './api'
import { useStretches } from './hooks'
import { GROUPS, GROUP_NAMES, loadOf } from './muscles'
import type { Knowledge } from './muscles'
import { stretchesAfter } from './stretches'

const MINUTES = 10

/** The minutes of stretching of the day and a few stretches for what was trained, or for the whole body (BR-FIT-12). */
export function StretchToday({ today, knowledge }: { today: string; knowledge: Knowledge }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const body = useBodyRange(today, today)
  const saveBody = useSaveBody()
  const { data: stretches = [], error } = useStretches()

  const ofDay = knowledge.workouts.filter((w) => w.date === today)
  const load = new Map<Muscle, number>()
  for (const workout of ofDay.filter((w) => w.kind !== 'STRETCH'))
    for (const [muscle, sets] of loadOf(workout, knowledge))
      load.set(muscle, (load.get(muscle) ?? 0) + sets)
  const turn = differenceInCalendarDays(parseISO(today), parseISO('2026-01-01'))
  const suggested = stretchesAfter(load, stretches, Math.max(0, turn))

  const day = body.data?.[0] ?? emptyDay(today)
  // A stretching class counts too.
  const inClass = ofDay
    .filter((w) => w.kind === 'STRETCH')
    .reduce((sum, w) => sum + (w.durationMinutes ?? 0), 0)
  const minutes = day.stretchMinutes + inClass

  const groups = GROUP_NAMES.map((group) => ({
    group,
    ofGroup: suggested.filter(({ muscle }) => GROUPS[group].some((m) => m === muscle)),
  })).filter(({ ofGroup }) => ofGroup.length > 0)
  const amount = t('body.minutes', { count: minutes })

  return (
    <>
      <Button
        variant="secondary"
        className="inline-flex shrink-0 items-center gap-1.5 !px-3 !py-1.5"
        onClick={() => setOpen(true)}
      >
        {t('fitness.stretches')}
        {minutes > 0 && <span className="font-normal text-muted">{amount}</span>}
      </Button>
      {open && (
        <Drawer title={t('fitness.stretches')} onClose={() => setOpen(false)}>
          <p className="text-sm text-muted">
            {t(
              suggested.length === 0
                ? 'stretching.empty'
                : load.size > 0
                  ? 'stretching.after'
                  : 'stretching.general',
            )}
          </p>
          {groups.map(({ group, ofGroup }) => (
            <section key={group} className="mt-4">
              <h3 className="mb-2 text-sm font-medium">{t(`fitness.group.${group}`)}</h3>
              <ul className="space-y-2">
                {ofGroup.map(({ stretch, zones, muscle }) => (
                  <StretchItem key={stretch.id} stretch={stretch} zones={zones} main={muscle} />
                ))}
              </ul>
            </section>
          ))}
          <ErrorNote error={error ?? body.error ?? saveBody.error} />
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
            <Button
              disabled={!body.data || saveBody.isPending || day.stretchMinutes + MINUTES > 600}
              onClick={() =>
                saveBody.mutate({ ...day, stretchMinutes: day.stretchMinutes + MINUTES })
              }
            >
              {t('stretching.log', { minutes: MINUTES })}
            </Button>
            <span aria-live="polite">{amount}</span>
          </div>
        </Drawer>
      )}
    </>
  )
}
