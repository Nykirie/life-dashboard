import type { ButtonHTMLAttributes } from 'react'

/** The look of a pill, also for links and summaries. */
export const PILL =
  'rounded-full border border-line bg-white px-3 py-1 text-sm tabular-nums hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-40'

/** A small round button for quick steps, such as "+250 ml". */
export function Pill({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`${PILL} ${className}`} {...rest} />
}
