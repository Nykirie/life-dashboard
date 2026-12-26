export type HeatLevel = 0 | 1 | 2 | 3 | 4

/** Any progress is visible (level 1); the darkest step is kept for a complete day. */
export function heatLevel(done: number, planned: number): HeatLevel {
  if (done <= 0 || planned <= 0) return 0
  const part = done / planned
  if (part >= 1) return 4
  if (part > 2 / 3) return 3
  if (part > 1 / 3) return 2
  return 1
}
