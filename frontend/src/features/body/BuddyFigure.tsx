import type { Needs } from './needs'

const HAIR = '#5b4a36'
const SKIN = '#f6dfc6'
const BLUSH = '#eab69c'
const TONGUE = '#d98a7b'
const INK = 'var(--color-ink)'
const BLACK = '#1b1b19'
const DARK = 'var(--color-sage-dark)'
const SAGE = 'var(--color-sage)'
const LIGHT = 'var(--color-heat-1)'
const CREAM = 'var(--color-paper)'
const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** Everyday clothes: a striped jumper and long trousers. */
function Jumper() {
  return (
    <>
      <path d="M88 188v20M112 188v20" {...line} stroke={DARK} strokeWidth={15} />
      <path d="M81 215h13M106 215h13" {...line} stroke={HAIR} strokeWidth={9} />
      <path d="M78 150q22-10 44 0l6 40q-28 9-56 0z" fill={SAGE} />
      <path d="M75.5 167q24.5 7 49 0M74 177q26 8 52 0" {...line} stroke={CREAM} strokeWidth={3.5} />
    </>
  )
}

/** A vest, shorts and trainers. */
function GymClothes() {
  return (
    <>
      <path d="M88 188v18M112 188v18" {...line} stroke={SKIN} strokeWidth={12} />
      <path d="M88 203v5M112 203v5" stroke={CREAM} strokeWidth={13} />
      <path d="M80 214h14M106 214h14" {...line} stroke={LIGHT} strokeWidth={10} />
      <path d="M77 220h19M104 220h19" {...line} stroke={DARK} strokeWidth={3} />
      <path d="M78 150q22-10 44 0l3 26H75z" fill={SKIN} />
      <path d="M86 147q14 13 28 0l7 6 3 28H76l3-28z" fill={LIGHT} />
      <path d="M75 176h50l4 21q-13 3-26 0l-3-9-3 9q-13 3-26 0z" fill={DARK} />
    </>
  )
}

const LEAVES = [
  [18, 60, -30],
  [34, 22, 20],
  [66, 8, -60],
  [140, 10, 40],
  [172, 34, -20],
  [184, 76, 50],
]

/** Falling leaves instead of confetti. */
function Leaves() {
  return LEAVES.map(([x, y, turn], i) => (
    <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path
        d="M0 0q8-10 16 0-8 10-16 0z"
        fill={i % 2 ? SAGE : LIGHT}
        className="motion-safe:animate-buddy-snooze"
        style={{ animationDelay: `${i * 0.4}s` }}
      />
    </g>
  ))
}

function Face({ sleepy, thirsty, hungry }: Needs) {
  return (
    <>
      {sleepy ? (
        <>
          <path d="M71 101q8 7 16 0M113 101q8 7 16 0" {...line} stroke={INK} strokeWidth={3.5} />
          <path
            d="M74 111q5 2.5 10 0M116 111q5 2.5 10 0"
            {...line}
            stroke={BLUSH}
            strokeWidth={2}
          />
          <path d="M71 87l13 2M129 87l-13 2" {...line} stroke={HAIR} strokeWidth={2.5} />
        </>
      ) : (
        <>
          <g className="origin-[100px_100px] motion-safe:animate-buddy-blink">
            <ellipse cx={79} cy={100} rx={5.5} ry={7} fill={INK} />
            <ellipse cx={121} cy={100} rx={5.5} ry={7} fill={INK} />
            <circle cx={81} cy={97} r={2} fill="white" />
            <circle cx={123} cy={97} r={2} fill="white" />
          </g>
          <path
            d={thirsty || hungry ? 'M72 87l12-4M128 87l-12-4' : 'M72 85q6-4 12-1M128 85q-6-4-12-1'}
            {...line}
            stroke={HAIR}
            strokeWidth={2.5}
          />
        </>
      )}
      <circle cx={66} cy={114} r={7} fill={BLUSH} opacity={0.55} />
      <circle cx={134} cy={114} r={7} fill={BLUSH} opacity={0.55} />
      {thirsty ? (
        <>
          <path d="M90 114q10 5 20 0-1 10-10 10t-10-10z" fill={INK} />
          <path d="M95 118h10v9a5 5 0 0 1-10 0z" fill={TONGUE} />
        </>
      ) : sleepy ? (
        <ellipse cx={100} cy={118} rx={5} ry={6.5} fill={INK} />
      ) : hungry ? (
        <path d="M90 118q3.5-5 7 0t7 0 6 0" {...line} stroke={INK} strokeWidth={3} />
      ) : (
        <path d="M90 113q10 11 20 0" {...line} stroke={INK} strokeWidth={3} />
      )}
    </>
  )
}

interface FigureProps {
  needs: Needs
  /** Says hello for a moment. */
  waving?: boolean
  /** Both hands up, among leaves. */
  cheering?: boolean
}

