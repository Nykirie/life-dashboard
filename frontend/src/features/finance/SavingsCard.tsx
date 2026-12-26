import { Pencil, PiggyBank, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AmountBar } from '@/components/charts/AmountBar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import { formatDay } from '@/features/tasks/dates'
import { parseNumber } from '@/lib/numbers'
import { useDateLocale } from '@/lib/useDateLocale'
import { AmountInput } from './AmountInput'
import type { SavingsGoal } from './api'
import { useAddEntry, useRemoveEntry } from './hooks'
import { useMoney } from './money'

interface Props {
  goal: SavingsGoal
  today: string
  onEdit: () => void
  onDelete: () => void
}

export function SavingsCard({ goal, today, onEdit, onDelete }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const money = useMoney()
  const add = useAddEntry()
  const removeEntry = useRemoveEntry()
  const { kind, progress } = goal
  const [amount, setAmount] = useState('')
  const value = parseNumber(amount)
  const move = (sign: 1 | -1) => {
    if (value === null || value <= 0) return
    add.mutate(
      { id: goal.id, amount: sign * value, date: today },
      { onSuccess: () => setAmount('') },
    )
  }

  return (
    <Card
      title={goal.name}
      icon={PiggyBank}
      action={
        <span className="flex">
          <IconButton
            icon={Pencil}
            label={t('finance.editNamed', { name: goal.name })}
            onClick={onEdit}
          />
          <IconButton
            icon={Trash2}
            label={t('finance.deleteNamed', { name: goal.name })}
            onClick={onDelete}
          />
        </span>
      }
    >
      <div className="space-y-3 text-sm">
        <AmountBar
          label={t(`finance.savings.saved.${kind}`)}
          text={t('finance.savings.of', {
            value: money(progress.saved),
            target: money(goal.targetAmount),
          })}
          value={progress.saved}
          target={goal.targetAmount}
        />
        {progress.remaining === 0 ? (
          <p className="font-medium">{t(`finance.savings.reached.${kind}`)}</p>
        ) : (
          <ul className="space-y-0.5 text-muted">
            <li>{t('finance.savings.remaining', { amount: money(progress.remaining) })}</li>
            {progress.finish && (
              <li>
                {t(`finance.savings.finish.${kind}`, {
                  month: formatDay(`${progress.finish}-01`, 'LLLL yyyy', locale),
                })}
              </li>
            )}
            {progress.leftThisMonth > 0 && (
              <li>
                {t('finance.savings.leftThisMonth', { amount: money(progress.leftThisMonth) })}
              </li>
            )}
            {goal.targetDate && progress.neededPerMonth !== null && (
              <li>
                {t('finance.savings.needed', {
                  amount: money(progress.neededPerMonth),
                  date: formatDay(goal.targetDate, 'd MMM yyyy', locale),
                })}
              </li>
            )}
          </ul>
        )}
        <form
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            move(1)
          }}
        >
          <AmountInput
            aria-label={t('finance.savings.amountFor', { name: goal.name })}
            className="!w-24"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Button type="submit" disabled={add.isPending}>
            {t(`finance.savings.add.${kind}`)}
          </Button>
          {kind === 'SAVING' && progress.saved > 0 && (
            <Button
              type="button"
              variant="secondary"
              disabled={add.isPending || value === null}
              onClick={() => move(-1)}
            >
              {t('finance.savings.takeOut')}
            </Button>
          )}
        </form>
        <ErrorNote error={add.error ?? removeEntry.error} />
        {goal.entries.length > 0 && (
          <details>
            <summary className="cursor-pointer">
              {t('finance.savings.history', { count: goal.entries.length })}
            </summary>
            <ul className="mt-1 divide-y divide-line">
              {goal.entries.map((entry) => {
                const day = formatDay(entry.date, 'd MMM yyyy', locale)
                return (
                  <li key={entry.id} className="flex items-center gap-2">
                    <span className="flex-1">{day}</span>
                    <span className="tabular-nums">{money(entry.amount)}</span>
                    <IconButton
                      icon={X}
                      label={t('finance.savings.undo', { amount: money(entry.amount), date: day })}
                      disabled={removeEntry.isPending}
                      onClick={() => removeEntry.mutate({ id: goal.id, entryId: entry.id })}
                    />
                  </li>
                )
              })}
            </ul>
          </details>
        )}
      </div>
    </Card>
  )
}
