import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Locale } from 'date-fns'
import { formatDay } from './dates'
import { categoryLabel } from './labels'
import type { Category, Task } from './types'

const MAX_PER_CELL = 3

interface Props {
  date: string
  today: string
  grid: string[][]
  monthStart: string
  locale: Locale
  tasks: Task[]
  categories: Map<string, Category>
  onOpen: (task: Task) => void
  onCreate: (date: string) => void
  onCreateMonth: () => void
  onShowDay: (date: string) => void
}

type SortKey = 'title' | 'plannedDate' | 'horizon' | 'status' | 'estimatedMinutes'

export function MonthView({
  date,
  today,
  grid,
  monthStart,
  locale,
  tasks,
  categories,
  onOpen,
  onCreate,
  onCreateMonth,
  onShowDay,
}: Props) {
  const { t } = useTranslation()
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'plannedDate', dir: 1 })
  const month = date.slice(0, 7)
  const monthTasks = tasks.filter((x) => x.horizon === 'MONTH' && x.plannedDate === monthStart)

  const tableRows = useMemo(() => {
    const inMonth = tasks.filter((x) => x.plannedDate?.startsWith(month))
    return [...inMonth].sort((a, b) => {
      const av = a[sort.key] ?? ''
      const bv = b[sort.key] ?? ''
      return (av < bv ? -1 : av > bv ? 1 : 0) * sort.dir
    })
  }, [tasks, month, sort])

  const header = (key: SortKey, label: string) => (
    <th
      scope="col"
      className="px-2 py-1 text-left font-medium"
      aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        onClick={() => setSort({ key, dir: sort.key === key ? (sort.dir === 1 ? -1 : 1) : 1 })}
      >
        {label}
        {sort.key === key ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}
      </button>
    </th>
  )

  return (
    <div className="space-y-6">
      <section
        className="rounded-md border border-sand-200 bg-sand-100 p-3"
        aria-label={t('tasks.thisMonth')}
      >
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-brown-600">
            {t('tasks.thisMonth')}
          </h3>
          <button
            type="button"
            onClick={onCreateMonth}
            aria-label={t('tasks.addForMonth')}
            className="rounded p-1 hover:bg-sand-200"
          >
            <Plus size={16} aria-hidden />
          </button>
        </div>
        <ul className="space-y-1">
          {monthTasks.map((task) => (
            <li key={task.id}>
              <button
                type="button"
                onClick={() => onOpen(task)}
                className="text-sm hover:underline"
              >
                {task.title}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="overflow-x-auto">
        <div className="grid min-w-[42rem] grid-cols-7 gap-px rounded-md border border-sand-200 bg-sand-200 text-sm">
          {grid.flat().map((day) => {
            const dayTasks = tasks.filter((x) => x.horizon === 'DAY' && x.plannedDate === day)
            const inMonth = day.startsWith(month)
            return (
              <div
                key={day}
                className={`min-h-24 space-y-1 p-1.5 ${inMonth ? 'bg-white' : 'bg-sand-50 text-brown-600'}`}
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onShowDay(day)}
                    className={`rounded px-1 text-xs font-semibold hover:underline ${day === today ? 'bg-brown-600 text-white' : ''}`}
                  >
                    {formatDay(day, 'd', locale)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCreate(day)}
                    aria-label={t('tasks.addForDay', { date: formatDay(day, 'd MMMM', locale) })}
                    className="rounded p-0.5 hover:bg-sand-100"
                  >
                    <Plus size={12} aria-hidden />
                  </button>
                </div>
                {dayTasks.slice(0, MAX_PER_CELL).map((task) => {
                  const category = task.categoryId ? categories.get(task.categoryId) : undefined
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onOpen(task)}
                      className={`block w-full truncate rounded border-l-4 bg-sand-50 px-1 text-left text-xs hover:bg-sand-100 ${task.status === 'DONE' ? 'line-through' : ''}`}
                      style={{ borderLeftColor: category?.color ?? '#e8dfd0' }}
                      title={category ? categoryLabel(t, category) : undefined}
                    >
                      {task.title}
                    </button>
                  )
                })}
                {dayTasks.length > MAX_PER_CELL && (
                  <button
                    type="button"
                    onClick={() => onShowDay(day)}
                    className="text-xs text-brown-600 hover:underline"
                  >
                    {t('tasks.more', { count: dayTasks.length - MAX_PER_CELL })}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="mb-2 text-left text-sm font-semibold uppercase tracking-wide text-brown-600">
            {t('tasks.table.title')}
          </caption>
          <thead className="border-b border-sand-200">
            <tr>
              {header('title', t('tasks.table.name'))}
              {header('plannedDate', t('tasks.table.date'))}
              {header('horizon', t('tasks.table.type'))}
              {header('status', t('tasks.table.status'))}
              {header('estimatedMinutes', t('tasks.table.duration'))}
            </tr>
          </thead>
          <tbody>
            {tableRows.map((task) => (
              <tr key={task.id} className="border-b border-sand-100">
                <td className="px-2 py-1">
                  <button type="button" onClick={() => onOpen(task)} className="hover:underline">
                    {task.title}
                  </button>
                </td>
                <td className="px-2 py-1">{task.plannedDate}</td>
                <td className="px-2 py-1">{t(`tasks.horizon.${task.horizon}`)}</td>
                <td className="px-2 py-1">{t(`tasks.status.${task.status}`)}</td>
                <td className="px-2 py-1">
                  {task.estimatedMinutes === null
                    ? ''
                    : t('tasks.minutes', { count: task.estimatedMinutes })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
