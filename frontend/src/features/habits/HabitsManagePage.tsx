import {
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { useToday } from '@/lib/useToday'
import { DeleteHabitDialog } from './DeleteHabitDialog'
import { HabitForm } from './HabitForm'
import { HabitStarterPrompt } from './HabitChecklist'
import { useHabitMutations, useHabits } from './hooks'
import { frequencyLabel, habitLabel } from './labels'
import type { Habit } from './types'

interface IconButtonProps {
  icon: LucideIcon
  label: string
  disabled?: boolean
  onClick: () => void
}

function IconButton({ icon: Icon, label, disabled, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="rounded p-1.5 hover:bg-sand-100 disabled:opacity-30"
    >
      <Icon size={16} aria-hidden />
    </button>
  )
}

function ManageContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  const { data: habits, isPending, error } = useHabits()
  const { archive, restore, reorder } = useHabitMutations()
  const [form, setForm] = useState<{ habit?: Habit } | null>(null)
  const [deleting, setDeleting] = useState<Habit | null>(null)

  const active = (habits ?? []).filter((h) => h.archivedAt === null)
  const archived = (habits ?? []).filter((h) => h.archivedAt !== null)

  const move = (index: number, delta: -1 | 1) => {
    const ids = active.map((h) => h.id)
    const target = index + delta
    ;[ids[index], ids[target]] = [ids[target], ids[index]]
    reorder.mutate(ids)
  }

  const row = (habit: Habit, actions: React.ReactNode) => (
    <li key={habit.id} className="flex items-center gap-2 py-2.5 text-sm">
      <span className="text-xl" aria-hidden>
        {habit.icon}
      </span>
      <span
        className="size-3 shrink-0 rounded-full"
        style={{ backgroundColor: habit.color }}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <Link to={`/habits/${habit.id}`} className="block truncate hover:underline">
          {habitLabel(t, habit)}
        </Link>
        <span className="text-xs text-brown-600">{frequencyLabel(t, habit)}</span>
      </div>
      <div className="flex shrink-0">{actions}</div>
    </li>
  )

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center justify-between">
        <Link to="/habits" className="inline-flex items-center gap-1 text-sm hover:underline">
          <ArrowLeft size={16} aria-hidden /> {t('habits.back')}
        </Link>
        <Button className="inline-flex items-center gap-1" onClick={() => setForm({})}>
          <Plus size={16} aria-hidden /> {t('habits.new')}
        </Button>
      </div>
      <ErrorNote error={error ?? archive.error ?? restore.error ?? reorder.error} />

      {isPending ? (
        <p>{t('common.loading')}</p>
      ) : habits?.length === 0 ? (
        <HabitStarterPrompt />
      ) : (
        <Card title={t('habits.active')}>
          <ul className="divide-y divide-sand-100">
            {active.map((habit, index) => {
              const name = habitLabel(t, habit)
              return row(
                habit,
                <>
                  <IconButton
                    icon={ArrowUp}
                    label={t('habits.moveUp', { name })}
                    disabled={index === 0 || reorder.isPending}
                    onClick={() => move(index, -1)}
                  />
                  <IconButton
                    icon={ArrowDown}
                    label={t('habits.moveDown', { name })}
                    disabled={index === active.length - 1 || reorder.isPending}
                    onClick={() => move(index, 1)}
                  />
                  <IconButton
                    icon={Pencil}
                    label={t('habits.edit', { name })}
                    onClick={() => setForm({ habit })}
                  />
                  <IconButton
                    icon={Archive}
                    label={t('habits.archive', { name })}
                    onClick={() => archive.mutate(habit.id)}
                  />
                </>,
              )
            })}
          </ul>
        </Card>
      )}

      {archived.length > 0 && (
        <Card title={t('habits.archived')}>
          <ul className="divide-y divide-sand-100">
            {archived.map((habit) => {
              const name = habitLabel(t, habit)
              return row(
                habit,
                <>
                  <IconButton
                    icon={RotateCcw}
                    label={t('habits.restore', { name })}
                    onClick={() => restore.mutate(habit.id)}
                  />
                  <IconButton
                    icon={Trash2}
                    label={t('habits.delete', { name })}
                    onClick={() => setDeleting(habit)}
                  />
                </>,
              )
            })}
          </ul>
        </Card>
      )}

      {form && <HabitForm habit={form.habit} today={today} onClose={() => setForm(null)} />}
      {deleting && <DeleteHabitDialog habit={deleting} onClose={() => setDeleting(null)} />}
    </div>
  )
}

export default function HabitsManagePage() {
  const { data: me } = useMe()
  return me ? <ManageContent me={me} /> : null
}
