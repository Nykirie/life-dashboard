import { Trophy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { ChallengeToday } from './ChallengeToday'
import type { Challenge } from './api'

interface Props {
  /** The running ones. */
  challenges: Challenge[]
  today: string
  /** Habits that already have a check in "My day"; their rules are not repeated. */
  listedKeys: string[]
  /** Whether yesterday can still be finished. */
  editPastDays: boolean
}

/** What the running challenges ask for today, on the home screen. */
export function ChallengesCard({ challenges, today, listedKeys, editPastDays }: Props) {
  const { t } = useTranslation()
  return (
    <Card
      title={t('nav.challenges')}
      icon={Trophy}
      action={
        <Link to="/challenges" className="shrink-0 text-sm text-muted hover:underline">
          {t('challenges.open')}
        </Link>
      }
    >
      {challenges.length === 0 && (
        <p className="text-sm text-muted">{t('challenges.noneRunning')}</p>
      )}
      <div
        className={`grid gap-x-10 gap-y-6 ${challenges.length > 1 ? 'md:grid-cols-2 xl:grid-cols-3' : ''}`}
      >
        {challenges.map((challenge) => (
          <ChallengeToday
            key={challenge.id}
            challenge={challenge}
            today={today}
            listedKeys={listedKeys}
            editPastDays={editPastDays}
            wide={challenges.length === 1}
          />
        ))}
      </div>
    </Card>
  )
}
