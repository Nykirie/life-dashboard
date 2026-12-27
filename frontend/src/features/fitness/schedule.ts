import type { TFunction } from 'i18next'
import type { Plan, TrainingDay, TrainingItem, TrainingSlot, Workout } from './api'
import { weekdayOf } from './weekdays'

export interface Schedule {
  slots: TrainingSlot[]
  /** The days for which something was chosen. */
  days: TrainingDay[]
  plans: Plan[]
}

/** By time; what can be at any time comes last. */
const byTime = (a: { item: TrainingItem }, b: { item: TrainingItem }) =>
  (a.item.startTime ?? '99').localeCompare(b.item.startTime ?? '99')

/** What the usual week has for the date, sure or not. */
export const slotsOn = (slots: TrainingSlot[], date: string) =>
  slots.filter((slot) => slot.weekdays.includes(weekdayOf(date))).toSorted(byTime)

/**
 * What can be chosen for the date: the usual trainings, the gym and a run always, and what was
 * chosen besides them. The order does not depend on the choice, so that nothing moves under the
 * finger; a training day chosen for the gym takes the place of the gym.
 */
export function offeredOn(slots: TrainingSlot[], going: TrainingItem[], date: string) {
  const usual = slotsOn(slots, date).map((slot) => slot.item)
  const always = (['GYM', 'RUN'] as const)
    .filter((kind) => !usual.some((item) => item.kind === kind))
    .map((kind) => ({ kind, title: null, startTime: null }))
  const gym = going.find((item) => item.kind === 'GYM')
  const known: TrainingItem[] = [...usual, ...always].map((item) =>
    item.kind === 'GYM' && gym ? gym : item,
  )
  return [...known, ...going.filter((g) => !known.some((k) => sameItem(k, g)))]
}

export const sameItem = (a: TrainingItem, b: TrainingItem) =>
  a.kind === b.kind && a.title === b.title && a.startTime === b.startTime

/**
 * Where I am going on the date (BR-FIT-4): what was chosen for it, or else the regular part of the
 * usual week and the training days that have this weekday.
 */
export function plannedOn({ slots, days, plans }: Schedule, date: string): TrainingItem[] {
  const chosen = days.find((day) => day.date === date)
  if (chosen) return chosen.items
  const usual = slotsOn(slots, date).flatMap((slot) => (slot.regular ? [slot.item] : []))
  if (usual.some((item) => item.kind === 'GYM')) return usual
  const training = plans.filter((plan) => plan.weekdays.includes(weekdayOf(date)))
  return [
    ...usual,
    ...training.map(({ name }) => ({ kind: 'GYM', title: name, startTime: null }) as const),
  ]
}

/** The workout that was this one. In the gym any training day counts, a class needs the same name. */
export const doneAs = (item: TrainingItem, ofDay: Workout[]) =>
  ofDay.find(
    (w) =>
      w.kind === item.kind &&
      (item.kind === 'GYM' ||
        !item.title ||
        w.title.toLowerCase().includes(item.title.toLowerCase())),
  )

type Show = (name: string) => string

/** The name of who leads the stretching says too little by itself. */
export const itemName = (t: TFunction, { kind, title }: TrainingItem, show: Show) =>
  title && kind !== 'STRETCH'
    ? show(title)
    : [t(`fitness.kinds.${kind}`), title].filter(Boolean).join(' · ')

/** To put in a sentence: "a class with Ann", "a run". */
export const itemInText = (t: TFunction, { kind, title }: TrainingItem, show: Show) =>
  kind === 'CLASS' && title
    ? t('fitness.classWith', { name: title })
    : title
      ? show(title)
      : t(`fitness.inText.${kind}`)
