import { ImagePlus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IMAGE_TYPES, fileUrl } from '@/features/files/api'
import { useVision, useVisionMutations } from './hooks'

const action =
  'inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white/90 px-3 py-1.5 text-sm hover:bg-soft has-focus-visible:outline-2 focus-visible:outline-2 outline-accent'

/** The big picture above the goals (SPEC 3.6). */
export function VisionBoard() {
  const { t } = useTranslation()
  const { data } = useVision()
  const { setBoardImage } = useVisionMutations()
  if (!data) return null
  const image = data.boardImageFileId

  const picker = (
    <label className={action}>
      <ImagePlus size={16} aria-hidden />
      {t(setBoardImage.isPending ? 'common.loading' : image ? 'files.change' : 'vision.addBoard')}
      <input
        type="file"
        accept={IMAGE_TYPES}
        className="sr-only"
        disabled={setBoardImage.isPending}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) setBoardImage.mutate(file)
          e.target.value = ''
        }}
      />
    </label>
  )

  return (
    <section aria-label={t('vision.board')} className="space-y-2">
      {image ? (
        <div className="relative overflow-hidden rounded-xl border border-line bg-white">
          <img
            src={fileUrl(image)}
            alt={t('vision.board')}
            className="max-h-80 w-full object-cover"
          />
          <div className="absolute bottom-3 right-3 flex gap-2">
            {picker}
            <button
              type="button"
              className={action}
              aria-label={t('files.remove')}
              disabled={setBoardImage.isPending}
              onClick={() => setBoardImage.mutate(null)}
            >
              <Trash2 size={16} aria-hidden />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-dashed border-line p-6 text-sm">
          <span>{t('vision.boardHint')}</span>
          {picker}
        </div>
      )}
      <ErrorNote error={setBoardImage.error} />
    </section>
  )
}
