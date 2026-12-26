import { NO_DATE, WEEK_STRIP } from './dates'
import type { TaskPatch } from './types'

/** What dropping a task on a day, on the week strip or below the week changes (SPEC 3.3.2). */
export function dropPatch(targetId: string, weekStart: string): TaskPatch | null {
  if (targetId === WEEK_STRIP) return { horizon: 'WEEK', plannedDate: weekStart }
  if (targetId.startsWith('day:')) return { horizon: 'DAY', plannedDate: targetId.slice(4) }
  if (targetId === NO_DATE) return { horizon: 'NONE', plannedDate: null }
  return null
}
