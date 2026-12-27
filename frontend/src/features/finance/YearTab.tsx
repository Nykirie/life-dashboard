import { ChartNoAxesColumn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { PairColumns } from '@/components/charts/PairColumns'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { usePrefetch } from '@/lib/usePrefetch'
import { financeYear, useFinanceYear } from './hooks'
import { useMoney } from './money'

export function YearTab({ year }: { year: number }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const money = useMoney()
  const { data, isPending, error } = useFinanceYear(year)
  usePrefetch(financeYear(year - 1))
  const used = data?.filter((m) => m.income > 0 || m.expenses > 0) ?? []
  const income = used.reduce((sum, m) => sum + m.income, 0)
  const expenses = used.reduce((sum, m) => sum + m.expenses, 0)
  const names: [string, string] = [t('finance.income'), t('finance.expenses')]

  return (
    <Card title={t('finance.yearTitle', { year })} icon={ChartNoAxesColumn}>
      <ErrorNote error={error} />
      {isPending && <p>{t('common.loading')}</p>}
      {data && used.length === 0 && <p className="text-sm">{t('finance.nothing')}</p>}
      {data && used.length > 0 && (
        <div className="space-y-5">
          <PairColumns
            names={names}
            label={t('finance.yearSummary', { income: money(income), expenses: money(expenses) })}
            pairs={data.map((m) => ({
              label: formatDay(`${m.month}-01`, 'LLL', locale),
              first: m.income,
              second: m.expenses,
              title: `${formatDay(`${m.month}-01`, 'LLLL', locale)}\n${names[0]}: ${money(m.income)}\n${names[1]}: ${money(m.expenses)}`,
            }))}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm tabular-nums">
              <thead className="text-xs text-muted">
                <tr>
                  <th scope="col" className="py-1 text-left font-medium">
                    {t('finance.month')}
                  </th>
                  {[...names, t('finance.balance')].map((name) => (
                    <th key={name} scope="col" className="py-1 pl-3 font-medium">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {used.map((m) => (
                  <tr key={m.month}>
                    <th scope="row" className="py-2.5 text-left font-normal first-letter:uppercase">
                      {formatDay(`${m.month}-01`, 'LLLL', locale)}
                    </th>
                    <td className="pl-3">{money(m.income)}</td>
                    <td className="pl-3">{money(m.expenses)}</td>
                    <td className="pl-3">{money(m.income - m.expenses)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-line font-semibold">
                  <th scope="row" className="py-2.5 text-left">
                    {t('finance.total')}
                  </th>
                  <td className="pl-3">{money(income)}</td>
                  <td className="pl-3">{money(expenses)}</td>
                  <td className="pl-3">{money(income - expenses)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </Card>
  )
}
