import type { Rating, Scale } from './api'
import { ICONS } from './icons'

/** Darker is better; the icon says the same without the colour. */
const LOOK: Record<Rating, string> = {
  1: 'bg-heat-0 text-ink ring-1 ring-inset ring-muted/40',
  2: 'bg-heat-1 text-ink',
  3: 'bg-heat-2 text-white',
  4: 'bg-heat-3 text-white',
  5: 'bg-heat-4 text-white',
}

/** The face or the battery of one rating in a circle; an empty circle when there is none. */
export function RatingDisc({
  scale,
  rating,
  faint,
  large,
}: {
  scale: Scale
  rating: Rating | null
  /** For days that are still to come. */
  faint?: boolean
  /** Grows on a wide screen. */
  large?: boolean
}) {
  const Icon = rating && ICONS[scale][rating - 1]
  return (
    <span
      aria-hidden
      className={`flex size-9 ${large ? '2xl:size-11' : ''} shrink-0 items-center justify-center rounded-full ${
        rating
          ? LOOK[rating]
          : `border border-dashed ${faint ? 'border-muted/20' : 'border-muted/50'}`
      }`}
    >
      {Icon && <Icon className={large ? 'size-5.5 2xl:size-7' : 'size-5.5'} strokeWidth={1.75} />}
    </span>
  )
}
