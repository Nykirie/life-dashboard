import { useSyncExternalStore } from 'react'

/** The usual sizes of a big Stanley cup, in millilitres. */
export const BOTTLE_SIZES_ML = [890, 1180, 1400, 1900]
const DEFAULT_ML = 1180
const KEY = 'waterBottleMl'

const listeners = new Set<() => void>()
const subscribe = (onChange: () => void) => {
  listeners.add(onChange)
  return () => listeners.delete(onChange)
}
const read = () => {
  const stored = Number(localStorage.getItem(KEY))
  return BOTTLE_SIZES_ML.includes(stored) ? stored : DEFAULT_ML
}
const choose = (size: number) => {
  localStorage.setItem(KEY, String(size))
  listeners.forEach((onChange) => onChange())
}

/** The size of the owner's bottle, remembered in the browser and the same everywhere on the page. */
export const useBottle = () => [useSyncExternalStore(subscribe, read), choose] as const
