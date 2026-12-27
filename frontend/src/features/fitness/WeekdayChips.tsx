import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import type { WeekStart } from '@/features/auth/api'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { sampleDate, weekdaysFrom } from './weekdays'
import type { Weekday } from './weekdays'

interface Props {
  weekStart: WeekStart
  value: Weekday[]
  onChange: (days: Weekday[]) => void
}

export function WeekdayChips({ weekStart, value, onChange }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{t('fitness.weekdays')}</legend>
      <div className="flex flex-wrap gap-1.5">
        {weekdaysFrom(weekStart).map((day) => {
          const on = value.includes(day)
          return (
            <Chip
              key={day}
              on={on}
              onClick={() => onChange(on ? value.filter((d) => d !== day) : [...value, day])}
            >
              {formatDay(sampleDate(day), 'EEE', locale)}
            </Chip>
          )
        })}
      </div>
    </fieldset>
  )
}
