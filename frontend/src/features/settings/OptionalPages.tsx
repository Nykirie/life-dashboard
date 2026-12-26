import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Eye } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Switch } from '@/components/ui/Switch'
import { meApi } from '@/features/auth/api'
import type { Me } from '@/features/auth/api'
import { ME_KEY } from '@/features/auth/useMe'

interface RowProps {
  title: string
  hint: string
  on: boolean
  busy: boolean
  onChange: (on: boolean) => void
}

function Row({ title, hint, on, busy, onChange }: RowProps) {
  return (
    <div className="flex items-start justify-between gap-5 py-4 first:pt-1 last:pb-1">
      <div className="min-w-0 space-y-2 text-sm">
        <h3 className="text-base font-medium">{title}</h3>
        <p className="text-muted">{hint}</p>
      </div>
      <Switch on={on} label={title} disabled={busy} onChange={onChange} />
    </div>
  )
}

/** Pages that are in the menu only for those who want them. */
export function OptionalPages({ me }: { me: Me }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const save = useMutation({
    mutationFn: meApi.update,
    onSuccess: (updated) => queryClient.setQueryData(ME_KEY, updated),
  })

  return (
    <Card title={t('settings.pages.title')} icon={Eye}>
      <div className="divide-y divide-line">
        <Row
          title={t('nav.challenges')}
          hint={t('settings.pages.challengesHint')}
          on={me.showChallenges}
          busy={save.isPending}
          onChange={(on) => save.mutate({ showChallenges: on })}
        />
        <Row
          title={t('nav.visionBoard')}
          hint={t('settings.pages.boardHint')}
          on={me.showVisionBoard}
          busy={save.isPending}
          onChange={(on) => save.mutate({ showVisionBoard: on })}
        />
      </div>
      <ErrorNote error={save.error} />
    </Card>
  )
}
