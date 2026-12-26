import { Trophy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { RuleChecklist } from './RuleChecklist'
import type { Challenge } from './api'
import { dayToSave } from './days'

/** A running challenge on the home screen. */
export function ChallengeToday({ challenge, today }: { challenge: Challenge; today: string }) {
  const { t } = useTranslation()
  return (
    <Card
      title={challenge.name}
      icon={Trophy}
      action={
        <Link to="/challenges" className="shrink-0 text-sm text-muted hover:underline">
          {t('challenges.day', { day: challenge.dayNumber, total: challenge.durationDays })}
        </Link>
      }
    >
      {dayToSave(challenge, today) && (
        <p className="mb-3 rounded-xl bg-soft p-3 text-sm">
          <Link to="/challenges" className="underline">
            {t('challenges.saveYesterday')}
          </Link>
        </p>
      )}
      {today <= challenge.lastDay && <RuleChecklist challenge={challenge} date={today} />}
    </Card>
  )
}
