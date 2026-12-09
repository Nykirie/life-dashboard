import type { TFunction } from 'i18next'
import type { Category } from './types'

/** Own categories show their name; system ones are translated from their key. */
export function categoryLabel(t: TFunction, category: Category): string {
  return category.name ?? t(`categories.system.${category.systemKey}`)
}
