import { addDays, format, parseISO } from 'date-fns'
import type { Challenge, ChallengeRule } from './api'

export const shiftDay = (date: string, days: number): string =>
  format(addDays(parseISO(date), days), 'yyyy-MM-dd')

/** The rules that were there on the day. */
export const rulesOn = (challenge: Challenge, date: string): ChallengeRule[] =>
  challenge.rules.filter((rule) => !rule.countsFrom || rule.countsFrom <= date)

export const isComplete = (challenge: Challenge, date: string): boolean =>
  rulesOn(challenge, date).every((rule) => rule.doneDates.includes(date))

/** The first day that can still be ticked: in a strict challenge yesterday, otherwise the start. */
export function firstOpenDay({ strict, startDate }: Challenge, today: string): string {
  const yesterday = shiftDay(today, -1)
  return strict && yesterday > startDate ? yesterday : startDate
}

/** Yesterday, when a strict challenge is lost unless it is finished today. */
export function dayToSave(challenge: Challenge, today: string): string | null {
  const yesterday = shiftDay(today, -1)
  return challenge.status === 'ACTIVE' &&
    challenge.strict &&
    yesterday >= challenge.startDate &&
    !isComplete(challenge, yesterday)
    ? yesterday
    : null
}
