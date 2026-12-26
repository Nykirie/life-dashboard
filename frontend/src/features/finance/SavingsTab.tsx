import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { SavingsCard } from './SavingsCard'
import { SavingsForm } from './SavingsForm'
import type { SavingsGoal } from './api'
import { useRemoveSavings, useSavings } from './hooks'

export function SavingsTab({ today }: { today: string }) {
  const { t } = useTranslation()
  const { data: goals, isPending, error } = useSavings()
  const remove = useRemoveSavings()
  const [form, setForm] = useState<{ goal?: SavingsGoal } | null>(null)
  const [deleting, setDeleting] = useState<SavingsGoal | null>(null)

  return (
    <>
      <Button className="inline-flex items-center gap-1" onClick={() => setForm({})}>
        <Plus size={16} aria-hidden /> {t('finance.savings.new')}
      </Button>
      <ErrorNote error={error ?? remove.error} />
      {isPending && <p>{t('common.loading')}</p>}
      {goals?.length === 0 && (
        <p className="rounded-xl border border-dashed border-sand-200 p-6 text-center text-sm">
          {t('finance.savings.empty')}
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {goals?.map((goal) => (
          <SavingsCard
            key={goal.id}
            goal={goal}
            today={today}
            onEdit={() => setForm({ goal })}
            onDelete={() => setDeleting(goal)}
          />
        ))}
      </div>
      {form && <SavingsForm {...form} onClose={() => setForm(null)} />}
      {deleting && (
        <ConfirmDialog
          title={t('finance.savings.deleteTitle')}
          message={t('finance.savings.deleteBody', { name: deleting.name })}
          confirmLabel={t('common.delete')}
          busy={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
        />
      )}
    </>
  )
}
