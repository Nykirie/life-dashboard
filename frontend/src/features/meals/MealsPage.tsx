import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { Chip } from '@/components/ui/Chip'
import { IconButton } from '@/components/ui/IconButton'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { isIsoDate, periodLabel, shiftDate, weekStartOf } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'
import { RecipesTab } from './RecipesTab'
import { ShoppingTab } from './ShoppingTab'
import { WeekTab } from './WeekTab'

const TABS = ['week', 'recipes', 'shopping'] as const

function MealsContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((x) => x === params.get('tab')) ?? 'week'
  const requested = params.get('week')
  const week = weekStartOf(isIsoDate(requested) ? requested : today, me.weekStart)
  const go = (by: 1 | -1) => setParams({ tab, week: shiftDate('week', week, by) })

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {TABS.map((x) => (
            <Chip key={x} on={tab === x} onClick={() => setParams({ tab: x, week })}>
              {t(`meals.tabs.${x}`)}
            </Chip>
          ))}
        </div>
        {tab !== 'recipes' && (
          <div className="flex items-center gap-1">
            <IconButton icon={ChevronLeft} label={t('meals.previousWeek')} onClick={() => go(-1)} />
            <span className="font-semibold tracking-tight" aria-live="polite">
              {periodLabel('week', week, me.weekStart, locale)}
            </span>
            <IconButton icon={ChevronRight} label={t('meals.nextWeek')} onClick={() => go(1)} />
          </div>
        )}
      </div>
      {tab === 'week' && <WeekTab weekStart={week} today={today} />}
      {tab === 'recipes' && <RecipesTab />}
      {tab === 'shopping' && <ShoppingTab key={week} weekStart={week} />}
    </div>
  )
}

export default function MealsPage() {
  const { data: me } = useMe()
  return me ? <MealsContent me={me} /> : null
}
