import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { ImagePicker } from '@/features/files/ImagePicker'
import type { PickedImage } from '@/features/files/api'
import type { Goal } from './api'
import { useGoalMutations } from './hooks'
import { allTags, tagLabel } from './tags'

const MAX_TAGS = 10

const schema = z.object({
  title: z.string().trim().min(1, 'validation.required').max(200),
  description: z.string().max(5000),
  targetDate: z.string(),
})

interface Props {
  /** The goal being edited; absent when creating. */
  goal?: Goal
  /** Tags of the other goals, offered as choices. */
  usedTags: string[][]
  onClose: () => void
}

export function GoalForm({ goal, usedTags, onClose }: Props) {
  const { t } = useTranslation()
  const { save } = useGoalMutations()
  const [image, setImage] = useState<PickedImage>(goal?.imageFileId ?? null)
  const [tags, setTags] = useState<string[]>(goal?.tags ?? [])
  const [newTag, setNewTag] = useState('')
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: goal?.title ?? '',
      description: goal?.description ?? '',
      targetDate: goal?.targetDate ?? '',
    },
  })
  const titleError = formState.errors.title?.message
  const choices = allTags([...usedTags, tags])

  const withNewTag = () => {
    const typed = newTag.trim()
    if (!typed) return tags
    const known = choices.find((tag) =>
      [tag, tagLabel(t, tag)].some((x) => x.toLowerCase() === typed.toLowerCase()),
    )
    return [...new Set([...tags, known ?? typed])]
  }
  const addTag = () => {
    setTags(withNewTag())
    setNewTag('')
  }

  const submit = handleSubmit((v) =>
    save.mutate(
      {
        id: goal?.id,
        form: {
          title: v.title,
          description: v.description.trim() || null,
          targetDate: v.targetDate || null,
          // A tag that was typed but not added yet counts too.
          tags: withNewTag(),
          image,
        },
      },
      { onSuccess: onClose },
    ),
  )

  return (
    <Drawer title={t(goal ? 'goals.form.edit' : 'goals.form.new')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label={t('goals.form.title')} error={titleError && t(titleError)}>
          {(p) => <Input autoFocus {...p} {...register('title')} />}
        </Field>
        <Field label={t('goals.form.description')}>
          {(p) => <Textarea rows={3} {...p} {...register('description')} />}
        </Field>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t('goals.form.tags')}</legend>
          <div className="flex flex-wrap gap-2">
            {choices.map((tag) => {
              const chosen = tags.includes(tag)
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={chosen}
                  disabled={!chosen && tags.length >= MAX_TAGS}
                  onClick={() => setTags(chosen ? tags.filter((x) => x !== tag) : [...tags, tag])}
                  className={`rounded-full border px-3 py-1 text-sm focus-visible:outline-2 focus-visible:outline-brown-600 disabled:opacity-40 ${
                    chosen
                      ? 'border-brown-600 bg-brown-600 text-white'
                      : 'border-sand-200 hover:bg-sand-100'
                  }`}
                >
                  {tagLabel(t, tag)}
                </button>
              )
            })}
          </div>
          <div className="flex gap-2">
            <Input
              aria-label={t('goals.form.newTag')}
              placeholder={t('goals.form.newTag')}
              value={newTag}
              maxLength={40}
              disabled={tags.length >= MAX_TAGS}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return
                e.preventDefault()
                addTag()
              }}
            />
            <Button
              type="button"
              variant="secondary"
              className="shrink-0"
              disabled={!newTag.trim()}
              onClick={addTag}
            >
              {t('goals.form.addTag')}
            </Button>
          </div>
        </fieldset>
        <Field label={t('goals.form.targetDate')}>
          {(p) => <Input type="date" {...p} {...register('targetDate')} />}
        </Field>
        <ImagePicker value={image} onChange={setImage} />
        <ErrorNote error={save.error} />
        <div className="flex gap-2">
          <Button type="submit" disabled={save.isPending}>
            {t('common.save')}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </Drawer>
  )
}
