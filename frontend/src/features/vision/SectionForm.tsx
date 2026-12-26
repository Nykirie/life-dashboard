import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input } from '@/components/ui/Field'
import { ImagePicker } from '@/features/files/ImagePicker'
import type { PickedImage } from '@/features/files/api'
import type { VisionSection } from './api'
import { useVisionMutations } from './hooks'

/** Creates a section, or edits the given one. */
export function SectionForm({
  section,
  onClose,
}: {
  section?: VisionSection
  onClose: () => void
}) {
  const { t } = useTranslation()
  const { saveSection } = useVisionMutations()
  const [title, setTitle] = useState(section?.title ?? '')
  const [image, setImage] = useState<PickedImage>(section?.imageFileId ?? null)

  return (
    <Drawer title={t(section ? 'vision.editSection' : 'vision.newSection')} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          saveSection.mutate(
            { id: section?.id, title: title.trim(), image },
            { onSuccess: onClose },
          )
        }}
      >
        <Field label={t('vision.sectionTitle')}>
          {(p) => (
            <Input
              autoFocus
              {...p}
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
            />
          )}
        </Field>
        <ImagePicker value={image} onChange={setImage} />
        <ErrorNote error={saveSection.error} />
        <Button type="submit" disabled={!title.trim() || saveSection.isPending}>
          {t('common.save')}
        </Button>
      </form>
    </Drawer>
  )
}
