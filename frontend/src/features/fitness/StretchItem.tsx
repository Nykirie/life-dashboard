import { useTranslation } from 'react-i18next'
import { ExerciseThumb } from './ExerciseThumb'
import type { Stretch } from './api'
import type { Zone } from './stretches'

interface Props {
  stretch: Stretch
  zones: Zone[]
  /** Decides which side of the body the picture shows. */
  main?: Zone
}

/** A stretch to read, with a picture of what it is for. */
export function StretchItem({ stretch, zones, main }: Props) {
  const { t } = useTranslation()
  return (
    <li className="flex items-start gap-3 rounded-2xl border border-line p-3 text-sm">
      <div className="min-w-0 flex-1 break-words">
        <h4 className="font-medium">{stretch.name}</h4>
        <p className="text-xs text-muted">
          {zones.map((zone) => t(`fitness.muscle.${zone}`)).join(', ')}
        </p>
        {stretch.description && <p className="mt-1.5 whitespace-pre-wrap">{stretch.description}</p>}
        {stretch.benefits && <p className="mt-1 text-muted">{stretch.benefits}</p>}
      </div>
      <ExerciseThumb muscles={zones} main={main} />
    </li>
  )
}
