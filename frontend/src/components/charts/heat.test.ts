import { describe, expect, it } from 'vitest'
import { heatLevel } from './heat'

describe('heatLevel', () => {
  it.each([
    [0, 5, 0],
    [0, 0, 0],
    [1, 5, 1],
    [2, 5, 2],
    [4, 5, 3],
    [5, 5, 4],
  ])('%i of %i is level %i', (done, planned, level) => {
    expect(heatLevel(done, planned)).toBe(level)
  })
})
