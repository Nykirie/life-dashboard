import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/Field'
import { MACROS } from './api'
import type { MacroDraft } from './macroDraft'

interface Props {
  legend: string
  value: MacroDraft
  onChange: (value: MacroDraft) => void
}

export function MacroFields({ legend, value, onChange }: Props) {
  const { t } = useTranslation()
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {MACROS.map((key) => (
          <label key={key} className="text-xs text-brown-600">
            {t(`meals.macros.${key}`)}
            <Input
              type="number"
              inputMode="decimal"
              min={0}
              max={99999}
              step="any"
              value={value[key]}
              onChange={(e) => onChange({ ...value, [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
