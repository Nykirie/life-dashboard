import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { IconButton } from '@/components/ui/IconButton'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { isIsoDate, periodLabel, shiftDate, weekStartOf } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { RecipesTab } from './RecipesTab'
import { ShoppingTab } from './ShoppingTab'
import { WeekTab } from './WeekTab'

type Tab = 'week' | 'recipes' | 'shopping'

function MealsContent({ me, tab }: { me: Me; tab: Tab }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const [params, setParams] = useSearchParams()
  const requested = params.get('week')
  const week = weekStartOf(isIsoDate(requested) ? requested : today, me.weekStart)
  const go = (by: 1 | -1) => setParams({ week: shiftDate('week', week, by) })

  return (
    <div className="space-y-5">
      {tab !== 'recipes' && (
        <div className="flex items-center gap-1">
          <IconButton icon={ChevronLeft} label={t('meals.previousWeek')} onClick={() => go(-1)} />
          <span className="font-medium" aria-live="polite">
            {periodLabel('week', week, me.weekStart, locale)}
          </span>
          <IconButton icon={ChevronRight} label={t('meals.nextWeek')} onClick={() => go(1)} />
        </div>
      )}
      {tab === 'week' && <WeekTab weekStart={week} today={today} />}
      {tab === 'recipes' && <RecipesTab />}
      {tab === 'shopping' && <ShoppingTab key={week} weekStart={week} />}
    </div>
  )
}

export default function MealsPage({ tab = 'week' }: { tab?: Tab }) {
  const { data: me } = useMe()
  return me ? <MealsContent me={me} tab={tab} /> : null
}
