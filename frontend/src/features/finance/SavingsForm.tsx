import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { numberText, parseNumber } from '@/lib/numbers'
import { AmountInput } from './AmountInput'
import type { SavingsGoal, SavingsKind } from './api'
import { useSaveSavings } from './hooks'

const KINDS: SavingsKind[] = ['SAVING', 'DEBT']

export function SavingsForm({ goal, onClose }: { goal?: SavingsGoal; onClose: () => void }) {
  const { t } = useTranslation()
  const save = useSaveSavings()
  const [kind, setKind] = useState<SavingsKind>(goal?.kind ?? 'SAVING')
  const [name, setName] = useState(goal?.name ?? '')
  const [target, setTarget] = useState(numberText(goal?.targetAmount ?? null))
  const [monthly, setMonthly] = useState(numberText(goal?.monthlyAmount ?? null))
  const [date, setDate] = useState(goal?.targetDate ?? '')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    save.mutate(
      {
        id: goal?.id,
        input: {
          kind,
          name: name.trim(),
          targetAmount: parseNumber(target) ?? 0,
          targetDate: date || null,
          monthlyAmount: parseNumber(monthly),
        },
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Drawer title={t(goal ? 'finance.savings.edit' : 'finance.savings.new')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="flex gap-2" role="group" aria-label={t('finance.type')}>
          {KINDS.map((x) => (
            <Chip key={x} on={kind === x} onClick={() => setKind(x)}>
              {t(`finance.savings.kinds.${x}`)}
            </Chip>
          ))}
        </div>
        <Field label={t(`finance.savings.name.${kind}`)}>
          {(p) => (
            <Input
              {...p}
              autoFocus
              required
              pattern=".*\S.*"
              maxLength={150}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
        </Field>
        <Field label={t(`finance.savings.target.${kind}`)}>
          {(p) => (
            <AmountInput
              {...p}
              required
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          )}
        </Field>
        <div className="grid grid-cols-2 items-end gap-3">
          <Field label={t('finance.savings.monthly')}>
            {(p) => (
              <AmountInput {...p} value={monthly} onChange={(e) => setMonthly(e.target.value)} />
            )}
          </Field>
          <Field label={t('finance.savings.date')}>
            {(p) => (
              <Input {...p} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            )}
          </Field>
        </div>
        <p className="text-xs text-muted">{t('finance.savings.hint')}</p>
        <ErrorNote error={save.error} />
        <FormActions save={t('save.savingsGoal')} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
