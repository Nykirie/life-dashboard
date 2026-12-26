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
  onCreateWeek: () => void
}

function DraggableRow({
  task,
  categories,
  onToggle,
  onOpen,
}: Pick<Props, 'categories' | 'onToggle' | 'onOpen'> & { task: Task }) {
  const { t } = useTranslation()
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  })
  return (
    <div ref={setNodeRef} className={isDragging ? 'opacity-40' : undefined}>
      <TaskRow
        task={task}
        compact
        category={task.categoryId ? categories.get(task.categoryId) : undefined}
        onToggle={onToggle}
        onOpen={onOpen}
        handle={
          <button
            type="button"
            aria-label={t('tasks.drag', { title: task.title })}
            className="cursor-grab touch-none text-brown-600"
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
    <div ref={setNodeRef} className={`${className} ${isOver ? 'ring-2 ring-brown-600' : ''}`}>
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
  onCreateWeek,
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
  const row = (task: Task) => (
    <DraggableRow
      key={task.id}
      task={task}
      categories={categories}
      onToggle={onToggle}
      onOpen={onOpen}
    />
  )

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <DropZone id={WEEK_STRIP} className="mb-4 rounded-md border border-sand-200 bg-sand-100 p-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-brown-600">
            {t('tasks.thisWeek')}
          </h3>
          <button
            type="button"
            onClick={onCreateWeek}
            aria-label={t('tasks.addForWeek')}
            className="rounded p-1 hover:bg-sand-200"
          >
            <Plus size={16} aria-hidden />
          </button>
        </div>
        <div className="space-y-1.5">{weekTasks.map(row)}</div>
      </DropZone>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-7">
        {days.map((date) => (
          <DropZone
            key={date}
            id={dayId(date)}
            className={`min-h-24 rounded-md border bg-sand-50 p-2 ${date === today ? 'border-brown-600' : 'border-sand-200'}`}
          >
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold">{formatDay(date, 'EEE d', locale)}</h3>
              <button
                type="button"
                onClick={() => onCreate(date)}
                aria-label={t('tasks.addForDay', { date: formatDay(date, 'd MMMM', locale) })}
                className="rounded p-1 hover:bg-sand-200"
              >
                <Plus size={14} aria-hidden />
              </button>
            </div>
            <div className="space-y-1.5">
              {tasks.filter((x) => x.horizon === 'DAY' && x.plannedDate === date).map(row)}
            </div>
          </DropZone>
        ))}
      </div>
    </DndContext>
  )
}
