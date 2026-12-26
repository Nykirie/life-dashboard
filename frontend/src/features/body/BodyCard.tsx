import { Check, Dumbbell, HeartPulse } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { BodyTracker } from './BodyTracker'
import { emptyDay } from './api'
import type { BodyDay } from './api'

interface Props {
  date: string
  day: BodyDay | null
  workedOut: boolean
}

/** The body on the home screen. */
export function BodyCard({ date, day, workedOut }: Props) {
  const { t } = useTranslation()
  return (
    <Card
      title={t('body.today')}
      icon={HeartPulse}
      action={
        <Link to="/body" className="text-sm text-muted hover:underline">
          {t('body.open')}
        </Link>
      }
    >
      <div className="space-y-5">
        <BodyTracker day={day ?? emptyDay(date)} />
        <Link to="/fitness" className="flex items-center gap-3 text-sm hover:underline">
          <Dumbbell size={20} className="shrink-0 text-muted" aria-hidden />
          {t(workedOut ? 'body.workedOut' : 'body.logWorkout')}
          {workedOut && <Check size={16} className="text-muted" aria-hidden />}
        </Link>
      </div>
    </Card>
  )
}
