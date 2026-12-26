import { ArrowDown, ArrowUp, CalendarPlus, Pencil, Plus, Repeat, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconButton } from '@/components/ui/IconButton'
import { fileUrl } from '@/features/files/api'
import type { VisionItem, VisionSection } from './api'

export interface SectionActions {
  /** Absent when the section is already first or last, or while an order is being saved. */
  onMoveUp?: () => void
  onMoveDown?: () => void
  onEdit: () => void
  onDelete: () => void
  onAddItem: (group: string | null) => void
  onToggleItem: (item: VisionItem) => void
  onEditItem: (item: VisionItem) => void
  onDeleteItem: (item: VisionItem) => void
  /** Absent when the module is off. */
  onMakeTask?: (item: VisionItem) => void
  onMakeHabit?: (item: VisionItem) => void
}

const noop = () => {}

function groupsOf(items: VisionItem[]) {
  const groups = new Map<string | null, VisionItem[]>()
  for (const item of items) {
    groups.set(item.groupTitle, [...(groups.get(item.groupTitle) ?? []), item])
  }
  return [...groups]
}

function ItemRow({ item, actions }: { item: VisionItem; actions: SectionActions }) {
  const { t } = useTranslation()
  const { text, done } = item
  const { onMakeTask, onMakeHabit } = actions
  return (
    <li className="group/item flex items-start gap-2 rounded-xl px-1 text-sm hover:bg-wash">
      <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2 py-1.5">
        <input
          type="checkbox"
          checked={done}
          onChange={() => actions.onToggleItem(item)}
          className="mt-0.5 size-4 shrink-0"
        />
        <span className={`break-words ${done ? 'text-muted line-through' : ''}`}>{text}</span>
      </label>
      {/* Quiet until the mouse or the keyboard is on the row; always there on a touch screen. */}
      <span className="flex shrink-0 transition-opacity group-focus-within/item:opacity-100 group-hover/item:opacity-100 pointer-fine:not-group-hover/item:not-group-focus-within/item:opacity-0">
        {onMakeTask && (
          <IconButton
            icon={CalendarPlus}
            label={t('vision.toTask', { text })}
            onClick={() => onMakeTask(item)}
          />
        )}
        {onMakeHabit && (
          <IconButton
            icon={Repeat}
            label={t('vision.toHabit', { text })}
            onClick={() => onMakeHabit(item)}
          />
        )}
        <IconButton
          icon={Pencil}
          label={t('vision.editNamed', { name: text })}
          onClick={() => actions.onEditItem(item)}
        />
        <IconButton
          icon={Trash2}
          label={t('vision.deleteNamed', { name: text })}
          onClick={() => actions.onDeleteItem(item)}
        />
      </span>
    </li>
  )
}

export function SectionCard({
  section,
  actions,
}: {
  section: VisionSection
  actions: SectionActions
}) {
  const { t } = useTranslation()
  const { title: name, items, imageFileId } = section
  const done = items.filter((i) => i.done).length

  return (
    <section
      aria-label={name}
      className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-xs"
    >
      {imageFileId && (
        <img
          src={fileUrl(imageFileId)}
          alt=""
          loading="lazy"
          className="h-44 w-full object-cover"
        />
      )}
      <div className="min-w-0 flex-1 p-4 md:p-5">
        <div className="mb-3 flex items-start justify-between gap-2 border-b border-line pb-3">
          <h2 className="min-w-0 break-words pt-0.5 text-lg font-medium leading-snug">{name}</h2>
          <span className="flex shrink-0 items-center">
            {items.length > 0 && (
              <span className="mr-2 text-sm tabular-nums text-muted">
                {done}/{items.length}
              </span>
            )}
            <IconButton
              icon={ArrowUp}
              label={t('vision.moveUp', { name })}
              disabled={!actions.onMoveUp}
              onClick={actions.onMoveUp ?? noop}
            />
            <IconButton
              icon={ArrowDown}
              label={t('vision.moveDown', { name })}
              disabled={!actions.onMoveDown}
              onClick={actions.onMoveDown ?? noop}
            />
            <IconButton
              icon={Pencil}
              label={t('vision.editNamed', { name })}
              onClick={actions.onEdit}
            />
            <IconButton
              icon={Trash2}
              label={t('vision.deleteNamed', { name })}
              onClick={actions.onDelete}
            />
          </span>
        </div>

        <div className="space-y-2">
          {groupsOf(items).map(([group, groupItems]) => {
            const list = (
              <ul>
                {groupItems.map((item) => (
                  <ItemRow key={item.id} item={item} actions={actions} />
                ))}
              </ul>
            )
            if (group === null) return <div key="ungrouped">{list}</div>
            return (
              <details key={group} open className="rounded-lg bg-wash px-3 py-2">
                <summary className="cursor-pointer text-sm font-medium">{group}</summary>
                {list}
                <button
                  type="button"
                  aria-label={t('vision.addToGroup', { group })}
                  onClick={() => actions.onAddItem(group)}
                  className="mt-1 inline-flex items-center gap-1 rounded px-1 text-sm text-muted hover:underline"
                >
                  <Plus size={14} aria-hidden /> {t('vision.addItem')}
                </button>
              </details>
            )
          })}
        </div>
        <button
          type="button"
          aria-label={t('vision.addToSection', { name })}
          onClick={() => actions.onAddItem(null)}
          className="mt-2 inline-flex items-center gap-1 rounded px-1 text-sm text-muted hover:underline"
        >
          <Plus size={14} aria-hidden /> {t('vision.addItem')}
        </button>
      </div>
    </section>
  )
}
