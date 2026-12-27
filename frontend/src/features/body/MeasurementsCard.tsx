import { Ruler } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Input } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { Pill } from '@/components/ui/Pill'
import { formatDay } from '@/features/tasks/dates'
import { formatNumber, numberText, parseNumber } from '@/lib/numbers'
import { useDateLocale } from '@/lib/useDateLocale'
import { LIMITS, SIZES, bmi, latest, useMeasurements, useSaveMeasurements } from './measurements'
import type { MeasuredDay, Size } from './measurements'

interface Props {
  date: string
  /** Only shows the numbers. */
  readOnly: boolean
  heightCm: number | null
}

const unitOf = (size: Size) => (size === 'weightKg' ? 'kg' : 'cm')
const ROW = 'flex items-center justify-between gap-3'

function MeasurementsForm({
  date,
  days,
  onClose,
}: {
  date: string
  days: MeasuredDay[]
  onClose: () => void
}) {
  const { t } = useTranslation()
  const save = useSaveMeasurements()
  const saved = days.find((d) => d.date === date)
  const [draft, setDraft] = useState(
    () =>
      Object.fromEntries(SIZES.map((s) => [s, numberText(saved?.[s] ?? null)])) as Record<
        Size,
        string
      >,
  )
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const values = {
      weightKg: parseNumber(draft.weightKg),
      bustCm: parseNumber(draft.bustCm),
      waistCm: parseNumber(draft.waistCm),
      hipsCm: parseNumber(draft.hipsCm),
    }
    save.mutate({ date, values }, { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit}>
      <div className="divide-y divide-line">
        {SIZES.map((size) => (
          <label key={size} className={`${ROW} min-h-10 py-1`}>
            <span className="font-medium">{t(`body.sizes.${size}`)}</span>
            <span className="flex items-center gap-2 text-sm text-muted">
              <Input
                type="number"
                inputMode="decimal"
                step="0.1"
                min={LIMITS[size][0]}
                max={LIMITS[size][1]}
                className="!w-24 !py-1 text-right"
                // The last known number, as a reminder of what is typed here.
                placeholder={numberText(latest(days, size, date)?.value ?? null)}
                value={draft[size]}
                onChange={(e) => setDraft({ ...draft, [size]: e.target.value })}
              />
              <span className="w-6">{t(`body.sizes.${unitOf(size)}`)}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="mt-3 space-y-3">
        <FormActions save={t('body.sizes.save')} busy={save.isPending} onCancel={onClose} />
        <ErrorNote error={save.error} />
      </div>
    </form>
  )
}

/** Worked out, not measured, so it stands apart from the sizes above it. */
function Bmi({ value, heightCm }: { value: number | null; heightCm: number | null }) {
  const { t, i18n } = useTranslation()
  return (
    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-sage-soft px-4 py-2">
      <div>
        <p className="font-medium">{t('body.sizes.bmi')}</p>
        <p className="text-xs text-sage">
          {heightCm === null ? (
            <Link to="/settings/preferences" className="underline underline-offset-2">
              {t('body.sizes.bmiHeight')}
            </Link>
          ) : (
            t(value === null ? 'body.sizes.bmiWeight' : 'body.sizes.bmiRange')
          )}
        </p>
      </div>
      <span className="text-2xl font-medium tabular-nums">
        {formatNumber(value, i18n.language)}
      </span>
    </div>
  )
}

/** The weight and the sizes of the body: the last known ones and how they changed. */
export function MeasurementsCard({ date, readOnly, heightCm }: Props) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const { data: days, error } = useMeasurements()
  const index = days && heightCm !== null ? bmi(days, date, heightCm) : null
  const [editing, setEditing] = useState(false)
  const change = new Intl.NumberFormat(i18n.language, {
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
  })
  const day = (value: string) => formatDay(value, 'd MMM', locale)

  return (
    <Card
      title={t('body.sizes.title')}
      icon={Ruler}
      action={
        days &&
        !readOnly &&
        !editing && (
          <Pill className="-my-1" onClick={() => setEditing(true)}>
            {t('body.sizes.edit')}
          </Pill>
        )
      }
    >
      <ErrorNote error={error} />
      {days && editing && !readOnly ? (
        <MeasurementsForm key={date} date={date} days={days} onClose={() => setEditing(false)} />
      ) : (
        <>
          <dl className="divide-y divide-line">
            {SIZES.map((size) => {
              const last = days && latest(days, size, date)
              return (
                <div key={size} className={`${ROW} min-h-12 py-1`}>
                  <dt className="font-medium">{t(`body.sizes.${size}`)}</dt>
                  <dd className="text-right tabular-nums">
                    {last ? (
                      <>
                        {formatNumber(last.value, i18n.language)} {t(`body.sizes.${unitOf(size)}`)}
                        <span className="block text-xs text-muted">
                          {last.change !== null && last.since
                            ? t('body.sizes.change', {
                                change: change.format(last.change),
                                date: day(last.since),
                              })
                            : t('body.sizes.measured', { date: day(last.date) })}
                        </span>
                      </>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </dd>
                </div>
              )
            })}
          </dl>
          <Bmi value={index} heightCm={heightCm} />
        </>
      )}
    </Card>
  )
}
