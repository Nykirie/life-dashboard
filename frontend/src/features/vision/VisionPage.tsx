import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Me } from '@/features/auth/api'
import { useMe } from '@/features/auth/useMe'
import { HabitForm } from '@/features/habits/HabitForm'
import { TaskDrawer } from '@/features/tasks/TaskDrawer'
import { useCategories } from '@/features/tasks/hooks'
import { useToday } from '@/lib/useToday'
import { ItemForm } from './ItemForm'
import { SectionCard } from './SectionCard'
import { SectionForm } from './SectionForm'
import type { VisionItem, VisionSection } from './api'
import { useVision, useVisionMutations } from './hooks'

const MAX_TASK_TITLE = 200
const MAX_HABIT_NAME = 80

/** The drawer or dialog that is open; only one at a time. */
type Open =
  | { kind: 'section'; section?: VisionSection }
  | { kind: 'item'; section: VisionSection; item?: VisionItem; group?: string | null }
  | { kind: 'deleteSection'; section: VisionSection }
  | { kind: 'deleteItem'; item: VisionItem }
  | { kind: 'task' | 'habit'; item: VisionItem }

function TaskFromItem({
  item,
  today,
  onClose,
}: {
  item: VisionItem
  today: string
  onClose: () => void
}) {
  const { data: categories = [] } = useCategories('TASK')
  return (
    <TaskDrawer
      defaults={{ title: item.text.slice(0, MAX_TASK_TITLE), horizon: 'DAY', plannedDate: today }}
      categories={categories}
      onClose={onClose}
    />
  )
}

function VisionContent({ me }: { me: Me }) {
  const { t } = useTranslation()
  const today = useToday(me.timeZone)
  const { data, isPending, error } = useVision()
  const { removeSection, reorderSections, removeItem, toggleItem } = useVisionMutations()
  const [open, setOpen] = useState<Open | null>(null)
  const close = () => setOpen(null)
  const has = (module: string) => me.enabledModules.includes(module)
  const sections = data?.sections ?? []
  const items = sections.flatMap((s) => s.items)

  const mover = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= sections.length || reorderSections.isPending) return undefined
    return () => {
      const ids = sections.map((s) => s.id)
      ;[ids[index], ids[target]] = [ids[target], ids[index]]
      reorderSections.mutate(ids)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {items.length > 0
            ? t('vision.progress', {
                done: items.filter((i) => i.done).length,
                total: items.length,
              })
            : sections.length > 0 && t('vision.intro')}
          {items.length > 0 && (
            <span className="mt-0.5 hidden text-xs pointer-fine:block">{t('vision.itemHint')}</span>
          )}
        </p>
        <Button
          className="inline-flex items-center gap-1"
          onClick={() => setOpen({ kind: 'section' })}
        >
          <Plus size={16} aria-hidden /> {t('vision.addSection')}
        </Button>
      </div>
      <ErrorNote
        error={
          error ??
          toggleItem.error ??
          reorderSections.error ??
          removeSection.error ??
          removeItem.error
        }
      />
      {isPending && <p>{t('common.loading')}</p>}
      {data && sections.length === 0 && (
        <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm">
          {t('vision.empty')}
        </p>
      )}
      <div className="grid gap-5 xl:grid-cols-2 2xl:grid-cols-3">
        {sections.map((section, index) => (
          <SectionCard
            key={section.id}
            section={section}
            actions={{
              onMoveUp: mover(index, -1),
              onMoveDown: mover(index, 1),
              onEdit: () => setOpen({ kind: 'section', section }),
              onDelete: () => setOpen({ kind: 'deleteSection', section }),
              onAddItem: (group) => setOpen({ kind: 'item', section, group }),
              onToggleItem: (item) => toggleItem.mutate(item),
              onEditItem: (item) => setOpen({ kind: 'item', section, item }),
              onDeleteItem: (item) => setOpen({ kind: 'deleteItem', item }),
              onMakeTask: has('tasks') ? (item) => setOpen({ kind: 'task', item }) : undefined,
              onMakeHabit: has('habits') ? (item) => setOpen({ kind: 'habit', item }) : undefined,
            }}
          />
        ))}
      </div>

      {open?.kind === 'section' && <SectionForm section={open.section} onClose={close} />}
      {open?.kind === 'item' && (
        <ItemForm section={open.section} item={open.item} group={open.group} onClose={close} />
      )}
      {open?.kind === 'task' && <TaskFromItem item={open.item} today={today} onClose={close} />}
      {open?.kind === 'habit' && (
        <HabitForm
          initialName={open.item.text.slice(0, MAX_HABIT_NAME)}
          today={today}
          onClose={close}
        />
      )}
      {open?.kind === 'deleteSection' && (
        <ConfirmDialog
          title={t('vision.deleteSectionTitle')}
          message={t('vision.deleteSectionBody', { name: open.section.title })}
          confirmLabel={t('common.delete')}
          busy={removeSection.isPending}
          onCancel={close}
          onConfirm={() => removeSection.mutate(open.section.id, { onSettled: close })}
        />
      )}
      {open?.kind === 'deleteItem' && (
        <ConfirmDialog
          title={t('vision.deleteItemTitle')}
          message={t('vision.deleteItemBody', { name: open.item.text })}
          confirmLabel={t('common.delete')}
          busy={removeItem.isPending}
          onCancel={close}
          onConfirm={() => removeItem.mutate(open.item.id, { onSettled: close })}
        />
      )}
    </div>
  )
}

export default function VisionPage() {
  const { data: me } = useMe()
  return me ? <VisionContent me={me} /> : null
}
