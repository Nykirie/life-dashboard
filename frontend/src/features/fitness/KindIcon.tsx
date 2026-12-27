import { Dumbbell, Footprints, StretchHorizontal, Users } from 'lucide-react'
import type { Kind } from './api'

const ICONS = { GYM: Dumbbell, CLASS: Users, STRETCH: StretchHorizontal, RUN: Footprints }

export function KindIcon({ kind, size = 16 }: { kind: Kind; size?: number }) {
  const Icon = ICONS[kind]
  return <Icon size={size} strokeWidth={1.75} className="shrink-0" aria-hidden />
}
