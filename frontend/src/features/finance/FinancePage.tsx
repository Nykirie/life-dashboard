import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { IconButton } from '@/components/ui/IconButton'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { formatDay, isIsoDate, shiftDate } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { BillsTab } from './BillsTab'
import { MonthTab } from './MonthTab'
import { SavingsTab } from './SavingsTab'
import { YearTab } from './YearTab'

type Tab = 'month' | 'bills' | 'savings' | 'year'

function FinanceContent({ me, tab }: { me: Me; tab: Tab }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const thisMonth = today.slice(0, 7)
  const [params, setParams] = useSearchParams()
  const requested = params.get('month')
  const month =
    isIsoDate(`${requested}-01`) && requested !== null && requested <= thisMonth
      ? requested
      : thisMonth
  const first = `${month}-01`
  const byYear = tab === 'year'

  const shifted = (by: 1 | -1) => {
    if (!byYear) return shiftDate('month', first, by).slice(0, 7)
    const next = `${Number(month.slice(0, 4)) + by}${month.slice(4)}`
    return by === 1 && next > thisMonth ? thisMonth : next
  }
  const atEnd = byYear ? month.slice(0, 4) === thisMonth.slice(0, 4) : month === thisMonth

  return (
    <div className="space-y-5">
      {(tab === 'month' || byYear) && (
        <div className="flex items-center gap-1">
          <IconButton
            icon={ChevronLeft}
            label={t(byYear ? 'finance.previousYear' : 'finance.previousMonth')}
            onClick={() => setParams({ month: shifted(-1) })}
          />
          <span className="font-medium first-letter:uppercase" aria-live="polite">
            {byYear ? month.slice(0, 4) : formatDay(first, 'LLLL yyyy', locale)}
          </span>
          <IconButton
            icon={ChevronRight}
            label={t(byYear ? 'finance.nextYear' : 'finance.nextMonth')}
            disabled={atEnd}
            onClick={() => setParams({ month: shifted(1) })}
          />
        </div>
      )}
      {tab === 'month' && <MonthTab month={month} today={today} weekStart={me.weekStart} />}
      {tab === 'bills' && <BillsTab today={today} />}
      {tab === 'savings' && <SavingsTab today={today} />}
      {tab === 'year' && <YearTab year={Number(month.slice(0, 4))} />}
      <p className="text-sm">
        <Link to="/settings/categories" className="text-muted hover:underline">
          {t('finance.manageCategories')}
        </Link>
      </p>
    </div>
  )
}

export default function FinancePage({ tab = 'month' }: { tab?: Tab }) {
  const { data: me } = useMe()
  return me ? <FinanceContent me={me} tab={tab} /> : null
}
