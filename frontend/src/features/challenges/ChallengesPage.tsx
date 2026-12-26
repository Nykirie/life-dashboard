import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { useToday } from '@/lib/useToday'
import { ChallengeCard } from './ChallengeCard'
import { useChallengeMutations, useChallenges } from './hooks'

function ChallengesContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  const { data, isPending, error } = useChallenges()
  const challenge = data?.[0]
  const { restart, abandon, remove } = useChallengeMutations()
  const [asking, setAsking] = useState<'abandon' | 'delete' | 'restart' | null>(null)
  const busy = restart.isPending || abandon.isPending || remove.isPending

  const confirm = () => {
    if (!asking || !challenge) return
    const run = { abandon, restart, delete: remove }[asking]
    run.mutate(challenge.id, { onSettled: () => setAsking(null) })
  }

  return (
    <div className="space-y-5">
      <ErrorNote error={error ?? restart.error ?? abandon.error ?? remove.error} />
      {isPending && <p>{t('common.loading')}</p>}
      {!isPending && !error && !challenge && (
        <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm">
          {t('challenges.empty')}{' '}
          <Link to="/settings/preferences" className="underline">
            {t('nav.settings')}
          </Link>
        </p>
      )}
      {challenge && (
        <ChallengeCard
          key={challenge.id}
          challenge={challenge}
          today={today}
          busy={busy}
          onRestart={() => setAsking('restart')}
          onAbandon={() => setAsking('abandon')}
          onDelete={() => setAsking('delete')}
        />
      )}
      {asking && challenge && (
        <ConfirmDialog
          title={t(`challenges.${asking}Title`)}
          message={t(`challenges.${asking}Body`, { name: challenge.name })}
          confirmLabel={t(asking === 'delete' ? 'common.delete' : `challenges.${asking}`)}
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
