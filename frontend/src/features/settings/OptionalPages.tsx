import { Eye } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { SwitchRow } from './SwitchRow'
import { useSaveMe } from './useSaveMe'

/** Pages that are in the menu only for those who want them. */
export function OptionalPages({ me }: { me: Me }) {
  const { t } = useTranslation()
  const save = useSaveMe()

  return (
    <Card title={t('settings.pages.title')} icon={Eye}>
      <div className="divide-y divide-line">
        <SwitchRow
          title={t('nav.challenges')}
          hint={t('settings.pages.challengesHint')}
          on={me.showChallenges}
          busy={save.isPending}
          onChange={(on) => save.mutate({ showChallenges: on })}
        />
        <SwitchRow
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
