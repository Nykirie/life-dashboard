import { useState } from 'react'
import type { WeekStart } from '@/features/auth/api'
import { PlanForm } from './PlanForm'
import { ProgramForm } from './ProgramForm'
import type { Plan, Program } from './api'

interface Props {
  weekStart: WeekStart
  knownNames: string[]
  onClose: () => void
  /** Called with its first training day. */
  onSaved?: (plan: Plan) => void
}

/** A program and, right after it, its first training day. */
export function NewProgram({ weekStart, knownNames, onClose, onSaved }: Props) {
  const [program, setProgram] = useState<Program | null>(null)
  return program ? (
    <PlanForm
      programId={program.id}
      weekStart={weekStart}
      knownNames={knownNames}
      onClose={onClose}
      onSaved={onSaved}
    />
  ) : (
    <ProgramForm onClose={onClose} onSaved={setProgram} />
  )
}
