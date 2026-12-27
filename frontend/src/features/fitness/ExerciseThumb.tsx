import { BodyMap } from './BodyMap'
import { sidesOf } from './muscles'
import type { Level } from './muscles'
import { isMuscle } from './stretches'
import type { Zone } from './stretches'

interface Props {
  muscles: Zone[]
  /** Decides whether the front or the back is shown. */
  main?: Zone
}

function viewOf(zones: Zone[], main: Zone) {
  if (!isMuscle(main)) return { side: 'front', part: main === 'NECK' ? 'neck' : 'feet' } as const
  const [mainSide] = sidesOf([main])
  return sidesOf(zones.filter(isMuscle)).find((s) => s.side === mainSide.side) ?? mainSide
}

/** A small picture of the part of the body with the muscles coloured. */
export function ExerciseThumb({ muscles, main = muscles[0] }: Props) {
  if (!main) return null
  const levels = new Map(muscles.map((m): [Zone, Level] => [m, 3]))
  return (
    <span className="size-14 shrink-0 overflow-hidden rounded-xl border border-line bg-white">
      <BodyMap {...viewOf(muscles, main)} levels={levels} withStretchOnly={!isMuscle(main)} />
    </span>
  )
}
