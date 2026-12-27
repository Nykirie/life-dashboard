import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { numberText, parseNumber } from '@/lib/numbers'
import { AmountInput } from './AmountInput'
import { CategorySelect } from './CategorySelect'
import type { Transaction, TransactionType } from './api'
import { useSaveTransaction } from './hooks'

const TYPES: TransactionType[] = ['EXPENSE', 'INCOME']

interface Props {
  today: string
  type: TransactionType
  transaction?: Transaction
  onClose: () => void
}

export function TransactionForm({ today, type: firstType, transaction, onClose }: Props) {
  const { t } = useTranslation()
  const save = useSaveTransaction()
  const [type, setType] = useState(transaction?.type ?? firstType)
  const [amount, setAmount] = useState(numberText(transaction?.amount ?? null))
  const [name, setName] = useState(transaction?.name ?? '')
  const [date, setDate] = useState(transaction?.date ?? today)
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? '')
  const [notes, setNotes] = useState(transaction?.notes ?? '')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    save.mutate(
      {
        id: transaction?.id,
        input: {
          type,
          name: name.trim() || null,
          amount: parseNumber(amount) ?? 0,
          date,
          categoryId: categoryId || null,
          notes: notes.trim() || null,
        },
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Drawer
      title={t(transaction ? 'finance.editTransaction' : `finance.new.${type}`)}
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="flex gap-2" role="group" aria-label={t('finance.type')}>
          {TYPES.map((x) => (
            <Chip
              key={x}
              on={type === x}
              onClick={() => {
                setType(x)
                setCategoryId('')
              }}
            >
              {t(`finance.types.${x}`)}
            </Chip>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('finance.amount')}>
            {(p) => (
              <AmountInput
                {...p}
                autoFocus
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            )}
          </Field>
          <Field label={t('finance.date')}>
            {(p) => (
              <Input
                {...p}
                type="date"
                required
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            )}
          </Field>
        </div>
        <Field label={t('finance.category')}>
          {(p) => (
            <CategorySelect
              {...p}
              type={type}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            />
          )}
        </Field>
        <Field label={t(type === 'INCOME' ? 'finance.source' : 'finance.what')}>
          {(p) => (
            <Input {...p} maxLength={150} value={name} onChange={(e) => setName(e.target.value)} />
          )}
        </Field>
        <Field label={t('finance.notes')}>
          {(p) => (
            <Textarea
              {...p}
              rows={3}
              maxLength={2000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          )}
        </Field>
        <ErrorNote error={save.error} />
        <FormActions save={t(`save.${type}`)} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
