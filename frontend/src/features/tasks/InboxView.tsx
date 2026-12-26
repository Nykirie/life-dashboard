import { Inbox } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { TaskRow } from './TaskRow'
import type { Category, Task } from './types'

interface Props {
  tasks: Task[]
  categories: Map<string, Category>
  onToggle: (task: Task) => void
  onOpen: (task: Task) => void
  onSchedule: (task: Task) => void
  onCreate: () => void
}

export function InboxView({ tasks, categories, onToggle, onOpen, onSchedule, onCreate }: Props) {
  const { t } = useTranslation()
  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-white p-6 text-center">
        <p className="mb-3 text-sm">{t('tasks.empty.inbox')}</p>
        <Button onClick={onCreate}>{t('tasks.newTask')}</Button>
      </div>
    )
  }
  return (
    <Card title={t('tasks.tabs.inbox')} icon={Inbox}>
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          category={task.categoryId ? categories.get(task.categoryId) : undefined}
          onToggle={onToggle}
          onOpen={onOpen}
          trailing={
            <Button
              variant="secondary"
              className="!px-2 !py-0.5 text-xs"
              onClick={() => onSchedule(task)}
            >
              {t('tasks.schedule')}
            </Button>
          }
        />
      ))}
    </Card>
  )
}
