import { useTranslation } from 'react-i18next'
import { Select } from '@/components/ui/Field'
import { useNames } from './hooks'
import type { Plan, Program } from './api'

interface Props {
  id?: string
  programs: Program[]
  plans: Plan[]
  /** null for a workout without a program. */
  value: string | null
  onChange: (plan: Plan | null) => void
}

/** A training day from any of the saved programs. */
export function PlanPicker({ id, programs, plans, value, onChange }: Props) {
  const { t } = useTranslation()
  const { show } = useNames()
  return (
    <Select
      id={id}
      aria-label={id ? undefined : t('fitness.fromProgram')}
      value={value ?? ''}
      onChange={(e) => onChange(plans.find((plan) => plan.id === e.target.value) ?? null)}
    >
      {programs
        .filter((program) => plans.some((plan) => plan.programId === program.id))
        .map((program) => (
          <optgroup key={program.id} label={program.name}>
            {plans
              .filter((plan) => plan.programId === program.id)
              .map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {show(plan.name)}
                </option>
              ))}
          </optgroup>
        ))}
      <option value="">{t('fitness.noProgram')}</option>
    </Select>
  )
}
