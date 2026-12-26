import { ImagePlus, X } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { IMAGE_TYPES, fileUrl } from './api'
import type { PickedImage } from './api'

interface Props {
  value: PickedImage
  onChange: (image: PickedImage) => void
}

export function ImagePicker({ value, onChange }: Props) {
  const { t } = useTranslation()
  const preview = useMemo(
    () => (value instanceof File ? URL.createObjectURL(value) : value && fileUrl(value)),
    [value],
  )
  useEffect(
    () => () => {
      if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  return (
    <div className="space-y-1">
      <span className="block text-sm font-medium">{t('files.image')}</span>
      <div className="flex items-center gap-3">
        {preview && <img src={preview} alt="" className="size-20 rounded-lg object-cover" />}
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-sand-200 bg-sand-100 px-3 py-2 text-sm hover:bg-sand-200 has-focus-visible:outline-2 has-focus-visible:outline-brown-600">
          <ImagePlus size={16} aria-hidden />
          {t(preview ? 'files.change' : 'files.add')}
          <input
            type="file"
            accept={IMAGE_TYPES}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onChange(file)
              e.target.value = ''
            }}
          />
        </label>
        {preview && (
          <button
            type="button"
            aria-label={t('files.remove')}
            onClick={() => onChange(null)}
            className="rounded p-1.5 hover:bg-sand-100"
          >
            <X size={16} aria-hidden />
          </button>
        )}
      </div>
    </div>
  )
}
