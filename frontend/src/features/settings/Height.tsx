import { Ruler } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import type { Me } from '@/features/auth/api'
import { numberText } from '@/lib/numbers'
import { useSaveMe } from './useSaveMe'

/** The height, which is entered once and used for the BMI on Body today. */
export function Height({ me }: { me: Me }) {
  const { t } = useTranslation()
  const save = useSaveMe()
  const [height, setHeight] = useState(numberText(me.heightCm))
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    save.mutate({ heightCm: Number(height) })
  }
  return (
    <Card title={t('settings.height.title')} icon={Ruler}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-sm text-muted">{t('settings.height.hint')}</p>
        <div className="flex items-end gap-3">
          <Field label={t('settings.height.label')}>
            {(p) => (
              <Input
                {...p}
                type="number"
                inputMode="decimal"
                step="0.1"
                min={100}
                max={250}
                required
                value={height}
                onChange={(e) => setHeight(e.target.value)}
              />
            )}
          </Field>
          <Button type="submit" disabled={save.isPending}>
            {t('settings.height.save')}
          </Button>
        </div>
        {save.isSuccess && (
          <p role="status" className="text-sm text-green-800">
            {t('common.saved')}
          </p>
        )}
        <ErrorNote error={save.error} />
      </form>
    </Card>
  )
}
