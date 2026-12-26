import { useTranslation } from 'react-i18next'
import { useCategories } from '@/features/tasks/hooks'
import { categoryLabel } from '@/features/tasks/labels'
import type { Transaction } from './api'

/** Names of the money categories, and what to call a transaction that has no name of its own. */
export function useCategoryNames() {
  const { t } = useTranslation()
  const { data: income = [] } = useCategories('INCOME')
  const { data: expense = [] } = useCategories('EXPENSE')
  const all = [...income, ...expense]
  const nameOf = (id: string | null) => {
    const category = all.find((c) => c.id === id)
    return category ? categoryLabel(t, category) : t('finance.noCategory')
  }
  return {
    nameOf,
    colorOf: (id: string | null) => all.find((c) => c.id === id)?.color ?? '#B0A99F',
    titleOf: (transaction: Transaction) =>
      transaction.name ??
      (transaction.categoryId
        ? nameOf(transaction.categoryId)
        : t(`finance.types.${transaction.type}`)),
  }
}
