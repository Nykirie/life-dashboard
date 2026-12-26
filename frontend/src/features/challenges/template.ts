import type { TFunction } from 'i18next'
import type { ChallengeInput } from './api'

const RULES = [
  { id: 'workout', habitKey: 'WORKOUT' },
  { id: 'read', habitKey: 'READ' },
  { id: 'water', habitKey: 'WATER' },
  { id: 'food', habitKey: null },
  { id: 'positive', habitKey: null },
]

/** The "75 days" challenge, with its first day on the given date. */
export const seventyFiveDays = (t: TFunction, startDate: string): ChallengeInput => ({
  name: t('challenges.template.name'),
  description: null,
  startDate,
  durationDays: 75,
  strict: true,
  rules: RULES.map(({ id, habitKey }) => ({ text: t(`challenges.template.${id}`), habitKey })),
})
