import { useCallback, useEffect, useRef, useState } from 'react'

const DELAY_MS = 1000

/**
 * Holds a value being edited and saves it a second after the last change, and at once on `flush` or when the
 * screen is left. While something is not saved yet, closing the tab asks first.
 */
export function useAutosave<T>(initial: T, save: (value: T) => void) {
  const [value, setValue] = useState(initial)
  const [waiting, setWaiting] = useState(false)
  const pending = useRef<{ value: T; timer: number } | null>(null)
  const latestSave = useRef(save)
  useEffect(() => {
    latestSave.current = save
  })

  const flush = useCallback(() => {
    if (!pending.current) return
    window.clearTimeout(pending.current.timer)
    const { value: next } = pending.current
    pending.current = null
    setWaiting(false)
    latestSave.current(next)
  }, [])

  const change = (next: T) => {
    if (pending.current) window.clearTimeout(pending.current.timer)
    pending.current = { value: next, timer: window.setTimeout(flush, DELAY_MS) }
    setValue(next)
    setWaiting(true)
  }

  useEffect(() => flush, [flush])

  return { value, change, flush, waiting }
}

/** The browser asks before closing the tab while `active`. */
export function useLeaveWarning(active: boolean) {
  useEffect(() => {
    if (!active) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [active])
}
