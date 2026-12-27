import type { Level } from './muscles'
import { isMuscle } from './stretches'
import type { Zone } from './stretches'

const LIMBS = 'M62 76L50 124L42 168M138 76L150 124L158 168'
const FEET = 'M81 334L74 339M119 334L126 339'
const SKIN = [
  'M92 44h16v16H92z',
  'M92 50Q90 62 64 68L136 68Q110 62 108 50Z',
  'M66 66Q100 54 134 66Q140 100 126 136Q124 152 132 176Q100 192 68 176Q76 152 74 136Q60 100 66 66Z',
  'M68 172Q62 236 70 264Q66 296 74 334L90 334Q96 300 94 262Q99 230 100 192Q101 230 106 262Q104 300 110 334L126 334Q134 296 130 264Q138 236 132 172Z',
]
const ARM = 'M52 94Q62 96 62 100Q60 118 54 124Q46 122 45 116Q46 104 52 94Z'

/** The left half of every muscle; the right one is its mirror. */
const SIDES: Record<'front' | 'back', Partial<Record<Zone, string>>> = {
  front: {
    NECK: 'M93 47H98V63Q91 64 85 62Q92 58 93 47Z',
    SHOULDERS: 'M66 68Q53 67 52 90Q60 92 70 78Z',
    CHEST: 'M97 72Q78 66 70 80Q68 98 82 104Q94 104 97 98Z',
    BICEPS: ARM,
    CORE: 'M84 110H98V166Q88 160 84 144Z',
    FRONT_THIGH: 'M72 186Q84 182 96 190Q96 220 90 244Q80 250 72 242Q66 212 72 186Z',
    CALVES: 'M72 262Q82 256 90 262Q92 288 86 308Q80 312 76 308Q68 288 72 262Z',
    FEET: 'M77 325L89 327Q89 336 82 341Q74 347 69 343Q67 339 74 333Z',
  },
  back: {
    SHOULDERS: 'M65 69Q53 68 52 90Q60 92 68 80Z',
    TRAPS: 'M98 52Q95 63 75 69Q85 78 98 98Z',
    MID_BACK: 'M73 72Q84 82 98 102V124Q82 112 72 92Z',
    LATS: 'M72 95Q82 115 98 127V141Q91 139 84 133Q73 114 72 95Z',
    TRICEPS: ARM,
    LOWER_BACK: 'M86 142Q94 146 98 146V162Q88 160 82 164Z',
    GLUTES: 'M98 168Q80 164 71 176Q68 196 82 202Q96 202 98 192Z',
    BACK_THIGH: 'M72 206Q84 210 95 206Q95 228 89 246Q80 250 73 244Q68 224 72 206Z',
    CALVES: 'M72 260Q82 252 91 260Q94 284 86 302Q80 306 76 302Q67 284 72 260Z',
  },
}

const FILL: Record<Level, string> = {
  0: 'fill-idle',
  1: 'fill-heat-1',
  2: 'fill-heat-2',
  3: 'fill-heat-4',
}
const VIEWS = {
  all: '28 8 144 342',
  upper: '30 46 140 140',
  lower: '30 166 140 140',
  full: '-71 8 342 342',
  neck: '60 6 80 80',
  feet: '55 266 90 90',
}

interface Props {
  side: 'front' | 'back'
  /** A square with one half of the body or all of it. */
  part?: keyof typeof VIEWS
  levels: Map<Zone, Level>
  /** Also the neck and the feet, which are only stretched. */
  withStretchOnly?: boolean
  selected?: Zone
  /** Without it, it is just a picture. */
  onSelect?: (zone: Zone) => void
}

/** Only a picture for the pointer: the same choice and words are in the list next to it. */
export function BodyMap({
  side,
  part = 'all',
  levels,
  withStretchOnly,
  selected,
  onSelect,
}: Props) {
  return (
    <svg viewBox={VIEWS[part]} className="block h-auto w-full" aria-hidden>
      <g className="fill-soft stroke-soft" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="100" cy="30" r="18" />
        {SKIN.map((d) => (
          <path key={d} d={d} />
        ))}
        <path d={LIMBS} fill="none" strokeWidth="20" />
        <path d={FEET} fill="none" strokeWidth="13" />
      </g>
      {Object.entries(SIDES[side]).map(([name, d]) => {
        const muscle = name as Zone
        if (!withStretchOnly && !isMuscle(muscle)) return null
        return (
          <g
            key={muscle}
            onClick={onSelect && (() => onSelect(muscle))}
            strokeWidth="1.5"
            className={`${onSelect ? 'cursor-pointer' : ''} ${FILL[levels.get(muscle) ?? 0]} ${muscle === selected ? 'stroke-ink' : `stroke-white ${onSelect ? 'hover:stroke-muted' : ''}`}`}
          >
            <path d={d} />
            <path d={d} transform="translate(200 0) scale(-1 1)" />
          </g>
        )
      })}
    </svg>
  )
}