/** The little person. What it needs shows on the face, the clothes and in the hands. */
export function BuddyFigure({ needs, waving, cheering }: FigureProps) {
  const { sleepy, thirsty, hungry, workout } = needs
  const rightUp = !thirsty && (waving || cheering)
  const sleeve = workout ? SKIN : SAGE
  return (
    <svg viewBox="0 0 200 224" aria-hidden className="h-52 w-auto shrink-0 overflow-visible">
      <ellipse cx={100} cy={219} rx={48} ry={4.5} fill="var(--color-soft)" />
      <g className="origin-bottom motion-safe:animate-buddy-breathe">
        <g className={waving ? 'motion-safe:animate-buddy-hop' : undefined}>
          {workout ? <GymClothes /> : <Jumper />}

          {/* The hand with the glass, the dumbbell or nothing. */}
          <g
            className={
              rightUp && waving ? 'origin-[122px_156px] motion-safe:animate-buddy-wave' : undefined
            }
          >
            <path
              d={
                thirsty
                  ? 'M122 156q14 8 24 0'
                  : rightUp
                    ? 'M121 156q24 4 37-15'
                    : 'M122 156q12 9 13 22'
              }
              {...line}
              stroke={sleeve}
              strokeWidth={11}
            />
            {rightUp && <circle cx={159} cy={138} r={6.5} fill={SKIN} />}
          </g>
          {thirsty && (
            <g>
              <path
                d="M143 133h22l-3 28h-16z"
                fill="white"
                stroke={DARK}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              <path d="M146.5 156h15" {...line} stroke={LIGHT} strokeWidth={3} />
            </g>
          )}
          {!rightUp && (
            <circle cx={thirsty ? 147 : 135} cy={thirsty ? 155 : 180} r={6.5} fill={SKIN} />
          )}

          {workout && !hungry && (
            <g fill={BLACK}>
              <path d="M44 179h28v4H44z" />
              <rect x={39} y={171} width={8} height={20} rx={3} />
              <rect x={69} y={171} width={8} height={20} rx={3} />
            </g>
          )}
          {/* The other hand: on the empty stomach, or down. */}
          <path
            d={
              hungry
                ? 'M78 156q-15 13 10 15'
                : workout
                  ? 'M78 156q-16 7-20 22'
                  : cheering
                    ? 'M79 156q-24 4-37-15'
                    : 'M78 156q-12 9-13 22'
            }
            {...line}
            stroke={hungry && !workout ? DARK : sleeve}
            strokeWidth={11}
          />
          <circle
            cx={hungry ? 92 : workout ? 58 : cheering ? 41 : 65}
            cy={hungry ? 171 : cheering ? 138 : 180}
            r={6.5}
            fill={SKIN}
          />

          <g className={sleepy ? 'origin-[100px_146px] rotate-[-5deg]' : undefined}>
            <path
              d="M44 104c-4-44 22-68 56-68s60 24 56 68c-2 16-8 24-14 26H58c-6-2-12-10-14-26z"
              fill={HAIR}
            />
            <circle cx={49} cy={106} r={8} fill={SKIN} />
            <circle cx={151} cy={106} r={8} fill={SKIN} />
            <path
              d="M51 98c0-28 20-44 49-44s49 16 49 44c0 30-20 46-49 46S51 128 51 98z"
              fill={SKIN}
            />
            <path
              d="M48 98c2-36 22-56 52-56s50 20 52 56c-10-6-16-14-19-23-8 8-21 11-35 10 4-3 7-7 8-11-14 12-36 13-46 9-3 7-7 12-12 15z"
              fill={HAIR}
            />
            {workout && <path d="M50 78q50-22 100 0" {...line} stroke={LIGHT} strokeWidth={9} />}
            {/* A sprout, like the ones around the app. */}
            <path d="M100 38q-1-10 2-17" {...line} stroke={SAGE} strokeWidth={3} />
            <path d="M102 22q-16 2-19-13 17-2 19 13z" fill={SAGE} />
            <path d="M102 22q0-15 17-16 1 16-17 16z" fill="var(--color-heat-2)" />
            <Face {...needs} />
            {thirsty && (
              <path d="M164 78q8 11 0 15-8-4 0-15z" fill={LIGHT} stroke={SAGE} strokeWidth={1.5} />
            )}
          </g>
        </g>
      </g>
      {cheering && <Leaves />}
      {sleepy && (
        <g {...line} stroke={SAGE} strokeWidth={3} className="motion-safe:animate-buddy-snooze">
          <path d="M158 58h9l-9 11h9" />
          <path d="M172 34h12l-12 15h12" />
        </g>
      )}
      {hungry && (
        <g>
          <circle cx={42} cy={48} r={3} fill={LIGHT} />
          <circle cx={35} cy={39} r={4.5} fill={LIGHT} />
          <circle cx={24} cy={19} r={18} fill="white" stroke={LIGHT} strokeWidth={2.5} />
          <path d="M13 19h22q-1 10-11 10t-11-10z" fill={SAGE} />
          <path d="M19 14q-2-3 0-6M26 14q-2-3 0-6" {...line} stroke={SAGE} strokeWidth={2} />
        </g>
      )}
    </svg>
  )
}
