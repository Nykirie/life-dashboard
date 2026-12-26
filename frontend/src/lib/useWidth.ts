import { useCallback, useState } from 'react'

/** The width of an element in pixels, so a drawing can fill it without making its text and dots bigger. */
export function useWidth(initial: number) {
  const [width, setWidth] = useState(initial)
  const ref = useCallback((el: HTMLElement | null) => {
    // Not there in tests, which have no layout.
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(Math.round(entry.contentRect.width))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}
