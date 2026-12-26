import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { parseNumber } from '@/lib/numbers'
import { AmountInput } from './AmountInput'
import { CategorySelect } from './CategorySelect'
import { useSaveTransaction } from './hooks'

/** Writes down what was just spent: an amount and, if wanted, a category. */
export function QuickExpense({ today }: { today: string }) {
  const { t } = useTranslation()
  const save = useSaveTransaction()
  const [amount, setAmount] = useState('')
  const [categoryId, setCategoryId] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const value = parseNumber(amount)
    if (value === null || value <= 0) return
    save.mutate(
      {
        input: {
          type: 'EXPENSE',
          name: null,
          amount: value,
          date: today,
          categoryId: categoryId || null,
          notes: null,
        },
      },
      {
        onSuccess: () => {
          setAmount('')
          setCategoryId('')
        },
      },
    )
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <p className="text-sm font-medium">{t('finance.newExpense')}</p>
      <div className="flex flex-wrap gap-2">
        <AmountInput
          aria-label={t('finance.spentAmount')}
          className="!w-24"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <CategorySelect
          type="EXPENSE"
          aria-label={t('finance.category')}
          className="!w-auto min-w-32 flex-1"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        />
        <Button type="submit" disabled={save.isPending}>
          {t('finance.addExpense')}
        </Button>
      </div>
      <ErrorNote error={save.error} />
    </form>
  )
}
