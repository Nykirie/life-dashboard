import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useHabitMutations } from './hooks'
import { habitLabel } from './labels'
import type { Habit } from './types'

/** Warns that the history goes too and points to Archive (BR-HAB-8). */
export function DeleteHabitDialog({ habit, onClose }: { habit: Habit; onClose: () => void }) {
  const { t } = useTranslation()
  const { remove } = useHabitMutations()
  return (
    <ConfirmDialog
      title={t('habits.deleteTitle')}
      message={t('habits.deleteBody', { name: habitLabel(t, habit) })}
      confirmLabel={t('common.delete')}
      busy={remove.isPending}
      onCancel={onClose}
      onConfirm={() => remove.mutate(habit.id, { onSuccess: onClose })}
    />
  )
}
