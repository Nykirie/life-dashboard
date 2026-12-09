import { describe, expect, it } from 'vitest'
import { routePath, visibleGroups, navGroups } from './navigation'

describe('visibleGroups', () => {
  it('hides items of modules that are not enabled and drops empty groups', () => {
    const groups = visibleGroups(['tasks', 'habits'])

    expect(groups.map((g) => g.id)).toEqual(['lifestyle'])
    expect(groups[0].items.map((i) => i.id)).toEqual(['planner', 'habits'])
  })

  it('shows both fitness items when the fitness module is enabled', () => {
    const items = visibleGroups(['fitness']).flatMap((g) => g.items.map((i) => i.id))

    expect(items).toEqual(['fitnessPlanner', 'stretching'])
  })

  it('returns nothing when no module is enabled', () => {
    expect(visibleGroups([])).toEqual([])
  })
})

describe('routePath', () => {
  it('strips the query string', () => {
    const planner = navGroups[0].items.find((i) => i.id === 'planner')!

    expect(routePath(planner)).toBe('/tasks')
  })
})
