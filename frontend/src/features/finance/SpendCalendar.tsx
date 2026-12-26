import { Leaf } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import type { WeekStart } from '@/features/auth/api'
import { formatDay, monthGrid } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import type { FinanceMonth } from './api'
import { useMoney } from './money'

interface Props {
  month: string
  today: string
  days: FinanceMonth['days']
  weekStart: WeekStart
}

/** The days without spending stand out; the others say how much was spent. */
export function SpendCalendar({ month, today, days, weekStart }: Props) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const money = useMoney()
  const weeks = monthGrid(`${month}-01`, weekStart)
  const spent = new Map(days.map((d) => [d.date, d.spent]))
  const quiet = days.filter((d) => d.spent === 0).length
  const short = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 0 })

  return (
    <Card title={t('finance.noSpend.title')} icon={Leaf}>
      <p className="mb-3 text-sm">
        {days.length === 0
          ? t('finance.noSpend.empty')
          : t('finance.noSpend.count', { count: quiet, total: days.length })}
      </p>
      <table className="w-full table-fixed text-center text-xs tabular-nums">
        <thead className="text-muted">
          <tr>
            {weeks[0].map((d) => (
              <th key={d} scope="col" className="pb-1 font-medium">
                {formatDay(d, 'EEEEEE', locale)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]} className="border-0">
              {week.map((d) => {
                if (!d.startsWith(month)) return <td key={d} />
                const amount = spent.get(d)
                const detail =
                  amount === undefined
                    ? ''
                    : amount === 0
                      ? t('finance.noSpend.day')
                      : t('finance.noSpend.spent', { amount: money(amount) })
                return (
                  <td key={d} className="p-0.5" title={detail || undefined}>
                    <div
                      className={`rounded-lg py-1 ${
                        amount === 0
                          ? 'bg-accent text-white'
                          : amount === undefined
                            ? 'text-muted'
                            : 'bg-soft'
                      } ${d === today ? 'ring-1 ring-ink' : ''}`}
                    >
                      {Number(d.slice(8))}
                      <span className="block text-[10px] leading-tight" aria-hidden>
                        {amount === undefined
                          ? '\u00a0'
                          : amount === 0
                            ? '✓'
                            : short.format(amount)}
                      </span>
                      <span className="sr-only">{detail}</span>
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted">{t('finance.noSpend.hint')}</p>
    </Card>
  )
}
