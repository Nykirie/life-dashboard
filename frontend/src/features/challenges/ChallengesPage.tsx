import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { useToday } from '@/lib/useToday'
import { ChallengeCard } from './ChallengeCard'
import { ChallengeForm } from './ChallengeForm'
import type { Challenge } from './api'
import { useChallengeMutations, useChallenges } from './hooks'

function ChallengesContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  const { data: challenges = [], isPending, error } = useChallenges()
  const { restart, abandon, remove } = useChallengeMutations()
  const [form, setForm] = useState<{ template: boolean } | null>(null)
  const [asking, setAsking] = useState<{
    action: 'abandon' | 'delete'
    challenge: Challenge
  } | null>(null)
  const open = (c: Challenge) => c.status === 'ACTIVE' || c.status === 'UPCOMING'
  const sorted = [...challenges.filter(open), ...challenges.filter((c) => !open(c))]
  const busy = restart.isPending || abandon.isPending || remove.isPending

  const confirm = () => {
    if (!asking) return
    const run = asking.action === 'delete' ? remove : abandon
    run.mutate(asking.challenge.id, { onSettled: () => setAsking(null) })
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap gap-2">
        <Button
          className="inline-flex items-center gap-1"
          onClick={() => setForm({ template: true })}
        >
          <Plus size={16} aria-hidden /> {t('challenges.startTemplate')}
        </Button>
        <Button variant="secondary" onClick={() => setForm({ template: false })}>
          {t('challenges.own')}
        </Button>
      </div>
      <ErrorNote error={error ?? restart.error ?? abandon.error ?? remove.error} />
      {isPending && <p>{t('common.loading')}</p>}
      {!isPending && !error && challenges.length === 0 && (
        <p className="rounded-xl border border-dashed border-sand-200 p-6 text-center text-sm">
          {t('challenges.empty')}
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
      {form && <ChallengeForm {...form} today={today} onClose={() => setForm(null)} />}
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
