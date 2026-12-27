import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { IconButton } from '@/components/ui/IconButton'
import type { Challenge, ChallengeRule } from './api'
import { useChallengeMutations } from './hooks'

/** Starter habits a rule can follow. */
const HABIT_KEYS = ['WORKOUT', 'STRETCH', 'READ', 'WATER', 'SLEEP']

let nextKey = 0
const row = (rule?: ChallengeRule) => ({
  key: nextKey++,
  id: rule?.id,
  text: rule?.text ?? '',
  habitKey: rule?.habitKey ?? '',
})

interface Props {
  today: string
  /** The one to change; without it a new one is made. */
  challenge?: Challenge
  onClose: () => void
}

export function ChallengeForm({ challenge, today, onClose }: Props) {
  const { t } = useTranslation()
  const { save } = useChallengeMutations()
  const [name, setName] = useState(challenge?.name ?? '')
  const [description, setDescription] = useState(challenge?.description ?? '')
  const [startDate, setStartDate] = useState(challenge?.startDate ?? today)
  const [days, setDays] = useState(String(challenge?.durationDays ?? 30))
  const [strict, setStrict] = useState(challenge?.strict ?? false)
  const [rules, setRules] = useState(() => challenge?.rules.map(row) ?? [row()])
  const change = (key: number, patch: { text?: string; habitKey?: string }) =>
    setRules(rules.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    save.mutate(
      {
        id: challenge?.id,
        input: {
          name,
          description: description.trim() || null,
          startDate,
          durationDays: Number(days),
          strict,
          rules: rules.map(({ id, text, habitKey }) => ({ id, text, habitKey: habitKey || null })),
        },
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Drawer title={t(challenge ? 'challenges.edit' : 'challenges.new')} onClose={onClose}>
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
          {challenge && <p className="text-sm text-muted">{t('challenges.editHint')}</p>}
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
            className="mt-0.5 size-4"
            checked={strict}
            onChange={(e) => setStrict(e.target.checked)}
          />
          {t('challenges.strict')}
        </label>
        <ErrorNote error={save.error} />
        <FormActions save={t('save.challenge')} busy={save.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
