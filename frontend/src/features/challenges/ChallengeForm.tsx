import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { IconButton } from '@/components/ui/IconButton'
import { useChallengeMutations } from './hooks'

/** Starter habits a rule can follow. */
const HABIT_KEYS = ['WORKOUT', 'STRETCH', 'READ', 'WATER', 'SLEEP']
const TEMPLATE_RULES = [
  { id: 'workout', habitKey: 'WORKOUT' },
  { id: 'read', habitKey: 'READ' },
  { id: 'water', habitKey: 'WATER' },
  { id: 'food', habitKey: '' },
  { id: 'positive', habitKey: '' },
]

let nextKey = 0
const row = (text = '', habitKey = '') => ({ key: nextKey++, text, habitKey })

interface Props {
  today: string
  /** Starts filled in with the "75 days" challenge. */
  template: boolean
  onClose: () => void
}

export function ChallengeForm({ today, template, onClose }: Props) {
  const { t } = useTranslation()
  const { create } = useChallengeMutations()
  const [name, setName] = useState(template ? t('challenges.template.name') : '')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState(today)
  const [days, setDays] = useState(template ? '75' : '30')
  const [strict, setStrict] = useState(template)
  const [rules, setRules] = useState(() =>
    template
      ? TEMPLATE_RULES.map((r) => row(t(`challenges.template.${r.id}`), r.habitKey))
      : [row()],
  )
  const change = (key: number, patch: { text?: string; habitKey?: string }) =>
    setRules(rules.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    create.mutate(
      {
        name,
        description: description.trim() || null,
        startDate,
        durationDays: Number(days),
        strict,
        rules: rules.map(({ text, habitKey }) => ({ text, habitKey: habitKey || null })),
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Drawer title={t('challenges.new')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('challenges.name')}>
          {(p) => (
            <Input
              {...p}
              autoFocus
              required
              pattern=".*\S.*"
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
        </Field>
        <Field label={t('challenges.description')}>
          {(p) => (
            <Textarea
              {...p}
              rows={2}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          )}
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('challenges.start')}>
            {(p) => (
              <Input
                {...p}
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            )}
          </Field>
          <Field label={t('challenges.days')}>
            {(p) => (
              <Input
                {...p}
                type="number"
                required
                min={1}
                max={365}
                value={days}
                onChange={(e) => setDays(e.target.value)}
              />
            )}
          </Field>
        </div>
        <fieldset className="space-y-2">
          <legend className="mb-1 text-sm font-medium">{t('challenges.rules')}</legend>
          {rules.map((rule, i) => (
            <div key={rule.key} className="flex items-start gap-1">
              <div className="min-w-0 flex-1 space-y-1">
                <Input
                  aria-label={t('challenges.rule', { number: i + 1 })}
                  required
                  pattern=".*\S.*"
                  maxLength={150}
                  value={rule.text}
                  onChange={(e) => change(rule.key, { text: e.target.value })}
                />
                <Select
                  aria-label={t('challenges.ruleHabit', { number: i + 1 })}
                  className="!py-1 !text-xs"
                  value={rule.habitKey}
                  onChange={(e) => change(rule.key, { habitKey: e.target.value })}
                >
                  <option value="">{t('challenges.noHabit')}</option>
                  {HABIT_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {t('challenges.withHabit', { habit: t(`habits.system.${key}`) })}
                    </option>
                  ))}
                </Select>
              </div>
              <IconButton
                icon={X}
                label={t('challenges.removeRule', { number: i + 1 })}
                disabled={rules.length === 1}
                onClick={() => setRules(rules.filter((r) => r !== rule))}
              />
            </div>
          ))}
          <Button
            type="button"
            variant="secondary"
            className="inline-flex items-center gap-1"
            disabled={rules.length >= 20}
            onClick={() => setRules([...rules, row()])}
          >
            <Plus size={16} aria-hidden /> {t('challenges.addRule')}
          </Button>
        </fieldset>
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 size-4 accent-brown-600"
            checked={strict}
            onChange={(e) => setStrict(e.target.checked)}
          />
          {t('challenges.strict')}
        </label>
        <ErrorNote error={create.error} />
        <FormActions busy={create.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
