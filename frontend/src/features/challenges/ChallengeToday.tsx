import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { RuleChecklist } from './RuleChecklist'
import type { Challenge } from './api'
import { dayToSave, rulesOn } from './days'

interface Props {
  challenge: Challenge
  today: string
  /** Habits that already have a check elsewhere; their rules are not repeated. */
  listedKeys: string[]
  editPastDays: boolean
  /** It has the whole row for itself. */
  wide: boolean
}

/** A running challenge on the home screen. */
export function ChallengeToday({ challenge, today, listedKeys, editPastDays, wide }: Props) {
  const { t } = useTranslation()
  const { name, dayNumber, durationDays, rules } = challenge
  const rest = rulesOn(challenge, today).filter(
    (r) => !r.habitKey || !listedKeys.includes(r.habitKey),
  )
  return (
    <section aria-label={name} className="min-w-0">
      <div className="flex items-center gap-2 text-sm">
        <h3 className="min-w-0 flex-1 break-words font-medium">{name}</h3>
        <Link to="/challenges" className="shrink-0 text-muted hover:underline">
          {t('challenges.day', { day: dayNumber, total: durationDays })}
        </Link>
      </div>
      <div className="my-2.5 h-1 overflow-hidden rounded-full bg-soft" aria-hidden>
        <div
          className="h-1 rounded-full bg-heat-3"
          style={{ width: `${Math.min(100, (dayNumber / durationDays) * 100)}%` }}
        />
      </div>
      {editPastDays && dayToSave(challenge, today) && (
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
          <RuleChecklist challenge={challenge} rules={rest} date={today} wide={wide} />
        </>
      )}
    </section>
  )
}
