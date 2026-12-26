import {
  Angry,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BatteryWarning,
  Frown,
  Laugh,
  Meh,
  Smile,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Scale } from './api'

/** From 1 to 5. */
export const ICONS: Record<Scale, LucideIcon[]> = {
  mood: [Angry, Frown, Meh, Smile, Laugh],
  energy: [BatteryWarning, BatteryLow, BatteryMedium, BatteryFull, Zap],
}
