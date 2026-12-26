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
  const { data, isPending, error } = useChallenges()
  const challenges = data ?? []
  const { restart, remove } = useChallengeMutations()
  const [asking, setAsking] = useState<{
    action: 'delete' | 'restart'
    challenge: Challenge
  } | null>(null)
  const [form, setForm] = useState<{ challenge?: Challenge } | null>(null)
  const busy = restart.isPending || remove.isPending

  const confirm = () => {
    if (!asking) return
    const run = asking.action === 'delete' ? remove : restart
    run.mutate(asking.challenge.id, { onSettled: () => setAsking(null) })
  }
  const add = (
    <Button className="inline-flex items-center gap-1" onClick={() => setForm({})}>
      <Plus size={16} aria-hidden /> {t('challenges.new')}
    </Button>
  )

  return (
    <div className="space-y-5">
      <ErrorNote error={error ?? restart.error ?? remove.error} />
      {isPending && <p>{t('common.loading')}</p>}
      {!isPending && !error && challenges.length === 0 && (
        <div className="space-y-4 rounded-2xl border border-dashed border-line bg-white p-8 text-center text-sm">
          <p>{t('challenges.empty')}</p>
          {add}
        </div>
      )}
      {challenges.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-lg font-medium">
            {t('challenges.running', {
              count: challenges.filter((c) => c.status === 'ACTIVE').length,
            })}
          </p>
          {add}
        </div>
      )}
      {challenges.map((challenge) => (
        <ChallengeCard
          key={challenge.id}
          challenge={challenge}
          today={today}
          busy={busy}
          readOnly={!me.editPastDays}
          onEdit={() => setForm({ challenge })}
          onRestart={() => setAsking({ action: 'restart', challenge })}
          onDelete={() => setAsking({ action: 'delete', challenge })}
        />
      ))}
      {form && (
        <ChallengeForm challenge={form.challenge} today={today} onClose={() => setForm(null)} />
      )}
      {asking && (
        <ConfirmDialog
          title={t(`challenges.${asking.action}Title`)}
          message={t(`challenges.${asking.action}Body`, { name: asking.challenge.name })}
          confirmLabel={t(asking.action === 'delete' ? 'common.delete' : 'challenges.restart')}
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
