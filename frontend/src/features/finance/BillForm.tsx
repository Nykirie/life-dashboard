import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { numberText, parseNumber } from '@/lib/numbers'
import { AmountInput } from './AmountInput'
import { CategorySelect } from './CategorySelect'
import type { Bill, TransactionType } from './api'
import { useSaveBill } from './hooks'

const TYPES: TransactionType[] = ['EXPENSE', 'INCOME']

interface Props {
  bill?: Bill
  /** For a new one. */
  type?: TransactionType
  onClose: () => void
}

export function BillForm({ bill, type: firstType = 'EXPENSE', onClose }: Props) {
  const { t } = useTranslation()
  const save = useSaveBill()
  const [type, setType] = useState<TransactionType>(bill?.type ?? firstType)
  const [name, setName] = useState(bill?.name ?? '')
  const [amount, setAmount] = useState(numberText(bill?.amount ?? null))
  const [dueDay, setDueDay] = useState(String(bill?.dueDay ?? 1))
  const [categoryId, setCategoryId] = useState(bill?.categoryId ?? '')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    save.mutate(
      {
        id: bill?.id,
        input: {
          type,
          name: name.trim(),
          amount: parseNumber(amount) ?? 0,
          dueDay: Number(dueDay),
          categoryId: categoryId || null,
        },
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Drawer title={t(bill ? 'finance.bills.edit' : 'finance.bills.new')} onClose={onClose}>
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
        <Field label={t('finance.bills.name')}>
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
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('finance.amount')}>
            {(p) => (
              <AmountInput
                {...p}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            )}
          </Field>
          <Field label={t('finance.bills.day')}>
            {(p) => (
              <Input
                {...p}
                type="number"
                required
                min={1}
                max={31}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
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
        <ErrorNote error={save.error} />
        <FormActions
          save={t(type === 'INCOME' ? 'save.INCOME' : 'save.bill')}
          busy={save.isPending}
          onCancel={onClose}
        />
      </form>
    </Drawer>
  )
}
