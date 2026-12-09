import { describe, expect, it } from 'vitest'
import bg from './bg.json'
import en from './en.json'

function flatten(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? flatten(value as Record<string, unknown>, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  )
}

describe('translations', () => {
  it('en and bg have identical keys (BR-I18N-1)', () => {
    expect(flatten(bg).sort()).toEqual(flatten(en).sort())
  })
})
