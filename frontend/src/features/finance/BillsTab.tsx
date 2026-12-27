import { CalendarClock, Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyNote } from '@/components/ui/EmptyNote'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { BillForm } from './BillForm'
import type { Bill, TransactionType } from './api'
import { useBills, usePayBill, useRemoveBill } from './hooks'
import { useMoney } from './money'

const TYPES: TransactionType[] = ['EXPENSE', 'INCOME']

/** What comes and goes every month, with its state in the current one. */
export function BillsTab({ today }: { today: string }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const money = useMoney()
  const { data: bills = [], isPending, error } = useBills()
  const pay = usePayBill()
  const remove = useRemoveBill()
  const [form, setForm] = useState<{ bill?: Bill; type?: TransactionType } | null>(null)
  const [deleting, setDeleting] = useState<Bill | null>(null)

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button className="inline-flex items-center gap-1" onClick={() => setForm({})}>
          <Plus size={16} aria-hidden /> {t('finance.bills.new')}
        </Button>
        <p className="min-w-48 flex-1 text-sm text-muted">{t('finance.bills.hint')}</p>
      </div>
      <ErrorNote error={error ?? pay.error ?? remove.error} />
      {isPending && <p>{t('common.loading')}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {TYPES.map((type) => {
          const own = bills.filter((b) => b.type === type)
          return (
            <Card
              key={type}
              title={t(`finance.bills.${type}`)}
              icon={CalendarClock}
              action={
                own.length > 0 && (
                  <span className="text-sm tabular-nums text-muted">
                    {t('finance.bills.total', {
                      amount: money(own.reduce((sum, b) => sum + b.amount, 0)),
                    })}
                  </span>
                )
              }
            >
              {own.length === 0 && !isPending && !error && (
                <EmptyNote
                  text={t(`finance.bills.empty.${type}`)}
                  action={t(`finance.bills.add.${type}`)}
                  onAction={() => setForm({ type })}
                />
              )}
              <ul className="divide-y divide-line text-sm">
                {own.map((bill) => (
                  <li key={bill.id} className="flex flex-wrap items-center gap-2 py-2">
                    <span className="min-w-24 flex-1 break-words">
                      {bill.name}
                      <span className="block text-xs text-muted">
                        {formatDay(bill.dueDate, 'd MMM', locale)}
                      </span>
                    </span>
                    <span className="tabular-nums">{money(bill.amount)}</span>
                    {bill.paid ? (
                      <span className="inline-flex items-center gap-1 px-2 text-muted">
                        <Check size={16} aria-hidden /> {t(`finance.bills.done.${type}`)}
                      </span>
                    ) : (
                      <Button
                        variant="secondary"
                        className="!px-2 !py-1"
                        aria-label={t('finance.payNamed', { name: bill.name })}
                        disabled={pay.isPending}
                        onClick={() =>
                          pay.mutate({ id: bill.id, amount: bill.amount, date: today })
                        }
                      >
                        {t(`finance.bills.mark.${type}`)}
                      </Button>
                    )}
                    <span className="flex">
                      <IconButton
                        icon={Pencil}
                        label={t('finance.editNamed', { name: bill.name })}
                        onClick={() => setForm({ bill })}
                      />
                      <IconButton
                        icon={Trash2}
                        label={t('finance.deleteNamed', { name: bill.name })}
                        onClick={() => setDeleting(bill)}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )
        })}
      </div>
      {form && <BillForm {...form} onClose={() => setForm(null)} />}
      {deleting && (
        <ConfirmDialog
          title={t('finance.bills.deleteTitle')}
          message={t('finance.bills.deleteBody', { name: deleting.name })}
          confirmLabel={t('common.delete')}
          busy={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
        />
      )}
    </>
  )
}
