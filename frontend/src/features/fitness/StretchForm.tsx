import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '@/components/ui/Chip'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { AREAS } from './api'
import type { Area, Stretch } from './api'
import { useStretchMutations } from './hooks'

export function StretchForm({ stretch, onClose }: { stretch?: Stretch; onClose: () => void }) {
  const { t } = useTranslation()
  const { save } = useStretchMutations()
  const [name, setName] = useState(stretch?.name ?? '')
  const [description, setDescription] = useState(stretch?.description ?? '')
  const [benefits, setBenefits] = useState(stretch?.benefits ?? '')
  const [areas, setAreas] = useState<Area[]>(stretch?.areas ?? [])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    save.mutate(
      { id: stretch?.id, input: { name, description, benefits, areas } },
      { onSuccess: onClose },
    )
  }

  return (
    <Drawer title={t(stretch ? 'stretching.edit' : 'stretching.new')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('stretching.name')}>
          {(p) => (
            <Input
              {...p}
              autoFocus
              required
              pattern=".*\S.*"
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
        </Field>
        <Field label={t('stretching.description')}>
          {(p) => (
            <Textarea
              {...p}
              rows={4}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          )}
        </Field>
        <Field label={t('stretching.benefits')}>
          {(p) => (
            <Textarea
              {...p}
              rows={2}
              maxLength={2000}
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
            />
          )}
        </Field>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t('stretching.areas')}</legend>
          <div className="flex flex-wrap gap-2">
            {AREAS.map((area) => {
              const on = areas.includes(area)
              return (
                <Chip
                  key={area}
                  on={on}
                  onClick={() => setAreas(on ? areas.filter((a) => a !== area) : [...areas, area])}
                >
                  {t(`stretching.area.${area}`)}
                </Chip>
              )
            })}
          </div>
        </fieldset>
        <ErrorNote error={save.error} />
        <FormActions save={t('save.stretch')} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
