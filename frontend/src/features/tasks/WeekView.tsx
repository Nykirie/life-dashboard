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
import { GripVertical, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Locale } from 'date-fns'
import { WEEK_STRIP, dayId, formatDay } from './dates'
import { dropPatch } from './dnd'
import { WeekGoals } from './WeekGoals'
import { TaskRow } from './TaskRow'
import type { Category, Task, TaskPatch } from './types'

interface Props {
  days: string[]
  today: string
  locale: Locale
  tasks: Task[]
  categories: Map<string, Category>
  onToggle: (task: Task) => void
  onOpen: (task: Task) => void
  onMove: (task: Task, patch: TaskPatch) => void
  onCreate: (date: string) => void
  onAddGoal: (title: string) => Promise<unknown>
}

function DraggableRow({
  task,
  categories,
  onToggle,
  onOpen,
  goal,
}: Pick<Props, 'categories' | 'onToggle' | 'onOpen'> & { task: Task; goal?: boolean }) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  })
  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg ${goal ? 'bg-white' : 'bg-sage-soft'} ${isDragging ? 'opacity-40' : ''}`}
    >
      <TaskRow
        task={task}
        compact
        stacked={!goal}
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
  const planned = [...weekTasks, ...tasks.filter((x) => x.horizon === 'DAY')]
  const row = (task: Task, goal = false) => (
    <DraggableRow
      key={task.id}
      task={task}
      goal={goal}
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
          {weekTasks.map((task) => row(task, true))}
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
                onClick={() => onCreate(date)}
                aria-label={t('tasks.addForDay', { date: formatDay(date, 'd MMMM', locale) })}
                className="rounded p-1 hover:bg-line"
              >
                <Plus size={14} aria-hidden />
              </button>
            </div>
            <div className="space-y-1.5">
              {tasks
                .filter((x) => x.horizon === 'DAY' && x.plannedDate === date)
                .map((x) => row(x))}
            </div>
          </DropZone>
        ))}
      </div>
    </DndContext>
  )
}
