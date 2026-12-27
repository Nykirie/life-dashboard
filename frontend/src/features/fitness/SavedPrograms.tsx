import { Dumbbell, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import type { WeekStart } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { SwitchRow } from '@/features/settings/SwitchRow'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { NewProgram } from './NewProgram'
import { PlanForm } from './PlanForm'
import { ProgramForm } from './ProgramForm'
import type { Plan, Program } from './api'
import {
  useExercises,
  useNames,
  usePlanMutations,
  useAllPlans,
  useProgramMutations,
  usePrograms,
  useProgress,
} from './hooks'
import { knownExercises } from './suggest'
import { useSetsText } from './useSetsText'
import { sampleDate, weekdaysFrom } from './weekdays'

type Open =
  | { form: 'new' }
  | { form: 'program'; program: Program }
  | { form: 'plan'; programId: string; plan?: Plan }

function Programs({ weekStart }: { weekStart: WeekStart }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { show } = useNames()
  const setsText = useSetsText()
  const programs = usePrograms()
  const plans = useAllPlans()
  const progress = useProgress()
  const { data: exercises } = useExercises()
  const { save: saveProgram, remove: removeProgram } = useProgramMutations()
  const removePlan = usePlanMutations().remove
  const [open, setOpen] = useState<Open | null>(null)
  const [deleting, setDeleting] = useState<{ program: Program } | { plan: Plan } | null>(null)
  const knownNames = knownExercises(plans.data ?? [], progress.data ?? [], exercises)
  const close = () => setOpen(null)
  const confirmDelete = () => {
    if (!deleting) return
    const onSettled = () => setDeleting(null)
    if ('plan' in deleting) removePlan.mutate(deleting.plan.id, { onSettled })
    else removeProgram.mutate(deleting.program.id, { onSettled })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">{t('fitness.programsHint')}</p>
        <Button
          className="inline-flex items-center gap-1.5"
          onClick={() => setOpen({ form: 'new' })}
        >
          <Plus size={16} aria-hidden /> {t('fitness.newProgram')}
        </Button>
      </div>
      <ErrorNote
        error={
          programs.error ??
          plans.error ??
          progress.error ??
          saveProgram.error ??
          removeProgram.error ??
          removePlan.error
        }
      />
      {!programs.data && !programs.error && <p>{t('common.loading')}</p>}
      {programs.data?.length === 0 && <p className="text-sm">{t('fitness.noPrograms')}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {programs.data?.map((program) => (
          <Card
            key={program.id}
            title={program.name}
            icon={Dumbbell}
            action={
              <div className="flex gap-1">
                <IconButton
                  icon={Pencil}
                  label={t('fitness.editNamed', { name: program.name })}
                  onClick={() => setOpen({ form: 'program', program })}
                />
                <IconButton
                  icon={Trash2}
                  label={t('fitness.deleteNamed', { name: program.name })}
                  onClick={() => setDeleting({ program })}
                />
              </div>
            }
          >
            <div className="mb-3">
              <SwitchRow
                title={t('fitness.programOn')}
                hint={t(program.enabled ? 'fitness.programOnHint' : 'fitness.programOffHint')}
                on={program.enabled}
                busy={saveProgram.isPending}
                onChange={(enabled) =>
                  saveProgram.mutate({
                    id: program.id,
                    input: { name: program.name, notes: program.notes, enabled },
                  })
                }
              />
            </div>
            {program.notes && (
              <p className="mb-2 whitespace-pre-wrap break-words text-sm">{program.notes}</p>
            )}
            <ul className="divide-y divide-line">
              {plans.data
                ?.filter((plan) => plan.programId === program.id)
                .map((plan) => (
                  <li key={plan.id} className="flex items-start gap-1 py-2">
                    <details className="min-w-0 flex-1">
                      <summary className="cursor-pointer break-words">
                        {show(plan.name)}{' '}
                        <span className="text-sm text-muted">
                          {weekdaysFrom(weekStart)
                            .filter((day) => plan.weekdays.includes(day))
                            .map((day) => formatDay(sampleDate(day), 'EEE', locale))
                            .join(', ')}
                        </span>
                      </summary>
                      <ul className="mt-2 space-y-1 text-sm">
                        {plan.exercises.map((e, i) => (
                          <li key={i} className="flex justify-between gap-3">
                            <span className="min-w-0 break-words">{show(e.name)}</span>
                            <span className="shrink-0 tabular-nums text-muted">{setsText(e)}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                    <IconButton
                      icon={Pencil}
                      label={t('fitness.editNamed', { name: show(plan.name) })}
                      onClick={() => setOpen({ form: 'plan', programId: program.id, plan })}
                    />
                    <IconButton
                      icon={Trash2}
                      label={t('fitness.deleteNamed', { name: show(plan.name) })}
                      onClick={() => setDeleting({ plan })}
                    />
                  </li>
                ))}
            </ul>
            <Button
              variant="secondary"
              className="mt-3 inline-flex items-center gap-1 !px-3 !py-1.5"
              onClick={() => setOpen({ form: 'plan', programId: program.id })}
            >
              <Plus size={16} aria-hidden /> {t('fitness.addPlan')}
            </Button>
          </Card>
        ))}
      </div>

      {open?.form === 'new' && (
        <NewProgram weekStart={weekStart} knownNames={knownNames} onClose={close} />
      )}
      {open?.form === 'program' && <ProgramForm program={open.program} onClose={close} />}
      {open?.form === 'plan' && (
        <PlanForm {...open} weekStart={weekStart} knownNames={knownNames} onClose={close} />
      )}
      {deleting && (
        <ConfirmDialog
          title={t('fitness.deleteTitle')}
          message={
            'plan' in deleting
              ? t('fitness.deletePlanBody', { name: show(deleting.plan.name) })
              : t('fitness.deleteProgramBody', { name: deleting.program.name })
          }
          confirmLabel={t('common.delete')}
          busy={removePlan.isPending || removeProgram.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  )
}

/** Settings: the programs for the gym, also those from a coach. */
export function SavedPrograms() {
  const { data: me } = useMe()
  return me ? <Programs weekStart={me.weekStart} /> : null
}
