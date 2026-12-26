import { CalendarClock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { SwitchRow } from './SwitchRow'
import { useSaveMe } from './useSaveMe'

/** Whether the days that are over can still be changed. */
export function PastDays({ me }: { me: Me }) {
  const { t } = useTranslation()
  const save = useSaveMe()
  return (
    <Card title={t('settings.pastDays.title')} icon={CalendarClock}>
      <div>
        <SwitchRow
          title={t('settings.pastDays.question')}
          hint={t(me.editPastDays ? 'settings.pastDays.on' : 'settings.pastDays.off')}
          on={me.editPastDays}
          busy={save.isPending}
          onChange={(on) => save.mutate({ editPastDays: on })}
        />
      </div>
      <ErrorNote error={save.error} />
    </Card>
  )
}
