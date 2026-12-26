import { numberText, parseNumber } from '@/lib/numbers'
import { MACROS } from './api'
import type { Macros } from './api'

export type MacroDraft = Record<(typeof MACROS)[number], string>

export const toMacroDraft = (macros: Macros | null | undefined) =>
  Object.fromEntries(MACROS.map((key) => [key, numberText(macros?.[key] ?? null)])) as MacroDraft

export const fromMacroDraft = (draft: MacroDraft) =>
  Object.fromEntries(MACROS.map((key) => [key, parseNumber(draft[key])])) as Macros
