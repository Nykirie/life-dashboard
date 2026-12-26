import { useId } from 'react'

/** The outlines of the lucide icons, with the top and the bottom of each. */
const SHAPES = {
  drop: {
    path: 'M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7Z',
    top: 3,
    bottom: 22,
  },
  moon: {
    path: 'M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401Z',
    top: 3,
    bottom: 21,
  },
}

interface Props {
  shape: keyof typeof SHAPES
  value: number
  target: number
}

/** A drop or a moon that fills from the bottom: half the goal is half full. The numbers stand beside it. */
export function FillIcon({ shape, value, target }: Props) {
  const clip = useId()
  const { path, top, bottom } = SHAPES[shape]
  const share = Math.min(1, Math.max(0, value / target))
  return (
    <svg viewBox="0 0 24 24" className="size-7 shrink-0 text-accent" aria-hidden data-share={share}>
      <clipPath id={clip}>
        <path d={path} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect
          y={bottom}
          width="24"
          height="24"
          fill="currentColor"
          className="transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateY(${(top - bottom) * share}px)` }}
        />
      </g>
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
