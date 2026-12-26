import { Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { CanSpendNote } from './CanSpendNote'
import { QuickExpense } from './QuickExpense'
import type { MoneyToday } from './api'
import { usePayBill } from './hooks'
import { useMoney } from './money'

/** Money on the home screen. */
export function MoneyCard({ today, value }: { today: string; value: MoneyToday }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const money = useMoney()
  const pay = usePayBill()
  return (
    <Card
      title={t('finance.today')}
      icon={Wallet}
      className="flex grow flex-col"
      action={
        <Link to="/finance" className="text-sm text-muted hover:underline">
          {t('finance.open')}
        </Link>
      }
    >
      <div className="flex flex-1 flex-col justify-between gap-4">
        <CanSpendNote value={value.canSpend} />
        <QuickExpense today={today} />
        {value.dueBills.length > 0 && (
          <div>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
              {t('finance.dueSoon')}
            </h3>
            <ul className="divide-y divide-line text-sm">
              {value.dueBills.map((bill) => (
                <li key={bill.id} className="flex items-center gap-2 py-1.5">
                  <span className="min-w-0 flex-1 break-words">
                    {bill.name}
                    <span
                      className={`block text-xs ${bill.dueDate < today ? 'text-red-700' : 'text-muted'}`}
                    >
                      {t(bill.dueDate < today ? 'finance.lateSince' : 'finance.dueOn', {
                        date: formatDay(bill.dueDate, 'd MMM', locale),
                      })}
                    </span>
                  </span>
                  <span className="tabular-nums">{money(bill.amount)}</span>
                  <Button
                    variant="secondary"
                    className="!px-2 !py-1"
                    aria-label={t('finance.payNamed', { name: bill.name })}
                    disabled={pay.isPending}
                    onClick={() => pay.mutate({ id: bill.id, amount: bill.amount, date: today })}
                  >
                    {t('finance.pay')}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <ErrorNote error={pay.error} />
      </div>
    </Card>
  )
}
