import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { TaskDrawer } from '@/features/tasks/TaskDrawer'
import { todayIn } from '@/features/tasks/dates'
import { useCategories } from '@/features/tasks/hooks'

function QuickAddDrawer({ timeZone, onClose }: { timeZone: string; onClose: () => void }) {
  const { data: categories = [] } = useCategories('TASK')
  return (
    <TaskDrawer
      defaults={{ horizon: 'DAY', plannedDate: todayIn(timeZone) }}
      categories={categories}
      onClose={onClose}
    />
  )
}

/** "+ Quick add" in the top bar: a task for today from any page (SPEC 3.0). */
export function QuickAdd({ timeZone }: { timeZone: string }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        aria-label={t('layout.quickAdd')}
        title={t('layout.quickAdd')}
        className="inline-flex items-center gap-1 !px-3 !py-1.5"
        onClick={() => setOpen(true)}
      >
        <Plus size={16} aria-hidden />
        <span className="hidden sm:inline md:hidden">{t('layout.quickAdd')}</span>
      </Button>
      {open && <QuickAddDrawer timeZone={timeZone} onClose={() => setOpen(false)} />}
    </>
  )
}
