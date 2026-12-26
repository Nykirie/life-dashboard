import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Eye } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Switch } from '@/components/ui/Switch'
import { meApi } from '@/features/auth/api'
import type { Me } from '@/features/auth/api'
import { ME_KEY } from '@/features/auth/useMe'
import { ChallengeForm } from '@/features/challenges/ChallengeForm'
import { challengesApi, isOpen } from '@/features/challenges/api'
import { useChallenges, useRefreshChallenges } from '@/features/challenges/hooks'
import { seventyFiveDays } from '@/features/challenges/template'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useToday } from '@/lib/useToday'

interface RowProps {
  title: string
  hint: string
  on: boolean
  busy: boolean
  onChange: (on: boolean) => void
  children?: ReactNode
}

function Row({ title, hint, on, busy, onChange, children }: RowProps) {
  return (
    <div className="flex items-start justify-between gap-5 py-4 first:pt-1 last:pb-1">
      <div className="min-w-0 space-y-2 text-sm">
        <h3 className="text-base font-medium">{title}</h3>
        <p className="text-muted">{hint}</p>
        {children}
      </div>
      <Switch on={on} label={title} disabled={busy} onChange={onChange} />
    </div>
  )
}

/** Pages that are in the menu only for those who want them. */
export function OptionalPages({ me }: { me: Me }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const today = useToday(me.timeZone)
  const queryClient = useQueryClient()
  const refreshChallenges = useRefreshChallenges()
  const challenges = useChallenges()
  const running = challenges.data?.filter(isOpen) ?? []
  const [asking, setAsking] = useState(false)
  const [own, setOwn] = useState(false)
  const day = (date: string) => formatDay(date, 'd MMMM yyyy', locale)

  const save = useMutation({
    mutationFn: meApi.update,
    onSuccess: (updated) => queryClient.setQueryData(ME_KEY, updated),
  })
  /** On starts the 75 days today, unless a challenge is running. Off stops the running ones. */
  const challenge = useMutation({
    mutationFn: async (on: boolean) => {
      const open = (await challengesApi.list()).filter(isOpen)
      if (on && open.length === 0) await challengesApi.create(seventyFiveDays(t, today))
      if (!on) for (const { id } of open) await challengesApi.abandon(id)
      return meApi.update({ showChallenges: on })
    },
    onSuccess: (updated) => queryClient.setQueryData(ME_KEY, updated),
    onSettled: () => {
      setAsking(false)
      return refreshChallenges()
    },
  })

  return (
    <Card title={t('settings.pages.title')} icon={Eye}>
      <div className="divide-y divide-line">
        <Row
          title={t('challenges.template.name')}
          hint={t('settings.pages.challengesHint')}
          on={me.showChallenges}
          busy={challenge.isPending || !challenges.data}
          onChange={(on) => (on || running.length === 0 ? challenge.mutate(on) : setAsking(true))}
        >
          {me.showChallenges &&
            running.map((c) => (
              <p key={c.id} className="font-medium text-accent">
                {t('settings.pages.running', {
                  name: c.name,
                  start: day(c.startDate),
                  end: day(c.lastDay),
                })}
              </p>
            ))}
          <Button variant="secondary" className="!px-3 !py-1.5" onClick={() => setOwn(true)}>
            {t('challenges.own')}
          </Button>
        </Row>
        <Row
          title={t('nav.visionBoard')}
          hint={t('settings.pages.boardHint')}
          on={me.showVisionBoard}
          busy={save.isPending}
          onChange={(on) => save.mutate({ showVisionBoard: on })}
        />
      </div>
      <ErrorNote error={challenge.error ?? save.error ?? challenges.error} />
      {own && (
        <ChallengeForm
          today={today}
          replaces={challenges.data?.[0]?.name}
          onCreated={() => save.mutate({ showChallenges: true })}
          onClose={() => setOwn(false)}
        />
      )}
      {asking && (
        <ConfirmDialog
          title={t('challenges.abandonTitle')}
          message={t('challenges.abandonBody', { name: running.map((c) => c.name).join(', ') })}
          confirmLabel={t('challenges.abandon')}
          busy={challenge.isPending}
          onCancel={() => setAsking(false)}
          onConfirm={() => challenge.mutate(false)}
        />
      )}
    </Card>
  )
}
