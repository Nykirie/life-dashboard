import { Utensils } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { shiftDate } from '@/features/tasks/dates'
import { usePrefetch } from '@/lib/usePrefetch'
import { MacroBars } from './MacroBars'
import { mealWeek, useMealWeek } from './hooks'

/** What was eaten on one day. */
export function FoodToday({ date }: { date: string }) {
  const { t } = useTranslation()
  const { data, error } = useMealWeek(date)
  usePrefetch(mealWeek(shiftDate('day', date, -1)), mealWeek(shiftDate('day', date, 1)))
  const day = data?.days.find((d) => d.date === date)
  return (
    <Card
      title={t('meals.food')}
      icon={Utensils}
      className="flex flex-col"
      action={
        <Link to="/meals" className="text-sm text-muted hover:underline">
          {t('meals.open')}
        </Link>
      }
    >
      <ErrorNote error={error} />
      {day && <MacroBars eaten={day.eaten} targets={data?.targets ?? null} />}
    </Card>
  )
}
