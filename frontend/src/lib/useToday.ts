import { useSyncExternalStore } from 'react'
import { todayIn } from '@/features/tasks/dates'

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 30_000)
  document.addEventListener('visibilitychange', onChange)
  return () => {
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', onChange)
  }
}

/** Today in the user's time zone. The app stays open for days, so it notices midnight by itself. */
export const useToday = (timeZone: string): string =>
  useSyncExternalStore(subscribe, () => todayIn(timeZone))

/** The current hour (0–23) on this computer. */
export const useHour = (): number => useSyncExternalStore(subscribe, () => new Date().getHours())

const MINUTE = 60_000
/** The current time to the minute, in milliseconds. */
export const useNow = (): number =>
  useSyncExternalStore(subscribe, () => Math.floor(Date.now() / MINUTE) * MINUTE)
