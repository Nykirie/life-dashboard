import { useTranslation } from 'react-i18next'
import { useMealWeek } from '@/features/meals/hooks'
import { formatNumber } from '@/lib/numbers'
import { WATER_GOAL_ML } from './api'
import { useBottle } from './bottle'
import { caloriesKnown } from './needs'

interface Props {
  isToday: boolean
  waterMl: number
  /** null when the goal or the calories of a meal are not known. */
  kcal?: number | null
}

/** How much water and food is left until the goals of the day, or was left when it is over. */
function Left({ isToday, waterMl, kcal = null }: Props) {
  const { t, i18n } = useTranslation()
  const [bottle] = useBottle()
  const bottles = Math.max(0, Math.ceil((WATER_GOAL_ML - waterMl) / bottle))
  const items = [
    bottles > 0 && t('body.left.bottles', { count: bottles }),
    kcal !== null &&
      kcal > 0 &&
      t('body.left.kcal', { value: formatNumber(Math.round(kcal), i18n.language) }),
  ].filter((item) => item !== false)
  return (
    <p className="text-sm">
      {items.length > 0 ? (
        <>
          <span className="mr-2 font-medium">
            {t(isToday ? 'body.left.title' : 'body.left.titleThen')}
          </span>
          <span className="text-sage">{new Intl.ListFormat(i18n.language).format(items)}</span>
        </>
      ) : (
        t(isToday ? 'body.left.nothing' : 'body.left.nothingThen')
      )}
    </p>
  )
}

function LeftWithFood({ date, ...props }: Omit<Props, 'kcal'> & { date: string }) {
  const { data } = useMealWeek(date)
  const day = data?.days.find((d) => d.date === date)
  const goal = data?.targets?.calories ?? null
  const kcal = day && goal !== null && caloriesKnown(day) ? goal - (day.eaten.calories ?? 0) : null
  return <Left {...props} kcal={kcal} />
}

export const LeftToday = ({
  meals,
  date,
  ...props
}: Omit<Props, 'kcal'> & { date: string; meals: boolean }) =>
  meals ? <LeftWithFood date={date} {...props} /> : <Left {...props} />
