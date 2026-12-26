import { describe, expect, it } from 'vitest'
import { navItemOf, navGroups, routePath, settingsGroup, visibleGroups } from './navigation'

describe('visibleGroups', () => {
  it('hides items of modules that are not enabled and drops empty groups', () => {
    const groups = visibleGroups(['tasks', 'habits'])

    expect(groups.map((g) => g.id)).toEqual(['lifestyle'])
    expect(groups[0].items.map((i) => i.id)).toEqual(['planner', 'tasks', 'habits'])
  })

  it('shows every fitness item when the fitness module is enabled', () => {
    const items = visibleGroups(['fitness']).flatMap((g) => g.items.map((i) => i.id))

    expect(items).toEqual(['body', 'fitnessPlanner', 'stretching'])
  })

  it('returns nothing when no module is enabled', () => {
    expect(visibleGroups([])).toEqual([])
  })
})

describe('routePath', () => {
  it('strips the query string', () => {
    const planner = { ...navGroups[0].items[0], to: '/week?date=2026-12-26' }

    expect(routePath(planner)).toBe('/week')
  })
})

describe('navItemOf', () => {
  it('finds the page of an address, also of the pages below it', () => {
    expect(navItemOf('/fitness/stretching')?.id).toBe('stretching')
    expect(navItemOf('/fitness')?.id).toBe('fitnessPlanner')
    expect(navItemOf('/habits/manage')?.id).toBe('habits')
    expect(navItemOf('/settings')).toBeUndefined()
  })
})

describe('settingsGroup', () => {
  it('hides the parts that belong to modules that are off', () => {
    const ids = (modules: string[]) => settingsGroup(modules).items.map((i) => i.id)
    expect(ids([])).toEqual(['account', 'preferences'])
    expect(ids(['finance', 'goals'])).toEqual(['account', 'preferences', 'categories', 'import'])
  })
})
