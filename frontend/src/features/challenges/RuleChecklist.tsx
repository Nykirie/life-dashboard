import { useTranslation } from 'react-i18next'
import { ErrorNote } from '@/components/ui/ErrorNote'
import type { Challenge, ChallengeRule } from './api'
import { useSetKept } from './hooks'

function RuleCheck({ id, rule, date }: { id: string; rule: ChallengeRule; date: string }) {
  const { t } = useTranslation()
  const set = useSetKept()
  const saved = rule.doneDates.includes(date)
  // Shows the tap at once, until the answer of the server is loaded.
  const kept = set.isPending ? set.variables.kept : saved
  return (
    <li>
      <label className="flex cursor-pointer items-center gap-3 rounded-lg py-1">
        <input
          type="checkbox"
          className="size-5 shrink-0 accent-brown-600"
          checked={kept}
          disabled={set.isPending}
          onChange={() => set.mutate({ id, ruleId: rule.id, date, kept: !kept })}
        />
        <span className="min-w-0 break-words">{rule.text}</span>
        {rule.habitKey && (
          <span className="ml-auto shrink-0 text-xs text-brown-600">{t('challenges.habit')}</span>
        )}
      </label>
      <ErrorNote error={set.error} />
    </li>
  )
}

/** The rules of a challenge for one day. */
export function RuleChecklist({ challenge, date }: { challenge: Challenge; date: string }) {
  return (
    <ul className="space-y-1 text-sm">
      {challenge.rules.map((rule) => (
        <RuleCheck key={`${rule.id}-${date}`} id={challenge.id} rule={rule} date={date} />
      ))}
    </ul>
  )
}
