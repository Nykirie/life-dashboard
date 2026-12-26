import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { GripVertical, Inbox, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Locale } from 'date-fns'
import { NO_DATE, WEEK_STRIP, dayId, formatDay } from './dates'
import { dropPatch } from './dnd'
import { WeekGoals } from './WeekGoals'
import { TaskRow } from './TaskRow'
import type { Category, Task, TaskInput, TaskPatch } from './types'

interface Props {
  days: string[]
  today: string
  locale: Locale
  tasks: Task[]
  categories: Map<string, Category>
  onToggle: (task: Task) => void
  onOpen: (task: Task) => void
  onMove: (task: Task, patch: TaskPatch) => void
  onCreate: (defaults: Partial<TaskInput>) => void
  onAddGoal: (title: string) => Promise<unknown>
}

type Place = 'goal' | 'day' | 'undated'

function DraggableRow({
  task,
  categories,
  onToggle,
  onOpen,
  place,
}: Pick<Props, 'categories' | 'onToggle' | 'onOpen'> & { task: Task; place: Place }) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  })
  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg ${place === 'goal' ? 'bg-white' : 'bg-sage-soft'} ${isDragging ? 'opacity-40' : ''}`}
    >
      <TaskRow
        task={task}
        compact
        stacked={place === 'day'}
        category={task.categoryId ? categories.get(task.categoryId) : undefined}
        onToggle={onToggle}
        onOpen={onOpen}
        handle={
          <button
            type="button"
            aria-label={t('tasks.drag', { title: task.title })}
            className="cursor-grab touch-none text-muted"
            {...attributes}
            {...listeners}
          >
            <GripVertical size={14} aria-hidden />
          </button>
        }
      />
    </div>
  )
}

function DropZone({
  id,
  className,
  children,
}: {
  id: string
  className: string
  children: React.ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <div
      ref={setNodeRef}
      className={`${className} ${isOver ? 'ring-2 ring-inset ring-accent' : ''}`}
    >
      {children}
    </div>
  )
}

export function WeekView({
  days,
  today,
  locale,
  tasks,
  categories,
  onToggle,
  onOpen,
  onMove,
  onCreate,
  onAddGoal,
}: Props) {
  const { t } = useTranslation()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )
  const weekStart = days[0]

  const onDragEnd = (event: DragEndEvent) => {
    const task = event.active.data.current?.task as Task | undefined
    if (!task || !event.over) return
    const patch = dropPatch(String(event.over.id), weekStart)
    if (!patch) return
    if (patch.horizon === task.horizon && patch.plannedDate === task.plannedDate) return
    onMove(task, patch)
  }

  const weekTasks = tasks.filter((x) => x.horizon === 'WEEK' && x.plannedDate === weekStart)
  const dayTasks = tasks.filter((x) => x.horizon === 'DAY' && days.includes(x.plannedDate ?? ''))
  const planned = [...weekTasks, ...dayTasks]
  const undated = [
    { horizon: 'NONE', title: null },
    { horizon: 'MONTH', title: t('tasks.thisMonth') },
  ]
    .map((g) => ({ ...g, tasks: tasks.filter((x) => x.horizon === g.horizon) }))
    .filter((g) => g.tasks.length > 0)
  const row = (task: Task, place: Place = 'day') => (
    <DraggableRow
      key={task.id}
      task={task}
      place={place}
      categories={categories}
      onToggle={onToggle}
      onOpen={onOpen}
    />
  )

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <DropZone id={WEEK_STRIP} className="mb-4 rounded-2xl bg-sage-soft p-4">
        <WeekGoals
          done={planned.filter((x) => x.status === 'DONE').length}
          total={planned.length}
          empty={weekTasks.length === 0}
          onAdd={onAddGoal}
        >
          {weekTasks.map((task) => row(task, 'goal'))}
        </WeekGoals>
      </DropZone>

      <div className="grid flex-1 grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line xl:grid-cols-7">
        {days.map((date) => (
          <DropZone
            key={date}
            id={dayId(date)}
            className={`min-h-24 p-2 xl:min-h-64 ${date === today ? 'bg-wash' : 'bg-white'}`}
          >
            <div className="mb-2 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm">
                <span className="text-muted">{formatDay(date, 'EEE', locale)}</span>{' '}
                <span
                  className={`flex size-7 items-center justify-center rounded-full tabular-nums ${date === today ? 'bg-accent text-white' : ''}`}
                >
                  {formatDay(date, 'd', locale)}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => onCreate({ horizon: 'DAY', plannedDate: date })}
                aria-label={t('tasks.addForDay', { date: formatDay(date, 'd MMMM', locale) })}
                className="rounded p-1 hover:bg-line"
              >
                <Plus size={14} aria-hidden />
              </button>
            </div>
            <div className="space-y-1.5">
              {dayTasks.filter((x) => x.plannedDate === date).map((x) => row(x))}
            </div>
          </DropZone>
        ))}
      </div>

      <DropZone id={NO_DATE} className="rounded-2xl border border-line bg-white p-4 md:p-5">
        <div className="flex items-center gap-2.5">
          <Inbox size={20} strokeWidth={1.75} className="shrink-0 text-accent" aria-hidden />
          <h2 className="flex-1 text-lg font-medium">{t('tasks.undated.title')}</h2>
          <button
            type="button"
            onClick={() => onCreate({ horizon: 'NONE' })}
            aria-label={t('tasks.undated.add')}
            className="rounded p-1.5 hover:bg-soft"
          >
            <Plus size={16} aria-hidden />
          </button>
        </div>
        <p className="mt-1 text-sm text-muted">{t('tasks.undated.hint')}</p>
        {undated.map((group) => (
          <section key={group.horizon} aria-label={group.title ?? t('tasks.undated.title')}>
            {group.title && <h3 className="mt-3 text-sm font-medium">{group.title}</h3>}
            <div className="mt-2 grid gap-1.5 md:grid-cols-2 xl:grid-cols-4">
              {group.tasks.map((x) => row(x, 'undated'))}
            </div>
          </section>
        ))}
      </DropZone>
    </DndContext>
  )
}
