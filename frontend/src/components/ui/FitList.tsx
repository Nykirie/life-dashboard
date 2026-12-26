import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

/** Room for the line that says there is more. */
const MORE_HEIGHT = 28
/** The list never gets lower than this while it has more to show. */
const MIN_HEIGHT = 176

interface Props {
  children: ReactNode
  /** The line at the bottom when some of the items do not fit. */
  more: (hidden: number) => ReactNode
  /** Spreads the content over the whole height instead of keeping the card low. */
  fill?: boolean
  className?: string
}

/**
 * A list in a `Card` that takes the height the cards beside it leave and hides the items that do
 * not fit. Items are marked with `data-fit`; a `data-fit-group` goes away with its last item.
 */
export function FitList({ children, more, fill, className = '' }: Props) {
  const list = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState(0)

  const fit = useCallback(() => {
    const box = list.current
    const inner = content.current
    if (!box || !inner) return
    box.style.minHeight = `${Math.min(inner.offsetHeight, MIN_HEIGHT)}px`
    const card = box.closest('section')
    if (card && !fill) {
      card.style.maxHeight = `${Math.ceil(card.offsetHeight - box.offsetHeight + inner.offsetHeight)}px`
    }
    const { top, height } = box.getBoundingClientRect()
    const overflows = inner.offsetHeight > height + 1
    const bottom = overflows ? top + height - MORE_HEIGHT : Infinity
    let count = 0
    const show = (el: HTMLElement, visible: boolean) => {
      el.style.visibility = visible ? '' : 'hidden'
    }
    for (const item of inner.querySelectorAll<HTMLElement>('[data-fit]')) {
      const fits = item.getBoundingClientRect().bottom <= bottom
      show(item, fits)
      if (!fits) count++
    }
    for (const group of inner.querySelectorAll<HTMLElement>('[data-fit-group]')) {
      const items = [...group.querySelectorAll<HTMLElement>('[data-fit]')]
      const visible =
        items.length > 0
          ? items.some((i) => i.style.visibility !== 'hidden')
          : group.getBoundingClientRect().bottom <= bottom
      show(group, visible)
    }
    setHidden(count)
  }, [fill])

  // The children may have changed.
  useLayoutEffect(fit)

  useEffect(() => {
    if (!list.current || !content.current || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(fit)
    observer.observe(list.current)
    observer.observe(content.current)
    return () => observer.disconnect()
  }, [fit])

  return (
    <div
      ref={list}
      className={`relative -mx-1 flex flex-col overflow-hidden px-1 xl:h-0 xl:grow ${className}`}
    >
      <div ref={content} className={`shrink-0 ${fill ? 'flex grow flex-col' : 'flow-root'}`}>
        {children}
      </div>
      {hidden > 0 && (
        <div className="absolute inset-x-1 bottom-0 flex h-7 items-end justify-between gap-3 bg-white text-sm text-muted">
          {more(hidden)}
        </div>
      )}
    </div>
  )
}
