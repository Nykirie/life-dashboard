import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { FormActions } from '@/components/ui/FormActions'
import { MacroFields } from './MacroFields'
import { fromMacroDraft, toMacroDraft } from './macroDraft'
import type { Macros } from './api'
import { useMealMutations } from './hooks'

export function TargetsForm({ targets, onClose }: { targets: Macros | null; onClose: () => void }) {
  const { t } = useTranslation()
  const { saveTargets } = useMealMutations()
  const [value, setValue] = useState(() => toMacroDraft(targets))
  return (
    <Drawer title={t('meals.targets')} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          saveTargets.mutate(fromMacroDraft(value), { onSuccess: onClose })
        }}
      >
        <p className="text-sm">{t('meals.targetsHint')}</p>
        <MacroFields legend={t('meals.perDay')} value={value} onChange={setValue} />
        <ErrorNote error={saveTargets.error} />
        <FormActions save={t('save.targets')} busy={saveTargets.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
