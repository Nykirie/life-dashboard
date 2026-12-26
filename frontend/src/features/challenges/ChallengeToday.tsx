import { Trophy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { RuleChecklist } from './RuleChecklist'
import type { Challenge } from './api'
import { dayToSave } from './days'

interface Props {
  challenge: Challenge
  today: string
  /** Habits that already have a check above; their rules are not repeated. */
  listedKeys: string[]
}

/** A running challenge inside "My day". */
export function ChallengeToday({ challenge, today, listedKeys }: Props) {
  const { t } = useTranslation()
  const { name, dayNumber, durationDays, rules } = challenge
  const rest = rules.filter((r) => !r.habitKey || !listedKeys.includes(r.habitKey))
  return (
    <section aria-label={name} className="border-t border-line pt-4">
      <div className="flex items-center gap-2 text-sm">
        <Trophy size={18} strokeWidth={1.75} className="shrink-0 text-accent" aria-hidden />
        <h3 className="min-w-0 flex-1 break-words font-medium">{name}</h3>
        <Link to="/challenges" className="shrink-0 text-muted hover:underline">
          {t('challenges.day', { day: dayNumber, total: durationDays })}
        </Link>
      </div>
      <div className="my-2.5 h-1.5 overflow-hidden rounded-full bg-soft" aria-hidden>
        <div
          className="h-1.5 rounded-full bg-heat-3"
          style={{ width: `${Math.min(100, (dayNumber / durationDays) * 100)}%` }}
        />
      </div>
      {dayToSave(challenge, today) && (
        <p className="mb-2 rounded-xl bg-soft p-3 text-sm">
          <Link to="/challenges" className="underline">
            {t('challenges.saveYesterday')}
          </Link>
        </p>
      )}
      {today <= challenge.lastDay && (
        <>
          {rest.length < rules.length && (
            <p className="mb-1 text-xs text-muted">{t('challenges.countedAbove')}</p>
          )}
          <RuleChecklist challenge={challenge} rules={rest} date={today} />
        </>
      )}
    </section>
  )
}
