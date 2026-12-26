import { useState } from 'react'

/** The usual sizes of a big Stanley cup, in millilitres. */
export const BOTTLE_SIZES_ML = [890, 1180, 1400, 1900]
const DEFAULT_ML = 1180
const KEY = 'waterBottleMl'

/** The size of the owner's bottle, remembered in the browser. */
export function useBottle() {
  const [ml, setMl] = useState(() => {
    const stored = Number(localStorage.getItem(KEY))
    return BOTTLE_SIZES_ML.includes(stored) ? stored : DEFAULT_ML
  })
  const choose = (size: number) => {
    localStorage.setItem(KEY, String(size))
    setMl(size)
  }
  return [ml, choose] as const
}
