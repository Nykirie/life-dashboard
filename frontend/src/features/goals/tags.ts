import type { TFunction } from 'i18next'

/** The tags from the Notion goals; shown translated. Any other tag is shown as written. */
export const DEFAULT_TAGS = ['Fun', 'Improvement', 'Chill', 'Good']

export const tagLabel = (t: TFunction, tag: string): string =>
  DEFAULT_TAGS.includes(tag) ? t(`goals.tagNames.${tag}`) : tag

/** The default tags plus every other tag in use. */
export const allTags = (used: string[][]): string[] => [
  ...new Set([...DEFAULT_TAGS, ...used.flat().toSorted()]),
]
