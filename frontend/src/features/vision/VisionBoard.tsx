import { ImagePlus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IMAGE_TYPES, fileUrl } from '@/features/files/api'
import { useVision, useVisionMutations } from './hooks'

const action =
  'inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white/90 px-3 py-1.5 text-sm hover:bg-soft has-focus-visible:outline-2 focus-visible:outline-2 outline-accent'

/** The big picture, on a page of its own (SPEC 3.6); the home screen shows it too. */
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
        <div className="relative overflow-hidden rounded-2xl border border-line bg-white">
          <img
            src={fileUrl(image)}
            alt={t('vision.board')}
            className="max-h-[75vh] w-full object-contain"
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
        <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-line bg-white p-6 text-center">
          <span>{t('vision.boardHint')}</span>
          {picker}
        </div>
      )}
      <ErrorNote error={setBoardImage.error} />
    </section>
  )
}
