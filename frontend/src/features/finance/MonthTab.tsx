import { ArrowDownWideNarrow, Plus, Tags } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AmountBar } from '@/components/charts/AmountBar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { WeekStart } from '@/features/auth/api'
import { formatDay, shiftDate } from '@/features/tasks/dates'
import { formatNumber } from '@/lib/numbers'
import { useDateLocale } from '@/lib/useDateLocale'
import { usePrefetch } from '@/lib/usePrefetch'
import { CanSpendNote } from './CanSpendNote'
import { SpendCalendar } from './SpendCalendar'
import { TransactionForm } from './TransactionForm'
import { TransactionList } from './TransactionList'
import type { Transaction, TransactionType } from './api'
import { financeMonth, useFinanceMonth } from './hooks'
import { changePercent, useMoney } from './money'
import { useCategoryNames } from './useCategoryNames'

interface TotalProps {
  label: string
  value: number
  change?: number | null
}

function Total({ label, value, change = null }: TotalProps) {
  const { t } = useTranslation()
  const money = useMoney()
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-white p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="font-display text-2xl tabular-nums">{money(value)}</p>
      {change !== null && (
        <p className="text-xs text-muted">
          {t('finance.change', { percent: `${change > 0 ? '+' : ''}${change}` })}
        </p>
      )}
    </div>
  )
}

interface Props {
  month: string
  today: string
  weekStart: WeekStart
}

export function MonthTab({ month, today, weekStart }: Props) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const money = useMoney()
  const { nameOf, titleOf } = useCategoryNames()
  const { data, isPending, error } = useFinanceMonth(month)
  usePrefetch(financeMonth(shiftDate('month', `${month}-01`, -1).slice(0, 7)))
  const [form, setForm] = useState<{ type: TransactionType; transaction?: Transaction } | null>(
    null,
  )
  const current = today.startsWith(month)
  const top = (data?.transactions ?? [])
    .filter((x) => x.type === 'EXPENSE')
    .toSorted((a, b) => b.amount - a.amount)
    .slice(0, 10)

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          className="inline-flex items-center gap-1"
          aria-label={t('finance.new.EXPENSE')}
          onClick={() => setForm({ type: 'EXPENSE' })}
        >
          <Plus size={16} aria-hidden /> {t('finance.types.EXPENSE')}
        </Button>
        <Button
          variant="secondary"
          className="inline-flex items-center gap-1"
          aria-label={t('finance.new.INCOME')}
          onClick={() => setForm({ type: 'INCOME' })}
        >
          <Plus size={16} aria-hidden /> {t('finance.types.INCOME')}
        </Button>
      </div>
      <ErrorNote error={error} />
      {isPending && <p>{t('common.loading')}</p>}
      {data && (
        <>
          {current && (
            <div className="rounded-2xl bg-sage-soft p-4 md:p-5">
              <CanSpendNote value={data.canSpend} />
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <Total
              label={t('finance.income')}
              value={data.income}
              change={changePercent(data.income, data.previousIncome)}
            />
            <Total
              label={t('finance.expenses')}
              value={data.expenses}
              change={changePercent(data.expenses, data.previousExpenses)}
            />
            <Total label={t('finance.balance')} value={data.balance} />
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <div className="min-w-0 space-y-5">
              <TransactionList
                transactions={data.transactions}
                onAdd={() => setForm({ type: 'EXPENSE' })}
                onEdit={(transaction) => setForm({ type: transaction.type, transaction })}
              />
            </div>
            <div className="min-w-0 space-y-5">
              <Card title={t('finance.byCategory')} icon={Tags}>
                {data.byCategory.length === 0 && (
                  <p className="text-sm">{t('finance.noExpenses')}</p>
                )}
                <div className="space-y-3">
                  {data.byCategory.map(({ categoryId, amount, percent }) => (
                    <AmountBar
                      key={categoryId ?? 'none'}
                      label={nameOf(categoryId)}
                      text={`${money(amount)} · ${formatNumber(percent, i18n.language)}%`}
                      value={percent}
                      target={100}
                    />
                  ))}
                </div>
              </Card>
              <SpendCalendar month={month} today={today} days={data.days} weekStart={weekStart} />
              {top.length > 0 && (
                <Card title={t('finance.top')} icon={ArrowDownWideNarrow}>
                  <ol className="divide-y divide-line text-sm">
                    {top.map((x) => (
                      <li key={x.id} className="flex justify-between gap-3 py-1.5">
                        <span className="min-w-0 break-words">
                          {titleOf(x)}{' '}
                          <span className="text-muted">{formatDay(x.date, 'd MMM', locale)}</span>
                        </span>
                        <span className="tabular-nums">{money(x.amount)}</span>
                      </li>
                    ))}
                  </ol>
                </Card>
              )}
            </div>
          </div>
        </>
      )}
      {form && <TransactionForm {...form} today={today} onClose={() => setForm(null)} />}
    </>
  )
}
