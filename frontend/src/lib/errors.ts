import type { TFunction } from 'i18next'
import { ApiError } from './apiClient'

/** Translates an API error by its stable `code`; never shows server message text. */
export function errorMessage(t: TFunction, error: unknown): string {
  const code = error instanceof ApiError ? error.code : 'error.unexpected'
  return t(`errors.${code}`, { defaultValue: t('errors.unexpected') })
}
