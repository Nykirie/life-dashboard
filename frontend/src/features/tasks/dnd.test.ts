import { describe, expect, it } from 'vitest'
import { dropPatch } from './dnd'

describe('dropPatch', () => {
  it('makes a task a DAY task on the column it is dropped on', () => {
    expect(dropPatch('day:2026-12-11', '2026-12-07')).toEqual({
      horizon: 'DAY',
      plannedDate: '2026-12-11',
    })
  })

  it('makes a task a WEEK task when dropped on the week strip', () => {
    expect(dropPatch('week', '2026-12-07')).toEqual({ horizon: 'WEEK', plannedDate: '2026-12-07' })
  })

  it('takes the date away when dropped below the week', () => {
    expect(dropPatch('no-date', '2026-12-07')).toEqual({ horizon: 'NONE', plannedDate: null })
  })

  it('ignores unknown drop targets', () => {
    expect(dropPatch('somewhere', '2026-12-07')).toBeNull()
  })
})
