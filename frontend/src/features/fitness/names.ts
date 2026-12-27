import type { TrainingName } from './api'

export type Language = 'en' | 'bg'

/** By the letters: anything with Cyrillic is Bulgarian. */
export const languageOf = (name: string): Language => (/[а-я]/i.test(name) ? 'bg' : 'en')
export const otherLanguage = (name: string): Language => (languageOf(name) === 'bg' ? 'en' : 'bg')

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

export const translationOf = (name: string, names: TrainingName[]) =>
  names.find((n) => same(n.name, name))?.translation

/** What it is called in the language of the page; without a translation, as it was written. */
export const shownName = (name: string, names: TrainingName[], language: string) =>
  languageOf(name) === language ? name : (translationOf(name, names) ?? name)

/** The name as it is kept in the programs and workouts, whichever of the two was typed. */
export const keptName = (typed: string, names: TrainingName[]) =>
  names.some((n) => same(n.name, typed))
    ? typed
    : (names.find((n) => same(n.translation, typed))?.name ?? typed)

export const inList = <T extends { name: string }>(name: string, list: T[]) =>
  list.find((e) => same(e.name, name))
