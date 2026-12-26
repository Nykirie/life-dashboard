import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import type { VisionItem, VisionSection } from './api'
import { useVisionMutations } from './hooks'

interface Props {
  section: VisionSection
  /** The item being edited; absent when adding. */
  item?: VisionItem
  /** Group filled in for a new item. */
  group?: string | null
  onClose: () => void
}

export function ItemForm({ section, item, group, onClose }: Props) {
  const { t } = useTranslation()
  const listId = useId()
  const { createItem, saveItem } = useVisionMutations()
  const [text, setText] = useState(item?.text ?? '')
  const [groupTitle, setGroupTitle] = useState(item?.groupTitle ?? group ?? '')
  const groups = [...new Set(section.items.flatMap((i) => i.groupTitle ?? []))]

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const input = {
      text: text.trim(),
      groupTitle: groupTitle.trim() || null,
      done: item?.done ?? false,
    }
    if (item) saveItem.mutate({ id: item.id, input }, { onSuccess: onClose })
    else createItem.mutate({ sectionId: section.id, input }, { onSuccess: onClose })
  }

  return (
    <Drawer title={t(item ? 'vision.editItem' : 'vision.addItem')} onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label={t('vision.itemText')}>
          {(p) => (
            <Input
              autoFocus
              {...p}
              value={text}
              maxLength={300}
              onChange={(e) => setText(e.target.value)}
            />
          )}
        </Field>
        <Field label={t('vision.group')}>
          {(p) => (
            <Input
              {...p}
              list={listId}
              value={groupTitle}
              maxLength={200}
              onChange={(e) => setGroupTitle(e.target.value)}
            />
          )}
        </Field>
        <datalist id={listId}>
          {groups.map((g) => (
            <option key={g} value={g} />
          ))}
        </datalist>
        <ErrorNote error={createItem.error ?? saveItem.error} />
        <Button type="submit" disabled={!text.trim() || createItem.isPending || saveItem.isPending}>
          {t('common.save')}
        </Button>
      </form>
    </Drawer>
  )
}
