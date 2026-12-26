import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { useToday } from '@/lib/useToday'
import { ChallengeCard } from './ChallengeCard'
import { isOpen } from './api'
import type { Challenge } from './api'
import { useChallengeMutations, useChallenges } from './hooks'

function ChallengesContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  const { data: challenges = [], isPending, error } = useChallenges()
  const { restart, abandon, remove } = useChallengeMutations()
  const [asking, setAsking] = useState<{
    action: 'abandon' | 'delete'
    challenge: Challenge
  } | null>(null)
  const sorted = [...challenges.filter(isOpen), ...challenges.filter((c) => !isOpen(c))]
  const busy = restart.isPending || abandon.isPending || remove.isPending

  const confirm = () => {
    if (!asking) return
    const run = asking.action === 'delete' ? remove : abandon
    run.mutate(asking.challenge.id, { onSettled: () => setAsking(null) })
  }

  return (
    <div className="space-y-5">
      <ErrorNote error={error ?? restart.error ?? abandon.error ?? remove.error} />
      {isPending && <p>{t('common.loading')}</p>}
      {!isPending && !error && challenges.length === 0 && (
        <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm">
          {t('challenges.empty')}{' '}
          <Link to="/settings/preferences" className="underline">
            {t('nav.settings')}
          </Link>
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {sorted.map((challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            today={today}
            busy={busy}
            onRestart={() => restart.mutate(challenge.id)}
            onAbandon={() => setAsking({ action: 'abandon', challenge })}
            onDelete={() => setAsking({ action: 'delete', challenge })}
          />
        ))}
      </div>
      {asking && (
        <ConfirmDialog
          title={t(`challenges.${asking.action}Title`)}
          message={t(`challenges.${asking.action}Body`, { name: asking.challenge.name })}
          confirmLabel={t(asking.action === 'delete' ? 'common.delete' : 'challenges.abandon')}
          busy={busy}
          onCancel={() => setAsking(null)}
          onConfirm={confirm}
        />
      )}
    </div>
  )
}

export default function ChallengesPage() {
  const { data: me } = useMe()
  return me ? <ChallengesContent me={me} /> : null
}
