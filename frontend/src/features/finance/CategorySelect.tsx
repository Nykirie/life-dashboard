import type { SelectHTMLAttributes } from 'react'
import { useTranslation } from 'react-i18next'
import { Select } from '@/components/ui/Field'
import { useCategories } from '@/features/tasks/hooks'
import { categoryLabel } from '@/features/tasks/labels'
import type { TransactionType } from './api'

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  type: TransactionType
}

export function CategorySelect({ type, ...rest }: Props) {
  const { t } = useTranslation()
  const { data: categories = [] } = useCategories(type)
  return (
    <Select {...rest}>
      <option value="">{t('finance.noCategory')}</option>
      {categories.map((c) => (
        <option key={c.id} value={c.id}>
          {categoryLabel(t, c)}
        </option>
      ))}
    </Select>
  )
}
