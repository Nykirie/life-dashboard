import { ChevronLeft, ChevronRight, Trophy } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconButton } from '@/components/ui/IconButton'
import { FillInLink } from '@/features/dashboard/FillInLink'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { RuleChecklist } from './RuleChecklist'
import type { Challenge } from './api'
import { dayToSave, firstOpenDay, isComplete, rulesOn, shiftDay } from './days'

interface Props {
  challenge: Challenge
  today: string
  busy: boolean
  /** The days are filled in on the home screen. */
  readOnly: boolean
  onRestart: () => void
  onEdit: () => void
  onDelete: () => void
}

export function ChallengeCard({
  challenge,
  today,
  busy,
  readOnly,
  onRestart,
  onEdit,
  onDelete,
}: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const { status, startDate, lastDay, durationDays, completedDays, dayNumber } = challenge
  const latest = today < lastDay ? today : lastDay
  const first = firstOpenDay(challenge, today)
  const [chosen, setChosen] = useState<string | null>(null)
  const date = chosen && chosen >= first && chosen <= latest ? chosen : latest
  const active = status === 'ACTIVE'
  const day = (value: string) => formatDay(value, 'd MMM yyyy', locale)

  return (
    <Card
      title={challenge.name}
      icon={Trophy}
      action={
        <span className="shrink-0 rounded-full bg-soft px-3 py-0.5 text-xs">
          {t(`challenges.status.${status}`)}
        </span>
      }
    >
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
        <div className="space-y-4">
          {challenge.description && (
            <p className="whitespace-pre-wrap break-words text-sm">{challenge.description}</p>
          )}
          <p className="text-sm text-muted">
            {active && `${t('challenges.day', { day: dayNumber, total: durationDays })} · `}
            {t('challenges.completed', { done: completedDays, total: durationDays })} ·{' '}
            {day(startDate)} – {day(lastDay)}
            {challenge.strict && ` · ${t('challenges.strictShort')}`}
          </p>
          <div className="grid grid-cols-[repeat(25,minmax(0,1fr))] gap-1 sm:gap-1.5" aria-hidden>
            {Array.from({ length: durationDays }, (_, i) => {
              const d = shiftDay(startDate, i)
              const some = challenge.rules.some((r) => r.doneDates.includes(d))
              const tone = isComplete(challenge, d) ? 'bg-heat-4' : some ? 'bg-heat-1' : 'bg-soft'
              return (
                <span
                  key={d}
                  title={day(d)}
                  className={`aspect-square rounded sm:rounded-md ${tone} ${d === today ? 'outline-2 outline-accent' : ''}`}
                />
              )
            })}
          </div>
          {active && !readOnly && dayToSave(challenge, today) && (
            <p className="rounded-xl bg-soft p-3 text-sm">{t('challenges.saveYesterday')}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={busy} onClick={onEdit}>
              {t('challenges.change')}
            </Button>
            {status !== 'UPCOMING' && !active && (
              <Button variant="secondary" disabled={busy} onClick={onRestart}>
                {t('challenges.restart')}
              </Button>
            )}
            <Button variant="secondary" disabled={busy} onClick={onDelete}>
              {t('common.delete')}
            </Button>
          </div>
        </div>
        {active && (
          <div>
            <div className="mb-1 flex items-center gap-1">
              <IconButton
                icon={ChevronLeft}
                label={t('body.previousDay')}
                disabled={date <= first}
                onClick={() => setChosen(shiftDay(date, -1))}
              />
              <h3 className="text-sm font-medium first-letter:uppercase" aria-live="polite">
                {formatDay(date, 'EEEE, d MMMM', locale)}
              </h3>
              <IconButton
                icon={ChevronRight}
                label={t('body.nextDay')}
                disabled={date >= latest}
                onClick={() => setChosen(shiftDay(date, 1))}
              />
            </div>
            <RuleChecklist
              challenge={challenge}
              rules={rulesOn(challenge, date)}
              date={date}
              readOnly={readOnly}
            />
            {readOnly && (
              <p className="mt-3">
                <FillInLink />
              </p>
            )}
          </div>
        )}
        {status === 'UPCOMING' && (
          <ul className="list-inside list-disc text-sm">
            {challenge.rules.map((rule) => (
              <li key={rule.id}>{rule.text}</li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
